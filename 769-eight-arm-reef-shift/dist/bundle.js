(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-EMFKrO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-EMFKrO/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ReefScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      name: "Sunlit Shallows",
      subtitle: "Match coral textures to evade patrolling eels and open 3 pearl caches.",
      width: 1520,
      height: 960,
      spawn: { x: 170, y: 480 },
      exit: { x: 1360, y: 480 },
      patches: [
        { type: "brain", x: 360, y: 290, radius: 108, rotation: 0.3 },
        { type: "kelp", x: 390, y: 690, radius: 112, rotation: -0.5 },
        { type: "staghorn", x: 690, y: 470, radius: 118, rotation: 0.9 },
        { type: "brain", x: 960, y: 260, radius: 112, rotation: -0.2 },
        { type: "kelp", x: 1020, y: 700, radius: 115, rotation: 0.7 },
        { type: "staghorn", x: 1190, y: 470, radius: 105, rotation: 1.4 }
      ],
      anchorRocks: [
        { x: 560, y: 245, radius: 44 },
        { x: 790, y: 710, radius: 46 },
        { x: 1085, y: 390, radius: 44 }
      ],
      tasks: [
        { id: "l1_jar1", kind: "jar", x: 470, y: 255, duration: 2.6, label: "Unscrew Pearl Jar" },
        { id: "l1_chest1", kind: "chest", x: 750, y: 650, duration: 3.2, label: "Turn Rusty Lock" },
        { id: "l1_jar2", kind: "jar", x: 1055, y: 315, duration: 2.8, label: "Unscrew Pearl Jar" }
      ],
      scorpionfish: [
        { x: 550, y: 480, angle: 0.4 },
        { x: 920, y: 525, angle: -2.4 }
      ],
      eels: [
        {
          waypoints: [
            { x: 580, y: 175 },
            { x: 980, y: 175 },
            { x: 980, y: 420 },
            { x: 580, y: 420 }
          ],
          speed: 118,
          visionRange: 255,
          visionHalfAngle: 0.48
        },
        {
          waypoints: [
            { x: 640, y: 785 },
            { x: 1160, y: 785 },
            { x: 1160, y: 555 },
            { x: 640, y: 555 }
          ],
          speed: 124,
          visionRange: 260,
          visionHalfAngle: 0.48
        }
      ],
      currents: [
        { x: 430, y: 190, width: 220, height: 150, vx: -65, vy: 20 }
      ]
    },
    {
      id: 2,
      name: "Current Canyon",
      subtitle: "Anchor an arm onto reef rocks to resist strong currents while picking locks.",
      width: 1720,
      height: 1060,
      spawn: { x: 160, y: 530 },
      exit: { x: 1550, y: 530 },
      patches: [
        { type: "kelp", x: 350, y: 260, radius: 112, rotation: 0.4 },
        { type: "staghorn", x: 380, y: 780, radius: 114, rotation: -0.6 },
        { type: "brain", x: 680, y: 530, radius: 120, rotation: 0.2 },
        { type: "staghorn", x: 890, y: 240, radius: 110, rotation: 1.1 },
        { type: "kelp", x: 930, y: 820, radius: 116, rotation: -0.3 },
        { type: "brain", x: 1220, y: 370, radius: 115, rotation: 0.8 },
        { type: "staghorn", x: 1260, y: 710, radius: 110, rotation: -1.1 }
      ],
      anchorRocks: [
        { x: 535, y: 315, radius: 46 },
        { x: 825, y: 550, radius: 48 },
        { x: 1085, y: 775, radius: 46 },
        { x: 1315, y: 470, radius: 44 }
      ],
      tasks: [
        { id: "l2_jar1", kind: "jar", x: 485, y: 245, duration: 2.6, label: "Unscrew Pearl Jar" },
        { id: "l2_chest1", kind: "chest", x: 765, y: 495, duration: 3.4, label: "Turn Rusty Lock" },
        { id: "l2_chest2", kind: "chest", x: 1020, y: 810, duration: 3.4, label: "Turn Rusty Lock" },
        { id: "l2_jar2", kind: "jar", x: 1295, y: 390, duration: 2.8, label: "Unscrew Pearl Jar" }
      ],
      scorpionfish: [
        { x: 460, y: 540, angle: -0.3 },
        { x: 770, y: 720, angle: 2.2 },
        { x: 1070, y: 325, angle: 0.8 },
        { x: 1380, y: 635, angle: -2.6 }
      ],
      eels: [
        {
          waypoints: [
            { x: 420, y: 170 },
            { x: 1140, y: 170 },
            { x: 1140, y: 390 },
            { x: 420, y: 390 }
          ],
          speed: 136,
          visionRange: 270,
          visionHalfAngle: 0.5
        },
        {
          waypoints: [
            { x: 560, y: 650 },
            { x: 1180, y: 650 },
            { x: 1180, y: 905 },
            { x: 560, y: 905 }
          ],
          speed: 140,
          visionRange: 270,
          visionHalfAngle: 0.5
        },
        {
          waypoints: [
            { x: 1260, y: 210 },
            { x: 1440, y: 520 },
            { x: 1260, y: 860 },
            { x: 1060, y: 520 }
          ],
          speed: 134,
          visionRange: 265,
          visionHalfAngle: 0.5
        }
      ],
      currents: [
        { x: 650, y: 410, width: 290, height: 190, vx: -105, vy: 28 },
        { x: 910, y: 700, width: 280, height: 185, vx: 95, vy: -24 }
      ]
    },
    {
      id: 3,
      name: "Moray Trench",
      subtitle: "Master all 8 arms, ink strikes, and rapid camouflage shifts to claim 5 pearls.",
      width: 1900,
      height: 1140,
      spawn: { x: 165, y: 570 },
      exit: { x: 1735, y: 570 },
      patches: [
        { type: "brain", x: 360, y: 290, radius: 112, rotation: 0.2 },
        { type: "kelp", x: 390, y: 845, radius: 115, rotation: -0.7 },
        { type: "staghorn", x: 700, y: 565, radius: 122, rotation: 0.5 },
        { type: "kelp", x: 910, y: 250, radius: 112, rotation: 1 },
        { type: "brain", x: 960, y: 870, radius: 116, rotation: -0.4 },
        { type: "staghorn", x: 1250, y: 390, radius: 116, rotation: 0.8 },
        { type: "kelp", x: 1280, y: 745, radius: 116, rotation: -1 },
        { type: "brain", x: 1520, y: 570, radius: 112, rotation: 0.3 }
      ],
      anchorRocks: [
        { x: 540, y: 265, radius: 46 },
        { x: 645, y: 820, radius: 48 },
        { x: 1030, y: 550, radius: 48 },
        { x: 1365, y: 315, radius: 46 },
        { x: 1415, y: 825, radius: 46 }
      ],
      tasks: [
        { id: "l3_jar1", kind: "jar", x: 470, y: 230, duration: 2.7, label: "Unscrew Pearl Jar" },
        { id: "l3_chest1", kind: "chest", x: 580, y: 855, duration: 3.4, label: "Turn Rusty Lock" },
        { id: "l3_chest2", kind: "chest", x: 965, y: 525, duration: 3.6, label: "Turn Rusty Lock" },
        { id: "l3_jar2", kind: "jar", x: 1330, y: 250, duration: 2.8, label: "Unscrew Pearl Jar" },
        { id: "l3_chest3", kind: "chest", x: 1360, y: 855, duration: 3.5, label: "Turn Rusty Lock" }
      ],
      scorpionfish: [
        { x: 470, y: 570, angle: 0.2 },
        { x: 790, y: 375, angle: -2.1 },
        { x: 830, y: 730, angle: 1.4 },
        { x: 1165, y: 575, angle: -0.9 },
        { x: 1550, y: 390, angle: 2.5 }
      ],
      eels: [
        {
          waypoints: [
            { x: 420, y: 160 },
            { x: 1150, y: 160 },
            { x: 1150, y: 400 },
            { x: 420, y: 400 }
          ],
          speed: 148,
          visionRange: 280,
          visionHalfAngle: 0.52
        },
        {
          waypoints: [
            { x: 460, y: 710 },
            { x: 1160, y: 710 },
            { x: 1160, y: 970 },
            { x: 460, y: 970 }
          ],
          speed: 150,
          visionRange: 280,
          visionHalfAngle: 0.52
        },
        {
          waypoints: [
            { x: 1120, y: 210 },
            { x: 1620, y: 210 },
            { x: 1620, y: 540 },
            { x: 1120, y: 540 }
          ],
          speed: 152,
          visionRange: 285,
          visionHalfAngle: 0.52
        },
        {
          waypoints: [
            { x: 1140, y: 615 },
            { x: 1620, y: 615 },
            { x: 1620, y: 955 },
            { x: 1140, y: 955 }
          ],
          speed: 152,
          visionRange: 285,
          visionHalfAngle: 0.52
        }
      ],
      currents: [
        { x: 810, y: 430, width: 320, height: 210, vx: -115, vy: 32 },
        { x: 1220, y: 730, width: 300, height: 200, vx: 110, vy: -30 }
      ]
    }
  ];

  // src/chromatophore.ts
  var CAMO_PALETTES = {
    sand: {
      id: "sand",
      label: "SAND",
      base: 14662010,
      mid: 12885088,
      highlight: 16245173,
      accent: 9401417,
      outline: 3880230,
      sucker: 16708571,
      papillae: 16773324,
      pattern: "speckle"
    },
    brain: {
      id: "brain",
      label: "BRAIN CORAL",
      base: 14235773,
      mid: 10231386,
      highlight: 16744115,
      accent: 16762591,
      outline: 3869996,
      sucker: 16767467,
      papillae: 16752327,
      pattern: "maze"
    },
    staghorn: {
      id: "staghorn",
      label: "STAGHORN",
      base: 15104542,
      mid: 12077584,
      highlight: 16758861,
      accent: 16773314,
      outline: 4070920,
      sucker: 16771266,
      papillae: 16765565,
      pattern: "branch"
    },
    kelp: {
      id: "kelp",
      label: "KELP",
      base: 1481835,
      mid: 813898,
      highlight: 4581027,
      accent: 10944475,
      outline: 405540,
      sucker: 12779496,
      papillae: 7077828,
      pattern: "stripe"
    }
  };
  function lerpColor(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    const r1 = c1 >> 16 & 255;
    const g1 = c1 >> 8 & 255;
    const b1 = c1 & 255;
    const r2 = c2 >> 16 & 255;
    const g2 = c2 >> 8 & 255;
    const b2 = c2 & 255;
    const r = Math.round(r1 + (r2 - r1) * k);
    const g = Math.round(g1 + (g2 - g1) * k);
    const b = Math.round(b1 + (b2 - b1) * k);
    return r << 16 | g << 8 | b;
  }
  function hashCell(ix, iy, step) {
    let n = ix * 374761393 + iy * 668265263 + step * 1442695041;
    n = (n ^ n >> 13) * 1274126177;
    return ((n ^ n >> 16) >>> 0) / 4294967295;
  }

  // src/octopus.ts
  var NUM_ARMS = 8;
  var NUM_SEGMENTS = 8;
  var SEG_LEN = 11.5;
  var OctopusEntity = class {
    x;
    y;
    vx = 0;
    vy = 0;
    facingAngle = 0;
    mantleRadius = 24;
    camo = "sand";
    prevCamo = "sand";
    shiftProgress = 1;
    // 0..1 wave expanding outward
    isAnchored = false;
    activeTaskArmCounts = /* @__PURE__ */ new Map();
    dashTimer = 0;
    hurtFlashTimer = 0;
    invulnTimer = 0;
    arms = [];
    graphics;
    animTime = 0;
    constructor(scene, x, y) {
      this.x = x;
      this.y = y;
      this.graphics = scene.add.graphics().setDepth(30);
      for (let i = 0; i < NUM_ARMS; i++) {
        const angle = i / NUM_ARMS * Math.PI * 2 + Math.PI / 8;
        const segments = [];
        for (let s = 0; s < NUM_SEGMENTS; s++) {
          segments.push({
            x: x + Math.cos(angle) * (this.mantleRadius * 0.7 + s * SEG_LEN),
            y: y + Math.sin(angle) * (this.mantleRadius * 0.7 + s * SEG_LEN)
          });
        }
        this.arms.push({
          index: i,
          baseAngleOffset: angle,
          segments,
          role: "idle",
          targetX: segments[NUM_SEGMENTS - 1].x,
          targetY: segments[NUM_SEGMENTS - 1].y,
          phase: i * 0.85,
          spinAngle: i * 1.1
        });
      }
    }
    setPosition(x, y) {
      const dx = x - this.x;
      const dy = y - this.y;
      this.x = x;
      this.y = y;
      for (const arm of this.arms) {
        for (const seg of arm.segments) {
          seg.x += dx;
          seg.y += dy;
        }
      }
    }
    shiftCamo(next) {
      if (this.camo === next) return false;
      this.prevCamo = this.camo;
      this.camo = next;
      this.shiftProgress = 0;
      return true;
    }
    assignArmTasks(nearbyAnchors, nearbyTasks, nearbyPatches) {
      this.activeTaskArmCounts.clear();
      this.isAnchored = false;
      for (const arm of this.arms) {
        arm.role = "idle";
        arm.targetId = void 0;
      }
      const usedArms = /* @__PURE__ */ new Set();
      const pickClosestArm = (tx, ty) => {
        let best = null;
        let bestDist = Infinity;
        for (const arm of this.arms) {
          if (usedArms.has(arm.index)) continue;
          const root = arm.segments[0];
          const d = Math.hypot(root.x - tx, root.y - ty);
          if (d < bestDist) {
            bestDist = d;
            best = arm;
          }
        }
        return best;
      };
      for (const task of nearbyTasks) {
        const dist = Math.hypot(task.x - this.x, task.y - this.y);
        if (dist <= 135) {
          const armsWanted = dist < 95 ? 3 : 2;
          let assigned = 0;
          for (let k = 0; k < armsWanted; k++) {
            const arm = pickClosestArm(task.x, task.y);
            if (!arm) break;
            usedArms.add(arm.index);
            arm.role = "task";
            arm.targetId = task.id;
            const orbitR = task.kind === "jar" ? 18 : 15;
            const spin = this.animTime * (task.kind === "jar" ? 3.2 : 2.2) + k * (Math.PI * 2 / armsWanted);
            arm.targetX = task.x + Math.cos(spin) * orbitR;
            arm.targetY = task.y + Math.sin(spin) * orbitR;
            assigned++;
          }
          if (assigned > 0) {
            this.activeTaskArmCounts.set(task.id, assigned);
          }
        }
      }
      for (const rock of nearbyAnchors) {
        const dist = Math.hypot(rock.x - this.x, rock.y - this.y);
        if (dist <= rock.radius + 108) {
          for (let k = 0; k < 2; k++) {
            const arm = pickClosestArm(rock.x, rock.y);
            if (!arm) break;
            usedArms.add(arm.index);
            arm.role = "anchor";
            arm.targetId = rock.id;
            const angleToOcto = Math.atan2(this.y - rock.y, this.x - rock.x);
            const gripAngle = angleToOcto + (k === 0 ? -0.45 : 0.45);
            arm.targetX = rock.x + Math.cos(gripAngle) * (rock.radius * 0.78);
            arm.targetY = rock.y + Math.sin(gripAngle) * (rock.radius * 0.78);
            this.isAnchored = true;
          }
          break;
        }
      }
      if (nearbyPatches.length > 0 && Math.hypot(this.vx, this.vy) < 90) {
        const patch = nearbyPatches[0];
        const dist = Math.hypot(patch.x - this.x, patch.y - this.y);
        if (dist < patch.radius + 75) {
          const arm = pickClosestArm(patch.x, patch.y);
          if (arm) {
            usedArms.add(arm.index);
            arm.role = "taste";
            const ang = Math.atan2(patch.y - this.y, patch.x - this.x);
            const reach = Math.min(dist, 72);
            arm.targetX = this.x + Math.cos(ang + Math.sin(this.animTime * 3) * 0.25) * reach;
            arm.targetY = this.y + Math.sin(ang + Math.sin(this.animTime * 3) * 0.25) * reach;
          }
        }
      }
    }
    update(dt) {
      this.animTime += dt;
      if (this.shiftProgress < 1) {
        this.shiftProgress = Math.min(1, this.shiftProgress + dt * 3.8);
      }
      if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
      if (this.hurtFlashTimer > 0) this.hurtFlashTimer = Math.max(0, this.hurtFlashTimer - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      const speed = Math.hypot(this.vx, this.vy);
      if (speed > 18) {
        const targetAngle = Math.atan2(this.vy, this.vx);
        let diff = targetAngle - this.facingAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.facingAngle += diff * Math.min(1, dt * 10);
      }
      for (const arm of this.arms) {
        const rootAngle = this.facingAngle + arm.baseAngleOffset;
        const rootX = this.x + Math.cos(rootAngle) * (this.mantleRadius * 0.68);
        const rootY = this.y + Math.sin(rootAngle) * (this.mantleRadius * 0.68);
        arm.segments[0].x = rootX;
        arm.segments[0].y = rootY;
        if (arm.role === "idle") {
          const swimBlend = Math.min(1, speed / 220);
          const trailAngle = this.facingAngle + Math.PI;
          const spread = (arm.index - 3.5) / 3.5 * 0.55;
          const idleAngle = rootAngle + Math.sin(this.animTime * 2.2 + arm.phase) * 0.28;
          const sinA = Math.sin(idleAngle) * (1 - swimBlend) + Math.sin(trailAngle + spread) * swimBlend;
          const cosA = Math.cos(idleAngle) * (1 - swimBlend) + Math.cos(trailAngle + spread) * swimBlend;
          const dirAngle = Math.atan2(sinA, cosA);
          const reach = (NUM_SEGMENTS - 1) * SEG_LEN * (0.78 + 0.14 * swimBlend);
          const wave = Math.sin(this.animTime * (3.2 + swimBlend * 5) + arm.phase) * (12 - 5 * swimBlend);
          const perpX = -Math.sin(dirAngle);
          const perpY = Math.cos(dirAngle);
          arm.targetX = rootX + Math.cos(dirAngle) * reach + perpX * wave;
          arm.targetY = rootY + Math.sin(dirAngle) * reach + perpY * wave;
        }
        const tip = arm.segments[NUM_SEGMENTS - 1];
        const followRate = arm.role === "idle" ? 9 : 16;
        tip.x += (arm.targetX - tip.x) * Math.min(1, dt * followRate);
        tip.y += (arm.targetY - tip.y) * Math.min(1, dt * followRate);
        for (let pass = 0; pass < 2; pass++) {
          for (let s = NUM_SEGMENTS - 2; s >= 0; s--) {
            const next = arm.segments[s + 1];
            const cur = arm.segments[s];
            const dx = cur.x - next.x;
            const dy = cur.y - next.y;
            const d = Math.hypot(dx, dy) || 1e-3;
            cur.x = next.x + dx / d * SEG_LEN;
            cur.y = next.y + dy / d * SEG_LEN;
          }
          arm.segments[0].x = rootX;
          arm.segments[0].y = rootY;
          for (let s = 1; s < NUM_SEGMENTS; s++) {
            const prev = arm.segments[s - 1];
            const cur = arm.segments[s];
            const dx = cur.x - prev.x;
            const dy = cur.y - prev.y;
            const d = Math.hypot(dx, dy) || 1e-3;
            const curl = arm.role === "idle" ? Math.sin(this.animTime * 3.5 + arm.phase + s * 0.65) * 0.8 : 0;
            cur.x = prev.x + dx / d * SEG_LEN + -dy / d * curl;
            cur.y = prev.y + dy / d * SEG_LEN + dx / d * curl;
          }
        }
      }
    }
    render(isMatched, stealthAlphaBoost = 0) {
      const g = this.graphics;
      g.clear();
      const curPal = CAMO_PALETTES[this.camo];
      const prevPal = CAMO_PALETTES[this.prevCamo];
      const step = Math.floor(this.animTime * 7);
      const bodyAlpha = isMatched ? 0.88 - stealthAlphaBoost * 0.14 : 1;
      const isHurtFlash = this.hurtFlashTimer > 0 && Math.floor(this.hurtFlashTimer * 24) % 2 === 0;
      g.fillStyle(204845, 0.28);
      g.fillEllipse(this.x + 4, this.y + 6, this.mantleRadius * 2.3, this.mantleRadius * 1.9);
      for (const arm of this.arms) {
        for (let s = 0; s < NUM_SEGMENTS - 1; s++) {
          const a = arm.segments[s];
          const b = arm.segments[s + 1];
          const t = s / (NUM_SEGMENTS - 1);
          const radius = 8.4 * (1 - t * 0.68);
          g.lineStyle((radius + 2.4) * 2, isHurtFlash ? 16777215 : curPal.outline, bodyAlpha);
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.strokePath();
        }
        for (let s = 0; s < NUM_SEGMENTS - 1; s++) {
          const a = arm.segments[s];
          const b = arm.segments[s + 1];
          const t = s / (NUM_SEGMENTS - 1);
          const radius = 8.4 * (1 - t * 0.68);
          const wavePos = Math.max(0, Math.min(1, (this.shiftProgress * 1.35 - t * 0.7) * 2.5));
          const segColor = isHurtFlash ? 16734823 : lerpColor(prevPal.base, curPal.base, wavePos);
          g.lineStyle(radius * 2, segColor, bodyAlpha);
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.strokePath();
          g.fillStyle(segColor, bodyAlpha);
          g.fillCircle(b.x, b.y, radius);
          const midX = (a.x + b.x) * 0.5;
          const midY = (a.y + b.y) * 0.5;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const nx = -dy / d;
          const ny = dx / d;
          if (s >= 1 && s < NUM_SEGMENTS - 1) {
            const cupOff = radius * 0.72;
            g.fillStyle(curPal.sucker, bodyAlpha * 0.85);
            g.fillCircle(midX + nx * cupOff, midY + ny * cupOff, Math.max(1.5, radius * 0.28));
            g.fillCircle(midX - nx * cupOff, midY - ny * cupOff, Math.max(1.5, radius * 0.28));
            const h = hashCell(arm.index * 11 + s, s, step);
            const spotCol = h > 0.62 ? curPal.highlight : h > 0.28 ? curPal.mid : curPal.accent;
            const spotSize = Math.max(2, radius * 0.52);
            g.fillStyle(spotCol, bodyAlpha * 0.9);
            g.fillRect(midX - spotSize * 0.5, midY - spotSize * 0.5, spotSize, spotSize);
          }
        }
        const tip = arm.segments[NUM_SEGMENTS - 1];
        if (arm.role === "anchor") {
          g.lineStyle(2.5, 5436128, 0.9);
          g.strokeCircle(tip.x, tip.y, 7 + Math.sin(this.animTime * 7) * 1.5);
        } else if (arm.role === "task") {
          g.lineStyle(2.5, 16765286, 0.95);
          g.strokeCircle(tip.x, tip.y, 6.5 + Math.sin(this.animTime * 10) * 1.5);
        }
      }
      const dashStretch = this.dashTimer > 0 ? 1.24 : 1 + Math.sin(this.animTime * 3.4) * 0.04;
      const dashSquash = this.dashTimer > 0 ? 0.82 : 1 - Math.sin(this.animTime * 3.4) * 0.03;
      const mantleWave = Math.min(1, this.shiftProgress * 2.4);
      const mantleBase = isHurtFlash ? 16731482 : lerpColor(prevPal.base, curPal.base, mantleWave);
      const mantleMid = lerpColor(prevPal.mid, curPal.mid, mantleWave);
      const mantleHi = lerpColor(prevPal.highlight, curPal.highlight, mantleWave);
      const cos = Math.cos(this.facingAngle);
      const sin = Math.sin(this.facingAngle);
      const toWorld = (lx, ly) => ({
        x: this.x + lx * cos - ly * sin,
        y: this.y + lx * sin + ly * cos
      });
      const pts = [];
      const steps = 20;
      for (let i = 0; i < steps; i++) {
        const a = i / steps * Math.PI * 2;
        const lobe = a > Math.PI * 0.45 && a < Math.PI * 1.55 ? 1.18 : 0.96;
        const lx = Math.cos(a) * this.mantleRadius * 1.12 * dashStretch * lobe - 3;
        const ly = Math.sin(a) * this.mantleRadius * 0.96 * dashSquash;
        pts.push(toWorld(lx, ly));
      }
      g.fillStyle(curPal.outline, bodyAlpha);
      g.beginPath();
      pts.forEach((p, idx) => {
        const ox = this.x + (p.x - this.x) * 1.11;
        const oy = this.y + (p.y - this.y) * 1.11;
        if (idx === 0) g.moveTo(ox, oy);
        else g.lineTo(ox, oy);
      });
      g.closePath();
      g.fillPath();
      g.fillStyle(mantleBase, bodyAlpha);
      g.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      });
      g.closePath();
      g.fillPath();
      const gridSpacing = 7;
      for (let gx = -22; gx <= 18; gx += gridSpacing) {
        for (let gy = -17; gy <= 17; gy += gridSpacing) {
          if (gx * gx / (25 * 25) + gy * gy / (20 * 20) > 0.78) continue;
          const p = toWorld(gx, gy);
          const h = hashCell(gx, gy, step);
          let cellColor = mantleMid;
          if (curPal.pattern === "maze") {
            cellColor = (gx + gy + step & 1) === 0 ? mantleHi : mantleMid;
          } else if (curPal.pattern === "branch") {
            cellColor = h > 0.55 ? mantleHi : h > 0.25 ? curPal.accent : mantleMid;
          } else if (curPal.pattern === "stripe") {
            cellColor = Math.abs(gy) % 14 < 7 ? mantleHi : mantleMid;
          } else {
            cellColor = h > 0.65 ? curPal.highlight : h > 0.3 ? mantleMid : curPal.accent;
          }
          const sz = 3.8 + h * 2.2;
          g.fillStyle(cellColor, bodyAlpha * 0.88);
          g.fillRect(p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
          if (h > 0.78) {
            g.fillStyle(curPal.papillae, bodyAlpha * 0.92);
            g.fillCircle(p.x, p.y, 1.8);
          }
        }
      }
      if (this.shiftProgress < 1) {
        const waveR = this.mantleRadius * 0.5 + this.shiftProgress * 68;
        g.lineStyle(3.5, curPal.highlight, (1 - this.shiftProgress) * 0.9);
        g.strokeCircle(this.x, this.y, waveR);
      }
      const leftEye = toWorld(12, -10);
      const rightEye = toWorld(12, 10);
      for (const eye of [leftEye, rightEye]) {
        g.fillStyle(curPal.outline, bodyAlpha);
        g.fillCircle(eye.x, eye.y, 6.2);
        g.fillStyle(16774338, bodyAlpha);
        g.fillCircle(eye.x, eye.y, 4.6);
        const px1 = eye.x + Math.cos(this.facingAngle) * -2.2 - Math.sin(this.facingAngle) * 0;
        const py1 = eye.y + Math.sin(this.facingAngle) * -2.2 + Math.cos(this.facingAngle) * 0;
        const px2 = eye.x + Math.cos(this.facingAngle) * 2.6;
        const py2 = eye.y + Math.sin(this.facingAngle) * 2.6;
        g.lineStyle(2.4, 728873, bodyAlpha);
        g.beginPath();
        g.moveTo(px1, py1);
        g.lineTo(px2, py2);
        g.strokePath();
        g.fillStyle(16777215, bodyAlpha);
        g.fillCircle(eye.x + 1.2, eye.y - 1.4, 1.3);
      }
    }
    destroy() {
      this.graphics.destroy();
    }
  };

  // src/hud.ts
  var HudController = class {
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    titleModal = document.getElementById("title-modal");
    resultModal = document.getElementById("result-modal");
    toastEl = document.getElementById("toast-banner");
    heartsRow = document.getElementById("hearts-row");
    stageEl = document.getElementById("hud-stage");
    pearlsEl = document.getElementById("hud-pearls");
    scoreEl = document.getElementById("hud-score");
    stealthDot = document.getElementById("stealth-dot");
    stealthText = document.getElementById("stealth-text");
    stealthBar = document.getElementById("stealth-bar-fill");
    dashBtn = document.getElementById("btn-dash");
    dashSub = document.getElementById("dash-sub");
    dashBar = document.getElementById("dash-bar");
    inkBtn = document.getElementById("btn-ink");
    inkSub = document.getElementById("ink-sub");
    inkBar = document.getElementById("ink-bar");
    muteBtn = document.getElementById("btn-mute");
    resultBadge = document.getElementById("result-badge");
    resultTitle = document.getElementById("result-title");
    resultDesc = document.getElementById("result-desc");
    resScore = document.getElementById("res-score");
    resPearls = document.getElementById("res-pearls");
    resStage = document.getElementById("res-stage");
    resActionBtn = document.getElementById("btn-result-action");
    swatchButtons;
    toastTimeout = null;
    lastLives = -1;
    lastMaxLives = -1;
    constructor(callbacks) {
      this.swatchButtons = document.querySelectorAll(".swatch-btn");
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (isTouch) {
        const ctrlMove = document.getElementById("ctrl-move");
        const ctrlCamo = document.getElementById("ctrl-camo");
        const ctrlAbil = document.getElementById("ctrl-abil");
        if (ctrlMove) ctrlMove.textContent = "Drag anywhere to swim; 8 arms auto-reach locks, jars & anchor rocks";
        if (ctrlCamo) ctrlCamo.textContent = "Tap SHIFT to auto-match terrain, or tap any coral swatch below";
        if (ctrlAbil) ctrlAbil.textContent = "Tap JET DASH to burst away; tap INK STRIKE to blind pursuing eels";
      }
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onStart();
      });
      this.titleModal.addEventListener("click", (e) => {
        if (e.target === this.titleModal) {
          callbacks.onStart();
        }
      });
      this.resActionBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onNextOrRestart();
      });
      document.getElementById("btn-restart-hud").addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onRestartLevel();
      });
      this.muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const muted = callbacks.onToggleMute();
        this.muteBtn.textContent = muted ? "MUTE" : "SFX";
      });
      this.swatchButtons.forEach((btn) => {
        btn.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          const camo = btn.dataset.camo;
          if (camo) callbacks.onSelectCamo(camo);
        });
      });
      document.getElementById("btn-auto-camo").addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        callbacks.onAutoCamo();
      });
      this.dashBtn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        callbacks.onDash();
      });
      this.inkBtn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        callbacks.onInk();
      });
    }
    showToast(message, durationMs = 2100) {
      this.toastEl.textContent = message;
      this.toastEl.classList.add("show");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastEl.classList.remove("show");
        this.toastTimeout = null;
      }, durationMs);
    }
    sync(state, dashMaxCd, inkMaxCd) {
      const inGame = state.screen === "playing";
      this.hudTop.classList.toggle("hidden", !inGame);
      this.hudBottom.classList.toggle("hidden", !inGame);
      this.titleModal.classList.toggle("hidden", state.screen !== "title");
      const showResult = state.screen === "stageclear" || state.screen === "gameover" || state.screen === "victory";
      this.resultModal.classList.toggle("hidden", !showResult);
      if (showResult) {
        this.resScore.textContent = String(state.score);
        this.resPearls.textContent = `${state.pearlsCollected} / ${state.pearlsTotal}`;
        this.resStage.textContent = `${state.levelIndex + 1} / ${state.totalLevels}`;
        if (state.screen === "stageclear") {
          this.resultBadge.textContent = `REEF ${state.levelIndex + 1} CLEARED`;
          this.resultTitle.innerHTML = "SANCTUARY <span>REACHED</span>";
          this.resultDesc.textContent = "Your eight arms cracked every lock and slipped past the moray eels. Deeper currents await!";
          this.resActionBtn.textContent = "NEXT REEF";
        } else if (state.screen === "victory") {
          this.resultBadge.textContent = "ALL REEFS MASTERED";
          this.resultTitle.innerHTML = "REEF <span>MASTER</span>";
          this.resultDesc.textContent = "Every sunken pearl is yours! Your nine-brain camouflage and ink tactics outsmarted the entire reef.";
          this.resActionBtn.textContent = "PLAY AGAIN";
        } else {
          this.resultBadge.textContent = "CAUGHT IN THE REEF";
          this.resultTitle.innerHTML = "OUT OF <span>HEARTS</span>";
          this.resultDesc.textContent = "Match the coral patch beneath you, anchor against strong currents, and deploy Ink Strike when eels lunge!";
          this.resActionBtn.textContent = "TRY AGAIN";
        }
      }
      if (!inGame) return;
      if (state.lives !== this.lastLives || state.maxLives !== this.lastMaxLives) {
        this.lastLives = state.lives;
        this.lastMaxLives = state.maxLives;
        let html = "";
        for (let i = 0; i < state.maxLives; i++) {
          html += `<span class="heart ${i < state.lives ? "" : "empty"}">\u2764\uFE0F</span>`;
        }
        this.heartsRow.innerHTML = html;
      }
      this.stageEl.textContent = `REEF ${state.levelIndex + 1}/${state.totalLevels}`;
      this.pearlsEl.textContent = state.exitUnlocked ? "EXIT OPEN!" : `${state.pearlsCollected} / ${state.pearlsTotal}`;
      this.scoreEl.textContent = String(state.score);
      const terrainLabel = CAMO_PALETTES[state.underfootTerrain].label;
      this.stealthBar.style.width = `${Math.round(state.stealthDetection * 100)}%`;
      this.stealthDot.classList.remove("exposed", "alert");
      if (state.eelsAlerted > 0 || state.stealthDetection >= 0.85) {
        this.stealthDot.classList.add("alert");
        this.stealthText.textContent = "SPOTTED! EVADE!";
      } else if (state.isCamoMatched) {
        this.stealthText.textContent = `HIDDEN \u2022 ${terrainLabel}`;
      } else {
        this.stealthDot.classList.add("exposed");
        this.stealthText.textContent = `EXPOSED \u2022 ${terrainLabel}`;
      }
      this.swatchButtons.forEach((btn) => {
        const c = btn.dataset.camo;
        btn.classList.toggle("active", c === state.camo);
        btn.classList.toggle("suggested", c === state.underfootTerrain && c !== state.camo);
      });
      const dashReady = state.dashCooldown <= 0.01;
      this.dashBtn.classList.toggle("ready-dash", dashReady);
      this.dashBtn.classList.toggle("cooling", !dashReady);
      this.dashSub.textContent = dashReady ? "READY" : `${state.dashCooldown.toFixed(1)}s`;
      this.dashBar.style.transform = `scaleX(${Math.max(0, 1 - state.dashCooldown / dashMaxCd)})`;
      const inkReady = state.inkCooldown <= 0.01;
      this.inkBtn.classList.toggle("ready-ink", inkReady);
      this.inkBtn.classList.toggle("cooling", !inkReady);
      this.inkSub.textContent = inkReady ? "READY" : `${state.inkCooldown.toFixed(1)}s`;
      this.inkBar.style.transform = `scaleX(${Math.max(0, 1 - state.inkCooldown / inkMaxCd)})`;
    }
  };

  // src/scenes/ReefScene.ts
  var DASH_COOLDOWN = 2.4;
  var DASH_DURATION = 0.28;
  var INK_COOLDOWN = 5.2;
  var INK_DURATION = 4.6;
  var MAX_LIVES = 3;
  var ReefScene = class extends import_phaser.default.Scene {
    audio;
    audioLoaded = false;
    bgmStarted = false;
    hud;
    screen = "title";
    levelIndex = 0;
    level = LEVELS[0];
    score = 0;
    lives = MAX_LIVES;
    stealthDetection = 0;
    dashCooldown = 0;
    inkCooldown = 0;
    simTime = 0;
    paused = false;
    // World layers
    seabed;
    currentGfx;
    visionGfx;
    inkGfx;
    fxGfx;
    exitSprite;
    exitLabel;
    // Entities
    octopus;
    patches = [];
    anchors = [];
    tasks = [];
    scorpions = [];
    eels = [];
    inkClouds = [];
    bubbles = [];
    // Input
    cursors;
    keys;
    dragActive = false;
    dragWorldX = 0;
    dragWorldY = 0;
    prevGamepadButtons = { a: false, b: false, x: false };
    resizeHandler;
    constructor() {
      super({ key: "ReefScene" });
    }
    preload() {
      this.load.image("seabed", "assets/backgrounds/reef_seabed.png");
      this.load.image("brain_coral", "assets/sprites/brain_coral.png");
      this.load.image("staghorn_coral", "assets/sprites/staghorn_coral.png");
      this.load.image("kelp_patch", "assets/sprites/kelp_patch.png");
      this.load.image("anchor_rock", "assets/sprites/anchor_rock.png");
      this.load.image("moray_eel", "assets/sprites/moray_eel.png");
      this.load.image("scorpionfish", "assets/sprites/scorpionfish.png");
      this.load.image("sunken_chest", "assets/sprites/sunken_chest.png");
      this.load.image("glass_jar", "assets/sprites/glass_jar.png");
      this.load.image("reef_portal", "assets/sprites/reef_portal.png");
    }
    create() {
      this.paused = false;
      this.screen = "title";
      this.levelIndex = 0;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.stealthDetection = 0;
      this.dashCooldown = 0;
      this.inkCooldown = 0;
      this.dragActive = false;
      this.dragWorldX = 0;
      this.dragWorldY = 0;
      if (!this.audio) {
        this.audio = createAudio({
          bgmVolume: 0.42,
          sfxVolume: 0.72,
          muteStorageKey: "eight_arm_reef_shift_mute",
          defaultSfxMinGapMs: 45
        });
        this.audio.load({
          bgm: "assets/audio/reef_ambient.mp3",
          camo: "assets/audio/sfx_camo.wav",
          dash: "assets/audio/sfx_dash.wav",
          ink: "assets/audio/sfx_ink.wav",
          tick: "assets/audio/sfx_lock_tick.wav",
          done: "assets/audio/sfx_task_done.wav",
          alert: "assets/audio/sfx_eel_alert.wav",
          hurt: "assets/audio/sfx_hurt.wav",
          victory: "assets/audio/sfx_victory.wav",
          click: "assets/audio/sfx_click.wav"
        }).then(() => {
          this.audioLoaded = true;
          if (this.screen === "playing" && !this.bgmStarted) {
            this.startBgm();
          }
        }).catch(() => {
        });
      }
      const seabedTex = this.textures.get("seabed");
      const glTex = seabedTex?.source?.[0]?.glTexture;
      if (glTex) {
        glTex.wrapS = import_phaser.default.Textures.WrapMode.REPEAT;
        glTex.wrapT = import_phaser.default.Textures.WrapMode.REPEAT;
      }
      if (!this.hud) {
        this.hud = new HudController({
          onStart: () => this.startGame(),
          onNextOrRestart: () => this.handleResultAction(),
          onRestartLevel: () => {
            this.playSfx("click");
            this.loadLevel(this.levelIndex, false);
          },
          onSelectCamo: (camo) => this.selectCamo(camo),
          onAutoCamo: () => this.autoMatchCamo(),
          onDash: () => this.triggerDash(),
          onInk: () => this.triggerInk(),
          onToggleMute: () => {
            this.unlockAudio();
            return this.audio.toggleMute();
          }
        });
      }
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          SHIFT: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT),
          E: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          ONE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ONE),
          TWO: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.TWO),
          THREE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.THREE),
          FOUR: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.FOUR)
        };
        const enterKey = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
        enterKey.on("down", () => {
          if (this.screen === "title") this.startGame();
          else if (this.screen !== "playing") this.handleResultAction();
        });
        this.keys.SPACE.on("down", () => {
          if (this.screen === "title") this.startGame();
          else if (this.screen === "playing") this.autoMatchCamo();
          else this.handleResultAction();
        });
        this.keys.SHIFT.on("down", () => {
          if (this.screen === "playing") this.triggerDash();
        });
        this.keys.E.on("down", () => {
          if (this.screen === "playing") this.triggerInk();
        });
        this.keys.ONE.on("down", () => {
          if (this.screen === "playing") this.selectCamo("sand");
        });
        this.keys.TWO.on("down", () => {
          if (this.screen === "playing") this.selectCamo("brain");
        });
        this.keys.THREE.on("down", () => {
          if (this.screen === "playing") this.selectCamo("staghorn");
        });
        this.keys.FOUR.on("down", () => {
          if (this.screen === "playing") this.selectCamo("kelp");
        });
      }
      this.input.mouse?.disableContextMenu();
      this.input.on("pointerdown", (pointer) => {
        this.unlockAudio();
        if (this.screen !== "playing") return;
        if (pointer.rightButtonDown()) {
          this.triggerInk();
          return;
        }
        this.dragActive = true;
        this.dragWorldX = pointer.worldX;
        this.dragWorldY = pointer.worldY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.dragActive || !pointer.isDown) return;
        this.dragWorldX = pointer.worldX;
        this.dragWorldY = pointer.worldY;
      });
      this.input.on("pointerup", () => {
        this.dragActive = false;
      });
      this.loadLevel(0, true);
      this.screen = "title";
      this.resizeHandler = () => this.applyResponsiveLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.applyResponsiveLayout();
      const handle = {
        state: this.buildSnapshot(),
        sim: (seconds) => this.stepDeterministic(seconds),
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => this.startGame(),
        setCamo: (camo) => this.selectCamo(camo),
        triggerDash: () => this.triggerDash(),
        triggerInk: () => this.triggerInk(),
        jumpToLevel: (idx) => {
          const clamped = Math.max(0, Math.min(LEVELS.length - 1, idx));
          this.levelIndex = clamped;
          this.screen = "playing";
          this.loadLevel(clamped, false);
        }
      };
      window.game = handle;
      this.hud.sync(handle.state, DASH_COOLDOWN, INK_COOLDOWN);
    }
    unlockAudio() {
      this.audio?.unlock();
      if (this.audioLoaded && !this.bgmStarted && this.screen === "playing") {
        this.startBgm();
      }
    }
    startBgm() {
      if (this.bgmStarted || !this.audioLoaded) return;
      this.bgmStarted = true;
      this.audio.playBgm("bgm", { loop: true, volume: 0.4, fadeMs: 600 });
    }
    playSfx(key, opts) {
      if (!this.audioLoaded) return;
      this.audio.playSfx(key, opts);
    }
    startGame() {
      this.unlockAudio();
      this.playSfx("click");
      this.levelIndex = 0;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.screen = "playing";
      this.startBgm();
      this.loadLevel(0, false);
      this.hud.showToast(`REEF 1: ${this.level.name.toUpperCase()} \u2014 Match coral & collect pearls!`, 2800);
    }
    handleResultAction() {
      this.unlockAudio();
      this.playSfx("click");
      if (this.screen === "stageclear") {
        this.levelIndex = Math.min(LEVELS.length - 1, this.levelIndex + 1);
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        this.screen = "playing";
        this.loadLevel(this.levelIndex, false);
        this.hud.showToast(`REEF ${this.levelIndex + 1}: ${this.level.name.toUpperCase()}`, 2500);
      } else {
        this.startGame();
      }
    }
    clearLevelObjects() {
      this.seabed?.destroy();
      this.currentGfx?.destroy();
      this.visionGfx?.destroy();
      this.inkGfx?.destroy();
      this.fxGfx?.destroy();
      this.exitSprite?.destroy();
      this.exitLabel?.destroy();
      this.octopus?.destroy();
      for (const p of this.patches) p.sprite.destroy();
      for (const a of this.anchors) a.sprite.destroy();
      for (const t of this.tasks) t.sprite.destroy();
      for (const s of this.scorpions) s.sprite.destroy();
      for (const e of this.eels) {
        e.sprite.destroy();
        e.stunIcon.destroy();
      }
      this.patches = [];
      this.anchors = [];
      this.tasks = [];
      this.scorpions = [];
      this.eels = [];
      this.inkClouds = [];
      this.bubbles = [];
    }
    loadLevel(index, isTitlePreview) {
      this.clearLevelObjects();
      this.levelIndex = index;
      this.level = LEVELS[index];
      this.stealthDetection = 0;
      this.dashCooldown = 0;
      this.inkCooldown = 0;
      this.dragActive = false;
      const { width, height } = this.level;
      this.seabed = this.add.tileSprite(width / 2, height / 2, width, height, "seabed").setDepth(0);
      this.currentGfx = this.add.graphics().setDepth(4);
      for (let i = 0; i < this.level.patches.length; i++) {
        const def = this.level.patches[i];
        const texKey = def.type === "brain" ? "brain_coral" : def.type === "staghorn" ? "staghorn_coral" : "kelp_patch";
        const baseScale = def.radius * 2.05 / 256;
        const sprite = this.add.image(def.x, def.y, texKey).setScale(baseScale).setRotation(def.rotation ?? 0).setDepth(8);
        this.patches.push({
          type: def.type,
          x: def.x,
          y: def.y,
          radius: def.radius,
          sprite,
          baseScale,
          phase: i * 1.3
        });
      }
      for (let i = 0; i < this.level.anchorRocks.length; i++) {
        const def = this.level.anchorRocks[i];
        const sprite = this.add.image(def.x, def.y, "anchor_rock").setScale(def.radius * 2.15 / 256).setDepth(12);
        this.anchors.push({
          id: `anchor_${i}`,
          x: def.x,
          y: def.y,
          radius: def.radius,
          sprite
        });
      }
      this.exitSprite = this.add.image(this.level.exit.x, this.level.exit.y, "reef_portal").setScale(0.62).setAlpha(0.55).setDepth(14);
      this.exitLabel = this.add.text(this.level.exit.x, this.level.exit.y - 82, "SANCTUARY (LOCKED)", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#9fd8e3",
        stroke: "#04202c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(35);
      for (const def of this.level.tasks) {
        const texKey = def.kind === "jar" ? "glass_jar" : "sunken_chest";
        const sprite = this.add.image(def.x, def.y, texKey).setScale(def.kind === "jar" ? 0.3 : 0.34).setDepth(16);
        this.tasks.push({
          id: def.id,
          kind: def.kind,
          x: def.x,
          y: def.y,
          duration: def.duration,
          progress: 0,
          completed: false,
          label: def.label,
          sprite,
          tickAccum: 0
        });
      }
      for (let i = 0; i < this.level.scorpionfish.length; i++) {
        const def = this.level.scorpionfish[i];
        const sprite = this.add.image(def.x, def.y, "scorpionfish").setScale(0.36).setRotation(def.angle).setDepth(18);
        this.scorpions.push({
          x: def.x,
          y: def.y,
          angle: def.angle,
          radius: 34,
          sprite,
          phase: i * 1.9
        });
      }
      this.visionGfx = this.add.graphics().setDepth(20);
      for (let i = 0; i < this.level.eels.length; i++) {
        const def = this.level.eels[i];
        const start = def.waypoints[0];
        const next = def.waypoints[1] ?? start;
        const angle = Math.atan2(next.y - start.y, next.x - start.x);
        const sprite = this.add.image(start.x, start.y, "moray_eel").setScale(0.42).setRotation(angle).setDepth(26);
        const stunIcon = this.add.text(start.x, start.y - 34, "BLINDED!", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "14px",
          color: "#e5b8ff",
          stroke: "#1c0829",
          strokeThickness: 4
        }).setOrigin(0.5).setVisible(false).setDepth(42);
        this.eels.push({
          x: start.x,
          y: start.y,
          angle,
          waypoints: def.waypoints,
          wpIndex: 1 % def.waypoints.length,
          baseSpeed: def.speed,
          visionRange: def.visionRange,
          visionHalfAngle: def.visionHalfAngle,
          state: "patrol",
          alertTimer: 0,
          stunTimer: 0,
          lungeCooldown: 0,
          swimPhase: i * 2.1,
          sprite,
          stunIcon
        });
      }
      const startX = isTitlePreview ? width * 0.45 : this.level.spawn.x;
      const startY = isTitlePreview ? height * 0.5 : this.level.spawn.y;
      this.octopus = new OctopusEntity(this, startX, startY);
      this.octopus.camo = this.getTerrainAt(startX, startY);
      this.inkGfx = this.add.graphics().setDepth(34);
      this.fxGfx = this.add.graphics().setDepth(38);
      this.cameras.main.setBounds(0, 0, width, height);
      this.cameras.main.centerOn(startX, startY);
      this.applyResponsiveLayout();
    }
    applyResponsiveLayout() {
      const cam = this.cameras?.main;
      if (!cam) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const zoomX = w / 1060;
      const zoomY = h / 680;
      const zoom = import_phaser.default.Math.Clamp(Math.min(zoomX, zoomY), 0.58, 1.15);
      cam.setZoom(zoom);
    }
    selectCamo(camo) {
      if (this.screen !== "playing" || !this.octopus) return;
      this.unlockAudio();
      const changed = this.octopus.shiftCamo(camo);
      if (changed) {
        this.playSfx("camo", { volume: 0.72, jitter: 0.08 });
        this.spawnBubbles(this.octopus.x, this.octopus.y, 8, CAMO_PALETTES[camo].highlight);
      }
    }
    autoMatchCamo() {
      if (this.screen !== "playing" || !this.octopus) return;
      const underfoot = this.getTerrainAt(this.octopus.x, this.octopus.y);
      if (underfoot !== this.octopus.camo) {
        this.selectCamo(underfoot);
      } else {
        this.octopus.shiftProgress = 0;
        this.playSfx("camo", { volume: 0.45, jitter: 0.1 });
      }
    }
    triggerDash() {
      if (this.screen !== "playing" || !this.octopus || this.dashCooldown > 0) return;
      this.unlockAudio();
      this.dashCooldown = DASH_COOLDOWN;
      this.octopus.dashTimer = DASH_DURATION;
      const dir = this.octopus.facingAngle;
      this.octopus.vx = Math.cos(dir) * 560;
      this.octopus.vy = Math.sin(dir) * 560;
      this.playSfx("dash", { volume: 0.85, jitter: 0.06 });
      this.spawnBubbles(
        this.octopus.x - Math.cos(dir) * 20,
        this.octopus.y - Math.sin(dir) * 20,
        14,
        10221311
      );
      navigator.vibrate?.(15);
    }
    triggerInk() {
      if (this.screen !== "playing" || !this.octopus || this.inkCooldown > 0) return;
      this.unlockAudio();
      this.inkCooldown = INK_COOLDOWN;
      const blobs = [];
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 + i % 2 * 0.3;
        const dist = i === 0 ? 0 : 22 + i % 3 * 18;
        blobs.push({
          ox: Math.cos(a) * dist,
          oy: Math.sin(a) * dist,
          r: i === 0 ? 58 : 34 + i % 3 * 12
        });
      }
      this.inkClouds.push({
        x: this.octopus.x,
        y: this.octopus.y,
        radius: 26,
        maxRadius: 132,
        life: INK_DURATION,
        maxLife: INK_DURATION,
        blobs
      });
      this.octopus.vx += Math.cos(this.octopus.facingAngle) * 165;
      this.octopus.vy += Math.sin(this.octopus.facingAngle) * 165;
      this.playSfx("ink", { volume: 0.9, jitter: 0.05 });
      this.cameras.main.shake(120, 4e-3);
      navigator.vibrate?.(22);
    }
    getTerrainAt(x, y) {
      for (let i = this.patches.length - 1; i >= 0; i--) {
        const p = this.patches[i];
        if (Math.hypot(x - p.x, y - p.y) <= p.radius * 0.94) {
          return p.type;
        }
      }
      return "sand";
    }
    spawnBubbles(x, y, count, color = 12122367) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 85;
        this.bubbles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 18,
          r: 2.5 + Math.random() * 4.5,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          color
        });
      }
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepDeterministic(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    stepSimulation(dt) {
      this.simTime += dt;
      for (const p of this.patches) {
        const sway = 1 + Math.sin(this.simTime * 1.6 + p.phase) * 0.025;
        p.sprite.setScale(p.baseScale * sway);
      }
      for (const s of this.scorpions) {
        const breathe = 0.36 * (1 + Math.sin(this.simTime * 2.8 + s.phase) * 0.035);
        s.sprite.setScale(breathe);
      }
      if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
      if (this.inkCooldown > 0) this.inkCooldown = Math.max(0, this.inkCooldown - dt);
      if (this.screen === "title") {
        this.stepTitleAutopilot(dt);
      } else if (this.screen === "playing") {
        this.stepPlayer(dt);
        this.stepTasks(dt);
        this.stepHazardsAndExit(dt);
      }
      this.stepInkClouds(dt);
      this.stepEels(dt);
      this.stepBubbles(dt);
      const cam = this.cameras.main;
      const targetX = this.octopus.x;
      const targetY = this.octopus.y;
      cam.scrollX += (targetX - cam.width / 2 - cam.scrollX) * Math.min(1, dt * 6);
      cam.scrollY += (targetY - cam.height / 2 - cam.scrollY) * Math.min(1, dt * 6);
      this.renderCurrents();
      this.renderEelVisions();
      this.renderInkClouds();
      this.renderTasksAndFX();
      const underfoot = this.getTerrainAt(this.octopus.x, this.octopus.y);
      const isMatched = this.octopus.camo === underfoot;
      const speed = Math.hypot(this.octopus.vx, this.octopus.vy);
      const stealthBoost = isMatched && speed < 65 ? 1 : 0;
      this.octopus.render(isMatched, stealthBoost);
      const snapshot = this.buildSnapshot();
      if (window.game) {
        window.game.state = snapshot;
      }
      this.hud.sync(snapshot, DASH_COOLDOWN, INK_COOLDOWN);
    }
    stepTitleAutopilot(dt) {
      const cx = this.level.width * 0.48;
      const cy = this.level.height * 0.5;
      const tx = cx + Math.cos(this.simTime * 0.42) * 280;
      const ty = cy + Math.sin(this.simTime * 0.84) * 165;
      this.octopus.vx = (tx - this.octopus.x) * 2.2;
      this.octopus.vy = (ty - this.octopus.y) * 2.2;
      this.octopus.x += this.octopus.vx * dt;
      this.octopus.y += this.octopus.vy * dt;
      const underfoot = this.getTerrainAt(this.octopus.x, this.octopus.y);
      if (underfoot !== this.octopus.camo) {
        this.octopus.shiftCamo(underfoot);
      }
      this.octopus.assignArmTasks(this.anchors, [], this.patches);
      this.octopus.update(dt);
    }
    stepPlayer(dt) {
      let moveX = 0;
      let moveY = 0;
      if (this.cursors?.left.isDown || this.keys?.A.isDown) moveX -= 1;
      if (this.cursors?.right.isDown || this.keys?.D.isDown) moveX += 1;
      if (this.cursors?.up.isDown || this.keys?.W.isDown) moveY -= 1;
      if (this.cursors?.down.isDown || this.keys?.S.isDown) moveY += 1;
      const pads = navigator.getGamepads?.();
      const pad = pads?.[0];
      if (pad) {
        const gx = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
        const gy = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
        if (gx !== 0 || gy !== 0) {
          moveX = gx;
          moveY = gy;
        }
        const btnA = Boolean(pad.buttons[0]?.pressed);
        const btnB = Boolean(pad.buttons[1]?.pressed || pad.buttons[5]?.pressed);
        const btnX = Boolean(pad.buttons[2]?.pressed || pad.buttons[4]?.pressed);
        if (btnA && !this.prevGamepadButtons.a) this.autoMatchCamo();
        if (btnB && !this.prevGamepadButtons.b) this.triggerDash();
        if (btnX && !this.prevGamepadButtons.x) this.triggerInk();
        this.prevGamepadButtons = { a: btnA, b: btnB, x: btnX };
      }
      if (this.dragActive && moveX === 0 && moveY === 0) {
        const dx = this.dragWorldX - this.octopus.x;
        const dy = this.dragWorldY - this.octopus.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const mag = Math.min(1, dist / 65);
          moveX = dx / dist * mag;
          moveY = dy / dist * mag;
        }
      }
      const inputLen = Math.hypot(moveX, moveY);
      if (inputLen > 1) {
        moveX /= inputLen;
        moveY /= inputLen;
      }
      const maxSpeed = 232;
      if (this.octopus.dashTimer <= 0) {
        const targetVx = moveX * maxSpeed;
        const targetVy = moveY * maxSpeed;
        const accel = inputLen > 0.05 ? 9.5 : 7.5;
        this.octopus.vx += (targetVx - this.octopus.vx) * Math.min(1, dt * accel);
        this.octopus.vy += (targetVy - this.octopus.vy) * Math.min(1, dt * accel);
      } else {
        if (Math.random() < 0.65) {
          this.spawnBubbles(this.octopus.x, this.octopus.y, 1, 10286847);
        }
      }
      let curVx = 0;
      let curVy = 0;
      for (const c of this.level.currents) {
        if (this.octopus.x >= c.x && this.octopus.x <= c.x + c.width && this.octopus.y >= c.y && this.octopus.y <= c.y + c.height) {
          curVx += c.vx;
          curVy += c.vy;
        }
      }
      const anchorResist = this.octopus.isAnchored ? 0.12 : 1;
      this.octopus.x += (this.octopus.vx + curVx * anchorResist) * dt;
      this.octopus.y += (this.octopus.vy + curVy * anchorResist) * dt;
      for (const rock of this.anchors) {
        const dx = this.octopus.x - rock.x;
        const dy = this.octopus.y - rock.y;
        const dist = Math.hypot(dx, dy) || 1e-3;
        const minDist = rock.radius * 0.72 + this.octopus.mantleRadius;
        if (dist < minDist) {
          this.octopus.x = rock.x + dx / dist * minDist;
          this.octopus.y = rock.y + dy / dist * minDist;
        }
      }
      const padBound = 46;
      this.octopus.x = import_phaser.default.Math.Clamp(this.octopus.x, padBound, this.level.width - padBound);
      this.octopus.y = import_phaser.default.Math.Clamp(this.octopus.y, padBound, this.level.height - padBound);
      const activeUnfinished = this.tasks.filter((t) => !t.completed).map((t) => ({ id: t.id, x: t.x, y: t.y, radius: 34, kind: t.kind }));
      this.octopus.assignArmTasks(this.anchors, activeUnfinished, this.patches);
      this.octopus.update(dt);
    }
    stepTasks(dt) {
      let allDone = true;
      for (const task of this.tasks) {
        if (task.completed) continue;
        allDone = false;
        const armsOnTask = this.octopus.activeTaskArmCounts.get(task.id) ?? 0;
        if (armsOnTask > 0) {
          const rate = 0.75 + armsOnTask * 0.35;
          task.progress = Math.min(task.duration, task.progress + dt * rate);
          task.tickAccum += dt * rate;
          if (task.kind === "jar") {
            task.sprite.rotation += dt * 2.6;
          } else {
            task.sprite.x = task.x + Math.sin(this.simTime * 32) * 1.8;
          }
          if (task.tickAccum >= 0.42) {
            task.tickAccum = 0;
            this.playSfx("tick", { volume: 0.5, jitter: 0.14 });
          }
          if (task.progress >= task.duration) {
            task.completed = true;
            task.sprite.x = task.x;
            task.sprite.setAlpha(0.38).setTint(7340009);
            this.score += task.kind === "chest" ? 350 : 250;
            this.playSfx("done", { volume: 0.85 });
            this.spawnBubbles(task.x, task.y, 18, 16765286);
            navigator.vibrate?.(20);
            const remaining = this.tasks.filter((t) => !t.completed).length;
            if (remaining === 0) {
              this.hud.showToast("ALL PEARLS COLLECTED! SWIM TO THE REEF SANCTUARY!", 3200);
            } else {
              this.hud.showToast(
                `${task.kind === "jar" ? "PEARL JAR OPENED!" : "SUNKEN LOCK PICKED!"} (${remaining} left)`,
                2e3
              );
            }
          }
        } else {
          task.sprite.x = task.x;
        }
      }
      const exitUnlocked = this.tasks.every((t) => t.completed);
      if (exitUnlocked) {
        this.exitSprite.setAlpha(1);
        this.exitSprite.rotation += dt * 0.7;
        this.exitLabel.setText("SANCTUARY OPEN!").setColor("#52f2e0");
      } else if (!allDone) {
        const doneCount = this.tasks.filter((t) => t.completed).length;
        this.exitLabel.setText(`SANCTUARY (${doneCount}/${this.tasks.length} PEARLS)`);
      }
    }
    stepHazardsAndExit(dt) {
      if (this.octopus.invulnTimer <= 0) {
        for (const s of this.scorpions) {
          const d = Math.hypot(this.octopus.x - s.x, this.octopus.y - s.y);
          if (d < s.radius + this.octopus.mantleRadius * 0.72) {
            this.damagePlayer(s.x, s.y, "STUNG BY A SCORPIONFISH!");
            break;
          }
        }
      }
      const exitUnlocked = this.tasks.every((t) => t.completed);
      if (exitUnlocked) {
        const distExit = Math.hypot(
          this.octopus.x - this.level.exit.x,
          this.octopus.y - this.level.exit.y
        );
        if (distExit < 64) {
          this.score += 500 + this.lives * 150;
          this.playSfx("victory", { volume: 0.9 });
          this.spawnBubbles(this.level.exit.x, this.level.exit.y, 24, 5436128);
          if (this.levelIndex + 1 < LEVELS.length) {
            this.screen = "stageclear";
          } else {
            this.screen = "victory";
          }
        }
      }
      void dt;
    }
    damagePlayer(fromX, fromY, reason) {
      if (this.octopus.invulnTimer > 0 || this.screen !== "playing") return;
      this.lives = Math.max(0, this.lives - 1);
      this.octopus.invulnTimer = 1.6;
      this.octopus.hurtFlashTimer = 0.85;
      const ang = Math.atan2(this.octopus.y - fromY, this.octopus.x - fromX);
      this.octopus.vx = Math.cos(ang) * 320;
      this.octopus.vy = Math.sin(ang) * 320;
      this.playSfx("hurt", { volume: 0.9 });
      this.cameras.main.shake(180, 8e-3);
      this.spawnBubbles(this.octopus.x, this.octopus.y, 12, 16735631);
      navigator.vibrate?.(40);
      if (this.lives <= 0) {
        this.screen = "gameover";
      } else {
        this.hud.showToast(reason, 1800);
      }
    }
    stepInkClouds(dt) {
      for (let i = this.inkClouds.length - 1; i >= 0; i--) {
        const cloud = this.inkClouds[i];
        cloud.life -= dt;
        cloud.radius += (cloud.maxRadius - cloud.radius) * Math.min(1, dt * 6.5);
        if (cloud.life <= 0) {
          this.inkClouds.splice(i, 1);
        }
      }
    }
    stepEels(dt) {
      const underfoot = this.getTerrainAt(this.octopus.x, this.octopus.y);
      const isMatched = this.octopus.camo === underfoot;
      const playerSpeed = Math.hypot(this.octopus.vx, this.octopus.vy);
      let anySeeing = false;
      for (const eel of this.eels) {
        eel.swimPhase += dt * (eel.state === "alert" ? 9.5 : 5.2);
        if (eel.lungeCooldown > 0) eel.lungeCooldown = Math.max(0, eel.lungeCooldown - dt);
        for (const cloud of this.inkClouds) {
          if (Math.hypot(eel.x - cloud.x, eel.y - cloud.y) < cloud.radius + 26) {
            if (eel.state !== "stunned") {
              this.score += 120;
              this.hud.showToast("MORAY EEL BLINDED BY INK!", 1600);
            }
            eel.state = "stunned";
            eel.stunTimer = 4;
            eel.alertTimer = 0;
          }
        }
        if (eel.state === "stunned") {
          eel.stunTimer -= dt;
          eel.angle += dt * 3.8;
          eel.sprite.setTint(10980346);
          eel.stunIcon.setVisible(true).setPosition(eel.x, eel.y - 36);
          if (eel.stunTimer <= 0) {
            eel.state = "patrol";
            eel.sprite.clearTint();
            eel.stunIcon.setVisible(false);
          }
          eel.sprite.setPosition(eel.x, eel.y).setRotation(eel.angle);
          continue;
        }
        eel.stunIcon.setVisible(false);
        eel.sprite.clearTint();
        if (this.screen === "playing") {
          const dx = this.octopus.x - eel.x;
          const dy = this.octopus.y - eel.y;
          const dist = Math.hypot(dx, dy);
          const angleToPlayer = Math.atan2(dy, dx);
          let angleDiff = angleToPlayer - eel.angle;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          const inCone = dist < eel.visionRange && Math.abs(angleDiff) < eel.visionHalfAngle;
          const tooClose = dist < 58 && (!isMatched || playerSpeed > 80);
          if (inCone || tooClose) {
            let detectRate = 0;
            if (!isMatched) {
              detectRate = 1.65 + (1 - dist / eel.visionRange) * 1.4;
            } else if (playerSpeed > 95) {
              detectRate = 0.72;
            } else if (tooClose) {
              detectRate = 0.9;
            }
            if (detectRate > 0) {
              anySeeing = true;
              this.stealthDetection = Math.min(1, this.stealthDetection + detectRate * dt);
              if (this.stealthDetection >= 0.95 && eel.state !== "alert") {
                eel.state = "alert";
                eel.alertTimer = 3.4;
                this.playSfx("alert", { volume: 0.85 });
                this.hud.showToast("SPOTTED! JET DASH OR INK STRIKE!", 1700);
              }
            }
          }
        }
        let targetX;
        let targetY;
        let speed = eel.baseSpeed;
        if (eel.state === "alert" && this.screen === "playing") {
          targetX = this.octopus.x;
          targetY = this.octopus.y;
          speed = eel.baseSpeed * 1.68;
          eel.alertTimer -= dt;
          const distPlayer = Math.hypot(this.octopus.x - eel.x, this.octopus.y - eel.y);
          if (isMatched && playerSpeed < 45 && distPlayer > 175) {
            eel.alertTimer -= dt * 1.8;
          }
          if (eel.alertTimer <= 0) {
            eel.state = "patrol";
          }
        } else {
          const wp = eel.waypoints[eel.wpIndex];
          targetX = wp.x;
          targetY = wp.y;
          if (Math.hypot(targetX - eel.x, targetY - eel.y) < 22) {
            eel.wpIndex = (eel.wpIndex + 1) % eel.waypoints.length;
          }
        }
        const desiredAngle = Math.atan2(targetY - eel.y, targetX - eel.x);
        let diff = desiredAngle - eel.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        eel.angle += diff * Math.min(1, dt * (eel.state === "alert" ? 7.5 : 4.2));
        eel.x += Math.cos(eel.angle) * speed * dt;
        eel.y += Math.sin(eel.angle) * speed * dt;
        const wobble = Math.sin(eel.swimPhase) * 0.08;
        eel.sprite.setPosition(eel.x, eel.y).setRotation(eel.angle + wobble);
        if (this.screen === "playing" && eel.state === "alert" && eel.lungeCooldown <= 0) {
          const biteDist = Math.hypot(this.octopus.x - eel.x, this.octopus.y - eel.y);
          if (biteDist < 48) {
            eel.lungeCooldown = 1.5;
            eel.state = "patrol";
            this.stealthDetection = 0.25;
            this.damagePlayer(eel.x, eel.y, "BITTEN BY A MORAY EEL!");
          }
        }
      }
      if (!anySeeing && this.stealthDetection > 0) {
        this.stealthDetection = Math.max(0, this.stealthDetection - dt * 0.42);
      }
    }
    stepBubbles(dt) {
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= 0.94;
        b.vy *= 0.94;
        b.life -= dt;
        if (b.life <= 0) this.bubbles.splice(i, 1);
      }
    }
    renderCurrents() {
      const g = this.currentGfx;
      g.clear();
      for (const c of this.level.currents) {
        g.fillStyle(4777471, 0.11);
        g.fillRoundedRect(c.x, c.y, c.width, c.height, 26);
        g.lineStyle(2, 7531744, 0.28);
        g.strokeRoundedRect(c.x, c.y, c.width, c.height, 26);
        const ang = Math.atan2(c.vy, c.vx);
        const speed = Math.hypot(c.vx, c.vy);
        const rows = 4;
        for (let r = 0; r < rows; r++) {
          const ry = c.y + (r + 0.5) / rows * c.height;
          const t = (this.simTime * (speed * 8e-3) + r * 0.37) % 1;
          const startX = c.vx >= 0 ? c.x + 18 + t * (c.width - 76) : c.x + c.width - 18 - t * (c.width - 76);
          const endX = startX + Math.cos(ang) * 44;
          const endY = ry + Math.sin(ang) * 44;
          g.lineStyle(3, 10221311, 0.55 * Math.sin(t * Math.PI));
          g.beginPath();
          g.moveTo(startX, ry);
          g.lineTo(endX, endY);
          g.strokePath();
        }
      }
    }
    renderEelVisions() {
      const g = this.visionGfx;
      g.clear();
      for (const eel of this.eels) {
        if (eel.state === "stunned") continue;
        const isAlert = eel.state === "alert";
        const fillCol = isAlert ? 16731482 : this.stealthDetection > 0.35 ? 16765286 : 7533272;
        const alpha = isAlert ? 0.28 : 0.17;
        const startA = eel.angle - eel.visionHalfAngle;
        const endA = eel.angle + eel.visionHalfAngle;
        g.fillStyle(fillCol, alpha);
        g.beginPath();
        g.moveTo(eel.x, eel.y);
        g.arc(eel.x, eel.y, eel.visionRange, startA, endA, false);
        g.closePath();
        g.fillPath();
        g.lineStyle(2, fillCol, isAlert ? 0.72 : 0.38);
        g.beginPath();
        g.moveTo(eel.x, eel.y);
        g.arc(eel.x, eel.y, eel.visionRange, startA, endA, false);
        g.closePath();
        g.strokePath();
      }
    }
    renderInkClouds() {
      const g = this.inkGfx;
      g.clear();
      for (const cloud of this.inkClouds) {
        const fade = Math.min(1, cloud.life / 1.2);
        const scale = cloud.radius / cloud.maxRadius;
        for (const blob of cloud.blobs) {
          g.fillStyle(1444905, 0.72 * fade);
          g.fillCircle(cloud.x + blob.ox * scale, cloud.y + blob.oy * scale, blob.r * scale);
        }
        g.lineStyle(2.5, 10316799, 0.45 * fade);
        g.strokeCircle(cloud.x, cloud.y, cloud.radius * 0.92);
      }
    }
    renderTasksAndFX() {
      const g = this.fxGfx;
      g.clear();
      for (const rock of this.anchors) {
        const d = Math.hypot(this.octopus.x - rock.x, this.octopus.y - rock.y);
        if (d < rock.radius + 112 && this.screen === "playing") {
          g.lineStyle(2.5, 5436128, 0.45 + Math.sin(this.simTime * 6) * 0.2);
          g.strokeCircle(rock.x, rock.y, rock.radius + 8);
        }
      }
      for (const task of this.tasks) {
        if (task.completed) continue;
        const pct = task.progress / task.duration;
        const activeArms = this.octopus.activeTaskArmCounts.get(task.id) ?? 0;
        const pulse = 42 + Math.sin(this.simTime * 4) * 4;
        g.lineStyle(2.5, 16765286, activeArms > 0 ? 0.9 : 0.48);
        g.strokeCircle(task.x, task.y, pulse);
        if (pct > 0 || activeArms > 0) {
          g.lineStyle(7, 336432, 0.85);
          g.strokeCircle(task.x, task.y, 48);
          g.lineStyle(5, 16765286, 1);
          g.beginPath();
          g.arc(
            task.x,
            task.y,
            48,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * Math.max(0.04, pct),
            false
          );
          g.strokePath();
        }
      }
      if (this.tasks.every((t) => t.completed)) {
        const r = 68 + Math.sin(this.simTime * 5) * 8;
        g.lineStyle(4, 5436128, 0.85);
        g.strokeCircle(this.level.exit.x, this.level.exit.y, r);
      }
      if (this.screen === "playing") {
        let targetX = this.level.exit.x;
        let targetY = this.level.exit.y;
        let pointerCol = 5436128;
        const unfinished = this.tasks.filter((t) => !t.completed);
        if (unfinished.length > 0) {
          let bestD = Infinity;
          for (const t of unfinished) {
            const d = Math.hypot(t.x - this.octopus.x, t.y - this.octopus.y);
            if (d < bestD) {
              bestD = d;
              targetX = t.x;
              targetY = t.y;
            }
          }
          pointerCol = 16765286;
        }
        const distToTarget = Math.hypot(targetX - this.octopus.x, targetY - this.octopus.y);
        if (distToTarget > 175) {
          const ang = Math.atan2(targetY - this.octopus.y, targetX - this.octopus.x);
          const r = 56;
          const tipX = this.octopus.x + Math.cos(ang) * (r + 10);
          const tipY = this.octopus.y + Math.sin(ang) * (r + 10);
          const leftX = this.octopus.x + Math.cos(ang - 0.16) * r;
          const leftY = this.octopus.y + Math.sin(ang - 0.16) * r;
          const rightX = this.octopus.x + Math.cos(ang + 0.16) * r;
          const rightY = this.octopus.y + Math.sin(ang + 0.16) * r;
          g.fillStyle(pointerCol, 0.85);
          g.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
          g.lineStyle(1.5, 270380, 0.9);
          g.strokeTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
        }
      }
      for (const b of this.bubbles) {
        const alpha = Math.max(0, b.life / b.maxLife);
        g.fillStyle(b.color, alpha * 0.72);
        g.fillCircle(b.x, b.y, b.r);
        g.lineStyle(1, 16777215, alpha * 0.8);
        g.strokeCircle(b.x, b.y, b.r);
      }
    }
    buildSnapshot() {
      const underfoot = this.octopus ? this.getTerrainAt(this.octopus.x, this.octopus.y) : "sand";
      const pearlsCollected = this.tasks.filter((t) => t.completed).length;
      const pearlsTotal = this.tasks.length;
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        maxLives: MAX_LIVES,
        levelIndex: this.levelIndex,
        levelName: this.level.name,
        totalLevels: LEVELS.length,
        pearlsCollected,
        pearlsTotal,
        exitUnlocked: pearlsTotal > 0 && pearlsCollected === pearlsTotal,
        camo: this.octopus?.camo ?? "sand",
        underfootTerrain: underfoot,
        isCamoMatched: (this.octopus?.camo ?? "sand") === underfoot,
        stealthDetection: Number(this.stealthDetection.toFixed(2)),
        dashCooldown: Number(this.dashCooldown.toFixed(2)),
        inkCooldown: Number(this.inkCooldown.toFixed(2)),
        player: {
          x: Math.round(this.octopus?.x ?? 0),
          y: Math.round(this.octopus?.y ?? 0),
          vx: Math.round(this.octopus?.vx ?? 0),
          vy: Math.round(this.octopus?.vy ?? 0),
          anchored: this.octopus?.isAnchored ?? false,
          activeTasks: this.octopus?.activeTaskArmCounts.size ?? 0
        },
        eelsAlerted: this.eels.filter((e) => e.state === "alert").length
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    try {
      await document.fonts?.ready;
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#042533",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [ReefScene]
    };
    new import_phaser2.default.Game(config);
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUVNRktyTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmVlZlNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9jaHJvbWF0b3Bob3JlLnRzIiwgIi4uL3NyYy9vY3RvcHVzLnRzIiwgIi4uL3NyYy9odWQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgUmVlZlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmVlZlNjZW5lJztcblxuLyoqXG4gKiBQaGFzZXIgNCBUaWxlU3ByaXRlIGhhcmR3YXJlLXJlcGVhdCBwYXRjaCB0byBwcmV2ZW50IDEtMnB4IG1pcG1hcCBVViBzZWFtc1xuICogd2hlbiB0cmlsaW5lYXIgbWlwbWFwcGluZyBpcyBhY3RpdmUgb24gZnVsbC1mcmFtZSBSRVBFQVQgdGV4dHVyZXMuXG4gKi9cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHM/LnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGNsZWFubHkgZXZlbiBpZiBmb250IEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNDI1MzMnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbUmVlZlNjZW5lXSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IENBTU9fUEFMRVRURVMsIFRFUlJBSU5fT1JERVIgfSBmcm9tICcuLi9jaHJvbWF0b3Bob3JlJztcbmltcG9ydCB7IE9jdG9wdXNFbnRpdHkgfSBmcm9tICcuLi9vY3RvcHVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuLi9odWQnO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lSGFuZGxlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGV2ZWxEZWYsXG4gIFNjcmVlblN0YXRlLFxuICBUZXJyYWluVHlwZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGF0Y2hPYmoge1xuICB0eXBlOiBFeGNsdWRlPFRlcnJhaW5UeXBlLCAnc2FuZCc+O1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFuY2hvck9iaiB7XG4gIGlkOiBzdHJpbmc7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBUYXNrT2JqIHtcbiAgaWQ6IHN0cmluZztcbiAga2luZDogJ2phcicgfCAnY2hlc3QnO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgcHJvZ3Jlc3M6IG51bWJlcjtcbiAgY29tcGxldGVkOiBib29sZWFuO1xuICBsYWJlbDogc3RyaW5nO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdGlja0FjY3VtOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTY29ycGlvbk9iaiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBFZWxPYmoge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgd2F5cG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+O1xuICB3cEluZGV4OiBudW1iZXI7XG4gIGJhc2VTcGVlZDogbnVtYmVyO1xuICB2aXNpb25SYW5nZTogbnVtYmVyO1xuICB2aXNpb25IYWxmQW5nbGU6IG51bWJlcjtcbiAgc3RhdGU6ICdwYXRyb2wnIHwgJ2FsZXJ0JyB8ICdzdHVubmVkJztcbiAgYWxlcnRUaW1lcjogbnVtYmVyO1xuICBzdHVuVGltZXI6IG51bWJlcjtcbiAgbHVuZ2VDb29sZG93bjogbnVtYmVyO1xuICBzd2ltUGhhc2U6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHN0dW5JY29uOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIElua0Nsb3VkIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGJsb2JzOiBBcnJheTx7IG94OiBudW1iZXI7IG95OiBudW1iZXI7IHI6IG51bWJlciB9Pjtcbn1cblxuaW50ZXJmYWNlIEJ1YmJsZVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmNvbnN0IERBU0hfQ09PTERPV04gPSAyLjQ7XG5jb25zdCBEQVNIX0RVUkFUSU9OID0gMC4yODtcbmNvbnN0IElOS19DT09MRE9XTiA9IDUuMjtcbmNvbnN0IElOS19EVVJBVElPTiA9IDQuNjtcbmNvbnN0IE1BWF9MSVZFUyA9IDM7XG5cbmV4cG9ydCBjbGFzcyBSZWVmU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBsZXZlbDogTGV2ZWxEZWYgPSBMRVZFTFNbMF07XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gTUFYX0xJVkVTO1xuICBwcml2YXRlIHN0ZWFsdGhEZXRlY3Rpb24gPSAwO1xuXG4gIHByaXZhdGUgZGFzaENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBpbmtDb29sZG93biA9IDA7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gV29ybGQgbGF5ZXJzXG4gIHByaXZhdGUgc2VhYmVkITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgY3VycmVudEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2aXNpb25HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaW5rR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGV4aXRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZXhpdExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gRW50aXRpZXNcbiAgcHJpdmF0ZSBvY3RvcHVzITogT2N0b3B1c0VudGl0eTtcbiAgcHJpdmF0ZSBwYXRjaGVzOiBQYXRjaE9ialtdID0gW107XG4gIHByaXZhdGUgYW5jaG9yczogQW5jaG9yT2JqW10gPSBbXTtcbiAgcHJpdmF0ZSB0YXNrczogVGFza09ialtdID0gW107XG4gIHByaXZhdGUgc2NvcnBpb25zOiBTY29ycGlvbk9ialtdID0gW107XG4gIHByaXZhdGUgZWVsczogRWVsT2JqW10gPSBbXTtcbiAgcHJpdmF0ZSBpbmtDbG91ZHM6IElua0Nsb3VkW10gPSBbXTtcbiAgcHJpdmF0ZSBidWJibGVzOiBCdWJibGVQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gSW5wdXRcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBXOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNQQUNFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNISUZUOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgT05FOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFRXTzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBUSFJFRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBGT1VSOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIGRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnV29ybGRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnV29ybGRZID0gMDtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnMgPSB7IGE6IGZhbHNlLCBiOiBmYWxzZSwgeDogZmFsc2UgfTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdSZWVmU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzZWFiZWQnLCAnYXNzZXRzL2JhY2tncm91bmRzL3JlZWZfc2VhYmVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnJhaW5fY29yYWwnLCAnYXNzZXRzL3Nwcml0ZXMvYnJhaW5fY29yYWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFnaG9ybl9jb3JhbCcsICdhc3NldHMvc3ByaXRlcy9zdGFnaG9ybl9jb3JhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2tlbHBfcGF0Y2gnLCAnYXNzZXRzL3Nwcml0ZXMva2VscF9wYXRjaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FuY2hvcl9yb2NrJywgJ2Fzc2V0cy9zcHJpdGVzL2FuY2hvcl9yb2NrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9yYXlfZWVsJywgJ2Fzc2V0cy9zcHJpdGVzL21vcmF5X2VlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Njb3JwaW9uZmlzaCcsICdhc3NldHMvc3ByaXRlcy9zY29ycGlvbmZpc2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdW5rZW5fY2hlc3QnLCAnYXNzZXRzL3Nwcml0ZXMvc3Vua2VuX2NoZXN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2xhc3NfamFyJywgJ2Fzc2V0cy9zcHJpdGVzL2dsYXNzX2phci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlZWZfcG9ydGFsJywgJ2Fzc2V0cy9zcHJpdGVzL3JlZWZfcG9ydGFsLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHlcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmxldmVsSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5zdGVhbHRoRGV0ZWN0aW9uID0gMDtcbiAgICB0aGlzLmRhc2hDb29sZG93biA9IDA7XG4gICAgdGhpcy5pbmtDb29sZG93biA9IDA7XG4gICAgdGhpcy5kcmFnQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnV29ybGRYID0gMDtcbiAgICB0aGlzLmRyYWdXb3JsZFkgPSAwO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBXZWJLaXQgQXVkaW8gb25jZVxuICAgIGlmICghdGhpcy5hdWRpbykge1xuICAgICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICAgIG11dGVTdG9yYWdlS2V5OiAnZWlnaHRfYXJtX3JlZWZfc2hpZnRfbXV0ZScsXG4gICAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYXVkaW9cbiAgICAgICAgLmxvYWQoe1xuICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9yZWVmX2FtYmllbnQubXAzJyxcbiAgICAgICAgICBjYW1vOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYW1vLndhdicsXG4gICAgICAgICAgZGFzaDogJ2Fzc2V0cy9hdWRpby9zZnhfZGFzaC53YXYnLFxuICAgICAgICAgIGluazogJ2Fzc2V0cy9hdWRpby9zZnhfaW5rLndhdicsXG4gICAgICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfbG9ja190aWNrLndhdicsXG4gICAgICAgICAgZG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfdGFza19kb25lLndhdicsXG4gICAgICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2VlbF9hbGVydC53YXYnLFxuICAgICAgICAgIGh1cnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2h1cnQud2F2JyxcbiAgICAgICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIH0pXG4gICAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgICAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cblxuICAgIC8vIEVuc3VyZSBzZWFtbGVzcyByZXBlYXQgd3JhcCBvbiBzZWFiZWRcbiAgICBjb25zdCBzZWFiZWRUZXggPSB0aGlzLnRleHR1cmVzLmdldCgnc2VhYmVkJyk7XG4gICAgY29uc3QgZ2xUZXggPSAoc2VhYmVkVGV4Py5zb3VyY2U/LlswXSBhcyBhbnkpPy5nbFRleHR1cmU7XG4gICAgaWYgKGdsVGV4KSB7XG4gICAgICBnbFRleC53cmFwUyA9IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQ7XG4gICAgICBnbFRleC53cmFwVCA9IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQ7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIEhVRCBjb250cm9sbGVyIG9uY2VcbiAgICBpZiAoIXRoaXMuaHVkKSB7XG4gICAgICB0aGlzLmh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgICAgb25OZXh0T3JSZXN0YXJ0OiAoKSA9PiB0aGlzLmhhbmRsZVJlc3VsdEFjdGlvbigpLFxuICAgICAgICBvblJlc3RhcnRMZXZlbDogKCkgPT4ge1xuICAgICAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIGZhbHNlKTtcbiAgICAgICAgfSxcbiAgICAgICAgb25TZWxlY3RDYW1vOiAoY2FtbykgPT4gdGhpcy5zZWxlY3RDYW1vKGNhbW8pLFxuICAgICAgICBvbkF1dG9DYW1vOiAoKSA9PiB0aGlzLmF1dG9NYXRjaENhbW8oKSxcbiAgICAgICAgb25EYXNoOiAoKSA9PiB0aGlzLnRyaWdnZXJEYXNoKCksXG4gICAgICAgIG9uSW5rOiAoKSA9PiB0aGlzLnRyaWdnZXJJbmsoKSxcbiAgICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGtleWJvYXJkIGlucHV0XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIEE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgUzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIFNQQUNFOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBTSElGVDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNISUZUKSxcbiAgICAgICAgRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgICAgICBPTkU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5PTkUpLFxuICAgICAgICBUV086IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UV08pLFxuICAgICAgICBUSFJFRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRIUkVFKSxcbiAgICAgICAgRk9VUjogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkZPVVIpLFxuICAgICAgfTtcblxuICAgICAgY29uc3QgZW50ZXJLZXkgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpO1xuICAgICAgZW50ZXJLZXkub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgdGhpcy5oYW5kbGVSZXN1bHRBY3Rpb24oKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmtleXMuU1BBQ0Uub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5hdXRvTWF0Y2hDYW1vKCk7XG4gICAgICAgIGVsc2UgdGhpcy5oYW5kbGVSZXN1bHRBY3Rpb24oKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlzLlNISUZULm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy50cmlnZ2VyRGFzaCgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMuRS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudHJpZ2dlckluaygpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMuT05FLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5zZWxlY3RDYW1vKCdzYW5kJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5UV08ub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnNlbGVjdENhbW8oJ2JyYWluJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5USFJFRS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc2VsZWN0Q2Ftbygnc3RhZ2hvcm4nKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlzLkZPVVIub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnNlbGVjdENhbW8oJ2tlbHAnKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFBvaW50ZXIgLyBUb3VjaCBkaXJlY3Qgc3RlZXJpbmcgKyByaWdodC1jbGljayBpbmsgc3RyaWtlXG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAocG9pbnRlci5yaWdodEJ1dHRvbkRvd24oKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJJbmsoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmFnQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ1dvcmxkWCA9IHBvaW50ZXIud29ybGRYO1xuICAgICAgdGhpcy5kcmFnV29ybGRZID0gcG9pbnRlci53b3JsZFk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnQWN0aXZlIHx8ICFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnV29ybGRYID0gcG9pbnRlci53b3JsZFg7XG4gICAgICB0aGlzLmRyYWdXb3JsZFkgPSBwb2ludGVyLndvcmxkWTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIEJ1aWxkIGluaXRpYWwgd29ybGQgZm9yIGxpdmUgdGl0bGUgYmFja2dyb3VuZFxuICAgIHRoaXMubG9hZExldmVsKDAsIHRydWUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcblxuICAgIC8vIFJlc3BvbnNpdmUgY2FtZXJhICYgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5hcHBseVJlc3BvbnNpdmVMYXlvdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmFwcGx5UmVzcG9uc2l2ZUxheW91dCgpO1xuXG4gICAgLy8gUmVnaXN0ZXIgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFNuYXBzaG90KCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHRoaXMuc3RlcERldGVybWluaXN0aWMoc2Vjb25kcyksXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgc2V0Q2FtbzogKGNhbW86IFRlcnJhaW5UeXBlKSA9PiB0aGlzLnNlbGVjdENhbW8oY2FtbyksXG4gICAgICB0cmlnZ2VyRGFzaDogKCkgPT4gdGhpcy50cmlnZ2VyRGFzaCgpLFxuICAgICAgdHJpZ2dlckluazogKCkgPT4gdGhpcy50cmlnZ2VySW5rKCksXG4gICAgICBqdW1wVG9MZXZlbDogKGlkeDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaWR4KSk7XG4gICAgICAgIHRoaXMubGV2ZWxJbmRleCA9IGNsYW1wZWQ7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICB0aGlzLmxvYWRMZXZlbChjbGFtcGVkLCBmYWxzZSk7XG4gICAgICB9LFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgICB0aGlzLmh1ZC5zeW5jKGhhbmRsZS5zdGF0ZSwgREFTSF9DT09MRE9XTiwgSU5LX0NPT0xET1dOKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrQXVkaW8oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYXVkaW9Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ21TdGFydGVkIHx8ICF0aGlzLmF1ZGlvTG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQsIGZhZGVNczogNjAwIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U2Z4KGtleTogc3RyaW5nLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmF1ZGlvTG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG4gICAgdGhpcy5odWQuc2hvd1RvYXN0KGBSRUVGIDE6ICR7dGhpcy5sZXZlbC5uYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAxNCBNYXRjaCBjb3JhbCAmIGNvbGxlY3QgcGVhcmxzIWAsIDI4MDApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXN1bHRBY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdzdGFnZWNsZWFyJykge1xuICAgICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWluKE1BWF9MSVZFUywgdGhpcy5saXZlcyArIDEpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIGZhbHNlKTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChgUkVFRiAke3RoaXMubGV2ZWxJbmRleCArIDF9OiAke3RoaXMubGV2ZWwubmFtZS50b1VwcGVyQ2FzZSgpfWAsIDI1MDApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBnYW1lb3ZlciBvciB2aWN0b3J5IC0+IGZ1bGwgcmVzdGFydFxuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyTGV2ZWxPYmplY3RzKCk6IHZvaWQge1xuICAgIHRoaXMuc2VhYmVkPy5kZXN0cm95KCk7XG4gICAgdGhpcy5jdXJyZW50R2Z4Py5kZXN0cm95KCk7XG4gICAgdGhpcy52aXNpb25HZng/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmlua0dmeD8uZGVzdHJveSgpO1xuICAgIHRoaXMuZnhHZng/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmV4aXRTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmV4aXRMYWJlbD8uZGVzdHJveSgpO1xuICAgIHRoaXMub2N0b3B1cz8uZGVzdHJveSgpO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGF0Y2hlcykgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFuY2hvcnMpIGEuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50YXNrcykgdC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNjb3JwaW9ucykgcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVlbHMpIHtcbiAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGUuc3R1bkljb24uZGVzdHJveSgpO1xuICAgIH1cblxuICAgIHRoaXMucGF0Y2hlcyA9IFtdO1xuICAgIHRoaXMuYW5jaG9ycyA9IFtdO1xuICAgIHRoaXMudGFza3MgPSBbXTtcbiAgICB0aGlzLnNjb3JwaW9ucyA9IFtdO1xuICAgIHRoaXMuZWVscyA9IFtdO1xuICAgIHRoaXMuaW5rQ2xvdWRzID0gW107XG4gICAgdGhpcy5idWJibGVzID0gW107XG4gIH1cblxuICBwcml2YXRlIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBpc1RpdGxlUHJldmlldzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJMZXZlbE9iamVjdHMoKTtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLmxldmVsID0gTEVWRUxTW2luZGV4XTtcbiAgICB0aGlzLnN0ZWFsdGhEZXRlY3Rpb24gPSAwO1xuICAgIHRoaXMuZGFzaENvb2xkb3duID0gMDtcbiAgICB0aGlzLmlua0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLmRyYWdBY3RpdmUgPSBmYWxzZTtcblxuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5sZXZlbDtcblxuICAgIC8vIDEuIFRpbGVhYmxlIHN1bmxpdCBzZWFiZWRcbiAgICB0aGlzLnNlYWJlZCA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIHdpZHRoLCBoZWlnaHQsICdzZWFiZWQnKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gT2NlYW4gY3VycmVudCByaWJib25zIGdyYXBoaWNzXG4gICAgdGhpcy5jdXJyZW50R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIDMuIENvcmFsIGhhYml0YXQgY2Ftb3VmbGFnZSBwYXRjaGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxldmVsLnBhdGNoZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGRlZiA9IHRoaXMubGV2ZWwucGF0Y2hlc1tpXTtcbiAgICAgIGNvbnN0IHRleEtleSA9XG4gICAgICAgIGRlZi50eXBlID09PSAnYnJhaW4nXG4gICAgICAgICAgPyAnYnJhaW5fY29yYWwnXG4gICAgICAgICAgOiBkZWYudHlwZSA9PT0gJ3N0YWdob3JuJ1xuICAgICAgICAgICAgPyAnc3RhZ2hvcm5fY29yYWwnXG4gICAgICAgICAgICA6ICdrZWxwX3BhdGNoJztcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IChkZWYucmFkaXVzICogMi4wNSkgLyAyNTY7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoZGVmLngsIGRlZi55LCB0ZXhLZXkpXG4gICAgICAgIC5zZXRTY2FsZShiYXNlU2NhbGUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihkZWYucm90YXRpb24gPz8gMClcbiAgICAgICAgLnNldERlcHRoKDgpO1xuICAgICAgdGhpcy5wYXRjaGVzLnB1c2goe1xuICAgICAgICB0eXBlOiBkZWYudHlwZSxcbiAgICAgICAgeDogZGVmLngsXG4gICAgICAgIHk6IGRlZi55LFxuICAgICAgICByYWRpdXM6IGRlZi5yYWRpdXMsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgYmFzZVNjYWxlLFxuICAgICAgICBwaGFzZTogaSAqIDEuMyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDQuIEFuY2hvciByb2Nrc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sZXZlbC5hbmNob3JSb2Nrcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZGVmID0gdGhpcy5sZXZlbC5hbmNob3JSb2Nrc1tpXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShkZWYueCwgZGVmLnksICdhbmNob3Jfcm9jaycpXG4gICAgICAgIC5zZXRTY2FsZSgoZGVmLnJhZGl1cyAqIDIuMTUpIC8gMjU2KVxuICAgICAgICAuc2V0RGVwdGgoMTIpO1xuICAgICAgdGhpcy5hbmNob3JzLnB1c2goe1xuICAgICAgICBpZDogYGFuY2hvcl8ke2l9YCxcbiAgICAgICAgeDogZGVmLngsXG4gICAgICAgIHk6IGRlZi55LFxuICAgICAgICByYWRpdXM6IGRlZi5yYWRpdXMsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDUuIFJlZWYgU2FuY3R1YXJ5IEV4aXQgUG9ydGFsXG4gICAgdGhpcy5leGl0U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLmxldmVsLmV4aXQueCwgdGhpcy5sZXZlbC5leGl0LnksICdyZWVmX3BvcnRhbCcpXG4gICAgICAuc2V0U2NhbGUoMC42MilcbiAgICAgIC5zZXRBbHBoYSgwLjU1KVxuICAgICAgLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmV4aXRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0aGlzLmxldmVsLmV4aXQueCwgdGhpcy5sZXZlbC5leGl0LnkgLSA4MiwgJ1NBTkNUVUFSWSAoTE9DS0VEKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzlmZDhlMycsXG4gICAgICAgIHN0cm9rZTogJyMwNDIwMmMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzUpO1xuXG4gICAgLy8gNi4gSW50ZXJhY3RpdmUgQXJtIFRhc2tzIChKYXJzICYgU3Vua2VuIENoZXN0cylcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiB0aGlzLmxldmVsLnRhc2tzKSB7XG4gICAgICBjb25zdCB0ZXhLZXkgPSBkZWYua2luZCA9PT0gJ2phcicgPyAnZ2xhc3NfamFyJyA6ICdzdW5rZW5fY2hlc3QnO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGRlZi54LCBkZWYueSwgdGV4S2V5KVxuICAgICAgICAuc2V0U2NhbGUoZGVmLmtpbmQgPT09ICdqYXInID8gMC4zIDogMC4zNClcbiAgICAgICAgLnNldERlcHRoKDE2KTtcbiAgICAgIHRoaXMudGFza3MucHVzaCh7XG4gICAgICAgIGlkOiBkZWYuaWQsXG4gICAgICAgIGtpbmQ6IGRlZi5raW5kLFxuICAgICAgICB4OiBkZWYueCxcbiAgICAgICAgeTogZGVmLnksXG4gICAgICAgIGR1cmF0aW9uOiBkZWYuZHVyYXRpb24sXG4gICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICBjb21wbGV0ZWQ6IGZhbHNlLFxuICAgICAgICBsYWJlbDogZGVmLmxhYmVsLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHRpY2tBY2N1bTogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDcuIFJlc3RpbmcgU2NvcnBpb25maXNoIGhhemFyZHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubGV2ZWwuc2NvcnBpb25maXNoLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBkZWYgPSB0aGlzLmxldmVsLnNjb3JwaW9uZmlzaFtpXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShkZWYueCwgZGVmLnksICdzY29ycGlvbmZpc2gnKVxuICAgICAgICAuc2V0U2NhbGUoMC4zNilcbiAgICAgICAgLnNldFJvdGF0aW9uKGRlZi5hbmdsZSlcbiAgICAgICAgLnNldERlcHRoKDE4KTtcbiAgICAgIHRoaXMuc2NvcnBpb25zLnB1c2goe1xuICAgICAgICB4OiBkZWYueCxcbiAgICAgICAgeTogZGVmLnksXG4gICAgICAgIGFuZ2xlOiBkZWYuYW5nbGUsXG4gICAgICAgIHJhZGl1czogMzQsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcGhhc2U6IGkgKiAxLjksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA4LiBFZWwgdmlzaW9uIGNvbmVzIGxheWVyXG4gICAgdGhpcy52aXNpb25HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcblxuICAgIC8vIDkuIEh1bnRpbmcgTW9yYXkgRWVsc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sZXZlbC5lZWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBkZWYgPSB0aGlzLmxldmVsLmVlbHNbaV07XG4gICAgICBjb25zdCBzdGFydCA9IGRlZi53YXlwb2ludHNbMF07XG4gICAgICBjb25zdCBuZXh0ID0gZGVmLndheXBvaW50c1sxXSA/PyBzdGFydDtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihuZXh0LnkgLSBzdGFydC55LCBuZXh0LnggLSBzdGFydC54KTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzdGFydC54LCBzdGFydC55LCAnbW9yYXlfZWVsJylcbiAgICAgICAgLnNldFNjYWxlKDAuNDIpXG4gICAgICAgIC5zZXRSb3RhdGlvbihhbmdsZSlcbiAgICAgICAgLnNldERlcHRoKDI2KTtcbiAgICAgIGNvbnN0IHN0dW5JY29uID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3RhcnQueCwgc3RhcnQueSAtIDM0LCAnQkxJTkRFRCEnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlNWI4ZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMxYzA4MjknLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKVxuICAgICAgICAuc2V0RGVwdGgoNDIpO1xuXG4gICAgICB0aGlzLmVlbHMucHVzaCh7XG4gICAgICAgIHg6IHN0YXJ0LngsXG4gICAgICAgIHk6IHN0YXJ0LnksXG4gICAgICAgIGFuZ2xlLFxuICAgICAgICB3YXlwb2ludHM6IGRlZi53YXlwb2ludHMsXG4gICAgICAgIHdwSW5kZXg6IDEgJSBkZWYud2F5cG9pbnRzLmxlbmd0aCxcbiAgICAgICAgYmFzZVNwZWVkOiBkZWYuc3BlZWQsXG4gICAgICAgIHZpc2lvblJhbmdlOiBkZWYudmlzaW9uUmFuZ2UsXG4gICAgICAgIHZpc2lvbkhhbGZBbmdsZTogZGVmLnZpc2lvbkhhbGZBbmdsZSxcbiAgICAgICAgc3RhdGU6ICdwYXRyb2wnLFxuICAgICAgICBhbGVydFRpbWVyOiAwLFxuICAgICAgICBzdHVuVGltZXI6IDAsXG4gICAgICAgIGx1bmdlQ29vbGRvd246IDAsXG4gICAgICAgIHN3aW1QaGFzZTogaSAqIDIuMSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBzdHVuSWNvbixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDEwLiBPY3RvcHVzIFBsYXllclxuICAgIGNvbnN0IHN0YXJ0WCA9IGlzVGl0bGVQcmV2aWV3ID8gd2lkdGggKiAwLjQ1IDogdGhpcy5sZXZlbC5zcGF3bi54O1xuICAgIGNvbnN0IHN0YXJ0WSA9IGlzVGl0bGVQcmV2aWV3ID8gaGVpZ2h0ICogMC41IDogdGhpcy5sZXZlbC5zcGF3bi55O1xuICAgIHRoaXMub2N0b3B1cyA9IG5ldyBPY3RvcHVzRW50aXR5KHRoaXMsIHN0YXJ0WCwgc3RhcnRZKTtcbiAgICB0aGlzLm9jdG9wdXMuY2FtbyA9IHRoaXMuZ2V0VGVycmFpbkF0KHN0YXJ0WCwgc3RhcnRZKTtcblxuICAgIC8vIDExLiBJbmsgY2xvdWRzICYgcmFkaWFsIHRhc2svRlggZ3JhcGhpY3NcbiAgICB0aGlzLmlua0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzQpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM4KTtcblxuICAgIC8vIENhbWVyYSBib3VuZHMgJiBmb2xsb3dcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24oc3RhcnRYLCBzdGFydFkpO1xuICAgIHRoaXMuYXBwbHlSZXNwb25zaXZlTGF5b3V0KCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5UmVzcG9uc2l2ZUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXM/Lm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgLy8gRnJhbWUgcm91Z2hseSB+MTAyMCB3b3JsZCB1bml0cyBob3Jpem9udGFsbHkgb24gZGVza3RvcCwgc21vb3RobHkgem9vbWluZyBmb3IgcGhvbmVzXG4gICAgY29uc3Qgem9vbVggPSB3IC8gMTA2MDtcbiAgICBjb25zdCB6b29tWSA9IGggLyA2ODA7XG4gICAgY29uc3Qgem9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHpvb21YLCB6b29tWSksIDAuNTgsIDEuMTUpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdENhbW8oY2FtbzogVGVycmFpblR5cGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5vY3RvcHVzKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIGNvbnN0IGNoYW5nZWQgPSB0aGlzLm9jdG9wdXMuc2hpZnRDYW1vKGNhbW8pO1xuICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NhbW8nLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA4IH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1YmJsZXModGhpcy5vY3RvcHVzLngsIHRoaXMub2N0b3B1cy55LCA4LCBDQU1PX1BBTEVUVEVTW2NhbW9dLmhpZ2hsaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGF1dG9NYXRjaENhbW8oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMub2N0b3B1cykgcmV0dXJuO1xuICAgIGNvbnN0IHVuZGVyZm9vdCA9IHRoaXMuZ2V0VGVycmFpbkF0KHRoaXMub2N0b3B1cy54LCB0aGlzLm9jdG9wdXMueSk7XG4gICAgaWYgKHVuZGVyZm9vdCAhPT0gdGhpcy5vY3RvcHVzLmNhbW8pIHtcbiAgICAgIHRoaXMuc2VsZWN0Q2Ftbyh1bmRlcmZvb3QpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUcmlnZ2VyIGEgZnJlc2ggcGFwaWxsYWUgcmlwcGxlIGV2ZW4gaWYgYWxyZWFkeSBtYXRjaGVkXG4gICAgICB0aGlzLm9jdG9wdXMuc2hpZnRQcm9ncmVzcyA9IDA7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NhbW8nLCB7IHZvbHVtZTogMC40NSwgaml0dGVyOiAwLjEgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJEYXNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLm9jdG9wdXMgfHwgdGhpcy5kYXNoQ29vbGRvd24gPiAwKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIHRoaXMuZGFzaENvb2xkb3duID0gREFTSF9DT09MRE9XTjtcbiAgICB0aGlzLm9jdG9wdXMuZGFzaFRpbWVyID0gREFTSF9EVVJBVElPTjtcblxuICAgIGNvbnN0IGRpciA9IHRoaXMub2N0b3B1cy5mYWNpbmdBbmdsZTtcbiAgICB0aGlzLm9jdG9wdXMudnggPSBNYXRoLmNvcyhkaXIpICogNTYwO1xuICAgIHRoaXMub2N0b3B1cy52eSA9IE1hdGguc2luKGRpcikgKiA1NjA7XG4gICAgdGhpcy5wbGF5U2Z4KCdkYXNoJywgeyB2b2x1bWU6IDAuODUsIGppdHRlcjogMC4wNiB9KTtcbiAgICB0aGlzLnNwYXduQnViYmxlcyhcbiAgICAgIHRoaXMub2N0b3B1cy54IC0gTWF0aC5jb3MoZGlyKSAqIDIwLFxuICAgICAgdGhpcy5vY3RvcHVzLnkgLSBNYXRoLnNpbihkaXIpICogMjAsXG4gICAgICAxNCxcbiAgICAgIDB4OWJmNmZmXG4gICAgKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VySW5rKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLm9jdG9wdXMgfHwgdGhpcy5pbmtDb29sZG93biA+IDApIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgdGhpcy5pbmtDb29sZG93biA9IElOS19DT09MRE9XTjtcblxuICAgIGNvbnN0IGJsb2JzOiBBcnJheTx7IG94OiBudW1iZXI7IG95OiBudW1iZXI7IHI6IG51bWJlciB9PiA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyA5KSAqIE1hdGguUEkgKiAyICsgKGkgJSAyKSAqIDAuMztcbiAgICAgIGNvbnN0IGRpc3QgPSBpID09PSAwID8gMCA6IDIyICsgKGkgJSAzKSAqIDE4O1xuICAgICAgYmxvYnMucHVzaCh7XG4gICAgICAgIG94OiBNYXRoLmNvcyhhKSAqIGRpc3QsXG4gICAgICAgIG95OiBNYXRoLnNpbihhKSAqIGRpc3QsXG4gICAgICAgIHI6IGkgPT09IDAgPyA1OCA6IDM0ICsgKGkgJSAzKSAqIDEyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5pbmtDbG91ZHMucHVzaCh7XG4gICAgICB4OiB0aGlzLm9jdG9wdXMueCxcbiAgICAgIHk6IHRoaXMub2N0b3B1cy55LFxuICAgICAgcmFkaXVzOiAyNixcbiAgICAgIG1heFJhZGl1czogMTMyLFxuICAgICAgbGlmZTogSU5LX0RVUkFUSU9OLFxuICAgICAgbWF4TGlmZTogSU5LX0RVUkFUSU9OLFxuICAgICAgYmxvYnMsXG4gICAgfSk7XG5cbiAgICAvLyBHaXZlIGEgc21hbGwgcmVjb2lsIHB1c2ggZm9yd2FyZCBhd2F5IGZyb20gdGhlIGluayBwdWZmXG4gICAgdGhpcy5vY3RvcHVzLnZ4ICs9IE1hdGguY29zKHRoaXMub2N0b3B1cy5mYWNpbmdBbmdsZSkgKiAxNjU7XG4gICAgdGhpcy5vY3RvcHVzLnZ5ICs9IE1hdGguc2luKHRoaXMub2N0b3B1cy5mYWNpbmdBbmdsZSkgKiAxNjU7XG4gICAgdGhpcy5wbGF5U2Z4KCdpbmsnLCB7IHZvbHVtZTogMC45LCBqaXR0ZXI6IDAuMDUgfSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTIwLCAwLjAwNCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyMik7XG4gIH1cblxuICBwcml2YXRlIGdldFRlcnJhaW5BdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IFRlcnJhaW5UeXBlIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXRjaGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXRjaGVzW2ldO1xuICAgICAgaWYgKE1hdGguaHlwb3QoeCAtIHAueCwgeSAtIHAueSkgPD0gcC5yYWRpdXMgKiAwLjk0KSB7XG4gICAgICAgIHJldHVybiBwLnR5cGU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiAnc2FuZCc7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnViYmxlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgY29sb3IgPSAweGI4ZjhmZik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDI1ICsgTWF0aC5yYW5kb20oKSAqIDg1O1xuICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgIHk6IHkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQgLSAxOCxcbiAgICAgICAgcjogMi41ICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBtYXhMaWZlOiAwLjksXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwRGV0ZXJtaW5pc3RpYyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgb3JnYW5pYyBzd2F5IG9uIGNvcmFsIHBhdGNoZXMgJiBzY29ycGlvbmZpc2hcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRjaGVzKSB7XG4gICAgICBjb25zdCBzd2F5ID0gMSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuNiArIHAucGhhc2UpICogMC4wMjU7XG4gICAgICBwLnNwcml0ZS5zZXRTY2FsZShwLmJhc2VTY2FsZSAqIHN3YXkpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zY29ycGlvbnMpIHtcbiAgICAgIGNvbnN0IGJyZWF0aGUgPSAwLjM2ICogKDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjggKyBzLnBoYXNlKSAqIDAuMDM1KTtcbiAgICAgIHMuc3ByaXRlLnNldFNjYWxlKGJyZWF0aGUpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjb29sZG93bnNcbiAgICBpZiAodGhpcy5kYXNoQ29vbGRvd24gPiAwKSB0aGlzLmRhc2hDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZGFzaENvb2xkb3duIC0gZHQpO1xuICAgIGlmICh0aGlzLmlua0Nvb2xkb3duID4gMCkgdGhpcy5pbmtDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuaW5rQ29vbGRvd24gLSBkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc3RlcFRpdGxlQXV0b3BpbG90KGR0KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3RlcFBsYXllcihkdCk7XG4gICAgICB0aGlzLnN0ZXBUYXNrcyhkdCk7XG4gICAgICB0aGlzLnN0ZXBIYXphcmRzQW5kRXhpdChkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5zdGVwSW5rQ2xvdWRzKGR0KTtcbiAgICB0aGlzLnN0ZXBFZWxzKGR0KTtcbiAgICB0aGlzLnN0ZXBCdWJibGVzKGR0KTtcblxuICAgIC8vIFNtb290aCBjYW1lcmEgZm9sbG93XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMub2N0b3B1cy54O1xuICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLm9jdG9wdXMueTtcbiAgICBjYW0uc2Nyb2xsWCArPSAodGFyZ2V0WCAtIGNhbS53aWR0aCAvIDIgLSBjYW0uc2Nyb2xsWCkgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuICAgIGNhbS5zY3JvbGxZICs9ICh0YXJnZXRZIC0gY2FtLmhlaWdodCAvIDIgLSBjYW0uc2Nyb2xsWSkgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuXG4gICAgLy8gUmVuZGVyIGxheWVyZWQgcHJvY2VkdXJhbCBlZmZlY3RzXG4gICAgdGhpcy5yZW5kZXJDdXJyZW50cygpO1xuICAgIHRoaXMucmVuZGVyRWVsVmlzaW9ucygpO1xuICAgIHRoaXMucmVuZGVySW5rQ2xvdWRzKCk7XG4gICAgdGhpcy5yZW5kZXJUYXNrc0FuZEZYKCk7XG5cbiAgICBjb25zdCB1bmRlcmZvb3QgPSB0aGlzLmdldFRlcnJhaW5BdCh0aGlzLm9jdG9wdXMueCwgdGhpcy5vY3RvcHVzLnkpO1xuICAgIGNvbnN0IGlzTWF0Y2hlZCA9IHRoaXMub2N0b3B1cy5jYW1vID09PSB1bmRlcmZvb3Q7XG4gICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KHRoaXMub2N0b3B1cy52eCwgdGhpcy5vY3RvcHVzLnZ5KTtcbiAgICBjb25zdCBzdGVhbHRoQm9vc3QgPSBpc01hdGNoZWQgJiYgc3BlZWQgPCA2NSA/IDEgOiAwO1xuICAgIHRoaXMub2N0b3B1cy5yZW5kZXIoaXNNYXRjaGVkLCBzdGVhbHRoQm9vc3QpO1xuXG4gICAgLy8gU3luYyBIVUQgKyB3aW5kb3cuZ2FtZS5zdGF0ZVxuICAgIGNvbnN0IHNuYXBzaG90ID0gdGhpcy5idWlsZFNuYXBzaG90KCk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHNuYXBzaG90O1xuICAgIH1cbiAgICB0aGlzLmh1ZC5zeW5jKHNuYXBzaG90LCBEQVNIX0NPT0xET1dOLCBJTktfQ09PTERPV04pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwVGl0bGVBdXRvcGlsb3QoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEdyYWNlZnVsIGZpZ3VyZS04IHN3aW0gb3ZlciB0aGUgc3VubGl0IGNvcmFsIHJlZWYgb24gdGhlIGxpdmUgdGl0bGUgc2NyZWVuXG4gICAgY29uc3QgY3ggPSB0aGlzLmxldmVsLndpZHRoICogMC40ODtcbiAgICBjb25zdCBjeSA9IHRoaXMubGV2ZWwuaGVpZ2h0ICogMC41O1xuICAgIGNvbnN0IHR4ID0gY3ggKyBNYXRoLmNvcyh0aGlzLnNpbVRpbWUgKiAwLjQyKSAqIDI4MDtcbiAgICBjb25zdCB0eSA9IGN5ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC44NCkgKiAxNjU7XG4gICAgdGhpcy5vY3RvcHVzLnZ4ID0gKHR4IC0gdGhpcy5vY3RvcHVzLngpICogMi4yO1xuICAgIHRoaXMub2N0b3B1cy52eSA9ICh0eSAtIHRoaXMub2N0b3B1cy55KSAqIDIuMjtcbiAgICB0aGlzLm9jdG9wdXMueCArPSB0aGlzLm9jdG9wdXMudnggKiBkdDtcbiAgICB0aGlzLm9jdG9wdXMueSArPSB0aGlzLm9jdG9wdXMudnkgKiBkdDtcblxuICAgIGNvbnN0IHVuZGVyZm9vdCA9IHRoaXMuZ2V0VGVycmFpbkF0KHRoaXMub2N0b3B1cy54LCB0aGlzLm9jdG9wdXMueSk7XG4gICAgaWYgKHVuZGVyZm9vdCAhPT0gdGhpcy5vY3RvcHVzLmNhbW8pIHtcbiAgICAgIHRoaXMub2N0b3B1cy5zaGlmdENhbW8odW5kZXJmb290KTtcbiAgICB9XG5cbiAgICB0aGlzLm9jdG9wdXMuYXNzaWduQXJtVGFza3ModGhpcy5hbmNob3JzLCBbXSwgdGhpcy5wYXRjaGVzKTtcbiAgICB0aGlzLm9jdG9wdXMudXBkYXRlKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFBsYXllcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IG1vdmVYID0gMDtcbiAgICBsZXQgbW92ZVkgPSAwO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5BLmlzRG93bikgbW92ZVggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5ELmlzRG93bikgbW92ZVggKz0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5XLmlzRG93bikgbW92ZVkgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLmtleXM/LlMuaXNEb3duKSBtb3ZlWSArPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGNvbnN0IGd4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjIgPyBwYWQuYXhlc1swXSA6IDA7XG4gICAgICBjb25zdCBneSA9IE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yID8gcGFkLmF4ZXNbMV0gOiAwO1xuICAgICAgaWYgKGd4ICE9PSAwIHx8IGd5ICE9PSAwKSB7XG4gICAgICAgIG1vdmVYID0gZ3g7XG4gICAgICAgIG1vdmVZID0gZ3k7XG4gICAgICB9XG4gICAgICBjb25zdCBidG5BID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBidG5CID0gQm9vbGVhbihwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBidG5YID0gQm9vbGVhbihwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s0XT8ucHJlc3NlZCk7XG4gICAgICBpZiAoYnRuQSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMuYSkgdGhpcy5hdXRvTWF0Y2hDYW1vKCk7XG4gICAgICBpZiAoYnRuQiAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMuYikgdGhpcy50cmlnZ2VyRGFzaCgpO1xuICAgICAgaWYgKGJ0blggJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zLngpIHRoaXMudHJpZ2dlckluaygpO1xuICAgICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSB7IGE6IGJ0bkEsIGI6IGJ0bkIsIHg6IGJ0blggfTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyIC8gVG91Y2ggZHJhZyBzdGVlcmluZ1xuICAgIGlmICh0aGlzLmRyYWdBY3RpdmUgJiYgbW92ZVggPT09IDAgJiYgbW92ZVkgPT09IDApIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5kcmFnV29ybGRYIC0gdGhpcy5vY3RvcHVzLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuZHJhZ1dvcmxkWSAtIHRoaXMub2N0b3B1cy55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0ID4gMTQpIHtcbiAgICAgICAgY29uc3QgbWFnID0gTWF0aC5taW4oMSwgZGlzdCAvIDY1KTtcbiAgICAgICAgbW92ZVggPSAoZHggLyBkaXN0KSAqIG1hZztcbiAgICAgICAgbW92ZVkgPSAoZHkgLyBkaXN0KSAqIG1hZztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBpbnB1dExlbiA9IE1hdGguaHlwb3QobW92ZVgsIG1vdmVZKTtcbiAgICBpZiAoaW5wdXRMZW4gPiAxKSB7XG4gICAgICBtb3ZlWCAvPSBpbnB1dExlbjtcbiAgICAgIG1vdmVZIC89IGlucHV0TGVuO1xuICAgIH1cblxuICAgIC8vIEJhc2Ugc3dpbW1pbmcgc3BlZWQgKHNsaWdodGx5IHNsb3dlciB3aGVuIG1hbmlwdWxhdGluZyB0YXNrcywgZmFzdCBkdXJpbmcgamV0IGRhc2gpXG4gICAgY29uc3QgbWF4U3BlZWQgPSAyMzI7XG4gICAgaWYgKHRoaXMub2N0b3B1cy5kYXNoVGltZXIgPD0gMCkge1xuICAgICAgY29uc3QgdGFyZ2V0VnggPSBtb3ZlWCAqIG1heFNwZWVkO1xuICAgICAgY29uc3QgdGFyZ2V0VnkgPSBtb3ZlWSAqIG1heFNwZWVkO1xuICAgICAgY29uc3QgYWNjZWwgPSBpbnB1dExlbiA+IDAuMDUgPyA5LjUgOiA3LjU7XG4gICAgICB0aGlzLm9jdG9wdXMudnggKz0gKHRhcmdldFZ4IC0gdGhpcy5vY3RvcHVzLnZ4KSAqIE1hdGgubWluKDEsIGR0ICogYWNjZWwpO1xuICAgICAgdGhpcy5vY3RvcHVzLnZ5ICs9ICh0YXJnZXRWeSAtIHRoaXMub2N0b3B1cy52eSkgKiBNYXRoLm1pbigxLCBkdCAqIGFjY2VsKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSmV0IGRhc2ggYnViYmxlIHRyYWlsXG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNjUpIHtcbiAgICAgICAgdGhpcy5zcGF3bkJ1YmJsZXModGhpcy5vY3RvcHVzLngsIHRoaXMub2N0b3B1cy55LCAxLCAweDljZjZmZik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQXBwbHkgb2NlYW4gY3VycmVudHMgKHJlZHVjZWQgYnkgODglIHdoZW4gYXQgbGVhc3Qgb25lIGFybSBpcyBhbmNob3JlZCBvbiBhIHJvY2shKVxuICAgIGxldCBjdXJWeCA9IDA7XG4gICAgbGV0IGN1clZ5ID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5sZXZlbC5jdXJyZW50cykge1xuICAgICAgaWYgKFxuICAgICAgICB0aGlzLm9jdG9wdXMueCA+PSBjLnggJiZcbiAgICAgICAgdGhpcy5vY3RvcHVzLnggPD0gYy54ICsgYy53aWR0aCAmJlxuICAgICAgICB0aGlzLm9jdG9wdXMueSA+PSBjLnkgJiZcbiAgICAgICAgdGhpcy5vY3RvcHVzLnkgPD0gYy55ICsgYy5oZWlnaHRcbiAgICAgICkge1xuICAgICAgICBjdXJWeCArPSBjLnZ4O1xuICAgICAgICBjdXJWeSArPSBjLnZ5O1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBhbmNob3JSZXNpc3QgPSB0aGlzLm9jdG9wdXMuaXNBbmNob3JlZCA/IDAuMTIgOiAxLjA7XG5cbiAgICB0aGlzLm9jdG9wdXMueCArPSAodGhpcy5vY3RvcHVzLnZ4ICsgY3VyVnggKiBhbmNob3JSZXNpc3QpICogZHQ7XG4gICAgdGhpcy5vY3RvcHVzLnkgKz0gKHRoaXMub2N0b3B1cy52eSArIGN1clZ5ICogYW5jaG9yUmVzaXN0KSAqIGR0O1xuXG4gICAgLy8gQ29sbGlkZSBzb2Z0bHkgd2l0aCBhbmNob3Igcm9jayBzb2xpZCBjb3JlcyBzbyBvY3RvcHVzIHdyYXBzIGFyb3VuZCB0aGVtIHJhdGhlciB0aGFuIHNpdHRpbmcgaW5zaWRlXG4gICAgZm9yIChjb25zdCByb2NrIG9mIHRoaXMuYW5jaG9ycykge1xuICAgICAgY29uc3QgZHggPSB0aGlzLm9jdG9wdXMueCAtIHJvY2sueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5vY3RvcHVzLnkgLSByb2NrLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDAuMDAxO1xuICAgICAgY29uc3QgbWluRGlzdCA9IHJvY2sucmFkaXVzICogMC43MiArIHRoaXMub2N0b3B1cy5tYW50bGVSYWRpdXM7XG4gICAgICBpZiAoZGlzdCA8IG1pbkRpc3QpIHtcbiAgICAgICAgdGhpcy5vY3RvcHVzLnggPSByb2NrLnggKyAoZHggLyBkaXN0KSAqIG1pbkRpc3Q7XG4gICAgICAgIHRoaXMub2N0b3B1cy55ID0gcm9jay55ICsgKGR5IC8gZGlzdCkgKiBtaW5EaXN0O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsYW1wIHRvIHJlZWYgYXJlbmEgYm91bmRzXG4gICAgY29uc3QgcGFkQm91bmQgPSA0NjtcbiAgICB0aGlzLm9jdG9wdXMueCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMub2N0b3B1cy54LCBwYWRCb3VuZCwgdGhpcy5sZXZlbC53aWR0aCAtIHBhZEJvdW5kKTtcbiAgICB0aGlzLm9jdG9wdXMueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMub2N0b3B1cy55LCBwYWRCb3VuZCwgdGhpcy5sZXZlbC5oZWlnaHQgLSBwYWRCb3VuZCk7XG5cbiAgICAvLyBBc3NpZ24gOCBzZW1pLWF1dG9ub21vdXMgYXJtcyB0byBuZWFyYnkgdGFza3MsIGFuY2hvciByb2NrcywgYW5kIGNvcmFsXG4gICAgY29uc3QgYWN0aXZlVW5maW5pc2hlZCA9IHRoaXMudGFza3NcbiAgICAgIC5maWx0ZXIoKHQpID0+ICF0LmNvbXBsZXRlZClcbiAgICAgIC5tYXAoKHQpID0+ICh7IGlkOiB0LmlkLCB4OiB0LngsIHk6IHQueSwgcmFkaXVzOiAzNCwga2luZDogdC5raW5kIH0pKTtcblxuICAgIHRoaXMub2N0b3B1cy5hc3NpZ25Bcm1UYXNrcyh0aGlzLmFuY2hvcnMsIGFjdGl2ZVVuZmluaXNoZWQsIHRoaXMucGF0Y2hlcyk7XG4gICAgdGhpcy5vY3RvcHVzLnVwZGF0ZShkdCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBUYXNrcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGFsbERvbmUgPSB0cnVlO1xuICAgIGZvciAoY29uc3QgdGFzayBvZiB0aGlzLnRhc2tzKSB7XG4gICAgICBpZiAodGFzay5jb21wbGV0ZWQpIGNvbnRpbnVlO1xuICAgICAgYWxsRG9uZSA9IGZhbHNlO1xuXG4gICAgICBjb25zdCBhcm1zT25UYXNrID0gdGhpcy5vY3RvcHVzLmFjdGl2ZVRhc2tBcm1Db3VudHMuZ2V0KHRhc2suaWQpID8/IDA7XG4gICAgICBpZiAoYXJtc09uVGFzayA+IDApIHtcbiAgICAgICAgLy8gTW9yZSBhcm1zID0gZmFzdGVyIHVuc2NyZXdpbmcgLyBsb2NrLXBpY2tpbmchXG4gICAgICAgIGNvbnN0IHJhdGUgPSAwLjc1ICsgYXJtc09uVGFzayAqIDAuMzU7XG4gICAgICAgIHRhc2sucHJvZ3Jlc3MgPSBNYXRoLm1pbih0YXNrLmR1cmF0aW9uLCB0YXNrLnByb2dyZXNzICsgZHQgKiByYXRlKTtcbiAgICAgICAgdGFzay50aWNrQWNjdW0gKz0gZHQgKiByYXRlO1xuXG4gICAgICAgIC8vIFZpc3VhbCBmZWVkYmFjazogamFyIHNwaW5zIHdoaWxlIHVuc2NyZXdpbmcsIGNoZXN0IHNoYWtlcyBnZW50bHkgd2hpbGUgdHVybmluZyBydXN0eSBsb2NrXG4gICAgICAgIGlmICh0YXNrLmtpbmQgPT09ICdqYXInKSB7XG4gICAgICAgICAgdGFzay5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAyLjY7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGFzay5zcHJpdGUueCA9IHRhc2sueCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMyKSAqIDEuODtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0YXNrLnRpY2tBY2N1bSA+PSAwLjQyKSB7XG4gICAgICAgICAgdGFzay50aWNrQWNjdW0gPSAwO1xuICAgICAgICAgIHRoaXMucGxheVNmeCgndGljaycsIHsgdm9sdW1lOiAwLjUsIGppdHRlcjogMC4xNCB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0YXNrLnByb2dyZXNzID49IHRhc2suZHVyYXRpb24pIHtcbiAgICAgICAgICB0YXNrLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgICAgdGFzay5zcHJpdGUueCA9IHRhc2sueDtcbiAgICAgICAgICB0YXNrLnNwcml0ZS5zZXRBbHBoYSgwLjM4KS5zZXRUaW50KDB4NmZmZmU5KTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IHRhc2sua2luZCA9PT0gJ2NoZXN0JyA/IDM1MCA6IDI1MDtcbiAgICAgICAgICB0aGlzLnBsYXlTZngoJ2RvbmUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgICAgICB0aGlzLnNwYXduQnViYmxlcyh0YXNrLngsIHRhc2sueSwgMTgsIDB4ZmZkMTY2KTtcbiAgICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDIwKTtcblxuICAgICAgICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMudGFza3MuZmlsdGVyKCh0KSA9PiAhdC5jb21wbGV0ZWQpLmxlbmd0aDtcbiAgICAgICAgICBpZiAocmVtYWluaW5nID09PSAwKSB7XG4gICAgICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ0FMTCBQRUFSTFMgQ09MTEVDVEVEISBTV0lNIFRPIFRIRSBSRUVGIFNBTkNUVUFSWSEnLCAzMjAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICAgICAgICBgJHt0YXNrLmtpbmQgPT09ICdqYXInID8gJ1BFQVJMIEpBUiBPUEVORUQhJyA6ICdTVU5LRU4gTE9DSyBQSUNLRUQhJ30gKCR7cmVtYWluaW5nfSBsZWZ0KWAsXG4gICAgICAgICAgICAgIDIwMDBcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0YXNrLnNwcml0ZS54ID0gdGFzay54O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBleGl0IHBvcnRhbCBzdGF0ZVxuICAgIGNvbnN0IGV4aXRVbmxvY2tlZCA9IHRoaXMudGFza3MuZXZlcnkoKHQpID0+IHQuY29tcGxldGVkKTtcbiAgICBpZiAoZXhpdFVubG9ja2VkKSB7XG4gICAgICB0aGlzLmV4aXRTcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgICB0aGlzLmV4aXRTcHJpdGUucm90YXRpb24gKz0gZHQgKiAwLjc7XG4gICAgICB0aGlzLmV4aXRMYWJlbC5zZXRUZXh0KCdTQU5DVFVBUlkgT1BFTiEnKS5zZXRDb2xvcignIzUyZjJlMCcpO1xuICAgIH0gZWxzZSBpZiAoIWFsbERvbmUpIHtcbiAgICAgIGNvbnN0IGRvbmVDb3VudCA9IHRoaXMudGFza3MuZmlsdGVyKCh0KSA9PiB0LmNvbXBsZXRlZCkubGVuZ3RoO1xuICAgICAgdGhpcy5leGl0TGFiZWwuc2V0VGV4dChgU0FOQ1RVQVJZICgke2RvbmVDb3VudH0vJHt0aGlzLnRhc2tzLmxlbmd0aH0gUEVBUkxTKWApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcEhhemFyZHNBbmRFeGl0KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBSZXN0aW5nIFNjb3JwaW9uZmlzaCBzdGluZyBoYXphcmRcbiAgICBpZiAodGhpcy5vY3RvcHVzLmludnVsblRpbWVyIDw9IDApIHtcbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNjb3JwaW9ucykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh0aGlzLm9jdG9wdXMueCAtIHMueCwgdGhpcy5vY3RvcHVzLnkgLSBzLnkpO1xuICAgICAgICBpZiAoZCA8IHMucmFkaXVzICsgdGhpcy5vY3RvcHVzLm1hbnRsZVJhZGl1cyAqIDAuNzIpIHtcbiAgICAgICAgICB0aGlzLmRhbWFnZVBsYXllcihzLngsIHMueSwgJ1NUVU5HIEJZIEEgU0NPUlBJT05GSVNIIScpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gRXhpdCBTYW5jdHVhcnkgY2hlY2tcbiAgICBjb25zdCBleGl0VW5sb2NrZWQgPSB0aGlzLnRhc2tzLmV2ZXJ5KCh0KSA9PiB0LmNvbXBsZXRlZCk7XG4gICAgaWYgKGV4aXRVbmxvY2tlZCkge1xuICAgICAgY29uc3QgZGlzdEV4aXQgPSBNYXRoLmh5cG90KFxuICAgICAgICB0aGlzLm9jdG9wdXMueCAtIHRoaXMubGV2ZWwuZXhpdC54LFxuICAgICAgICB0aGlzLm9jdG9wdXMueSAtIHRoaXMubGV2ZWwuZXhpdC55XG4gICAgICApO1xuICAgICAgaWYgKGRpc3RFeGl0IDwgNjQpIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSA1MDAgKyB0aGlzLmxpdmVzICogMTUwO1xuICAgICAgICB0aGlzLnBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC45IH0pO1xuICAgICAgICB0aGlzLnNwYXduQnViYmxlcyh0aGlzLmxldmVsLmV4aXQueCwgdGhpcy5sZXZlbC5leGl0LnksIDI0LCAweDUyZjJlMCk7XG4gICAgICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ3N0YWdlY2xlYXInO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHZvaWQgZHQ7XG4gIH1cblxuICBwcml2YXRlIGRhbWFnZVBsYXllcihmcm9tWDogbnVtYmVyLCBmcm9tWTogbnVtYmVyLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm9jdG9wdXMuaW52dWxuVGltZXIgPiAwIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMub2N0b3B1cy5pbnZ1bG5UaW1lciA9IDEuNjtcbiAgICB0aGlzLm9jdG9wdXMuaHVydEZsYXNoVGltZXIgPSAwLjg1O1xuXG4gICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMih0aGlzLm9jdG9wdXMueSAtIGZyb21ZLCB0aGlzLm9jdG9wdXMueCAtIGZyb21YKTtcbiAgICB0aGlzLm9jdG9wdXMudnggPSBNYXRoLmNvcyhhbmcpICogMzIwO1xuICAgIHRoaXMub2N0b3B1cy52eSA9IE1hdGguc2luKGFuZykgKiAzMjA7XG5cbiAgICB0aGlzLnBsYXlTZngoJ2h1cnQnLCB7IHZvbHVtZTogMC45IH0pO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDgpO1xuICAgIHRoaXMuc3Bhd25CdWJibGVzKHRoaXMub2N0b3B1cy54LCB0aGlzLm9jdG9wdXMueSwgMTIsIDB4ZmY1ZDhmKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDQwKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KHJlYXNvbiwgMTgwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwSW5rQ2xvdWRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5pbmtDbG91ZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGNsb3VkID0gdGhpcy5pbmtDbG91ZHNbaV07XG4gICAgICBjbG91ZC5saWZlIC09IGR0O1xuICAgICAgY2xvdWQucmFkaXVzICs9IChjbG91ZC5tYXhSYWRpdXMgLSBjbG91ZC5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiA2LjUpO1xuICAgICAgaWYgKGNsb3VkLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmlua0Nsb3Vkcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwRWVscyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdW5kZXJmb290ID0gdGhpcy5nZXRUZXJyYWluQXQodGhpcy5vY3RvcHVzLngsIHRoaXMub2N0b3B1cy55KTtcbiAgICBjb25zdCBpc01hdGNoZWQgPSB0aGlzLm9jdG9wdXMuY2FtbyA9PT0gdW5kZXJmb290O1xuICAgIGNvbnN0IHBsYXllclNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLm9jdG9wdXMudngsIHRoaXMub2N0b3B1cy52eSk7XG4gICAgbGV0IGFueVNlZWluZyA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCBlZWwgb2YgdGhpcy5lZWxzKSB7XG4gICAgICBlZWwuc3dpbVBoYXNlICs9IGR0ICogKGVlbC5zdGF0ZSA9PT0gJ2FsZXJ0JyA/IDkuNSA6IDUuMik7XG4gICAgICBpZiAoZWVsLmx1bmdlQ29vbGRvd24gPiAwKSBlZWwubHVuZ2VDb29sZG93biA9IE1hdGgubWF4KDAsIGVlbC5sdW5nZUNvb2xkb3duIC0gZHQpO1xuXG4gICAgICAvLyBDaGVjayBpZiBibGluZGVkIGJ5IGFuIGFjdGl2ZSBJbmsgQ2xvdWRcbiAgICAgIGZvciAoY29uc3QgY2xvdWQgb2YgdGhpcy5pbmtDbG91ZHMpIHtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoZWVsLnggLSBjbG91ZC54LCBlZWwueSAtIGNsb3VkLnkpIDwgY2xvdWQucmFkaXVzICsgMjYpIHtcbiAgICAgICAgICBpZiAoZWVsLnN0YXRlICE9PSAnc3R1bm5lZCcpIHtcbiAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgICAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdNT1JBWSBFRUwgQkxJTkRFRCBCWSBJTkshJywgMTYwMCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGVlbC5zdGF0ZSA9ICdzdHVubmVkJztcbiAgICAgICAgICBlZWwuc3R1blRpbWVyID0gNC4wO1xuICAgICAgICAgIGVlbC5hbGVydFRpbWVyID0gMDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoZWVsLnN0YXRlID09PSAnc3R1bm5lZCcpIHtcbiAgICAgICAgZWVsLnN0dW5UaW1lciAtPSBkdDtcbiAgICAgICAgZWVsLmFuZ2xlICs9IGR0ICogMy44O1xuICAgICAgICBlZWwuc3ByaXRlLnNldFRpbnQoMHhhNzhiZmEpO1xuICAgICAgICBlZWwuc3R1bkljb24uc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihlZWwueCwgZWVsLnkgLSAzNik7XG4gICAgICAgIGlmIChlZWwuc3R1blRpbWVyIDw9IDApIHtcbiAgICAgICAgICBlZWwuc3RhdGUgPSAncGF0cm9sJztcbiAgICAgICAgICBlZWwuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICAgIGVlbC5zdHVuSWNvbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgICBlZWwuc3ByaXRlLnNldFBvc2l0aW9uKGVlbC54LCBlZWwueSkuc2V0Um90YXRpb24oZWVsLmFuZ2xlKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGVlbC5zdHVuSWNvbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGVlbC5zcHJpdGUuY2xlYXJUaW50KCk7XG5cbiAgICAgIC8vIFZpc2lvbiBjb25lIGRldGVjdGlvbiAob25seSBkdXJpbmcgYWN0aXZlIHBsYXlpbmcpXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCBkeCA9IHRoaXMub2N0b3B1cy54IC0gZWVsLng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGhpcy5vY3RvcHVzLnkgLSBlZWwueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3QgYW5nbGVUb1BsYXllciA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgICAgbGV0IGFuZ2xlRGlmZiA9IGFuZ2xlVG9QbGF5ZXIgLSBlZWwuYW5nbGU7XG4gICAgICAgIHdoaWxlIChhbmdsZURpZmYgPiBNYXRoLlBJKSBhbmdsZURpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgICAgIHdoaWxlIChhbmdsZURpZmYgPCAtTWF0aC5QSSkgYW5nbGVEaWZmICs9IE1hdGguUEkgKiAyO1xuXG4gICAgICAgIGNvbnN0IGluQ29uZSA9IGRpc3QgPCBlZWwudmlzaW9uUmFuZ2UgJiYgTWF0aC5hYnMoYW5nbGVEaWZmKSA8IGVlbC52aXNpb25IYWxmQW5nbGU7XG4gICAgICAgIGNvbnN0IHRvb0Nsb3NlID0gZGlzdCA8IDU4ICYmICghaXNNYXRjaGVkIHx8IHBsYXllclNwZWVkID4gODApO1xuXG4gICAgICAgIGlmIChpbkNvbmUgfHwgdG9vQ2xvc2UpIHtcbiAgICAgICAgICAvLyBDYW1vdWZsYWdlIGVmZmVjdGl2ZW5lc3M6XG4gICAgICAgICAgLy8gTWF0Y2hlZCArIHNsb3cvc3RpbGwgPT4gaW52aXNpYmxlIVxuICAgICAgICAgIC8vIE1hdGNoZWQgKyBmYXN0IHN3aW1taW5nID0+IG1vZGVyYXRlIHN1c3BpY2lvblxuICAgICAgICAgIC8vIE1pc21hdGNoZWQgPT4gaW5zdGFudCByYXBpZCBhbGVydCFcbiAgICAgICAgICBsZXQgZGV0ZWN0UmF0ZSA9IDA7XG4gICAgICAgICAgaWYgKCFpc01hdGNoZWQpIHtcbiAgICAgICAgICAgIGRldGVjdFJhdGUgPSAxLjY1ICsgKDEgLSBkaXN0IC8gZWVsLnZpc2lvblJhbmdlKSAqIDEuNDtcbiAgICAgICAgICB9IGVsc2UgaWYgKHBsYXllclNwZWVkID4gOTUpIHtcbiAgICAgICAgICAgIGRldGVjdFJhdGUgPSAwLjcyO1xuICAgICAgICAgIH0gZWxzZSBpZiAodG9vQ2xvc2UpIHtcbiAgICAgICAgICAgIGRldGVjdFJhdGUgPSAwLjk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGRldGVjdFJhdGUgPiAwKSB7XG4gICAgICAgICAgICBhbnlTZWVpbmcgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5zdGVhbHRoRGV0ZWN0aW9uID0gTWF0aC5taW4oMSwgdGhpcy5zdGVhbHRoRGV0ZWN0aW9uICsgZGV0ZWN0UmF0ZSAqIGR0KTtcbiAgICAgICAgICAgIGlmICh0aGlzLnN0ZWFsdGhEZXRlY3Rpb24gPj0gMC45NSAmJiBlZWwuc3RhdGUgIT09ICdhbGVydCcpIHtcbiAgICAgICAgICAgICAgZWVsLnN0YXRlID0gJ2FsZXJ0JztcbiAgICAgICAgICAgICAgZWVsLmFsZXJ0VGltZXIgPSAzLjQ7XG4gICAgICAgICAgICAgIHRoaXMucGxheVNmeCgnYWxlcnQnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgICAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdTUE9UVEVEISBKRVQgREFTSCBPUiBJTksgU1RSSUtFIScsIDE3MDApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBNb3ZlbWVudCBBSVxuICAgICAgbGV0IHRhcmdldFg6IG51bWJlcjtcbiAgICAgIGxldCB0YXJnZXRZOiBudW1iZXI7XG4gICAgICBsZXQgc3BlZWQgPSBlZWwuYmFzZVNwZWVkO1xuXG4gICAgICBpZiAoZWVsLnN0YXRlID09PSAnYWxlcnQnICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGFyZ2V0WCA9IHRoaXMub2N0b3B1cy54O1xuICAgICAgICB0YXJnZXRZID0gdGhpcy5vY3RvcHVzLnk7XG4gICAgICAgIHNwZWVkID0gZWVsLmJhc2VTcGVlZCAqIDEuNjg7XG4gICAgICAgIGVlbC5hbGVydFRpbWVyIC09IGR0O1xuXG4gICAgICAgIC8vIElmIHBsYXllciByZS1jYW1vdWZsYWdlcyBjbGVhbmx5IGZhciBlbm91Z2ggYXdheSwgZWVsIGxvc2VzIHRyYWNrIHNvb25lclxuICAgICAgICBjb25zdCBkaXN0UGxheWVyID0gTWF0aC5oeXBvdCh0aGlzLm9jdG9wdXMueCAtIGVlbC54LCB0aGlzLm9jdG9wdXMueSAtIGVlbC55KTtcbiAgICAgICAgaWYgKGlzTWF0Y2hlZCAmJiBwbGF5ZXJTcGVlZCA8IDQ1ICYmIGRpc3RQbGF5ZXIgPiAxNzUpIHtcbiAgICAgICAgICBlZWwuYWxlcnRUaW1lciAtPSBkdCAqIDEuODtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChlZWwuYWxlcnRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgZWVsLnN0YXRlID0gJ3BhdHJvbCc7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHdwID0gZWVsLndheXBvaW50c1tlZWwud3BJbmRleF07XG4gICAgICAgIHRhcmdldFggPSB3cC54O1xuICAgICAgICB0YXJnZXRZID0gd3AueTtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QodGFyZ2V0WCAtIGVlbC54LCB0YXJnZXRZIC0gZWVsLnkpIDwgMjIpIHtcbiAgICAgICAgICBlZWwud3BJbmRleCA9IChlZWwud3BJbmRleCArIDEpICUgZWVsLndheXBvaW50cy5sZW5ndGg7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgZGVzaXJlZEFuZ2xlID0gTWF0aC5hdGFuMih0YXJnZXRZIC0gZWVsLnksIHRhcmdldFggLSBlZWwueCk7XG4gICAgICBsZXQgZGlmZiA9IGRlc2lyZWRBbmdsZSAtIGVlbC5hbmdsZTtcbiAgICAgIHdoaWxlIChkaWZmID4gTWF0aC5QSSkgZGlmZiAtPSBNYXRoLlBJICogMjtcbiAgICAgIHdoaWxlIChkaWZmIDwgLU1hdGguUEkpIGRpZmYgKz0gTWF0aC5QSSAqIDI7XG4gICAgICBlZWwuYW5nbGUgKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogKGVlbC5zdGF0ZSA9PT0gJ2FsZXJ0JyA/IDcuNSA6IDQuMikpO1xuXG4gICAgICBlZWwueCArPSBNYXRoLmNvcyhlZWwuYW5nbGUpICogc3BlZWQgKiBkdDtcbiAgICAgIGVlbC55ICs9IE1hdGguc2luKGVlbC5hbmdsZSkgKiBzcGVlZCAqIGR0O1xuXG4gICAgICAvLyBTdWJ0bGUgc3dpbW1pbmcgYm9keSB1bmR1bGF0aW9uXG4gICAgICBjb25zdCB3b2JibGUgPSBNYXRoLnNpbihlZWwuc3dpbVBoYXNlKSAqIDAuMDg7XG4gICAgICBlZWwuc3ByaXRlLnNldFBvc2l0aW9uKGVlbC54LCBlZWwueSkuc2V0Um90YXRpb24oZWVsLmFuZ2xlICsgd29iYmxlKTtcblxuICAgICAgLy8gQml0ZSBjb2xsaXNpb24gb24gYWxlcnRlZCBlZWxcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIGVlbC5zdGF0ZSA9PT0gJ2FsZXJ0JyAmJiBlZWwubHVuZ2VDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGNvbnN0IGJpdGVEaXN0ID0gTWF0aC5oeXBvdCh0aGlzLm9jdG9wdXMueCAtIGVlbC54LCB0aGlzLm9jdG9wdXMueSAtIGVlbC55KTtcbiAgICAgICAgaWYgKGJpdGVEaXN0IDwgNDgpIHtcbiAgICAgICAgICBlZWwubHVuZ2VDb29sZG93biA9IDEuNTtcbiAgICAgICAgICBlZWwuc3RhdGUgPSAncGF0cm9sJztcbiAgICAgICAgICB0aGlzLnN0ZWFsdGhEZXRlY3Rpb24gPSAwLjI1O1xuICAgICAgICAgIHRoaXMuZGFtYWdlUGxheWVyKGVlbC54LCBlZWwueSwgJ0JJVFRFTiBCWSBBIE1PUkFZIEVFTCEnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghYW55U2VlaW5nICYmIHRoaXMuc3RlYWx0aERldGVjdGlvbiA+IDApIHtcbiAgICAgIHRoaXMuc3RlYWx0aERldGVjdGlvbiA9IE1hdGgubWF4KDAsIHRoaXMuc3RlYWx0aERldGVjdGlvbiAtIGR0ICogMC40Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwQnViYmxlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnViYmxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYnViYmxlc1tpXTtcbiAgICAgIGIueCArPSBiLnZ4ICogZHQ7XG4gICAgICBiLnkgKz0gYi52eSAqIGR0O1xuICAgICAgYi52eCAqPSAwLjk0O1xuICAgICAgYi52eSAqPSAwLjk0O1xuICAgICAgYi5saWZlIC09IGR0O1xuICAgICAgaWYgKGIubGlmZSA8PSAwKSB0aGlzLmJ1YmJsZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ3VycmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY3VycmVudEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMubGV2ZWwuY3VycmVudHMpIHtcbiAgICAgIC8vIFNvZnQgY3VycmVudCBsYW5lIHRpbnRcbiAgICAgIGcuZmlsbFN0eWxlKDB4NDhlNWZmLCAwLjExKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGMueCwgYy55LCBjLndpZHRoLCBjLmhlaWdodCwgMjYpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHg3MmVjZTAsIDAuMjgpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChjLngsIGMueSwgYy53aWR0aCwgYy5oZWlnaHQsIDI2KTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZmxvd2luZyBzdHJlYW1saW5lc1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihjLnZ5LCBjLnZ4KTtcbiAgICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdChjLnZ4LCBjLnZ5KTtcbiAgICAgIGNvbnN0IHJvd3MgPSA0O1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgICAgY29uc3QgcnkgPSBjLnkgKyAoKHIgKyAwLjUpIC8gcm93cykgKiBjLmhlaWdodDtcbiAgICAgICAgY29uc3QgdCA9ICgodGhpcy5zaW1UaW1lICogKHNwZWVkICogMC4wMDgpICsgciAqIDAuMzcpICUgMSk7XG4gICAgICAgIGNvbnN0IHN0YXJ0WCA9IGMudnggPj0gMCA/IGMueCArIDE4ICsgdCAqIChjLndpZHRoIC0gNzYpIDogYy54ICsgYy53aWR0aCAtIDE4IC0gdCAqIChjLndpZHRoIC0gNzYpO1xuICAgICAgICBjb25zdCBlbmRYID0gc3RhcnRYICsgTWF0aC5jb3MoYW5nKSAqIDQ0O1xuICAgICAgICBjb25zdCBlbmRZID0gcnkgKyBNYXRoLnNpbihhbmcpICogNDQ7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIDB4OWJmNmZmLCAwLjU1ICogTWF0aC5zaW4odCAqIE1hdGguUEkpKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oc3RhcnRYLCByeSk7XG4gICAgICAgIGcubGluZVRvKGVuZFgsIGVuZFkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVlbFZpc2lvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudmlzaW9uR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgZWVsIG9mIHRoaXMuZWVscykge1xuICAgICAgaWYgKGVlbC5zdGF0ZSA9PT0gJ3N0dW5uZWQnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGlzQWxlcnQgPSBlZWwuc3RhdGUgPT09ICdhbGVydCc7XG4gICAgICBjb25zdCBmaWxsQ29sID0gaXNBbGVydCA/IDB4ZmY0ZDVhIDogdGhpcy5zdGVhbHRoRGV0ZWN0aW9uID4gMC4zNSA/IDB4ZmZkMTY2IDogMHg3MmYyZDg7XG4gICAgICBjb25zdCBhbHBoYSA9IGlzQWxlcnQgPyAwLjI4IDogMC4xNztcblxuICAgICAgY29uc3Qgc3RhcnRBID0gZWVsLmFuZ2xlIC0gZWVsLnZpc2lvbkhhbGZBbmdsZTtcbiAgICAgIGNvbnN0IGVuZEEgPSBlZWwuYW5nbGUgKyBlZWwudmlzaW9uSGFsZkFuZ2xlO1xuXG4gICAgICBnLmZpbGxTdHlsZShmaWxsQ29sLCBhbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oZWVsLngsIGVlbC55KTtcbiAgICAgIGcuYXJjKGVlbC54LCBlZWwueSwgZWVsLnZpc2lvblJhbmdlLCBzdGFydEEsIGVuZEEsIGZhbHNlKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAgIGcubGluZVN0eWxlKDIsIGZpbGxDb2wsIGlzQWxlcnQgPyAwLjcyIDogMC4zOCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oZWVsLngsIGVlbC55KTtcbiAgICAgIGcuYXJjKGVlbC54LCBlZWwueSwgZWVsLnZpc2lvblJhbmdlLCBzdGFydEEsIGVuZEEsIGZhbHNlKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcklua0Nsb3VkcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5pbmtHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgY2xvdWQgb2YgdGhpcy5pbmtDbG91ZHMpIHtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLm1pbigxLCBjbG91ZC5saWZlIC8gMS4yKTtcbiAgICAgIGNvbnN0IHNjYWxlID0gY2xvdWQucmFkaXVzIC8gY2xvdWQubWF4UmFkaXVzO1xuICAgICAgZm9yIChjb25zdCBibG9iIG9mIGNsb3VkLmJsb2JzKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MTYwYzI5LCAwLjcyICogZmFkZSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShjbG91ZC54ICsgYmxvYi5veCAqIHNjYWxlLCBjbG91ZC55ICsgYmxvYi5veSAqIHNjYWxlLCBibG9iLnIgKiBzY2FsZSk7XG4gICAgICB9XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4OWQ2YmZmLCAwLjQ1ICogZmFkZSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjbG91ZC54LCBjbG91ZC55LCBjbG91ZC5yYWRpdXMgKiAwLjkyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRhc2tzQW5kRlgoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gU3VidGxlIGFuY2hvciBhdXJhIHdoZW4gb2N0b3B1cyBpcyBuZWFyIGEgcm9ja1xuICAgIGZvciAoY29uc3Qgcm9jayBvZiB0aGlzLmFuY2hvcnMpIHtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHRoaXMub2N0b3B1cy54IC0gcm9jay54LCB0aGlzLm9jdG9wdXMueSAtIHJvY2sueSk7XG4gICAgICBpZiAoZCA8IHJvY2sucmFkaXVzICsgMTEyICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweDUyZjJlMCwgMC40NSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDYpICogMC4yKTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocm9jay54LCByb2NrLnksIHJvY2sucmFkaXVzICsgOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gUmFkaWFsIHByb2dyZXNzIGluZGljYXRvcnMgb24gaW50ZXJhY3RpdmUgYXJtIHRhc2tzXG4gICAgZm9yIChjb25zdCB0YXNrIG9mIHRoaXMudGFza3MpIHtcbiAgICAgIGlmICh0YXNrLmNvbXBsZXRlZCkgY29udGludWU7XG4gICAgICBjb25zdCBwY3QgPSB0YXNrLnByb2dyZXNzIC8gdGFzay5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IGFjdGl2ZUFybXMgPSB0aGlzLm9jdG9wdXMuYWN0aXZlVGFza0FybUNvdW50cy5nZXQodGFzay5pZCkgPz8gMDtcblxuICAgICAgLy8gSWRsZSBiZWFjb24gcmluZyBzbyBvYmplY3RpdmVzIHN0YW5kIG91dCBjbGVhcmx5XG4gICAgICBjb25zdCBwdWxzZSA9IDQyICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNCkgKiA0O1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmZDE2NiwgYWN0aXZlQXJtcyA+IDAgPyAwLjkgOiAwLjQ4KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHRhc2sueCwgdGFzay55LCBwdWxzZSk7XG5cbiAgICAgIGlmIChwY3QgPiAwIHx8IGFjdGl2ZUFybXMgPiAwKSB7XG4gICAgICAgIC8vIERhcmsgYmFja2luZyByaW5nXG4gICAgICAgIGcubGluZVN0eWxlKDcsIDB4MDUyMjMwLCAwLjg1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUodGFzay54LCB0YXNrLnksIDQ4KTtcbiAgICAgICAgLy8gQWN0aXZlIHByb2dyZXNzIGFyY1xuICAgICAgICBnLmxpbmVTdHlsZSg1LCAweGZmZDE2NiwgMSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKFxuICAgICAgICAgIHRhc2sueCxcbiAgICAgICAgICB0YXNrLnksXG4gICAgICAgICAgNDgsXG4gICAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAgIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogTWF0aC5tYXgoMC4wNCwgcGN0KSxcbiAgICAgICAgICBmYWxzZVxuICAgICAgICApO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBFeGl0IHBvcnRhbCBnbG93IHdoZW4gdW5sb2NrZWRcbiAgICBpZiAodGhpcy50YXNrcy5ldmVyeSgodCkgPT4gdC5jb21wbGV0ZWQpKSB7XG4gICAgICBjb25zdCByID0gNjggKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA1KSAqIDg7XG4gICAgICBnLmxpbmVTdHlsZSg0LCAweDUyZjJlMCwgMC44NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmxldmVsLmV4aXQueCwgdGhpcy5sZXZlbC5leGl0LnksIHIpO1xuICAgIH1cblxuICAgIC8vIDNiLiBTdWJ0bGUgZGllZ2V0aWMgb2JqZWN0aXZlIGNvbXBhc3MgY2hldnJvbiBuZWFyIHRoZSBvY3RvcHVzXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGxldCB0YXJnZXRYID0gdGhpcy5sZXZlbC5leGl0Lng7XG4gICAgICBsZXQgdGFyZ2V0WSA9IHRoaXMubGV2ZWwuZXhpdC55O1xuICAgICAgbGV0IHBvaW50ZXJDb2wgPSAweDUyZjJlMDtcbiAgICAgIGNvbnN0IHVuZmluaXNoZWQgPSB0aGlzLnRhc2tzLmZpbHRlcigodCkgPT4gIXQuY29tcGxldGVkKTtcbiAgICAgIGlmICh1bmZpbmlzaGVkLmxlbmd0aCA+IDApIHtcbiAgICAgICAgbGV0IGJlc3REID0gSW5maW5pdHk7XG4gICAgICAgIGZvciAoY29uc3QgdCBvZiB1bmZpbmlzaGVkKSB7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QodC54IC0gdGhpcy5vY3RvcHVzLngsIHQueSAtIHRoaXMub2N0b3B1cy55KTtcbiAgICAgICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgICAgICBiZXN0RCA9IGQ7XG4gICAgICAgICAgICB0YXJnZXRYID0gdC54O1xuICAgICAgICAgICAgdGFyZ2V0WSA9IHQueTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgcG9pbnRlckNvbCA9IDB4ZmZkMTY2O1xuICAgICAgfVxuICAgICAgY29uc3QgZGlzdFRvVGFyZ2V0ID0gTWF0aC5oeXBvdCh0YXJnZXRYIC0gdGhpcy5vY3RvcHVzLngsIHRhcmdldFkgLSB0aGlzLm9jdG9wdXMueSk7XG4gICAgICBpZiAoZGlzdFRvVGFyZ2V0ID4gMTc1KSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIodGFyZ2V0WSAtIHRoaXMub2N0b3B1cy55LCB0YXJnZXRYIC0gdGhpcy5vY3RvcHVzLngpO1xuICAgICAgICBjb25zdCByID0gNTY7XG4gICAgICAgIGNvbnN0IHRpcFggPSB0aGlzLm9jdG9wdXMueCArIE1hdGguY29zKGFuZykgKiAociArIDEwKTtcbiAgICAgICAgY29uc3QgdGlwWSA9IHRoaXMub2N0b3B1cy55ICsgTWF0aC5zaW4oYW5nKSAqIChyICsgMTApO1xuICAgICAgICBjb25zdCBsZWZ0WCA9IHRoaXMub2N0b3B1cy54ICsgTWF0aC5jb3MoYW5nIC0gMC4xNikgKiByO1xuICAgICAgICBjb25zdCBsZWZ0WSA9IHRoaXMub2N0b3B1cy55ICsgTWF0aC5zaW4oYW5nIC0gMC4xNikgKiByO1xuICAgICAgICBjb25zdCByaWdodFggPSB0aGlzLm9jdG9wdXMueCArIE1hdGguY29zKGFuZyArIDAuMTYpICogcjtcbiAgICAgICAgY29uc3QgcmlnaHRZID0gdGhpcy5vY3RvcHVzLnkgKyBNYXRoLnNpbihhbmcgKyAwLjE2KSAqIHI7XG4gICAgICAgIGcuZmlsbFN0eWxlKHBvaW50ZXJDb2wsIDAuODUpO1xuICAgICAgICBnLmZpbGxUcmlhbmdsZSh0aXBYLCB0aXBZLCBsZWZ0WCwgbGVmdFksIHJpZ2h0WCwgcmlnaHRZKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweDA0MjAyYywgMC45KTtcbiAgICAgICAgZy5zdHJva2VUcmlhbmdsZSh0aXBYLCB0aXBZLCBsZWZ0WCwgbGVmdFksIHJpZ2h0WCwgcmlnaHRZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBCdWJibGVzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnViYmxlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBiLmxpZmUgLyBiLm1heExpZmUpO1xuICAgICAgZy5maWxsU3R5bGUoYi5jb2xvciwgYWxwaGEgKiAwLjcyKTtcbiAgICAgIGcuZmlsbENpcmNsZShiLngsIGIueSwgYi5yKTtcbiAgICAgIGcubGluZVN0eWxlKDEsIDB4ZmZmZmZmLCBhbHBoYSAqIDAuOCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShiLngsIGIueSwgYi5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHVuZGVyZm9vdCA9IHRoaXMub2N0b3B1c1xuICAgICAgPyB0aGlzLmdldFRlcnJhaW5BdCh0aGlzLm9jdG9wdXMueCwgdGhpcy5vY3RvcHVzLnkpXG4gICAgICA6ICdzYW5kJztcbiAgICBjb25zdCBwZWFybHNDb2xsZWN0ZWQgPSB0aGlzLnRhc2tzLmZpbHRlcigodCkgPT4gdC5jb21wbGV0ZWQpLmxlbmd0aDtcbiAgICBjb25zdCBwZWFybHNUb3RhbCA9IHRoaXMudGFza3MubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiBNQVhfTElWRVMsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbE5hbWU6IHRoaXMubGV2ZWwubmFtZSxcbiAgICAgIHRvdGFsTGV2ZWxzOiBMRVZFTFMubGVuZ3RoLFxuICAgICAgcGVhcmxzQ29sbGVjdGVkLFxuICAgICAgcGVhcmxzVG90YWwsXG4gICAgICBleGl0VW5sb2NrZWQ6IHBlYXJsc1RvdGFsID4gMCAmJiBwZWFybHNDb2xsZWN0ZWQgPT09IHBlYXJsc1RvdGFsLFxuICAgICAgY2FtbzogdGhpcy5vY3RvcHVzPy5jYW1vID8/ICdzYW5kJyxcbiAgICAgIHVuZGVyZm9vdFRlcnJhaW46IHVuZGVyZm9vdCxcbiAgICAgIGlzQ2Ftb01hdGNoZWQ6ICh0aGlzLm9jdG9wdXM/LmNhbW8gPz8gJ3NhbmQnKSA9PT0gdW5kZXJmb290LFxuICAgICAgc3RlYWx0aERldGVjdGlvbjogTnVtYmVyKHRoaXMuc3RlYWx0aERldGVjdGlvbi50b0ZpeGVkKDIpKSxcbiAgICAgIGRhc2hDb29sZG93bjogTnVtYmVyKHRoaXMuZGFzaENvb2xkb3duLnRvRml4ZWQoMikpLFxuICAgICAgaW5rQ29vbGRvd246IE51bWJlcih0aGlzLmlua0Nvb2xkb3duLnRvRml4ZWQoMikpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5vY3RvcHVzPy54ID8/IDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMub2N0b3B1cz8ueSA/PyAwKSxcbiAgICAgICAgdng6IE1hdGgucm91bmQodGhpcy5vY3RvcHVzPy52eCA/PyAwKSxcbiAgICAgICAgdnk6IE1hdGgucm91bmQodGhpcy5vY3RvcHVzPy52eSA/PyAwKSxcbiAgICAgICAgYW5jaG9yZWQ6IHRoaXMub2N0b3B1cz8uaXNBbmNob3JlZCA/PyBmYWxzZSxcbiAgICAgICAgYWN0aXZlVGFza3M6IHRoaXMub2N0b3B1cz8uYWN0aXZlVGFza0FybUNvdW50cy5zaXplID8/IDAsXG4gICAgICB9LFxuICAgICAgZWVsc0FsZXJ0ZWQ6IHRoaXMuZWVscy5maWx0ZXIoKGUpID0+IGUuc3RhdGUgPT09ICdhbGVydCcpLmxlbmd0aCxcbiAgICB9O1xuICB9XG59XG5cbmV4cG9ydCB7IFRFUlJBSU5fT1JERVIgfTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBMZXZlbERlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1N1bmxpdCBTaGFsbG93cycsXG4gICAgc3VidGl0bGU6ICdNYXRjaCBjb3JhbCB0ZXh0dXJlcyB0byBldmFkZSBwYXRyb2xsaW5nIGVlbHMgYW5kIG9wZW4gMyBwZWFybCBjYWNoZXMuJyxcbiAgICB3aWR0aDogMTUyMCxcbiAgICBoZWlnaHQ6IDk2MCxcbiAgICBzcGF3bjogeyB4OiAxNzAsIHk6IDQ4MCB9LFxuICAgIGV4aXQ6IHsgeDogMTM2MCwgeTogNDgwIH0sXG4gICAgcGF0Y2hlczogW1xuICAgICAgeyB0eXBlOiAnYnJhaW4nLCB4OiAzNjAsIHk6IDI5MCwgcmFkaXVzOiAxMDgsIHJvdGF0aW9uOiAwLjMgfSxcbiAgICAgIHsgdHlwZTogJ2tlbHAnLCB4OiAzOTAsIHk6IDY5MCwgcmFkaXVzOiAxMTIsIHJvdGF0aW9uOiAtMC41IH0sXG4gICAgICB7IHR5cGU6ICdzdGFnaG9ybicsIHg6IDY5MCwgeTogNDcwLCByYWRpdXM6IDExOCwgcm90YXRpb246IDAuOSB9LFxuICAgICAgeyB0eXBlOiAnYnJhaW4nLCB4OiA5NjAsIHk6IDI2MCwgcmFkaXVzOiAxMTIsIHJvdGF0aW9uOiAtMC4yIH0sXG4gICAgICB7IHR5cGU6ICdrZWxwJywgeDogMTAyMCwgeTogNzAwLCByYWRpdXM6IDExNSwgcm90YXRpb246IDAuNyB9LFxuICAgICAgeyB0eXBlOiAnc3RhZ2hvcm4nLCB4OiAxMTkwLCB5OiA0NzAsIHJhZGl1czogMTA1LCByb3RhdGlvbjogMS40IH0sXG4gICAgXSxcbiAgICBhbmNob3JSb2NrczogW1xuICAgICAgeyB4OiA1NjAsIHk6IDI0NSwgcmFkaXVzOiA0NCB9LFxuICAgICAgeyB4OiA3OTAsIHk6IDcxMCwgcmFkaXVzOiA0NiB9LFxuICAgICAgeyB4OiAxMDg1LCB5OiAzOTAsIHJhZGl1czogNDQgfSxcbiAgICBdLFxuICAgIHRhc2tzOiBbXG4gICAgICB7IGlkOiAnbDFfamFyMScsIGtpbmQ6ICdqYXInLCB4OiA0NzAsIHk6IDI1NSwgZHVyYXRpb246IDIuNiwgbGFiZWw6ICdVbnNjcmV3IFBlYXJsIEphcicgfSxcbiAgICAgIHsgaWQ6ICdsMV9jaGVzdDEnLCBraW5kOiAnY2hlc3QnLCB4OiA3NTAsIHk6IDY1MCwgZHVyYXRpb246IDMuMiwgbGFiZWw6ICdUdXJuIFJ1c3R5IExvY2snIH0sXG4gICAgICB7IGlkOiAnbDFfamFyMicsIGtpbmQ6ICdqYXInLCB4OiAxMDU1LCB5OiAzMTUsIGR1cmF0aW9uOiAyLjgsIGxhYmVsOiAnVW5zY3JldyBQZWFybCBKYXInIH0sXG4gICAgXSxcbiAgICBzY29ycGlvbmZpc2g6IFtcbiAgICAgIHsgeDogNTUwLCB5OiA0ODAsIGFuZ2xlOiAwLjQgfSxcbiAgICAgIHsgeDogOTIwLCB5OiA1MjUsIGFuZ2xlOiAtMi40IH0sXG4gICAgXSxcbiAgICBlZWxzOiBbXG4gICAgICB7XG4gICAgICAgIHdheXBvaW50czogW1xuICAgICAgICAgIHsgeDogNTgwLCB5OiAxNzUgfSxcbiAgICAgICAgICB7IHg6IDk4MCwgeTogMTc1IH0sXG4gICAgICAgICAgeyB4OiA5ODAsIHk6IDQyMCB9LFxuICAgICAgICAgIHsgeDogNTgwLCB5OiA0MjAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3BlZWQ6IDExOCxcbiAgICAgICAgdmlzaW9uUmFuZ2U6IDI1NSxcbiAgICAgICAgdmlzaW9uSGFsZkFuZ2xlOiAwLjQ4LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd2F5cG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiA2NDAsIHk6IDc4NSB9LFxuICAgICAgICAgIHsgeDogMTE2MCwgeTogNzg1IH0sXG4gICAgICAgICAgeyB4OiAxMTYwLCB5OiA1NTUgfSxcbiAgICAgICAgICB7IHg6IDY0MCwgeTogNTU1IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwZWVkOiAxMjQsXG4gICAgICAgIHZpc2lvblJhbmdlOiAyNjAsXG4gICAgICAgIHZpc2lvbkhhbGZBbmdsZTogMC40OCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjdXJyZW50czogW1xuICAgICAgeyB4OiA0MzAsIHk6IDE5MCwgd2lkdGg6IDIyMCwgaGVpZ2h0OiAxNTAsIHZ4OiAtNjUsIHZ5OiAyMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnQ3VycmVudCBDYW55b24nLFxuICAgIHN1YnRpdGxlOiAnQW5jaG9yIGFuIGFybSBvbnRvIHJlZWYgcm9ja3MgdG8gcmVzaXN0IHN0cm9uZyBjdXJyZW50cyB3aGlsZSBwaWNraW5nIGxvY2tzLicsXG4gICAgd2lkdGg6IDE3MjAsXG4gICAgaGVpZ2h0OiAxMDYwLFxuICAgIHNwYXduOiB7IHg6IDE2MCwgeTogNTMwIH0sXG4gICAgZXhpdDogeyB4OiAxNTUwLCB5OiA1MzAgfSxcbiAgICBwYXRjaGVzOiBbXG4gICAgICB7IHR5cGU6ICdrZWxwJywgeDogMzUwLCB5OiAyNjAsIHJhZGl1czogMTEyLCByb3RhdGlvbjogMC40IH0sXG4gICAgICB7IHR5cGU6ICdzdGFnaG9ybicsIHg6IDM4MCwgeTogNzgwLCByYWRpdXM6IDExNCwgcm90YXRpb246IC0wLjYgfSxcbiAgICAgIHsgdHlwZTogJ2JyYWluJywgeDogNjgwLCB5OiA1MzAsIHJhZGl1czogMTIwLCByb3RhdGlvbjogMC4yIH0sXG4gICAgICB7IHR5cGU6ICdzdGFnaG9ybicsIHg6IDg5MCwgeTogMjQwLCByYWRpdXM6IDExMCwgcm90YXRpb246IDEuMSB9LFxuICAgICAgeyB0eXBlOiAna2VscCcsIHg6IDkzMCwgeTogODIwLCByYWRpdXM6IDExNiwgcm90YXRpb246IC0wLjMgfSxcbiAgICAgIHsgdHlwZTogJ2JyYWluJywgeDogMTIyMCwgeTogMzcwLCByYWRpdXM6IDExNSwgcm90YXRpb246IDAuOCB9LFxuICAgICAgeyB0eXBlOiAnc3RhZ2hvcm4nLCB4OiAxMjYwLCB5OiA3MTAsIHJhZGl1czogMTEwLCByb3RhdGlvbjogLTEuMSB9LFxuICAgIF0sXG4gICAgYW5jaG9yUm9ja3M6IFtcbiAgICAgIHsgeDogNTM1LCB5OiAzMTUsIHJhZGl1czogNDYgfSxcbiAgICAgIHsgeDogODI1LCB5OiA1NTAsIHJhZGl1czogNDggfSxcbiAgICAgIHsgeDogMTA4NSwgeTogNzc1LCByYWRpdXM6IDQ2IH0sXG4gICAgICB7IHg6IDEzMTUsIHk6IDQ3MCwgcmFkaXVzOiA0NCB9LFxuICAgIF0sXG4gICAgdGFza3M6IFtcbiAgICAgIHsgaWQ6ICdsMl9qYXIxJywga2luZDogJ2phcicsIHg6IDQ4NSwgeTogMjQ1LCBkdXJhdGlvbjogMi42LCBsYWJlbDogJ1Vuc2NyZXcgUGVhcmwgSmFyJyB9LFxuICAgICAgeyBpZDogJ2wyX2NoZXN0MScsIGtpbmQ6ICdjaGVzdCcsIHg6IDc2NSwgeTogNDk1LCBkdXJhdGlvbjogMy40LCBsYWJlbDogJ1R1cm4gUnVzdHkgTG9jaycgfSxcbiAgICAgIHsgaWQ6ICdsMl9jaGVzdDInLCBraW5kOiAnY2hlc3QnLCB4OiAxMDIwLCB5OiA4MTAsIGR1cmF0aW9uOiAzLjQsIGxhYmVsOiAnVHVybiBSdXN0eSBMb2NrJyB9LFxuICAgICAgeyBpZDogJ2wyX2phcjInLCBraW5kOiAnamFyJywgeDogMTI5NSwgeTogMzkwLCBkdXJhdGlvbjogMi44LCBsYWJlbDogJ1Vuc2NyZXcgUGVhcmwgSmFyJyB9LFxuICAgIF0sXG4gICAgc2NvcnBpb25maXNoOiBbXG4gICAgICB7IHg6IDQ2MCwgeTogNTQwLCBhbmdsZTogLTAuMyB9LFxuICAgICAgeyB4OiA3NzAsIHk6IDcyMCwgYW5nbGU6IDIuMiB9LFxuICAgICAgeyB4OiAxMDcwLCB5OiAzMjUsIGFuZ2xlOiAwLjggfSxcbiAgICAgIHsgeDogMTM4MCwgeTogNjM1LCBhbmdsZTogLTIuNiB9LFxuICAgIF0sXG4gICAgZWVsczogW1xuICAgICAge1xuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDQyMCwgeTogMTcwIH0sXG4gICAgICAgICAgeyB4OiAxMTQwLCB5OiAxNzAgfSxcbiAgICAgICAgICB7IHg6IDExNDAsIHk6IDM5MCB9LFxuICAgICAgICAgIHsgeDogNDIwLCB5OiAzOTAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3BlZWQ6IDEzNixcbiAgICAgICAgdmlzaW9uUmFuZ2U6IDI3MCxcbiAgICAgICAgdmlzaW9uSGFsZkFuZ2xlOiAwLjUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDU2MCwgeTogNjUwIH0sXG4gICAgICAgICAgeyB4OiAxMTgwLCB5OiA2NTAgfSxcbiAgICAgICAgICB7IHg6IDExODAsIHk6IDkwNSB9LFxuICAgICAgICAgIHsgeDogNTYwLCB5OiA5MDUgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3BlZWQ6IDE0MCxcbiAgICAgICAgdmlzaW9uUmFuZ2U6IDI3MCxcbiAgICAgICAgdmlzaW9uSGFsZkFuZ2xlOiAwLjUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDEyNjAsIHk6IDIxMCB9LFxuICAgICAgICAgIHsgeDogMTQ0MCwgeTogNTIwIH0sXG4gICAgICAgICAgeyB4OiAxMjYwLCB5OiA4NjAgfSxcbiAgICAgICAgICB7IHg6IDEwNjAsIHk6IDUyMCB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGVlZDogMTM0LFxuICAgICAgICB2aXNpb25SYW5nZTogMjY1LFxuICAgICAgICB2aXNpb25IYWxmQW5nbGU6IDAuNSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjdXJyZW50czogW1xuICAgICAgeyB4OiA2NTAsIHk6IDQxMCwgd2lkdGg6IDI5MCwgaGVpZ2h0OiAxOTAsIHZ4OiAtMTA1LCB2eTogMjggfSxcbiAgICAgIHsgeDogOTEwLCB5OiA3MDAsIHdpZHRoOiAyODAsIGhlaWdodDogMTg1LCB2eDogOTUsIHZ5OiAtMjQgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ01vcmF5IFRyZW5jaCcsXG4gICAgc3VidGl0bGU6ICdNYXN0ZXIgYWxsIDggYXJtcywgaW5rIHN0cmlrZXMsIGFuZCByYXBpZCBjYW1vdWZsYWdlIHNoaWZ0cyB0byBjbGFpbSA1IHBlYXJscy4nLFxuICAgIHdpZHRoOiAxOTAwLFxuICAgIGhlaWdodDogMTE0MCxcbiAgICBzcGF3bjogeyB4OiAxNjUsIHk6IDU3MCB9LFxuICAgIGV4aXQ6IHsgeDogMTczNSwgeTogNTcwIH0sXG4gICAgcGF0Y2hlczogW1xuICAgICAgeyB0eXBlOiAnYnJhaW4nLCB4OiAzNjAsIHk6IDI5MCwgcmFkaXVzOiAxMTIsIHJvdGF0aW9uOiAwLjIgfSxcbiAgICAgIHsgdHlwZTogJ2tlbHAnLCB4OiAzOTAsIHk6IDg0NSwgcmFkaXVzOiAxMTUsIHJvdGF0aW9uOiAtMC43IH0sXG4gICAgICB7IHR5cGU6ICdzdGFnaG9ybicsIHg6IDcwMCwgeTogNTY1LCByYWRpdXM6IDEyMiwgcm90YXRpb246IDAuNSB9LFxuICAgICAgeyB0eXBlOiAna2VscCcsIHg6IDkxMCwgeTogMjUwLCByYWRpdXM6IDExMiwgcm90YXRpb246IDEuMCB9LFxuICAgICAgeyB0eXBlOiAnYnJhaW4nLCB4OiA5NjAsIHk6IDg3MCwgcmFkaXVzOiAxMTYsIHJvdGF0aW9uOiAtMC40IH0sXG4gICAgICB7IHR5cGU6ICdzdGFnaG9ybicsIHg6IDEyNTAsIHk6IDM5MCwgcmFkaXVzOiAxMTYsIHJvdGF0aW9uOiAwLjggfSxcbiAgICAgIHsgdHlwZTogJ2tlbHAnLCB4OiAxMjgwLCB5OiA3NDUsIHJhZGl1czogMTE2LCByb3RhdGlvbjogLTEuMCB9LFxuICAgICAgeyB0eXBlOiAnYnJhaW4nLCB4OiAxNTIwLCB5OiA1NzAsIHJhZGl1czogMTEyLCByb3RhdGlvbjogMC4zIH0sXG4gICAgXSxcbiAgICBhbmNob3JSb2NrczogW1xuICAgICAgeyB4OiA1NDAsIHk6IDI2NSwgcmFkaXVzOiA0NiB9LFxuICAgICAgeyB4OiA2NDUsIHk6IDgyMCwgcmFkaXVzOiA0OCB9LFxuICAgICAgeyB4OiAxMDMwLCB5OiA1NTAsIHJhZGl1czogNDggfSxcbiAgICAgIHsgeDogMTM2NSwgeTogMzE1LCByYWRpdXM6IDQ2IH0sXG4gICAgICB7IHg6IDE0MTUsIHk6IDgyNSwgcmFkaXVzOiA0NiB9LFxuICAgIF0sXG4gICAgdGFza3M6IFtcbiAgICAgIHsgaWQ6ICdsM19qYXIxJywga2luZDogJ2phcicsIHg6IDQ3MCwgeTogMjMwLCBkdXJhdGlvbjogMi43LCBsYWJlbDogJ1Vuc2NyZXcgUGVhcmwgSmFyJyB9LFxuICAgICAgeyBpZDogJ2wzX2NoZXN0MScsIGtpbmQ6ICdjaGVzdCcsIHg6IDU4MCwgeTogODU1LCBkdXJhdGlvbjogMy40LCBsYWJlbDogJ1R1cm4gUnVzdHkgTG9jaycgfSxcbiAgICAgIHsgaWQ6ICdsM19jaGVzdDInLCBraW5kOiAnY2hlc3QnLCB4OiA5NjUsIHk6IDUyNSwgZHVyYXRpb246IDMuNiwgbGFiZWw6ICdUdXJuIFJ1c3R5IExvY2snIH0sXG4gICAgICB7IGlkOiAnbDNfamFyMicsIGtpbmQ6ICdqYXInLCB4OiAxMzMwLCB5OiAyNTAsIGR1cmF0aW9uOiAyLjgsIGxhYmVsOiAnVW5zY3JldyBQZWFybCBKYXInIH0sXG4gICAgICB7IGlkOiAnbDNfY2hlc3QzJywga2luZDogJ2NoZXN0JywgeDogMTM2MCwgeTogODU1LCBkdXJhdGlvbjogMy41LCBsYWJlbDogJ1R1cm4gUnVzdHkgTG9jaycgfSxcbiAgICBdLFxuICAgIHNjb3JwaW9uZmlzaDogW1xuICAgICAgeyB4OiA0NzAsIHk6IDU3MCwgYW5nbGU6IDAuMiB9LFxuICAgICAgeyB4OiA3OTAsIHk6IDM3NSwgYW5nbGU6IC0yLjEgfSxcbiAgICAgIHsgeDogODMwLCB5OiA3MzAsIGFuZ2xlOiAxLjQgfSxcbiAgICAgIHsgeDogMTE2NSwgeTogNTc1LCBhbmdsZTogLTAuOSB9LFxuICAgICAgeyB4OiAxNTUwLCB5OiAzOTAsIGFuZ2xlOiAyLjUgfSxcbiAgICBdLFxuICAgIGVlbHM6IFtcbiAgICAgIHtcbiAgICAgICAgd2F5cG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiA0MjAsIHk6IDE2MCB9LFxuICAgICAgICAgIHsgeDogMTE1MCwgeTogMTYwIH0sXG4gICAgICAgICAgeyB4OiAxMTUwLCB5OiA0MDAgfSxcbiAgICAgICAgICB7IHg6IDQyMCwgeTogNDAwIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwZWVkOiAxNDgsXG4gICAgICAgIHZpc2lvblJhbmdlOiAyODAsXG4gICAgICAgIHZpc2lvbkhhbGZBbmdsZTogMC41MixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdheXBvaW50czogW1xuICAgICAgICAgIHsgeDogNDYwLCB5OiA3MTAgfSxcbiAgICAgICAgICB7IHg6IDExNjAsIHk6IDcxMCB9LFxuICAgICAgICAgIHsgeDogMTE2MCwgeTogOTcwIH0sXG4gICAgICAgICAgeyB4OiA0NjAsIHk6IDk3MCB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGVlZDogMTUwLFxuICAgICAgICB2aXNpb25SYW5nZTogMjgwLFxuICAgICAgICB2aXNpb25IYWxmQW5nbGU6IDAuNTIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDExMjAsIHk6IDIxMCB9LFxuICAgICAgICAgIHsgeDogMTYyMCwgeTogMjEwIH0sXG4gICAgICAgICAgeyB4OiAxNjIwLCB5OiA1NDAgfSxcbiAgICAgICAgICB7IHg6IDExMjAsIHk6IDU0MCB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGVlZDogMTUyLFxuICAgICAgICB2aXNpb25SYW5nZTogMjg1LFxuICAgICAgICB2aXNpb25IYWxmQW5nbGU6IDAuNTIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDExNDAsIHk6IDYxNSB9LFxuICAgICAgICAgIHsgeDogMTYyMCwgeTogNjE1IH0sXG4gICAgICAgICAgeyB4OiAxNjIwLCB5OiA5NTUgfSxcbiAgICAgICAgICB7IHg6IDExNDAsIHk6IDk1NSB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGVlZDogMTUyLFxuICAgICAgICB2aXNpb25SYW5nZTogMjg1LFxuICAgICAgICB2aXNpb25IYWxmQW5nbGU6IDAuNTIsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY3VycmVudHM6IFtcbiAgICAgIHsgeDogODEwLCB5OiA0MzAsIHdpZHRoOiAzMjAsIGhlaWdodDogMjEwLCB2eDogLTExNSwgdnk6IDMyIH0sXG4gICAgICB7IHg6IDEyMjAsIHk6IDczMCwgd2lkdGg6IDMwMCwgaGVpZ2h0OiAyMDAsIHZ4OiAxMTAsIHZ5OiAtMzAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7IFRlcnJhaW5UeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2Ftb1BhbGV0dGUge1xuICBpZDogVGVycmFpblR5cGU7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGJhc2U6IG51bWJlcjtcbiAgbWlkOiBudW1iZXI7XG4gIGhpZ2hsaWdodDogbnVtYmVyO1xuICBhY2NlbnQ6IG51bWJlcjtcbiAgb3V0bGluZTogbnVtYmVyO1xuICBzdWNrZXI6IG51bWJlcjtcbiAgcGFwaWxsYWU6IG51bWJlcjtcbiAgcGF0dGVybjogJ3NwZWNrbGUnIHwgJ21hemUnIHwgJ2JyYW5jaCcgfCAnc3RyaXBlJztcbn1cblxuZXhwb3J0IGNvbnN0IENBTU9fUEFMRVRURVM6IFJlY29yZDxUZXJyYWluVHlwZSwgQ2Ftb1BhbGV0dGU+ID0ge1xuICBzYW5kOiB7XG4gICAgaWQ6ICdzYW5kJyxcbiAgICBsYWJlbDogJ1NBTkQnLFxuICAgIGJhc2U6IDB4ZGZiOTdhLFxuICAgIG1pZDogMHhjNDljNjAsXG4gICAgaGlnaGxpZ2h0OiAweGY3ZTFiNSxcbiAgICBhY2NlbnQ6IDB4OGY3NDQ5LFxuICAgIG91dGxpbmU6IDB4M2IzNTI2LFxuICAgIHN1Y2tlcjogMHhmZWYzZGIsXG4gICAgcGFwaWxsYWU6IDB4ZmZmMGNjLFxuICAgIHBhdHRlcm46ICdzcGVja2xlJyxcbiAgfSxcbiAgYnJhaW46IHtcbiAgICBpZDogJ2JyYWluJyxcbiAgICBsYWJlbDogJ0JSQUlOIENPUkFMJyxcbiAgICBiYXNlOiAweGQ5Mzg3ZCxcbiAgICBtaWQ6IDB4OWMxZTVhLFxuICAgIGhpZ2hsaWdodDogMHhmZjdlYjMsXG4gICAgYWNjZW50OiAweGZmYzZkZixcbiAgICBvdXRsaW5lOiAweDNiMGQyYyxcbiAgICBzdWNrZXI6IDB4ZmZkOWViLFxuICAgIHBhcGlsbGFlOiAweGZmOWVjNyxcbiAgICBwYXR0ZXJuOiAnbWF6ZScsXG4gIH0sXG4gIHN0YWdob3JuOiB7XG4gICAgaWQ6ICdzdGFnaG9ybicsXG4gICAgbGFiZWw6ICdTVEFHSE9STicsXG4gICAgYmFzZTogMHhlNjdhMWUsXG4gICAgbWlkOiAweGI4NGExMCxcbiAgICBoaWdobGlnaHQ6IDB4ZmZiODRkLFxuICAgIGFjY2VudDogMHhmZmYwYzIsXG4gICAgb3V0bGluZTogMHgzZTFlMDgsXG4gICAgc3Vja2VyOiAweGZmZThjMixcbiAgICBwYXBpbGxhZTogMHhmZmQyN2QsXG4gICAgcGF0dGVybjogJ2JyYW5jaCcsXG4gIH0sXG4gIGtlbHA6IHtcbiAgICBpZDogJ2tlbHAnLFxuICAgIGxhYmVsOiAnS0VMUCcsXG4gICAgYmFzZTogMHgxNjljNmIsXG4gICAgbWlkOiAweDBjNmI0YSxcbiAgICBoaWdobGlnaHQ6IDB4NDVlNmEzLFxuICAgIGFjY2VudDogMHhhNmZmZGIsXG4gICAgb3V0bGluZTogMHgwNjMwMjQsXG4gICAgc3Vja2VyOiAweGMyZmZlOCxcbiAgICBwYXBpbGxhZTogMHg2YmZmYzQsXG4gICAgcGF0dGVybjogJ3N0cmlwZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVEVSUkFJTl9PUkRFUjogVGVycmFpblR5cGVbXSA9IFsnc2FuZCcsICdicmFpbicsICdzdGFnaG9ybicsICdrZWxwJ107XG5cbmV4cG9ydCBmdW5jdGlvbiBsZXJwQ29sb3IoYzE6IG51bWJlciwgYzI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgayA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHQpKTtcbiAgY29uc3QgcjEgPSAoYzEgPj4gMTYpICYgMHhmZjtcbiAgY29uc3QgZzEgPSAoYzEgPj4gOCkgJiAweGZmO1xuICBjb25zdCBiMSA9IGMxICYgMHhmZjtcbiAgY29uc3QgcjIgPSAoYzIgPj4gMTYpICYgMHhmZjtcbiAgY29uc3QgZzIgPSAoYzIgPj4gOCkgJiAweGZmO1xuICBjb25zdCBiMiA9IGMyICYgMHhmZjtcbiAgY29uc3QgciA9IE1hdGgucm91bmQocjEgKyAocjIgLSByMSkgKiBrKTtcbiAgY29uc3QgZyA9IE1hdGgucm91bmQoZzEgKyAoZzIgLSBnMSkgKiBrKTtcbiAgY29uc3QgYiA9IE1hdGgucm91bmQoYjEgKyAoYjIgLSBiMSkgKiBrKTtcbiAgcmV0dXJuIChyIDw8IDE2KSB8IChnIDw8IDgpIHwgYjtcbn1cblxuLyoqXG4gKiBEZXRlcm1pbmlzdGljIGZhc3QgaGFzaCBmb3IgcGl4ZWwtc2hpZnRpbmcgY2hyb21hdG9waG9yZSBjZWxsIGZsaWNrZXJpbmcuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBoYXNoQ2VsbChpeDogbnVtYmVyLCBpeTogbnVtYmVyLCBzdGVwOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgbiA9IGl4ICogMzc0NzYxMzkzICsgaXkgKiA2NjgyNjUyNjMgKyBzdGVwICogMTQ0MjY5NTA0MTtcbiAgbiA9IChuIF4gKG4gPj4gMTMpKSAqIDEyNzQxMjYxNzc7XG4gIHJldHVybiAoKG4gXiAobiA+PiAxNikpID4+PiAwKSAvIDQyOTQ5NjcyOTU7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBUZXJyYWluVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ0FNT19QQUxFVFRFUywgaGFzaENlbGwsIGxlcnBDb2xvciB9IGZyb20gJy4vY2hyb21hdG9waG9yZSc7XG5cbmV4cG9ydCB0eXBlIEFybVJvbGUgPSAnaWRsZScgfCAnYW5jaG9yJyB8ICd0YXNrJyB8ICd0YXN0ZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQXJtVGFyZ2V0IHtcbiAgcm9sZTogQXJtUm9sZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHRhcmdldElkPzogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgQXJtU2VnbWVudCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQXJtU3RhdGUge1xuICBpbmRleDogbnVtYmVyO1xuICBiYXNlQW5nbGVPZmZzZXQ6IG51bWJlcjtcbiAgc2VnbWVudHM6IEFybVNlZ21lbnRbXTtcbiAgcm9sZTogQXJtUm9sZTtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIHRhcmdldElkPzogc3RyaW5nO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGluQW5nbGU6IG51bWJlcjtcbn1cblxuY29uc3QgTlVNX0FSTVMgPSA4O1xuY29uc3QgTlVNX1NFR01FTlRTID0gODtcbmNvbnN0IFNFR19MRU4gPSAxMS41O1xuXG5leHBvcnQgY2xhc3MgT2N0b3B1c0VudGl0eSB7XG4gIHB1YmxpYyB4OiBudW1iZXI7XG4gIHB1YmxpYyB5OiBudW1iZXI7XG4gIHB1YmxpYyB2eCA9IDA7XG4gIHB1YmxpYyB2eSA9IDA7XG4gIHB1YmxpYyBmYWNpbmdBbmdsZSA9IDA7XG4gIHB1YmxpYyBtYW50bGVSYWRpdXMgPSAyNDtcblxuICBwdWJsaWMgY2FtbzogVGVycmFpblR5cGUgPSAnc2FuZCc7XG4gIHB1YmxpYyBwcmV2Q2FtbzogVGVycmFpblR5cGUgPSAnc2FuZCc7XG4gIHB1YmxpYyBzaGlmdFByb2dyZXNzID0gMTsgLy8gMC4uMSB3YXZlIGV4cGFuZGluZyBvdXR3YXJkXG5cbiAgcHVibGljIGlzQW5jaG9yZWQgPSBmYWxzZTtcbiAgcHVibGljIGFjdGl2ZVRhc2tBcm1Db3VudHMgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIHB1YmxpYyBkYXNoVGltZXIgPSAwO1xuICBwdWJsaWMgaHVydEZsYXNoVGltZXIgPSAwO1xuICBwdWJsaWMgaW52dWxuVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgYXJtczogQXJtU3RhdGVbXSA9IFtdO1xuICBwcml2YXRlIGdyYXBoaWNzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIHg6IG51bWJlciwgeTogbnVtYmVyKSB7XG4gICAgdGhpcy54ID0geDtcbiAgICB0aGlzLnkgPSB5O1xuICAgIHRoaXMuZ3JhcGhpY3MgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE5VTV9BUk1TOyBpKyspIHtcbiAgICAgIC8vIFNwcmVhZCA4IGFybXMgY2xlYW5seSBhcm91bmQgdGhlIG1hbnRsZSAoc2xpZ2h0IGdhcCBhdCBmcm9udCBleWVzKVxuICAgICAgY29uc3QgYW5nbGUgPSAoaSAvIE5VTV9BUk1TKSAqIE1hdGguUEkgKiAyICsgTWF0aC5QSSAvIDg7XG4gICAgICBjb25zdCBzZWdtZW50czogQXJtU2VnbWVudFtdID0gW107XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8IE5VTV9TRUdNRU5UUzsgcysrKSB7XG4gICAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiAodGhpcy5tYW50bGVSYWRpdXMgKiAwLjcgKyBzICogU0VHX0xFTiksXG4gICAgICAgICAgeTogeSArIE1hdGguc2luKGFuZ2xlKSAqICh0aGlzLm1hbnRsZVJhZGl1cyAqIDAuNyArIHMgKiBTRUdfTEVOKSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmFybXMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBiYXNlQW5nbGVPZmZzZXQ6IGFuZ2xlLFxuICAgICAgICBzZWdtZW50cyxcbiAgICAgICAgcm9sZTogJ2lkbGUnLFxuICAgICAgICB0YXJnZXRYOiBzZWdtZW50c1tOVU1fU0VHTUVOVFMgLSAxXS54LFxuICAgICAgICB0YXJnZXRZOiBzZWdtZW50c1tOVU1fU0VHTUVOVFMgLSAxXS55LFxuICAgICAgICBwaGFzZTogaSAqIDAuODUsXG4gICAgICAgIHNwaW5BbmdsZTogaSAqIDEuMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQb3NpdGlvbih4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0geCAtIHRoaXMueDtcbiAgICBjb25zdCBkeSA9IHkgLSB0aGlzLnk7XG4gICAgdGhpcy54ID0geDtcbiAgICB0aGlzLnkgPSB5O1xuICAgIGZvciAoY29uc3QgYXJtIG9mIHRoaXMuYXJtcykge1xuICAgICAgZm9yIChjb25zdCBzZWcgb2YgYXJtLnNlZ21lbnRzKSB7XG4gICAgICAgIHNlZy54ICs9IGR4O1xuICAgICAgICBzZWcueSArPSBkeTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hpZnRDYW1vKG5leHQ6IFRlcnJhaW5UeXBlKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuY2FtbyA9PT0gbmV4dCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMucHJldkNhbW8gPSB0aGlzLmNhbW87XG4gICAgdGhpcy5jYW1vID0gbmV4dDtcbiAgICB0aGlzLnNoaWZ0UHJvZ3Jlc3MgPSAwO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGFzc2lnbkFybVRhc2tzKFxuICAgIG5lYXJieUFuY2hvcnM6IEFycmF5PHsgaWQ6IHN0cmluZzsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHJhZGl1czogbnVtYmVyIH0+LFxuICAgIG5lYXJieVRhc2tzOiBBcnJheTx7IGlkOiBzdHJpbmc7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByYWRpdXM6IG51bWJlcjsga2luZDogJ2phcicgfCAnY2hlc3QnIH0+LFxuICAgIG5lYXJieVBhdGNoZXM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHJhZGl1czogbnVtYmVyIH0+XG4gICk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVGFza0FybUNvdW50cy5jbGVhcigpO1xuICAgIHRoaXMuaXNBbmNob3JlZCA9IGZhbHNlO1xuXG4gICAgLy8gUmVzZXQgYWxsIGFybSByb2xlcyBmaXJzdFxuICAgIGZvciAoY29uc3QgYXJtIG9mIHRoaXMuYXJtcykge1xuICAgICAgYXJtLnJvbGUgPSAnaWRsZSc7XG4gICAgICBhcm0udGFyZ2V0SWQgPSB1bmRlZmluZWQ7XG4gICAgfVxuXG4gICAgY29uc3QgdXNlZEFybXMgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICAgIC8vIEhlbHBlcjogcGljayBjbG9zZXN0IGZyZWUgYXJtIHRvIGEgd29ybGQgcG9pbnRcbiAgICBjb25zdCBwaWNrQ2xvc2VzdEFybSA9ICh0eDogbnVtYmVyLCB0eTogbnVtYmVyKTogQXJtU3RhdGUgfCBudWxsID0+IHtcbiAgICAgIGxldCBiZXN0OiBBcm1TdGF0ZSB8IG51bGwgPSBudWxsO1xuICAgICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgICBmb3IgKGNvbnN0IGFybSBvZiB0aGlzLmFybXMpIHtcbiAgICAgICAgaWYgKHVzZWRBcm1zLmhhcyhhcm0uaW5kZXgpKSBjb250aW51ZTtcbiAgICAgICAgY29uc3Qgcm9vdCA9IGFybS5zZWdtZW50c1swXTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3Qocm9vdC54IC0gdHgsIHJvb3QueSAtIHR5KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0ID0gYXJtO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm4gYmVzdDtcbiAgICB9O1xuXG4gICAgLy8gMS4gQXNzaWduIHVwIHRvIDIgYXJtcyBwZXIgbmVhcmJ5IHRhc2sgKGphciB1bnNjcmV3aW5nIC8gcnVzdHkgbG9jayB0dXJuaW5nKVxuICAgIGZvciAoY29uc3QgdGFzayBvZiBuZWFyYnlUYXNrcykge1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QodGFzay54IC0gdGhpcy54LCB0YXNrLnkgLSB0aGlzLnkpO1xuICAgICAgaWYgKGRpc3QgPD0gMTM1KSB7XG4gICAgICAgIGNvbnN0IGFybXNXYW50ZWQgPSBkaXN0IDwgOTUgPyAzIDogMjtcbiAgICAgICAgbGV0IGFzc2lnbmVkID0gMDtcbiAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCBhcm1zV2FudGVkOyBrKyspIHtcbiAgICAgICAgICBjb25zdCBhcm0gPSBwaWNrQ2xvc2VzdEFybSh0YXNrLngsIHRhc2sueSk7XG4gICAgICAgICAgaWYgKCFhcm0pIGJyZWFrO1xuICAgICAgICAgIHVzZWRBcm1zLmFkZChhcm0uaW5kZXgpO1xuICAgICAgICAgIGFybS5yb2xlID0gJ3Rhc2snO1xuICAgICAgICAgIGFybS50YXJnZXRJZCA9IHRhc2suaWQ7XG4gICAgICAgICAgLy8gT3JiaXRpbmcgZ3JpcCBwb2ludHMgb24gdGhlIGphciBsaWQgb3IgY2hlc3QgbG9ja1xuICAgICAgICAgIGNvbnN0IG9yYml0UiA9IHRhc2sua2luZCA9PT0gJ2phcicgPyAxOCA6IDE1O1xuICAgICAgICAgIGNvbnN0IHNwaW4gPSB0aGlzLmFuaW1UaW1lICogKHRhc2sua2luZCA9PT0gJ2phcicgPyAzLjIgOiAyLjIpICsgayAqICgoTWF0aC5QSSAqIDIpIC8gYXJtc1dhbnRlZCk7XG4gICAgICAgICAgYXJtLnRhcmdldFggPSB0YXNrLnggKyBNYXRoLmNvcyhzcGluKSAqIG9yYml0UjtcbiAgICAgICAgICBhcm0udGFyZ2V0WSA9IHRhc2sueSArIE1hdGguc2luKHNwaW4pICogb3JiaXRSO1xuICAgICAgICAgIGFzc2lnbmVkKys7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGFzc2lnbmVkID4gMCkge1xuICAgICAgICAgIHRoaXMuYWN0aXZlVGFza0FybUNvdW50cy5zZXQodGFzay5pZCwgYXNzaWduZWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQXNzaWduIHVwIHRvIDIgYXJtcyB0byBhbmNob3Igb250byBuZWFyYnkgcm9ja3MgKHJlc2lzdHMgY3VycmVudHMhKVxuICAgIGZvciAoY29uc3Qgcm9jayBvZiBuZWFyYnlBbmNob3JzKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChyb2NrLnggLSB0aGlzLngsIHJvY2sueSAtIHRoaXMueSk7XG4gICAgICBpZiAoZGlzdCA8PSByb2NrLnJhZGl1cyArIDEwOCkge1xuICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IDI7IGsrKykge1xuICAgICAgICAgIGNvbnN0IGFybSA9IHBpY2tDbG9zZXN0QXJtKHJvY2sueCwgcm9jay55KTtcbiAgICAgICAgICBpZiAoIWFybSkgYnJlYWs7XG4gICAgICAgICAgdXNlZEFybXMuYWRkKGFybS5pbmRleCk7XG4gICAgICAgICAgYXJtLnJvbGUgPSAnYW5jaG9yJztcbiAgICAgICAgICBhcm0udGFyZ2V0SWQgPSByb2NrLmlkO1xuICAgICAgICAgIGNvbnN0IGFuZ2xlVG9PY3RvID0gTWF0aC5hdGFuMih0aGlzLnkgLSByb2NrLnksIHRoaXMueCAtIHJvY2sueCk7XG4gICAgICAgICAgY29uc3QgZ3JpcEFuZ2xlID0gYW5nbGVUb09jdG8gKyAoayA9PT0gMCA/IC0wLjQ1IDogMC40NSk7XG4gICAgICAgICAgYXJtLnRhcmdldFggPSByb2NrLnggKyBNYXRoLmNvcyhncmlwQW5nbGUpICogKHJvY2sucmFkaXVzICogMC43OCk7XG4gICAgICAgICAgYXJtLnRhcmdldFkgPSByb2NrLnkgKyBNYXRoLnNpbihncmlwQW5nbGUpICogKHJvY2sucmFkaXVzICogMC43OCk7XG4gICAgICAgICAgdGhpcy5pc0FuY2hvcmVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBPbmUgZnJlZSBhcm0gdGFzdGVzL2luc3BlY3RzIG5lYXJieSBjb3JhbCBpZiBjbG9zZVxuICAgIGlmIChuZWFyYnlQYXRjaGVzLmxlbmd0aCA+IDAgJiYgTWF0aC5oeXBvdCh0aGlzLnZ4LCB0aGlzLnZ5KSA8IDkwKSB7XG4gICAgICBjb25zdCBwYXRjaCA9IG5lYXJieVBhdGNoZXNbMF07XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChwYXRjaC54IC0gdGhpcy54LCBwYXRjaC55IC0gdGhpcy55KTtcbiAgICAgIGlmIChkaXN0IDwgcGF0Y2gucmFkaXVzICsgNzUpIHtcbiAgICAgICAgY29uc3QgYXJtID0gcGlja0Nsb3Nlc3RBcm0ocGF0Y2gueCwgcGF0Y2gueSk7XG4gICAgICAgIGlmIChhcm0pIHtcbiAgICAgICAgICB1c2VkQXJtcy5hZGQoYXJtLmluZGV4KTtcbiAgICAgICAgICBhcm0ucm9sZSA9ICd0YXN0ZSc7XG4gICAgICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihwYXRjaC55IC0gdGhpcy55LCBwYXRjaC54IC0gdGhpcy54KTtcbiAgICAgICAgICBjb25zdCByZWFjaCA9IE1hdGgubWluKGRpc3QsIDcyKTtcbiAgICAgICAgICBhcm0udGFyZ2V0WCA9IHRoaXMueCArIE1hdGguY29zKGFuZyArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzKSAqIDAuMjUpICogcmVhY2g7XG4gICAgICAgICAgYXJtLnRhcmdldFkgPSB0aGlzLnkgKyBNYXRoLnNpbihhbmcgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMykgKiAwLjI1KSAqIHJlYWNoO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5zaGlmdFByb2dyZXNzIDwgMSkge1xuICAgICAgdGhpcy5zaGlmdFByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5zaGlmdFByb2dyZXNzICsgZHQgKiAzLjgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5kYXNoVGltZXIgPiAwKSB0aGlzLmRhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZGFzaFRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLmh1cnRGbGFzaFRpbWVyID4gMCkgdGhpcy5odXJ0Rmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaHVydEZsYXNoVGltZXIgLSBkdCk7XG4gICAgaWYgKHRoaXMuaW52dWxuVGltZXIgPiAwKSB0aGlzLmludnVsblRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5pbnZ1bG5UaW1lciAtIGR0KTtcblxuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLnZ4LCB0aGlzLnZ5KTtcbiAgICBpZiAoc3BlZWQgPiAxOCkge1xuICAgICAgY29uc3QgdGFyZ2V0QW5nbGUgPSBNYXRoLmF0YW4yKHRoaXMudnksIHRoaXMudngpO1xuICAgICAgbGV0IGRpZmYgPSB0YXJnZXRBbmdsZSAtIHRoaXMuZmFjaW5nQW5nbGU7XG4gICAgICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5mYWNpbmdBbmdsZSArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFsbCA4IHByb2NlZHVyYWwgYXJtcyB3aXRoIHNtb290aCBGQUJSSUstc3R5bGUgY29uc3RyYWludHNcbiAgICBmb3IgKGNvbnN0IGFybSBvZiB0aGlzLmFybXMpIHtcbiAgICAgIGNvbnN0IHJvb3RBbmdsZSA9IHRoaXMuZmFjaW5nQW5nbGUgKyBhcm0uYmFzZUFuZ2xlT2Zmc2V0O1xuICAgICAgY29uc3Qgcm9vdFggPSB0aGlzLnggKyBNYXRoLmNvcyhyb290QW5nbGUpICogKHRoaXMubWFudGxlUmFkaXVzICogMC42OCk7XG4gICAgICBjb25zdCByb290WSA9IHRoaXMueSArIE1hdGguc2luKHJvb3RBbmdsZSkgKiAodGhpcy5tYW50bGVSYWRpdXMgKiAwLjY4KTtcbiAgICAgIGFybS5zZWdtZW50c1swXS54ID0gcm9vdFg7XG4gICAgICBhcm0uc2VnbWVudHNbMF0ueSA9IHJvb3RZO1xuXG4gICAgICBpZiAoYXJtLnJvbGUgPT09ICdpZGxlJykge1xuICAgICAgICAvLyBTdHJlYW1saW5lIGJlaGluZCB3aGVuIGRhc2hpbmcvc3dpbW1pbmcgZmFzdCwgZmFuIG91dCBnZW50bHkgd2hlbiBzdGlsbFxuICAgICAgICBjb25zdCBzd2ltQmxlbmQgPSBNYXRoLm1pbigxLCBzcGVlZCAvIDIyMCk7XG4gICAgICAgIGNvbnN0IHRyYWlsQW5nbGUgPSB0aGlzLmZhY2luZ0FuZ2xlICsgTWF0aC5QSTtcbiAgICAgICAgY29uc3Qgc3ByZWFkID0gKChhcm0uaW5kZXggLSAzLjUpIC8gMy41KSAqIDAuNTU7XG4gICAgICAgIGNvbnN0IGlkbGVBbmdsZSA9IHJvb3RBbmdsZSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjIgKyBhcm0ucGhhc2UpICogMC4yODtcblxuICAgICAgICAvLyBCbGVuZCBhbmdsZSBzbW9vdGhseVxuICAgICAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4oaWRsZUFuZ2xlKSAqICgxIC0gc3dpbUJsZW5kKSArIE1hdGguc2luKHRyYWlsQW5nbGUgKyBzcHJlYWQpICogc3dpbUJsZW5kO1xuICAgICAgICBjb25zdCBjb3NBID0gTWF0aC5jb3MoaWRsZUFuZ2xlKSAqICgxIC0gc3dpbUJsZW5kKSArIE1hdGguY29zKHRyYWlsQW5nbGUgKyBzcHJlYWQpICogc3dpbUJsZW5kO1xuICAgICAgICBjb25zdCBkaXJBbmdsZSA9IE1hdGguYXRhbjIoc2luQSwgY29zQSk7XG5cbiAgICAgICAgY29uc3QgcmVhY2ggPSAoTlVNX1NFR01FTlRTIC0gMSkgKiBTRUdfTEVOICogKDAuNzggKyAwLjE0ICogc3dpbUJsZW5kKTtcbiAgICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAoMy4yICsgc3dpbUJsZW5kICogNSkgKyBhcm0ucGhhc2UpICogKDEyIC0gNSAqIHN3aW1CbGVuZCk7XG4gICAgICAgIGNvbnN0IHBlcnBYID0gLU1hdGguc2luKGRpckFuZ2xlKTtcbiAgICAgICAgY29uc3QgcGVycFkgPSBNYXRoLmNvcyhkaXJBbmdsZSk7XG5cbiAgICAgICAgYXJtLnRhcmdldFggPSByb290WCArIE1hdGguY29zKGRpckFuZ2xlKSAqIHJlYWNoICsgcGVycFggKiB3YXZlO1xuICAgICAgICBhcm0udGFyZ2V0WSA9IHJvb3RZICsgTWF0aC5zaW4oZGlyQW5nbGUpICogcmVhY2ggKyBwZXJwWSAqIHdhdmU7XG4gICAgICB9XG5cbiAgICAgIC8vIFNtb290aGx5IG1vdmUgdGlwIHRvd2FyZCB0YXJnZXRcbiAgICAgIGNvbnN0IHRpcCA9IGFybS5zZWdtZW50c1tOVU1fU0VHTUVOVFMgLSAxXTtcbiAgICAgIGNvbnN0IGZvbGxvd1JhdGUgPSBhcm0ucm9sZSA9PT0gJ2lkbGUnID8gOSA6IDE2O1xuICAgICAgdGlwLnggKz0gKGFybS50YXJnZXRYIC0gdGlwLngpICogTWF0aC5taW4oMSwgZHQgKiBmb2xsb3dSYXRlKTtcbiAgICAgIHRpcC55ICs9IChhcm0udGFyZ2V0WSAtIHRpcC55KSAqIE1hdGgubWluKDEsIGR0ICogZm9sbG93UmF0ZSk7XG5cbiAgICAgIC8vIEZBQlJJSyAyLXBhc3Mgc29sdmVyOiBiYWNrd2FyZCBmcm9tIHRpcCwgdGhlbiBmb3J3YXJkIGZyb20gcm9vdFxuICAgICAgZm9yIChsZXQgcGFzcyA9IDA7IHBhc3MgPCAyOyBwYXNzKyspIHtcbiAgICAgICAgLy8gQmFja3dhcmQgcGFzc1xuICAgICAgICBmb3IgKGxldCBzID0gTlVNX1NFR01FTlRTIC0gMjsgcyA+PSAwOyBzLS0pIHtcbiAgICAgICAgICBjb25zdCBuZXh0ID0gYXJtLnNlZ21lbnRzW3MgKyAxXTtcbiAgICAgICAgICBjb25zdCBjdXIgPSBhcm0uc2VnbWVudHNbc107XG4gICAgICAgICAgY29uc3QgZHggPSBjdXIueCAtIG5leHQueDtcbiAgICAgICAgICBjb25zdCBkeSA9IGN1ci55IC0gbmV4dC55O1xuICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMC4wMDE7XG4gICAgICAgICAgY3VyLnggPSBuZXh0LnggKyAoZHggLyBkKSAqIFNFR19MRU47XG4gICAgICAgICAgY3VyLnkgPSBuZXh0LnkgKyAoZHkgLyBkKSAqIFNFR19MRU47XG4gICAgICAgIH1cbiAgICAgICAgLy8gUGluIHJvb3QgYW5kIGZvcndhcmQgcGFzc1xuICAgICAgICBhcm0uc2VnbWVudHNbMF0ueCA9IHJvb3RYO1xuICAgICAgICBhcm0uc2VnbWVudHNbMF0ueSA9IHJvb3RZO1xuICAgICAgICBmb3IgKGxldCBzID0gMTsgcyA8IE5VTV9TRUdNRU5UUzsgcysrKSB7XG4gICAgICAgICAgY29uc3QgcHJldiA9IGFybS5zZWdtZW50c1tzIC0gMV07XG4gICAgICAgICAgY29uc3QgY3VyID0gYXJtLnNlZ21lbnRzW3NdO1xuICAgICAgICAgIGNvbnN0IGR4ID0gY3VyLnggLSBwcmV2Lng7XG4gICAgICAgICAgY29uc3QgZHkgPSBjdXIueSAtIHByZXYueTtcbiAgICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDAuMDAxO1xuICAgICAgICAgIC8vIEFkZCBzdWJ0bGUgc2ludXNvaWRhbCBvcmdhbmljIGN1cmwgdG8gbWlkLXNlZ21lbnRzXG4gICAgICAgICAgY29uc3QgY3VybCA9XG4gICAgICAgICAgICBhcm0ucm9sZSA9PT0gJ2lkbGUnXG4gICAgICAgICAgICAgID8gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDMuNSArIGFybS5waGFzZSArIHMgKiAwLjY1KSAqIDAuOFxuICAgICAgICAgICAgICA6IDA7XG4gICAgICAgICAgY3VyLnggPSBwcmV2LnggKyAoZHggLyBkKSAqIFNFR19MRU4gKyAoLWR5IC8gZCkgKiBjdXJsO1xuICAgICAgICAgIGN1ci55ID0gcHJldi55ICsgKGR5IC8gZCkgKiBTRUdfTEVOICsgKGR4IC8gZCkgKiBjdXJsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcihpc01hdGNoZWQ6IGJvb2xlYW4sIHN0ZWFsdGhBbHBoYUJvb3N0ID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGN1clBhbCA9IENBTU9fUEFMRVRURVNbdGhpcy5jYW1vXTtcbiAgICBjb25zdCBwcmV2UGFsID0gQ0FNT19QQUxFVFRFU1t0aGlzLnByZXZDYW1vXTtcbiAgICBjb25zdCBzdGVwID0gTWF0aC5mbG9vcih0aGlzLmFuaW1UaW1lICogNyk7IC8vIGR5bmFtaWMgcGl4ZWwtc2hpZnRpbmcgY2hyb21hdG9waG9yZSB0aWNrc1xuXG4gICAgLy8gV2hlbiBtYXRjaGVkICYgaGlkZGVuLCBnZW50bHkgYmxlbmQgYWxwaGEgc2xpZ2h0bHkgc28gY2Ftb3VmbGFnZSBmZWVscyB0YWN0aWxlXG4gICAgY29uc3QgYm9keUFscGhhID0gaXNNYXRjaGVkID8gMC44OCAtIHN0ZWFsdGhBbHBoYUJvb3N0ICogMC4xNCA6IDEuMDtcbiAgICBjb25zdCBpc0h1cnRGbGFzaCA9IHRoaXMuaHVydEZsYXNoVGltZXIgPiAwICYmIE1hdGguZmxvb3IodGhpcy5odXJ0Rmxhc2hUaW1lciAqIDI0KSAlIDIgPT09IDA7XG5cbiAgICAvLyAxLiBTb2Z0IHNlYWJlZCBzaGFkb3cgdW5kZXIgb2N0b3B1c1xuICAgIGcuZmlsbFN0eWxlKDB4MDMyMDJkLCAwLjI4KTtcbiAgICBnLmZpbGxFbGxpcHNlKHRoaXMueCArIDQsIHRoaXMueSArIDYsIHRoaXMubWFudGxlUmFkaXVzICogMi4zLCB0aGlzLm1hbnRsZVJhZGl1cyAqIDEuOSk7XG5cbiAgICAvLyAyLiBEcmF3IGFsbCA4IGFybXMgKG91dGxpbmUgLT4gYmFzZSBjaHJvbWF0b3Bob3JlIC0+IHN1Y2tlcnMgJiBwaXhlbC1zaGlmdGluZyBkb3RzKVxuICAgIGZvciAoY29uc3QgYXJtIG9mIHRoaXMuYXJtcykge1xuICAgICAgLy8gRHJhdyBvdXRsaW5lIHBhc3NcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgTlVNX1NFR01FTlRTIC0gMTsgcysrKSB7XG4gICAgICAgIGNvbnN0IGEgPSBhcm0uc2VnbWVudHNbc107XG4gICAgICAgIGNvbnN0IGIgPSBhcm0uc2VnbWVudHNbcyArIDFdO1xuICAgICAgICBjb25zdCB0ID0gcyAvIChOVU1fU0VHTUVOVFMgLSAxKTtcbiAgICAgICAgY29uc3QgcmFkaXVzID0gOC40ICogKDEgLSB0ICogMC42OCk7XG4gICAgICAgIGcubGluZVN0eWxlKChyYWRpdXMgKyAyLjQpICogMiwgaXNIdXJ0Rmxhc2ggPyAweGZmZmZmZiA6IGN1clBhbC5vdXRsaW5lLCBib2R5QWxwaGEpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhhLngsIGEueSk7XG4gICAgICAgIGcubGluZVRvKGIueCwgYi55KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgZmlsbGVkIGJvZHkgKyBjaHJvbWF0b3Bob3JlIHdhdmUgcGFzc1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBOVU1fU0VHTUVOVFMgLSAxOyBzKyspIHtcbiAgICAgICAgY29uc3QgYSA9IGFybS5zZWdtZW50c1tzXTtcbiAgICAgICAgY29uc3QgYiA9IGFybS5zZWdtZW50c1tzICsgMV07XG4gICAgICAgIGNvbnN0IHQgPSBzIC8gKE5VTV9TRUdNRU5UUyAtIDEpO1xuICAgICAgICBjb25zdCByYWRpdXMgPSA4LjQgKiAoMSAtIHQgKiAwLjY4KTtcblxuICAgICAgICAvLyBSYWRpYWwgY2hyb21hdG9waG9yZSB3YXZlIGZyb20gbWFudGxlICgwKSBvdXQgdG8gYXJtIHRpcCAoMSlcbiAgICAgICAgY29uc3Qgd2F2ZVBvcyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICh0aGlzLnNoaWZ0UHJvZ3Jlc3MgKiAxLjM1IC0gdCAqIDAuNykgKiAyLjUpKTtcbiAgICAgICAgY29uc3Qgc2VnQ29sb3IgPSBpc0h1cnRGbGFzaFxuICAgICAgICAgID8gMHhmZjVhNjdcbiAgICAgICAgICA6IGxlcnBDb2xvcihwcmV2UGFsLmJhc2UsIGN1clBhbC5iYXNlLCB3YXZlUG9zKTtcblxuICAgICAgICBnLmxpbmVTdHlsZShyYWRpdXMgKiAyLCBzZWdDb2xvciwgYm9keUFscGhhKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgICBnLmxpbmVUbyhiLngsIGIueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIFJvdW5kZWQgam9pbnQgY2FwXG4gICAgICAgIGcuZmlsbFN0eWxlKHNlZ0NvbG9yLCBib2R5QWxwaGEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYi54LCBiLnksIHJhZGl1cyk7XG5cbiAgICAgICAgLy8gU3VjdGlvbiBjdXBzICYgZHluYW1pYyBjaHJvbWF0b3Bob3JlIHBpZ21lbnQgcGl4ZWxzIGFsb25nIGFybVxuICAgICAgICBjb25zdCBtaWRYID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgICAgIGNvbnN0IG1pZFkgPSAoYS55ICsgYi55KSAqIDAuNTtcbiAgICAgICAgY29uc3QgZHggPSBiLnggLSBhLng7XG4gICAgICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgICAgIGNvbnN0IG54ID0gLWR5IC8gZDtcbiAgICAgICAgY29uc3QgbnkgPSBkeCAvIGQ7XG5cbiAgICAgICAgaWYgKHMgPj0gMSAmJiBzIDwgTlVNX1NFR01FTlRTIC0gMSkge1xuICAgICAgICAgIC8vIFBhbGUgc3VjdGlvbiBjdXAgYnVtcHMgb24gZWRnZXNcbiAgICAgICAgICBjb25zdCBjdXBPZmYgPSByYWRpdXMgKiAwLjcyO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKGN1clBhbC5zdWNrZXIsIGJvZHlBbHBoYSAqIDAuODUpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShtaWRYICsgbnggKiBjdXBPZmYsIG1pZFkgKyBueSAqIGN1cE9mZiwgTWF0aC5tYXgoMS41LCByYWRpdXMgKiAwLjI4KSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKG1pZFggLSBueCAqIGN1cE9mZiwgbWlkWSAtIG55ICogY3VwT2ZmLCBNYXRoLm1heCgxLjUsIHJhZGl1cyAqIDAuMjgpKTtcblxuICAgICAgICAgIC8vIER5bmFtaWMgcGl4ZWwtc2hpZnRpbmcgY2hyb21hdG9waG9yZSBzcG90XG4gICAgICAgICAgY29uc3QgaCA9IGhhc2hDZWxsKGFybS5pbmRleCAqIDExICsgcywgcywgc3RlcCk7XG4gICAgICAgICAgY29uc3Qgc3BvdENvbCA9IGggPiAwLjYyID8gY3VyUGFsLmhpZ2hsaWdodCA6IGggPiAwLjI4ID8gY3VyUGFsLm1pZCA6IGN1clBhbC5hY2NlbnQ7XG4gICAgICAgICAgY29uc3Qgc3BvdFNpemUgPSBNYXRoLm1heCgyLCByYWRpdXMgKiAwLjUyKTtcbiAgICAgICAgICBnLmZpbGxTdHlsZShzcG90Q29sLCBib2R5QWxwaGEgKiAwLjkpO1xuICAgICAgICAgIGcuZmlsbFJlY3QobWlkWCAtIHNwb3RTaXplICogMC41LCBtaWRZIC0gc3BvdFNpemUgKiAwLjUsIHNwb3RTaXplLCBzcG90U2l6ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSGlnaGxpZ2h0IHN1Y3Rpb24gYW5jaG9yIG9yIHRhc2sgZ3JpcCByaW5nIGF0IGFybSB0aXBcbiAgICAgIGNvbnN0IHRpcCA9IGFybS5zZWdtZW50c1tOVU1fU0VHTUVOVFMgLSAxXTtcbiAgICAgIGlmIChhcm0ucm9sZSA9PT0gJ2FuY2hvcicpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweDUyZjJlMCwgMC45KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUodGlwLngsIHRpcC55LCA3ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDcpICogMS41KTtcbiAgICAgIH0gZWxzZSBpZiAoYXJtLnJvbGUgPT09ICd0YXNrJykge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZkMTY2LCAwLjk1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUodGlwLngsIHRpcC55LCA2LjUgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMTApICogMS41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBEcmF3IENlbnRyYWwgT2N0b3B1cyBNYW50bGUgKGVsb25nYXRlZCBzbGlnaHRseSB0b3dhcmQgZmFjaW5nQW5nbGUsIHNxdWFzaGVkIG9uIEpldCBEYXNoKVxuICAgIGNvbnN0IGRhc2hTdHJldGNoID0gdGhpcy5kYXNoVGltZXIgPiAwID8gMS4yNCA6IDEuMCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzLjQpICogMC4wNDtcbiAgICBjb25zdCBkYXNoU3F1YXNoID0gdGhpcy5kYXNoVGltZXIgPiAwID8gMC44MiA6IDEuMCAtIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzLjQpICogMC4wMztcblxuICAgIGNvbnN0IG1hbnRsZVdhdmUgPSBNYXRoLm1pbigxLCB0aGlzLnNoaWZ0UHJvZ3Jlc3MgKiAyLjQpO1xuICAgIGNvbnN0IG1hbnRsZUJhc2UgPSBpc0h1cnRGbGFzaCA/IDB4ZmY0ZDVhIDogbGVycENvbG9yKHByZXZQYWwuYmFzZSwgY3VyUGFsLmJhc2UsIG1hbnRsZVdhdmUpO1xuICAgIGNvbnN0IG1hbnRsZU1pZCA9IGxlcnBDb2xvcihwcmV2UGFsLm1pZCwgY3VyUGFsLm1pZCwgbWFudGxlV2F2ZSk7XG4gICAgY29uc3QgbWFudGxlSGkgPSBsZXJwQ29sb3IocHJldlBhbC5oaWdobGlnaHQsIGN1clBhbC5oaWdobGlnaHQsIG1hbnRsZVdhdmUpO1xuXG4gICAgLy8gQnVpbGQgcm90YXRlZCBtYW50bGUgcG9seWdvbiAob3JnYW5pYyBidWxib3VzIGNlcGhhbG9wb2QgaGVhZClcbiAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyh0aGlzLmZhY2luZ0FuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbih0aGlzLmZhY2luZ0FuZ2xlKTtcbiAgICBjb25zdCB0b1dvcmxkID0gKGx4OiBudW1iZXIsIGx5OiBudW1iZXIpID0+ICh7XG4gICAgICB4OiB0aGlzLnggKyBseCAqIGNvcyAtIGx5ICogc2luLFxuICAgICAgeTogdGhpcy55ICsgbHggKiBzaW4gKyBseSAqIGNvcyxcbiAgICB9KTtcblxuICAgIGNvbnN0IHB0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtdO1xuICAgIGNvbnN0IHN0ZXBzID0gMjA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyBzdGVwcykgKiBNYXRoLlBJICogMjtcbiAgICAgIC8vIEJ1bGJvdXMgcmVhciBtYW50bGUgZG9tZSwgc2xpZ2h0bHkgdGFwZXJlZCBmcm9udCBoZWFkXG4gICAgICBjb25zdCBsb2JlID0gYSA+IE1hdGguUEkgKiAwLjQ1ICYmIGEgPCBNYXRoLlBJICogMS41NSA/IDEuMTggOiAwLjk2O1xuICAgICAgY29uc3QgbHggPSBNYXRoLmNvcyhhKSAqIHRoaXMubWFudGxlUmFkaXVzICogMS4xMiAqIGRhc2hTdHJldGNoICogbG9iZSAtIDM7XG4gICAgICBjb25zdCBseSA9IE1hdGguc2luKGEpICogdGhpcy5tYW50bGVSYWRpdXMgKiAwLjk2ICogZGFzaFNxdWFzaDtcbiAgICAgIHB0cy5wdXNoKHRvV29ybGQobHgsIGx5KSk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgZGFyayB0ZWFsIG91dGxpbmVcbiAgICBnLmZpbGxTdHlsZShjdXJQYWwub3V0bGluZSwgYm9keUFscGhhKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIHB0cy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG94ID0gdGhpcy54ICsgKHAueCAtIHRoaXMueCkgKiAxLjExO1xuICAgICAgY29uc3Qgb3kgPSB0aGlzLnkgKyAocC55IC0gdGhpcy55KSAqIDEuMTE7XG4gICAgICBpZiAoaWR4ID09PSAwKSBnLm1vdmVUbyhveCwgb3kpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhveCwgb3kpO1xuICAgIH0pO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gTWFpbiBtYW50bGUgZmlsbFxuICAgIGcuZmlsbFN0eWxlKG1hbnRsZUJhc2UsIGJvZHlBbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBwdHMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBpZiAoaWR4ID09PSAwKSBnLm1vdmVUbyhwLngsIHAueSk7XG4gICAgICBlbHNlIGcubGluZVRvKHAueCwgcC55KTtcbiAgICB9KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIDQuIER5bmFtaWMgUGl4ZWwtU2hpZnRpbmcgQ2hyb21hdG9waG9yZSAmIFBhcGlsbGFlIE1vc2FpYyBvbiB0aGUgTWFudGxlIVxuICAgIGNvbnN0IGdyaWRTcGFjaW5nID0gNztcbiAgICBmb3IgKGxldCBneCA9IC0yMjsgZ3ggPD0gMTg7IGd4ICs9IGdyaWRTcGFjaW5nKSB7XG4gICAgICBmb3IgKGxldCBneSA9IC0xNzsgZ3kgPD0gMTc7IGd5ICs9IGdyaWRTcGFjaW5nKSB7XG4gICAgICAgIGlmICgoZ3ggKiBneCkgLyAoMjUgKiAyNSkgKyAoZ3kgKiBneSkgLyAoMjAgKiAyMCkgPiAwLjc4KSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgcCA9IHRvV29ybGQoZ3gsIGd5KTtcbiAgICAgICAgY29uc3QgaCA9IGhhc2hDZWxsKGd4LCBneSwgc3RlcCk7XG4gICAgICAgIGxldCBjZWxsQ29sb3IgPSBtYW50bGVNaWQ7XG4gICAgICAgIGlmIChjdXJQYWwucGF0dGVybiA9PT0gJ21hemUnKSB7XG4gICAgICAgICAgY2VsbENvbG9yID0gKChneCArIGd5ICsgc3RlcCkgJiAxKSA9PT0gMCA/IG1hbnRsZUhpIDogbWFudGxlTWlkO1xuICAgICAgICB9IGVsc2UgaWYgKGN1clBhbC5wYXR0ZXJuID09PSAnYnJhbmNoJykge1xuICAgICAgICAgIGNlbGxDb2xvciA9IGggPiAwLjU1ID8gbWFudGxlSGkgOiBoID4gMC4yNSA/IGN1clBhbC5hY2NlbnQgOiBtYW50bGVNaWQ7XG4gICAgICAgIH0gZWxzZSBpZiAoY3VyUGFsLnBhdHRlcm4gPT09ICdzdHJpcGUnKSB7XG4gICAgICAgICAgY2VsbENvbG9yID0gTWF0aC5hYnMoZ3kpICUgMTQgPCA3ID8gbWFudGxlSGkgOiBtYW50bGVNaWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY2VsbENvbG9yID0gaCA+IDAuNjUgPyBjdXJQYWwuaGlnaGxpZ2h0IDogaCA+IDAuMyA/IG1hbnRsZU1pZCA6IGN1clBhbC5hY2NlbnQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3Qgc3ogPSAzLjggKyAoaCAqIDIuMik7XG4gICAgICAgIGcuZmlsbFN0eWxlKGNlbGxDb2xvciwgYm9keUFscGhhICogMC44OCk7XG4gICAgICAgIGcuZmlsbFJlY3QocC54IC0gc3ogKiAwLjUsIHAueSAtIHN6ICogMC41LCBzeiwgc3opO1xuXG4gICAgICAgIC8vIFJhaXNlZCBwYXBpbGxhZSB0ZXh0dXJlIGJ1bXBzIChwZWFrcyB0aGF0IHNuYXAgdXAgd2hlbiBjYW1vdWZsYWdlZClcbiAgICAgICAgaWYgKGggPiAwLjc4KSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUoY3VyUGFsLnBhcGlsbGFlLCBib2R5QWxwaGEgKiAwLjkyKTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIDEuOCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFeHBhbmRpbmcgY2hyb21hdG9waG9yZSBzaGlmdCB3YXZlIHJpbmdcbiAgICBpZiAodGhpcy5zaGlmdFByb2dyZXNzIDwgMSkge1xuICAgICAgY29uc3Qgd2F2ZVIgPSB0aGlzLm1hbnRsZVJhZGl1cyAqIDAuNSArIHRoaXMuc2hpZnRQcm9ncmVzcyAqIDY4O1xuICAgICAgZy5saW5lU3R5bGUoMy41LCBjdXJQYWwuaGlnaGxpZ2h0LCAoMSAtIHRoaXMuc2hpZnRQcm9ncmVzcykgKiAwLjkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy54LCB0aGlzLnksIHdhdmVSKTtcbiAgICB9XG5cbiAgICAvLyA1LiBFeHByZXNzaXZlIENlcGhhbG9wb2QgRXllcyAoaG9yaXpvbnRhbCBiYXIgcHVwaWxzISlcbiAgICBjb25zdCBsZWZ0RXllID0gdG9Xb3JsZCgxMiwgLTEwKTtcbiAgICBjb25zdCByaWdodEV5ZSA9IHRvV29ybGQoMTIsIDEwKTtcbiAgICBmb3IgKGNvbnN0IGV5ZSBvZiBbbGVmdEV5ZSwgcmlnaHRFeWVdKSB7XG4gICAgICBnLmZpbGxTdHlsZShjdXJQYWwub3V0bGluZSwgYm9keUFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShleWUueCwgZXllLnksIDYuMik7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZjRjMiwgYm9keUFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShleWUueCwgZXllLnksIDQuNik7XG4gICAgICAvLyBIb3Jpem9udGFsIHNsaXQgcHVwaWwgb3JpZW50ZWQgd2l0aCBmYWNpbmcgYW5nbGVcbiAgICAgIGNvbnN0IHB4MSA9IGV5ZS54ICsgTWF0aC5jb3ModGhpcy5mYWNpbmdBbmdsZSkgKiAtMi4yIC0gTWF0aC5zaW4odGhpcy5mYWNpbmdBbmdsZSkgKiAwO1xuICAgICAgY29uc3QgcHkxID0gZXllLnkgKyBNYXRoLnNpbih0aGlzLmZhY2luZ0FuZ2xlKSAqIC0yLjIgKyBNYXRoLmNvcyh0aGlzLmZhY2luZ0FuZ2xlKSAqIDA7XG4gICAgICBjb25zdCBweDIgPSBleWUueCArIE1hdGguY29zKHRoaXMuZmFjaW5nQW5nbGUpICogMi42O1xuICAgICAgY29uc3QgcHkyID0gZXllLnkgKyBNYXRoLnNpbih0aGlzLmZhY2luZ0FuZ2xlKSAqIDIuNjtcbiAgICAgIGcubGluZVN0eWxlKDIuNCwgMHgwYjFmMjksIGJvZHlBbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHgxLCBweTEpO1xuICAgICAgZy5saW5lVG8ocHgyLCBweTIpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAvLyBHbG9zcyBkb3RcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCBib2R5QWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGV5ZS54ICsgMS4yLCBleWUueSAtIDEuNCwgMS4zKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB0aGlzLmdyYXBoaWNzLmRlc3Ryb3koKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QsIFRlcnJhaW5UeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBDQU1PX1BBTEVUVEVTIH0gZnJvbSAnLi9jaHJvbWF0b3Bob3JlJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbk5leHRPclJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydExldmVsOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdENhbW86IChjYW1vOiBUZXJyYWluVHlwZSkgPT4gdm9pZDtcbiAgb25BdXRvQ2FtbzogKCkgPT4gdm9pZDtcbiAgb25EYXNoOiAoKSA9PiB2b2lkO1xuICBvbkluazogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gIHByaXZhdGUgdGl0bGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZXN1bHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgdG9hc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBoZWFydHNSb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVhcnRzLXJvdycpITtcbiAgcHJpdmF0ZSBzdGFnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFnZScpITtcbiAgcHJpdmF0ZSBwZWFybHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGVhcmxzJykhO1xuICBwcml2YXRlIHNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIHN0ZWFsdGhEb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlYWx0aC1kb3QnKSE7XG4gIHByaXZhdGUgc3RlYWx0aFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlYWx0aC10ZXh0JykhO1xuICBwcml2YXRlIHN0ZWFsdGhCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlYWx0aC1iYXItZmlsbCcpITtcblxuICBwcml2YXRlIGRhc2hCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRhc2gnKSE7XG4gIHByaXZhdGUgZGFzaFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkYXNoLXN1YicpITtcbiAgcHJpdmF0ZSBkYXNoQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rhc2gtYmFyJykhO1xuICBwcml2YXRlIGlua0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taW5rJykhO1xuICBwcml2YXRlIGlua1N1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmstc3ViJykhO1xuICBwcml2YXRlIGlua0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmstYmFyJykhO1xuXG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSByZXN1bHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWRlc2MnKSE7XG4gIHByaXZhdGUgcmVzU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjb3JlJykhO1xuICBwcml2YXRlIHJlc1BlYXJscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtcGVhcmxzJykhO1xuICBwcml2YXRlIHJlc1N0YWdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1zdGFnZScpITtcbiAgcHJpdmF0ZSByZXNBY3Rpb25CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1hY3Rpb24nKSE7XG5cbiAgcHJpdmF0ZSBzd2F0Y2hCdXR0b25zOiBOb2RlTGlzdE9mPEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RMaXZlcyA9IC0xO1xuICBwcml2YXRlIGxhc3RNYXhMaXZlcyA9IC0xO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5zd2F0Y2hCdXR0b25zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zd2F0Y2gtYnRuJyk7XG5cbiAgICAvLyBEZXZpY2UtYXdhcmUgY29udHJvbCBoaW50c1xuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzVG91Y2gpIHtcbiAgICAgIGNvbnN0IGN0cmxNb3ZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N0cmwtbW92ZScpO1xuICAgICAgY29uc3QgY3RybENhbW8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3RybC1jYW1vJyk7XG4gICAgICBjb25zdCBjdHJsQWJpbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdHJsLWFiaWwnKTtcbiAgICAgIGlmIChjdHJsTW92ZSkgY3RybE1vdmUudGV4dENvbnRlbnQgPSAnRHJhZyBhbnl3aGVyZSB0byBzd2ltOyA4IGFybXMgYXV0by1yZWFjaCBsb2NrcywgamFycyAmIGFuY2hvciByb2Nrcyc7XG4gICAgICBpZiAoY3RybENhbW8pIGN0cmxDYW1vLnRleHRDb250ZW50ID0gJ1RhcCBTSElGVCB0byBhdXRvLW1hdGNoIHRlcnJhaW4sIG9yIHRhcCBhbnkgY29yYWwgc3dhdGNoIGJlbG93JztcbiAgICAgIGlmIChjdHJsQWJpbCkgY3RybEFiaWwudGV4dENvbnRlbnQgPSAnVGFwIEpFVCBEQVNIIHRvIGJ1cnN0IGF3YXk7IHRhcCBJTksgU1RSSUtFIHRvIGJsaW5kIHB1cnN1aW5nIGVlbHMnO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyB0aGUgdGl0bGUgbW9kYWwgYmFja2Ryb3Agb24gbW9iaWxlXG4gICAgdGhpcy50aXRsZU1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU1vZGFsKSB7XG4gICAgICAgIGNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc0FjdGlvbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY2FsbGJhY2tzLm9uTmV4dE9yUmVzdGFydCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0LWh1ZCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY2FsbGJhY2tzLm9uUmVzdGFydExldmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURScgOiAnU0ZYJztcbiAgICB9KTtcblxuICAgIHRoaXMuc3dhdGNoQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGNvbnN0IGNhbW8gPSBidG4uZGF0YXNldC5jYW1vIGFzIFRlcnJhaW5UeXBlO1xuICAgICAgICBpZiAoY2FtbykgY2FsbGJhY2tzLm9uU2VsZWN0Q2FtbyhjYW1vKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hdXRvLWNhbW8nKSEuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNhbGxiYWNrcy5vbkF1dG9DYW1vKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRhc2hCdG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNhbGxiYWNrcy5vbkRhc2goKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5rQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjYWxsYmFja3Mub25JbmsoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBkdXJhdGlvbk1zID0gMjEwMCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgICB0aGlzLnRvYXN0VGltZW91dCA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgc3luYyhzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QsIGRhc2hNYXhDZDogbnVtYmVyLCBpbmtNYXhDZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaW5HYW1lID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWluR2FtZSk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWluR2FtZSk7XG4gICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG5cbiAgICBjb25zdCBzaG93UmVzdWx0ID1cbiAgICAgIHN0YXRlLnNjcmVlbiA9PT0gJ3N0YWdlY2xlYXInIHx8IHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyB8fCBzdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5JztcbiAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93UmVzdWx0KTtcblxuICAgIGlmIChzaG93UmVzdWx0KSB7XG4gICAgICB0aGlzLnJlc1Njb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICAgIHRoaXMucmVzUGVhcmxzLnRleHRDb250ZW50ID0gYCR7c3RhdGUucGVhcmxzQ29sbGVjdGVkfSAvICR7c3RhdGUucGVhcmxzVG90YWx9YDtcbiAgICAgIHRoaXMucmVzU3RhZ2UudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5sZXZlbEluZGV4ICsgMX0gLyAke3N0YXRlLnRvdGFsTGV2ZWxzfWA7XG5cbiAgICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdzdGFnZWNsZWFyJykge1xuICAgICAgICB0aGlzLnJlc3VsdEJhZGdlLnRleHRDb250ZW50ID0gYFJFRUYgJHtzdGF0ZS5sZXZlbEluZGV4ICsgMX0gQ0xFQVJFRGA7XG4gICAgICAgIHRoaXMucmVzdWx0VGl0bGUuaW5uZXJIVE1MID0gJ1NBTkNUVUFSWSA8c3Bhbj5SRUFDSEVEPC9zcGFuPic7XG4gICAgICAgIHRoaXMucmVzdWx0RGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ1lvdXIgZWlnaHQgYXJtcyBjcmFja2VkIGV2ZXJ5IGxvY2sgYW5kIHNsaXBwZWQgcGFzdCB0aGUgbW9yYXkgZWVscy4gRGVlcGVyIGN1cnJlbnRzIGF3YWl0ISc7XG4gICAgICAgIHRoaXMucmVzQWN0aW9uQnRuLnRleHRDb250ZW50ID0gJ05FWFQgUkVFRic7XG4gICAgICB9IGVsc2UgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMucmVzdWx0QmFkZ2UudGV4dENvbnRlbnQgPSAnQUxMIFJFRUZTIE1BU1RFUkVEJztcbiAgICAgICAgdGhpcy5yZXN1bHRUaXRsZS5pbm5lckhUTUwgPSAnUkVFRiA8c3Bhbj5NQVNURVI8L3NwYW4+JztcbiAgICAgICAgdGhpcy5yZXN1bHREZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgICAnRXZlcnkgc3Vua2VuIHBlYXJsIGlzIHlvdXJzISBZb3VyIG5pbmUtYnJhaW4gY2Ftb3VmbGFnZSBhbmQgaW5rIHRhY3RpY3Mgb3V0c21hcnRlZCB0aGUgZW50aXJlIHJlZWYuJztcbiAgICAgICAgdGhpcy5yZXNBY3Rpb25CdG4udGV4dENvbnRlbnQgPSAnUExBWSBBR0FJTic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnJlc3VsdEJhZGdlLnRleHRDb250ZW50ID0gJ0NBVUdIVCBJTiBUSEUgUkVFRic7XG4gICAgICAgIHRoaXMucmVzdWx0VGl0bGUuaW5uZXJIVE1MID0gJ09VVCBPRiA8c3Bhbj5IRUFSVFM8L3NwYW4+JztcbiAgICAgICAgdGhpcy5yZXN1bHREZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgICAnTWF0Y2ggdGhlIGNvcmFsIHBhdGNoIGJlbmVhdGggeW91LCBhbmNob3IgYWdhaW5zdCBzdHJvbmcgY3VycmVudHMsIGFuZCBkZXBsb3kgSW5rIFN0cmlrZSB3aGVuIGVlbHMgbHVuZ2UhJztcbiAgICAgICAgdGhpcy5yZXNBY3Rpb25CdG4udGV4dENvbnRlbnQgPSAnVFJZIEFHQUlOJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIWluR2FtZSkgcmV0dXJuO1xuXG4gICAgLy8gSGVhcnRzXG4gICAgaWYgKHN0YXRlLmxpdmVzICE9PSB0aGlzLmxhc3RMaXZlcyB8fCBzdGF0ZS5tYXhMaXZlcyAhPT0gdGhpcy5sYXN0TWF4TGl2ZXMpIHtcbiAgICAgIHRoaXMubGFzdExpdmVzID0gc3RhdGUubGl2ZXM7XG4gICAgICB0aGlzLmxhc3RNYXhMaXZlcyA9IHN0YXRlLm1heExpdmVzO1xuICAgICAgbGV0IGh0bWwgPSAnJztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RhdGUubWF4TGl2ZXM7IGkrKykge1xuICAgICAgICBodG1sICs9IGA8c3BhbiBjbGFzcz1cImhlYXJ0ICR7aSA8IHN0YXRlLmxpdmVzID8gJycgOiAnZW1wdHknfVwiPlx1Mjc2NFx1RkUwRjwvc3Bhbj5gO1xuICAgICAgfVxuICAgICAgdGhpcy5oZWFydHNSb3cuaW5uZXJIVE1MID0gaHRtbDtcbiAgICB9XG5cbiAgICB0aGlzLnN0YWdlRWwudGV4dENvbnRlbnQgPSBgUkVFRiAke3N0YXRlLmxldmVsSW5kZXggKyAxfS8ke3N0YXRlLnRvdGFsTGV2ZWxzfWA7XG4gICAgdGhpcy5wZWFybHNFbC50ZXh0Q29udGVudCA9IHN0YXRlLmV4aXRVbmxvY2tlZFxuICAgICAgPyAnRVhJVCBPUEVOISdcbiAgICAgIDogYCR7c3RhdGUucGVhcmxzQ29sbGVjdGVkfSAvICR7c3RhdGUucGVhcmxzVG90YWx9YDtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2NvcmUpO1xuXG4gICAgLy8gU3RlYWx0aCBwaWxsXG4gICAgY29uc3QgdGVycmFpbkxhYmVsID0gQ0FNT19QQUxFVFRFU1tzdGF0ZS51bmRlcmZvb3RUZXJyYWluXS5sYWJlbDtcbiAgICB0aGlzLnN0ZWFsdGhCYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHN0YXRlLnN0ZWFsdGhEZXRlY3Rpb24gKiAxMDApfSVgO1xuXG4gICAgdGhpcy5zdGVhbHRoRG90LmNsYXNzTGlzdC5yZW1vdmUoJ2V4cG9zZWQnLCAnYWxlcnQnKTtcbiAgICBpZiAoc3RhdGUuZWVsc0FsZXJ0ZWQgPiAwIHx8IHN0YXRlLnN0ZWFsdGhEZXRlY3Rpb24gPj0gMC44NSkge1xuICAgICAgdGhpcy5zdGVhbHRoRG90LmNsYXNzTGlzdC5hZGQoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLnN0ZWFsdGhUZXh0LnRleHRDb250ZW50ID0gJ1NQT1RURUQhIEVWQURFISc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5pc0NhbW9NYXRjaGVkKSB7XG4gICAgICB0aGlzLnN0ZWFsdGhUZXh0LnRleHRDb250ZW50ID0gYEhJRERFTiBcdTIwMjIgJHt0ZXJyYWluTGFiZWx9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGVhbHRoRG90LmNsYXNzTGlzdC5hZGQoJ2V4cG9zZWQnKTtcbiAgICAgIHRoaXMuc3RlYWx0aFRleHQudGV4dENvbnRlbnQgPSBgRVhQT1NFRCBcdTIwMjIgJHt0ZXJyYWluTGFiZWx9YDtcbiAgICB9XG5cbiAgICAvLyBTd2F0Y2hlc1xuICAgIHRoaXMuc3dhdGNoQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IGMgPSBidG4uZGF0YXNldC5jYW1vIGFzIFRlcnJhaW5UeXBlO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGMgPT09IHN0YXRlLmNhbW8pO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3N1Z2dlc3RlZCcsIGMgPT09IHN0YXRlLnVuZGVyZm9vdFRlcnJhaW4gJiYgYyAhPT0gc3RhdGUuY2Ftbyk7XG4gICAgfSk7XG5cbiAgICAvLyBBYmlsaXRpZXNcbiAgICBjb25zdCBkYXNoUmVhZHkgPSBzdGF0ZS5kYXNoQ29vbGRvd24gPD0gMC4wMTtcbiAgICB0aGlzLmRhc2hCdG4uY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHktZGFzaCcsIGRhc2hSZWFkeSk7XG4gICAgdGhpcy5kYXNoQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2Nvb2xpbmcnLCAhZGFzaFJlYWR5KTtcbiAgICB0aGlzLmRhc2hTdWIudGV4dENvbnRlbnQgPSBkYXNoUmVhZHkgPyAnUkVBRFknIDogYCR7c3RhdGUuZGFzaENvb2xkb3duLnRvRml4ZWQoMSl9c2A7XG4gICAgdGhpcy5kYXNoQmFyLnN0eWxlLnRyYW5zZm9ybSA9IGBzY2FsZVgoJHtNYXRoLm1heCgwLCAxIC0gc3RhdGUuZGFzaENvb2xkb3duIC8gZGFzaE1heENkKX0pYDtcblxuICAgIGNvbnN0IGlua1JlYWR5ID0gc3RhdGUuaW5rQ29vbGRvd24gPD0gMC4wMTtcbiAgICB0aGlzLmlua0J0bi5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeS1pbmsnLCBpbmtSZWFkeSk7XG4gICAgdGhpcy5pbmtCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnY29vbGluZycsICFpbmtSZWFkeSk7XG4gICAgdGhpcy5pbmtTdWIudGV4dENvbnRlbnQgPSBpbmtSZWFkeSA/ICdSRUFEWScgOiBgJHtzdGF0ZS5pbmtDb29sZG93bi50b0ZpeGVkKDEpfXNgO1xuICAgIHRoaXMuaW5rQmFyLnN0eWxlLnRyYW5zZm9ybSA9IGBzY2FsZVgoJHtNYXRoLm1heCgwLCAxIC0gc3RhdGUuaW5rQ29vbGRvd24gLyBpbmtNYXhDZCl9KWA7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFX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LElBRVI7QUFFQSxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsUUFDZCxpQkFBaUI7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLFNBQXNCO0FBQy9CLHlDQUErQixJQUFJO0FBQ25DLGdCQUFNLFNBQVMsS0FBSztBQUNwQixjQUFJLFFBQVE7QUFDVixtQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxnQkFBRSxlQUFlO0FBQUEsWUFDbkIsQ0FBQztBQUFBLFVBQ0g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFNBQVM7QUFBQSxJQUNuQjtBQUVBLFFBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFBQSxFQUN4QjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
