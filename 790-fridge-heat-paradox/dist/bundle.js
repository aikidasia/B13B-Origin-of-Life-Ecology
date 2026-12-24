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

  // ../tmp/pf-build-phaser-shim-tcdEeR/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-tcdEeR/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/gameScene.ts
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
      code: "CASE 1/4",
      title: "The Open Fridge Paradox",
      subtitle: "Sealed Room \u2014 Why an open fridge warms your room",
      mode: "SEALED_FRIDGE",
      cols: 8,
      rows: 5,
      wallCol: -1,
      outdoorSide: "NONE",
      qCool: 200,
      work: 100,
      qHot: 300,
      startTemp: 24,
      targetTemp: 27.5,
      outdoorTemp: 24,
      shieldsAvailable: 1,
      startCoolant: 0,
      hint: "Rotate valves to connect Fridge \u2192 Compressor \u2192 Exhaust. Shield the fragile sensor & weld the leak with Coolant!",
      findingTitle: "Paradox Proven: Net Heater (+100 J/s)",
      findingText: "Energy is conserved! Opening the fridge pulls 200 J/s from room air, adds 100 J/s of electrical compressor work (+W), and dumps 300 J/s right back into the same sealed room. Net room heat = +100 J/s!",
      tiles: [
        { col: 0, row: 2, kind: "EVAPORATOR", label: "OPEN FRIDGE", outPorts: [1] },
        { col: 1, row: 2, kind: "PIPE_STRAIGHT", rotation: 0 },
        // needs 1 (E-W)
        { col: 2, row: 2, kind: "PIPE_ELBOW", rotation: 2 },
        // needs 3 (W-N)
        { col: 2, row: 1, kind: "PIPE_ELBOW", rotation: 0 },
        // needs 1 (E-S)
        { col: 3, row: 1, kind: "COMPRESSOR", label: "COMP +100W", inPorts: [3], outPorts: [1] },
        { col: 4, row: 1, kind: "PIPE_STRAIGHT", rotation: 0, weakened: true },
        // needs 1 (E-W), leaks!
        { col: 5, row: 1, kind: "PIPE_ELBOW", rotation: 3 },
        // needs 2 (S-W)
        { col: 5, row: 2, kind: "PIPE_STRAIGHT", rotation: 1 },
        // needs 0 (N-S)
        { col: 5, row: 3, kind: "PIPE_ELBOW", rotation: 2 },
        // needs 0 (N-E)
        { col: 6, row: 3, kind: "SINK_INDOOR", label: "BACK COILS", inPorts: [3] },
        // Fragile zone adjacent to hot pipe (4,1) and (5,2)
        { col: 4, row: 2, kind: "FRAGILE", label: "LAB SENSOR" },
        // Collectible Coolant canisters
        { col: 1, row: 3, kind: "EMPTY", hasCoolant: true },
        { col: 6, row: 1, kind: "EMPTY", hasCoolant: true }
      ]
    },
    {
      id: 2,
      code: "CASE 2/4",
      title: "Window Venting (AC Mode)",
      subtitle: "Place condenser coils outside the window to cool the room",
      mode: "AC_MODE",
      cols: 8,
      rows: 5,
      wallCol: 5,
      outdoorSide: "RIGHT",
      qCool: 250,
      work: 100,
      qHot: 350,
      startTemp: 30,
      targetTemp: 21,
      outdoorTemp: 33,
      shieldsAvailable: 2,
      startCoolant: 0,
      hint: "Pump indoor heat through the Window Port to the Outdoor Exhaust. Shield both indoor fragile zones & weld the leaks!",
      findingTitle: "Air Conditioner Mode (-250 J/s Indoors)",
      findingText: "Same fridge physics\u2014different wall! By routing the 350 J/s condenser exhaust outside the window, the indoor room loses 250 J/s and cools down to 21.0\xB0C while the outside air absorbs the waste heat.",
      tiles: [
        // Exterior wall at col 5 with Window Port at (5,1)
        { col: 5, row: 0, kind: "WALL" },
        { col: 5, row: 1, kind: "WINDOW_PORT", label: "WINDOW" },
        { col: 5, row: 2, kind: "WALL" },
        { col: 5, row: 3, kind: "WALL" },
        { col: 5, row: 4, kind: "WALL" },
        // Indoor Evaporator -> Compressor -> Window
        { col: 0, row: 3, kind: "EVAPORATOR", label: "INDOOR COIL", outPorts: [1] },
        { col: 1, row: 3, kind: "PIPE_ELBOW", rotation: 1 },
        // needs 3 (W-N)
        { col: 1, row: 2, kind: "PIPE_STRAIGHT", rotation: 1 },
        // needs 0 (N-S)
        { col: 1, row: 1, kind: "PIPE_ELBOW", rotation: 3 },
        // needs 1 (E-S)
        { col: 2, row: 1, kind: "COMPRESSOR", label: "COMP +100W", inPorts: [3], outPorts: [1] },
        { col: 3, row: 1, kind: "PIPE_STRAIGHT", rotation: 0, weakened: true },
        // needs 1 (E-W)
        { col: 4, row: 1, kind: "PIPE_STRAIGHT", rotation: 0 },
        // needs 1 (E-W)
        // Outdoor Window -> Exhaust
        { col: 6, row: 1, kind: "PIPE_ELBOW", rotation: 0 },
        // needs 2 (S-W)
        { col: 6, row: 2, kind: "PIPE_STRAIGHT", rotation: 1, weakened: true },
        // needs 0 (N-S)
        { col: 6, row: 3, kind: "PIPE_ELBOW", rotation: 3 },
        // needs 0 (N-E)
        { col: 7, row: 3, kind: "SINK_OUTDOOR", label: "OUTDOOR VENT", inPorts: [3] },
        // Fragile Zones
        { col: 3, row: 2, kind: "FRAGILE", label: "MICROSCOPE" },
        { col: 4, row: 2, kind: "FRAGILE", label: "GLASS PROBE" },
        // Coolant Canisters
        { col: 2, row: 3, kind: "EMPTY", hasCoolant: true },
        { col: 4, row: 3, kind: "EMPTY", hasCoolant: true },
        { col: 7, row: 1, kind: "EMPTY", hasCoolant: true }
      ]
    },
    {
      id: 3,
      code: "CASE 3/4",
      title: "Winter Heat Pump Mode",
      subtitle: "Reverse the loop: pull heat from cold winter air into the house",
      mode: "HEAT_PUMP",
      cols: 8,
      rows: 5,
      wallCol: 2,
      outdoorSide: "LEFT",
      qCool: 250,
      work: 100,
      qHot: 350,
      startTemp: 14,
      targetTemp: 22,
      outdoorTemp: -5,
      shieldsAvailable: 2,
      startCoolant: 0,
      hint: "Even -5\xB0C winter air holds thermal energy! Pull ambient heat inside through the window to deliver 350 J/s of heating.",
      findingTitle: "Heat Pump Efficiency: COP 3.5\xD7 (350% Output!)",
      findingText: "A winter heat pump runs an air conditioner in reverse! By moving 250 J/s from cold outdoor air plus 100 J/s of electricity, it delivers 350 J/s of cozy heat indoors\u20143.5\xD7 more efficient than an electric space heater!",
      tiles: [
        // Exterior wall at col 2 with Window Port at (2,2)
        { col: 2, row: 0, kind: "WALL" },
        { col: 2, row: 1, kind: "WALL" },
        { col: 2, row: 2, kind: "WINDOW_PORT", label: "WINDOW" },
        { col: 2, row: 3, kind: "WALL" },
        { col: 2, row: 4, kind: "WALL" },
        // Outdoor Evaporator (-5°C winter air still has heat!)
        { col: 0, row: 1, kind: "EVAPORATOR", label: "WINTER COIL", outPorts: [1] },
        { col: 1, row: 1, kind: "PIPE_ELBOW", rotation: 0 },
        // needs 2 (S-W)
        { col: 1, row: 2, kind: "PIPE_ELBOW", rotation: 3 },
        // needs 0 (N-E)
        // Indoor Compressor -> Radiator
        { col: 3, row: 2, kind: "COMPRESSOR", label: "COMP +100W", inPorts: [3], outPorts: [1] },
        { col: 4, row: 2, kind: "PIPE_ELBOW", rotation: 1 },
        // needs 3 (W-N)
        { col: 4, row: 1, kind: "PIPE_ELBOW", rotation: 2, weakened: true },
        // needs 1 (E-S)
        { col: 5, row: 1, kind: "PIPE_STRAIGHT", rotation: 0 },
        // needs 1 (E-W)
        { col: 6, row: 1, kind: "PIPE_ELBOW", rotation: 3, weakened: true },
        // needs 2 (S-W)
        { col: 6, row: 2, kind: "PIPE_STRAIGHT", rotation: 1 },
        // needs 0 (N-S)
        { col: 6, row: 3, kind: "PIPE_ELBOW", rotation: 2 },
        // needs 0 (N-E)
        { col: 7, row: 3, kind: "SINK_INDOOR", label: "RADIATOR", inPorts: [3] },
        // Fragile Zones
        { col: 5, row: 2, kind: "FRAGILE", label: "THERMOGRAPH" },
        { col: 5, row: 0, kind: "FRAGILE", label: "SMOKE NODE" },
        // Coolant Canisters
        { col: 0, row: 3, kind: "EMPTY", hasCoolant: true },
        { col: 4, row: 3, kind: "EMPTY", hasCoolant: true },
        { col: 7, row: 1, kind: "EMPTY", hasCoolant: true }
      ]
    },
    {
      id: 4,
      code: "CASE 4/4",
      title: "Dual-Vent Thermal Crisis",
      subtitle: "Master Case \u2014 Split 550 J/s exhaust across two exterior window vents",
      mode: "AC_MODE",
      cols: 8,
      rows: 5,
      wallCol: 5,
      outdoorSide: "RIGHT",
      qCool: 400,
      work: 150,
      qHot: 550,
      startTemp: 34,
      targetTemp: 20,
      outdoorTemp: 36,
      shieldsAvailable: 3,
      startCoolant: 1,
      hint: "Rotate the T-Valve to split hot exhaust through BOTH window ports. Deploy 3 Shields & weld the pressurized leaks!",
      findingTitle: "Master Thermodynamics Detective!",
      findingText: "All 4 thermal cases solved! Whether cooling a heatwave lab or warming a winter home, heat is never destroyed\u2014only moved across boundaries with compressor work added.",
      tiles: [
        // Exterior wall at col 5 with TWO window ports at (5,1) and (5,3)
        { col: 5, row: 0, kind: "WALL" },
        { col: 5, row: 1, kind: "WINDOW_PORT", label: "VENT A" },
        { col: 5, row: 2, kind: "WALL" },
        { col: 5, row: 3, kind: "WINDOW_PORT", label: "VENT B" },
        { col: 5, row: 4, kind: "WALL" },
        // Main trunk
        { col: 0, row: 2, kind: "EVAPORATOR", label: "CRYO CORE", outPorts: [1] },
        { col: 1, row: 2, kind: "PIPE_STRAIGHT", rotation: 0 },
        // needs 1 (E-W)
        { col: 2, row: 2, kind: "COMPRESSOR", label: "COMP +150W", inPorts: [3], outPorts: [1] },
        { col: 3, row: 2, kind: "PIPE_STRAIGHT", rotation: 0, weakened: true },
        // needs 1 (E-W)
        { col: 4, row: 2, kind: "PIPE_TEE", rotation: 0 },
        // needs 2 (S,W,N)
        // Top Branch
        { col: 4, row: 1, kind: "PIPE_ELBOW", rotation: 3 },
        // needs 1 (E-S)
        { col: 6, row: 1, kind: "PIPE_STRAIGHT", rotation: 0, weakened: true },
        // needs 1 (E-W)
        { col: 7, row: 1, kind: "SINK_OUTDOOR", label: "EXHAUST A", inPorts: [3] },
        // Bottom Branch
        { col: 4, row: 3, kind: "PIPE_ELBOW", rotation: 2 },
        // needs 0 (N-E)
        { col: 6, row: 3, kind: "PIPE_STRAIGHT", rotation: 0 },
        // needs 1 (E-W)
        { col: 7, row: 3, kind: "SINK_OUTDOOR", label: "EXHAUST B", inPorts: [3] },
        // 3 Fragile Zones
        { col: 3, row: 1, kind: "FRAGILE", label: "CRYO VIALS" },
        { col: 3, row: 3, kind: "FRAGILE", label: "SERVER RACK" },
        { col: 6, row: 2, kind: "FRAGILE", label: "DRONE BAY" },
        // Coolant Canisters
        { col: 1, row: 1, kind: "EMPTY", hasCoolant: true },
        { col: 1, row: 3, kind: "EMPTY", hasCoolant: true },
        { col: 7, row: 2, kind: "EMPTY", hasCoolant: true }
      ]
    }
  ];

  // src/thermoSim.ts
  var DX = [0, 1, 0, -1];
  var DY = [-1, 0, 1, 0];
  function oppositeDir(d) {
    return (d + 2) % 4;
  }
  function rotateDir(d, steps) {
    return (d + steps) % 4;
  }
  function getTilePorts(tile) {
    switch (tile.kind) {
      case "PIPE_STRAIGHT":
        return [rotateDir(0, tile.rotation), rotateDir(2, tile.rotation)];
      case "PIPE_ELBOW":
        return [rotateDir(0, tile.rotation), rotateDir(1, tile.rotation)];
      case "PIPE_TEE":
        return [
          rotateDir(0, tile.rotation),
          rotateDir(1, tile.rotation),
          rotateDir(2, tile.rotation)
        ];
      case "PIPE_CROSS":
        return [0, 1, 2, 3];
      case "WINDOW_PORT":
        return [1, 3];
      case "EVAPORATOR":
        return tile.outPorts;
      case "COMPRESSOR":
        return [...tile.inPorts, ...tile.outPorts];
      case "SINK_INDOOR":
      case "SINK_OUTDOOR":
        return tile.inPorts;
      default:
        return [];
    }
  }
  var ThermoSimulation = class {
    level;
    levelIndex;
    grid = [];
    state;
    callbacks;
    overheatReason = "";
    totalWelds = 0;
    constructor(level, levelIndex, score, callbacks = {}) {
      this.level = level;
      this.levelIndex = levelIndex;
      this.callbacks = callbacks;
      this.state = {
        screen: "playing",
        levelIndex,
        levelId: level.id,
        score,
        lives: 3,
        roomTemp: level.startTemp,
        targetTemp: level.targetTemp,
        qCoolActive: 0,
        workActive: 0,
        qHotActive: 0,
        netIndoorHeat: 0,
        stabilizePct: 0,
        circuitConnected: false,
        activeLeaks: 0,
        coolantCount: level.startCoolant,
        shieldsLeft: level.shieldsAvailable,
        tool: "ROTATE",
        player: { x: 0, y: 0, tool: "ROTATE" }
      };
      this.buildGrid();
      this.recomputeFlux();
    }
    buildGrid() {
      this.grid = [];
      for (let r = 0; r < this.level.rows; r++) {
        const row = [];
        for (let c = 0; c < this.level.cols; c++) {
          row.push({
            col: c,
            row: r,
            kind: "EMPTY",
            rotation: 0,
            label: "",
            inPorts: [],
            outPorts: [],
            rotatable: false,
            weakened: false,
            leaking: false,
            leakTimer: 0,
            welded: false,
            hasCoolant: false,
            hasShield: false,
            integrity: 100,
            dangerActive: false,
            flux: "NONE",
            flowDirs: [],
            inFlowDirs: []
          });
        }
        this.grid.push(row);
      }
      for (const bp of this.level.tiles) {
        const t = this.grid[bp.row]?.[bp.col];
        if (!t) continue;
        t.kind = bp.kind;
        t.rotation = bp.rotation ?? 0;
        t.label = bp.label ?? "";
        t.inPorts = bp.inPorts ? [...bp.inPorts] : [];
        t.outPorts = bp.outPorts ? [...bp.outPorts] : [];
        t.rotatable = bp.kind === "PIPE_STRAIGHT" || bp.kind === "PIPE_ELBOW" || bp.kind === "PIPE_TEE" || bp.kind === "PIPE_CROSS";
        t.weakened = Boolean(bp.weakened);
        t.hasCoolant = Boolean(bp.hasCoolant);
      }
    }
    getTile(col, row) {
      if (row < 0 || row >= this.level.rows || col < 0 || col >= this.level.cols) return null;
      return this.grid[row][col];
    }
    setTool(tool) {
      this.state.tool = tool;
      this.state.player.tool = tool;
    }
    rotateTile(col, row) {
      const tile = this.getTile(col, row);
      if (!tile || !tile.rotatable) return false;
      tile.rotation = (tile.rotation + 1) % 4;
      this.recomputeFlux();
      return true;
    }
    collectCoolant(col, row) {
      const tile = this.getTile(col, row);
      if (!tile || !tile.hasCoolant) return false;
      tile.hasCoolant = false;
      this.state.coolantCount += 1;
      this.state.score += 75;
      return true;
    }
    toggleShield(col, row) {
      const tile = this.getTile(col, row);
      if (!tile) return "none";
      if (tile.hasShield) {
        tile.hasShield = false;
        this.state.shieldsLeft += 1;
        this.recomputeFlux();
        return "removed";
      }
      if ((tile.kind === "FRAGILE" || tile.kind === "EMPTY") && !tile.hasCoolant && this.state.shieldsLeft > 0) {
        tile.hasShield = true;
        this.state.shieldsLeft -= 1;
        this.recomputeFlux();
        return "placed";
      }
      return "none";
    }
    weldTile(col, row) {
      const tile = this.getTile(col, row);
      if (!tile || !tile.weakened || tile.welded) return "invalid";
      if (this.state.coolantCount <= 0) return "no_coolant";
      this.state.coolantCount -= 1;
      tile.welded = true;
      tile.leaking = false;
      tile.leakTimer = 0;
      this.totalWelds += 1;
      this.state.score += 150;
      this.recomputeFlux();
      return "welded";
    }
    recomputeFlux() {
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          const t = this.grid[r][c];
          t.flux = "NONE";
          t.flowDirs = [];
          t.inFlowDirs = [];
          t.dangerActive = false;
        }
      }
      const poweredCompressors = /* @__PURE__ */ new Set();
      const coolQueue = [];
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          const t = this.grid[r][c];
          if (t.kind === "EVAPORATOR") {
            t.flux = "COOL";
            coolQueue.push(t);
          }
        }
      }
      while (coolQueue.length > 0) {
        const cur = coolQueue.shift();
        const outDirs = cur.kind === "EVAPORATOR" ? cur.outPorts : getTilePorts(cur);
        for (const dir of outDirs) {
          const next = this.getTile(cur.col + DX[dir], cur.row + DY[dir]);
          if (!next) continue;
          const opp = oppositeDir(dir);
          if (next.kind === "COMPRESSOR") {
            if (next.inPorts.includes(opp)) {
              poweredCompressors.add(next);
              if (!cur.flowDirs.includes(dir)) cur.flowDirs.push(dir);
              if (!next.inFlowDirs.includes(opp)) next.inFlowDirs.push(opp);
            }
            continue;
          }
          if (next.kind === "PIPE_STRAIGHT" || next.kind === "PIPE_ELBOW" || next.kind === "PIPE_TEE" || next.kind === "PIPE_CROSS" || next.kind === "WINDOW_PORT") {
            const nextPorts = getTilePorts(next);
            if (nextPorts.includes(opp)) {
              if (next.flux === "NONE") {
                next.flux = "COOL";
                coolQueue.push(next);
              }
              if (!cur.flowDirs.includes(dir) && !next.flowDirs.includes(opp)) {
                cur.flowDirs.push(dir);
                if (!next.inFlowDirs.includes(opp)) next.inFlowDirs.push(opp);
              }
            }
          }
        }
      }
      const hotQueue = [];
      for (const comp of poweredCompressors) {
        comp.flux = "HOT";
        hotQueue.push(comp);
      }
      while (hotQueue.length > 0) {
        const cur = hotQueue.shift();
        const outDirs = cur.kind === "COMPRESSOR" ? cur.outPorts : getTilePorts(cur);
        for (const dir of outDirs) {
          const next = this.getTile(cur.col + DX[dir], cur.row + DY[dir]);
          if (!next) continue;
          const opp = oppositeDir(dir);
          if (next.kind === "EVAPORATOR" || next.kind === "COMPRESSOR") continue;
          const nextPorts = getTilePorts(next);
          if (!nextPorts.includes(opp)) continue;
          if (next.flux !== "HOT") {
            next.flux = "HOT";
            if (next.kind !== "SINK_INDOOR" && next.kind !== "SINK_OUTDOOR") {
              hotQueue.push(next);
            }
          }
          if (!cur.flowDirs.includes(dir) && !next.flowDirs.includes(opp)) {
            cur.flowDirs.push(dir);
            if (!next.inFlowDirs.includes(opp)) next.inFlowDirs.push(opp);
          }
        }
      }
      let totalSinks = 0;
      let connectedSinks = 0;
      let activeLeaks = 0;
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          const t = this.grid[r][c];
          if (t.kind === "SINK_INDOOR" || t.kind === "SINK_OUTDOOR") {
            totalSinks++;
            if (t.flux === "HOT") connectedSinks++;
          }
          if (t.leaking && !t.welded) {
            activeLeaks++;
          }
        }
      }
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          const t = this.grid[r][c];
          if (t.kind !== "FRAGILE") continue;
          if (t.hasShield) {
            t.dangerActive = false;
            continue;
          }
          let exposed = false;
          for (let d = 0; d < 4; d++) {
            const nb = this.getTile(c + DX[d], r + DY[d]);
            if (!nb) continue;
            if (nb.flux === "HOT" || nb.leaking && !nb.welded) {
              exposed = true;
              break;
            }
          }
          t.dangerActive = exposed;
        }
      }
      const compActive = poweredCompressors.size > 0;
      this.state.qCoolActive = compActive ? this.level.qCool : 0;
      this.state.workActive = compActive ? this.level.work : 0;
      this.state.qHotActive = compActive ? this.level.qHot : 0;
      this.state.circuitConnected = totalSinks > 0 && connectedSinks === totalSinks;
      this.state.activeLeaks = activeLeaks;
      if (!compActive) {
        this.state.netIndoorHeat = 0;
      } else if (this.level.mode === "SEALED_FRIDGE") {
        this.state.netIndoorHeat = this.level.qHot - this.level.qCool;
      } else if (this.level.mode === "AC_MODE") {
        this.state.netIndoorHeat = this.state.circuitConnected ? -this.level.qCool : this.level.work;
      } else {
        this.state.netIndoorHeat = this.state.circuitConnected ? this.level.qHot : 0;
      }
    }
    getAnyFragileDanger() {
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          if (this.grid[r][c].kind === "FRAGILE" && this.grid[r][c].dangerActive) return true;
        }
      }
      return false;
    }
    step(dt) {
      if (this.state.screen !== "playing") return;
      let leakTriggered = false;
      let activeLeaks = 0;
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          const t = this.grid[r][c];
          if (t.weakened && !t.welded) {
            if (t.flux === "HOT" && !t.leaking) {
              t.leakTimer += dt;
              if (t.leakTimer >= 0.9) {
                t.leaking = true;
                leakTriggered = true;
                this.callbacks.onLeakRupture?.(c, r);
              }
            }
            if (t.leaking) activeLeaks++;
          }
        }
      }
      if (leakTriggered) {
        this.recomputeFlux();
      }
      this.state.activeLeaks = activeLeaks;
      let anyDanger = false;
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          const t = this.grid[r][c];
          if (t.kind !== "FRAGILE") continue;
          if (t.dangerActive && !t.hasShield) {
            anyDanger = true;
            let nearLeak = false;
            for (let d = 0; d < 4; d++) {
              const nb = this.getTile(c + DX[d], r + DY[d]);
              if (nb && nb.leaking && !nb.welded) nearLeak = true;
            }
            const drainRate = nearLeak ? 14 : 7.5;
            t.integrity = Math.max(0, t.integrity - drainRate * dt);
            if (t.integrity <= 0) {
              this.state.screen = "gameover";
              this.overheatReason = `${t.label || "Fragile Zone"} overheated from unshielded thermal exhaust! Deploy a Shield (\u{1F6E1}) onto fragile zones before routing hot flux.`;
              this.callbacks.onOverheatFail?.(t.label || "Fragile Zone");
              return;
            }
          } else {
            t.integrity = Math.min(100, t.integrity + 8 * dt);
          }
        }
      }
      const canStabilize = this.state.circuitConnected && activeLeaks === 0 && !anyDanger;
      if (canStabilize) {
        this.state.stabilizePct = Math.min(100, this.state.stabilizePct + 32 * dt);
      } else {
        this.state.stabilizePct = Math.max(0, this.state.stabilizePct - 18 * dt);
      }
      const frac = this.state.stabilizePct / 100;
      const targetDisplayTemp = this.level.startTemp + (this.level.targetTemp - this.level.startTemp) * frac;
      this.state.roomTemp += (targetDisplayTemp - this.state.roomTemp) * Math.min(1, dt * 4.5);
      if (this.state.stabilizePct >= 100) {
        this.state.roomTemp = this.level.targetTemp;
        this.state.score += 1e3 + this.state.coolantCount * 100;
        this.state.screen = "level_complete";
        this.callbacks.onLevelComplete?.();
      }
    }
  };

  // src/ui.ts
  var HudController = class {
    constructor(handlers) {
      this.handlers = handlers;
      this.btnStart.addEventListener("click", () => this.handlers.onStart());
      this.btnReset.addEventListener("click", () => this.handlers.onReset());
      this.btnMute.addEventListener("click", () => this.handlers.onToggleMute());
      this.btnRotate.addEventListener("click", () => this.handlers.onSelectTool("ROTATE"));
      this.btnShield.addEventListener("click", () => this.handlers.onSelectTool("SHIELD"));
      this.btnWeld.addEventListener("click", () => this.handlers.onSelectTool("WELD"));
      this.btnResPrimary.addEventListener("click", () => {
        if (this.resultAction === "retry") {
          this.handlers.onReplayLevel();
        } else {
          this.handlers.onNextLevel();
        }
      });
      this.btnResSecondary.addEventListener("click", () => this.handlers.onReplayLevel());
    }
    handlers;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    titleOverlay = document.getElementById("title-overlay");
    resultOverlay = document.getElementById("result-overlay");
    caseBadge = document.getElementById("hud-case-badge");
    caseTitle = document.getElementById("hud-case-title");
    caseSub = document.getElementById("hud-case-sub");
    eqQc = document.getElementById("eq-qc");
    eqW = document.getElementById("eq-w");
    eqQh = document.getElementById("eq-qh");
    hudTemp = document.getElementById("hud-temp");
    hudTarget = document.getElementById("hud-target");
    btnRotate = document.getElementById("tool-rotate");
    btnShield = document.getElementById("tool-shield");
    btnWeld = document.getElementById("tool-weld");
    countShield = document.getElementById("count-shield");
    countCoolant = document.getElementById("count-coolant");
    stabLabel = document.getElementById("stab-label");
    stabPct = document.getElementById("stab-pct");
    stabFill = document.getElementById("stab-fill");
    hudHint = document.getElementById("hud-hint");
    btnMute = document.getElementById("btn-mute");
    btnReset = document.getElementById("btn-reset");
    btnStart = document.getElementById("btn-start");
    resImg = document.getElementById("result-img");
    resKicker = document.getElementById("result-kicker");
    resTitle = document.getElementById("result-title");
    resFinding = document.getElementById("result-finding");
    resTemp = document.getElementById("res-temp");
    resNet = document.getElementById("res-net");
    resScore = document.getElementById("res-score");
    btnResPrimary = document.getElementById("btn-result-primary");
    btnResSecondary = document.getElementById("btn-result-secondary");
    resultAction = "next";
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.resultOverlay.classList.add("hidden");
      this.hudTop.classList.remove("visible");
      this.hudBottom.classList.remove("visible");
    }
    showGameplay(level) {
      this.titleOverlay.classList.add("hidden");
      this.resultOverlay.classList.add("hidden");
      this.hudTop.classList.add("visible");
      this.hudBottom.classList.add("visible");
      this.caseBadge.textContent = level.code;
      this.caseTitle.textContent = level.title;
      this.caseSub.textContent = level.subtitle;
      this.hudTarget.textContent = `\u2192 ${level.targetTemp.toFixed(1)}\xB0C`;
      this.hudHint.textContent = level.hint;
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
    }
    sync(state, level, anyDanger) {
      const qc = state.qCoolActive > 0 ? state.qCoolActive : level.qCool;
      const w = state.workActive > 0 ? state.workActive : level.work;
      const qh = state.qHotActive > 0 ? state.qHotActive : level.qHot;
      this.eqQc.textContent = `Qc ${qc}J`;
      this.eqW.textContent = `W ${w}J`;
      this.eqQh.textContent = `Qh ${qh}J`;
      this.hudTemp.textContent = `${state.roomTemp.toFixed(1)}\xB0C`;
      if (state.roomTemp > level.startTemp + 0.5) {
        this.hudTemp.style.color = "#ff7043";
      } else if (state.roomTemp < level.startTemp - 0.5) {
        this.hudTemp.style.color = "#00e5ff";
      } else {
        this.hudTemp.style.color = "#ffffff";
      }
      this.countShield.textContent = String(state.shieldsLeft);
      this.countCoolant.textContent = String(state.coolantCount);
      this.btnRotate.classList.toggle("active", state.tool === "ROTATE");
      this.btnShield.classList.toggle("active", state.tool === "SHIELD");
      this.btnWeld.classList.toggle("active", state.tool === "WELD");
      const pct = Math.round(state.stabilizePct);
      this.stabPct.textContent = `${pct}%`;
      this.stabFill.style.width = `${pct}%`;
      if (anyDanger) {
        this.stabLabel.textContent = "\u26A0 SHIELD FRAGILE ZONE!";
        this.stabLabel.style.color = "#ff7043";
      } else if (state.activeLeaks > 0) {
        this.stabLabel.textContent = "\u26A0 WELD STEAM LEAK!";
        this.stabLabel.style.color = "#ffb300";
      } else if (state.circuitConnected) {
        this.stabLabel.textContent = "STABILIZING CYCLE...";
        this.stabLabel.style.color = "#7ee787";
      } else {
        this.stabLabel.textContent = "ROUTE HEAT CIRCUIT";
        this.stabLabel.style.color = "#a8cce8";
      }
    }
    showLevelComplete(level, state, isFinal) {
      this.resultOverlay.classList.remove("hidden");
      this.resImg.src = isFinal ? "assets/sprites/detective_badge.png" : "assets/sprites/fridge_unit.png";
      this.resKicker.textContent = isFinal ? "ALL CASES SOLVED" : `${level.code} SOLVED`;
      this.resKicker.style.color = "#7ee787";
      this.resTitle.textContent = level.findingTitle;
      this.resFinding.className = "finding-box";
      this.resFinding.textContent = level.findingText;
      this.resTemp.textContent = `${level.startTemp.toFixed(1)}\xB0 \u2192 ${level.targetTemp.toFixed(1)}\xB0C`;
      const sign = state.netIndoorHeat > 0 ? "+" : "";
      this.resNet.textContent = `${sign}${state.netIndoorHeat} J/s`;
      this.resScore.textContent = String(state.score);
      this.resultAction = isFinal ? "restart_all" : "next";
      this.btnResPrimary.textContent = isFinal ? "Play Again (Case 1)" : "Next Case \u2192";
      this.btnResSecondary.textContent = "Replay Case";
    }
    showOverheat(level, state, reason) {
      this.resultOverlay.classList.remove("hidden");
      this.resImg.src = "assets/sprites/thermal_shield.png";
      this.resKicker.textContent = "THERMAL OVERLOAD";
      this.resKicker.style.color = "#ff7043";
      this.resTitle.textContent = "Fragile Zone Overheated";
      this.resFinding.className = "finding-box warn";
      this.resFinding.textContent = reason;
      this.resTemp.textContent = `${state.roomTemp.toFixed(1)}\xB0C`;
      this.resNet.textContent = `${state.activeLeaks} Leak(s)`;
      this.resScore.textContent = String(state.score);
      this.resultAction = "retry";
      this.btnResPrimary.textContent = "Retry Case \u21BA";
      this.btnResSecondary.textContent = "Reset";
    }
  };

  // src/gameScene.ts
  var DX2 = [0, 1, 0, -1];
  var DY2 = [-1, 0, 1, 0];
  var ThermalPuzzleScene = class extends import_phaser.default.Scene {
    sim;
    hud;
    audio;
    bgImage;
    roomGraphics;
    pipeGraphics;
    arrowGraphics;
    steamGraphics;
    overlayGraphics;
    tileSprites = /* @__PURE__ */ new Map();
    tileLabels = /* @__PURE__ */ new Map();
    zoneLabels = [];
    steamPuffs = [];
    sparks = [];
    floatTexts = [];
    boardX = 0;
    boardY = 0;
    tileSize = 84;
    animTime = 0;
    hoverCol = -1;
    hoverRow = -1;
    audioLoaded = false;
    bgmStarted = false;
    paused = false;
    currentScore = 0;
    constructor() {
      super({ key: "ThermalPuzzleScene" });
    }
    preload() {
      this.load.image("bg_blueprint", "assets/backgrounds/thermal_blueprint_bg.png");
      this.load.image("spr_fridge", "assets/sprites/fridge_unit.png");
      this.load.image("spr_coolant", "assets/sprites/coolant_canister.png");
      this.load.image("spr_shield", "assets/sprites/thermal_shield.png");
      this.load.image("spr_detective", "assets/sprites/detective_badge.png");
    }
    create() {
      this.tileSprites.clear();
      this.tileLabels.clear();
      this.zoneLabels = [];
      this.steamPuffs = [];
      this.sparks = [];
      this.floatTexts = [];
      this.animTime = 0;
      this.hoverCol = -1;
      this.hoverRow = -1;
      this.paused = false;
      if (!this.audio) {
        this.audio = createAudio({
          bgmVolume: 0.34,
          sfxVolume: 0.72,
          muteStorageKey: "fridge_heat_paradox_mute"
        });
      }
      this.bgImage = this.add.image(0, 0, "bg_blueprint").setOrigin(0.5, 0.5).setDepth(0);
      this.bgImage.setAlpha(0.72);
      this.roomGraphics = this.add.graphics().setDepth(2);
      this.pipeGraphics = this.add.graphics().setDepth(5);
      this.arrowGraphics = this.add.graphics().setDepth(8);
      this.overlayGraphics = this.add.graphics().setDepth(12);
      this.steamGraphics = this.add.graphics().setDepth(15);
      this.hud = new HudController({
        onStart: () => this.startGame(),
        onSelectTool: (tool) => this.selectTool(tool),
        onReset: () => this.loadLevel(this.sim.levelIndex),
        onToggleMute: () => {
          this.unlockAndLoadAudio();
          const m = this.audio.toggleMute();
          this.hud.setMuted(m);
        },
        onNextLevel: () => {
          const nextIdx = (this.sim.levelIndex + 1) % LEVELS.length;
          if (nextIdx === 0) this.currentScore = 0;
          this.loadLevel(nextIdx);
        },
        onReplayLevel: () => this.loadLevel(this.sim.levelIndex)
      });
      this.hud.setMuted(this.audio.isMuted());
      this.loadLevel(0, true);
      this.hud.showTitle();
      this.input.on("pointermove", (p) => {
        const cell = this.screenToGrid(p.x, p.y);
        this.hoverCol = cell ? cell.col : -1;
        this.hoverRow = cell ? cell.row : -1;
      });
      this.input.on("pointerdown", (p) => {
        this.unlockAndLoadAudio();
        if (this.sim.state.screen !== "playing") return;
        const cell = this.screenToGrid(p.x, p.y);
        if (cell) {
          this.handleTileClick(cell.col, cell.row);
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.sim.state.screen === "title" && (ev.code === "Space" || ev.code === "Enter")) {
          this.startGame();
          return;
        }
        if (this.sim.state.screen !== "playing") return;
        if (ev.key === "1") this.selectTool("ROTATE");
        else if (ev.key === "2" || ev.key.toLowerCase() === "s") this.selectTool("SHIELD");
        else if (ev.key === "3" || ev.key.toLowerCase() === "w") this.selectTool("WELD");
        else if (ev.key.toLowerCase() === "r") this.loadLevel(this.sim.levelIndex);
        else if (ev.key.toLowerCase() === "m") {
          this.unlockAndLoadAudio();
          this.hud.setMuted(this.audio.toggleMute());
        }
      });
      this.layout();
      this.scale.on("resize", this.layout, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.layout, this);
      });
      window.game = {
        state: this.sim.state,
        sim: (seconds) => {
          const stepDt = 1 / 60;
          let rem = Math.max(0, seconds);
          while (rem > 0) {
            const dt = Math.min(stepDt, rem);
            this.stepSimulation(dt);
            rem -= dt;
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        loadLevel: (idx) => this.loadLevel(idx, false),
        selectTool: (tool) => this.selectTool(tool),
        clickTile: (col, row) => this.handleTileClick(col, row)
      };
    }
    async unlockAndLoadAudio() {
      this.audio.unlock();
      if (!this.audioLoaded) {
        this.audioLoaded = true;
        await this.audio.load({
          bgm: "assets/audio/bgm_thermal_lab.mp3",
          valve: "assets/audio/sfx_valve.wav",
          shield: "assets/audio/sfx_shield.wav",
          coolant: "assets/audio/sfx_coolant.wav",
          weld: "assets/audio/sfx_weld.wav",
          leak: "assets/audio/sfx_leak.wav",
          win: "assets/audio/sfx_win.wav",
          fail: "assets/audio/sfx_fail.wav",
          ui: "assets/audio/sfx_ui.wav"
        });
      }
      if (!this.bgmStarted && this.sim?.state.screen === "playing") {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    startGame() {
      this.unlockAndLoadAudio();
      this.sim.state.screen = "playing";
      this.hud.showGameplay(this.sim.level);
      this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
      if (this.audioLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
      this.audio.playSfx("ui");
    }
    selectTool(tool) {
      this.unlockAndLoadAudio();
      this.sim.setTool(tool);
      this.audio.playSfx("ui", { rate: 1.05 });
      this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
    }
    loadLevel(index, stayOnTitle = false) {
      const safeIdx = (index % LEVELS.length + LEVELS.length) % LEVELS.length;
      const level = LEVELS[safeIdx];
      this.sim = new ThermoSimulation(level, safeIdx, this.currentScore, {
        onLeakRupture: (c, r) => {
          this.audio.playSfx("leak");
          const pos = this.gridToCenter(c, r);
          this.spawnFloatText(pos.x, pos.y - 18, "STEAM LEAK!", "#ffb300");
        },
        onLevelComplete: () => {
          this.currentScore = this.sim.state.score;
          this.audio.playSfx("win");
          const isFinal = safeIdx === LEVELS.length - 1;
          if (isFinal) this.sim.state.screen = "victory";
          this.hud.showLevelComplete(level, this.sim.state, isFinal);
        },
        onOverheatFail: () => {
          this.audio.playSfx("fail");
          this.hud.showOverheat(level, this.sim.state, this.sim.overheatReason);
        }
      });
      if (stayOnTitle) {
        this.sim.state.screen = "title";
      } else {
        this.hud.showGameplay(level);
      }
      if (window.game) {
        window.game.state = this.sim.state;
      }
      this.steamPuffs = [];
      this.sparks = [];
      this.rebuildBoardSprites();
      this.layout();
      this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
    }
    rebuildBoardSprites() {
      for (const s of this.tileSprites.values()) s.destroy();
      for (const t of this.tileLabels.values()) t.destroy();
      for (const z of this.zoneLabels) z.destroy();
      this.tileSprites.clear();
      this.tileLabels.clear();
      this.zoneLabels = [];
      const lv = this.sim.level;
      if (lv.wallCol >= 0) {
        const indoorLbl = this.add.text(0, 0, lv.mode === "HEAT_PUMP" ? "COZY HOUSE INTERIOR" : "INDOOR ROOM", {
          fontFamily: "Space Mono, monospace",
          fontSize: "12px",
          color: "#7cd8ff",
          backgroundColor: "rgba(8,16,28,0.75)",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 1).setDepth(11);
        const outLbl = this.add.text(
          0,
          0,
          lv.mode === "HEAT_PUMP" ? `OUTSIDE WINTER (${lv.outdoorTemp}\xB0C)` : `OUTSIDE AIR (${lv.outdoorTemp}\xB0C)`,
          {
            fontFamily: "Space Mono, monospace",
            fontSize: "12px",
            color: lv.mode === "HEAT_PUMP" ? "#80e8ff" : "#ffab66",
            backgroundColor: "rgba(8,16,28,0.75)",
            padding: { x: 6, y: 2 }
          }
        ).setOrigin(0.5, 1).setDepth(11);
        this.zoneLabels.push(indoorLbl, outLbl);
      } else {
        const sealedLbl = this.add.text(0, 0, "SEALED INSULATED ROOM (NO WINDOW VENT)", {
          fontFamily: "Space Mono, monospace",
          fontSize: "12px",
          color: "#ff9e6d",
          backgroundColor: "rgba(8,16,28,0.75)",
          padding: { x: 8, y: 2 }
        }).setOrigin(0.5, 1).setDepth(11);
        this.zoneLabels.push(sealedLbl);
      }
      for (let r = 0; r < lv.rows; r++) {
        for (let c = 0; c < lv.cols; c++) {
          const tile = this.sim.grid[r][c];
          const key = `${c},${r}`;
          if (tile.kind === "EVAPORATOR") {
            const spr = this.add.image(0, 0, "spr_fridge").setDepth(7);
            this.tileSprites.set(`evap_${key}`, spr);
          }
          if (tile.hasCoolant) {
            const spr = this.add.image(0, 0, "spr_coolant").setDepth(9);
            this.tileSprites.set(`cool_${key}`, spr);
          }
          if (tile.kind === "EVAPORATOR" || tile.kind === "COMPRESSOR" || tile.kind === "SINK_INDOOR" || tile.kind === "SINK_OUTDOOR" || tile.kind === "FRAGILE" || tile.kind === "WINDOW_PORT") {
            const color = tile.kind === "EVAPORATOR" ? "#7cf2ff" : tile.kind === "COMPRESSOR" ? "#ffd166" : tile.kind === "FRAGILE" ? "#ff9d7a" : tile.kind === "WINDOW_PORT" ? "#a6e3ff" : "#ff8a65";
            const lbl = this.add.text(0, 0, tile.label, {
              fontFamily: "Chakra Petch, sans-serif",
              fontSize: "11px",
              fontStyle: "bold",
              color,
              stroke: "#06101c",
              strokeThickness: 3,
              align: "center"
            }).setOrigin(0.5, 0.5).setDepth(11);
            this.tileLabels.set(key, lbl);
          }
        }
      }
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.bgImage) {
        this.bgImage.setPosition(w / 2, h / 2);
        const scaleX = w / this.bgImage.width;
        const scaleY = h / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      if (!this.sim) return;
      const topSafe = w < 860 ? 78 : 88;
      const bottomSafe = w < 860 ? 78 : 96;
      const sidePad = w < 860 ? 18 : 34;
      const availW = Math.max(240, w - sidePad * 2);
      const availH = Math.max(180, h - topSafe - bottomSafe);
      const cols = this.sim.level.cols;
      const rows = this.sim.level.rows;
      this.tileSize = Math.floor(Math.min(availW / cols, availH / rows, 114));
      const boardW = this.tileSize * cols;
      const boardH = this.tileSize * rows;
      this.boardX = Math.floor((w - boardW) / 2);
      this.boardY = Math.floor(topSafe + (availH - boardH) / 2);
      this.positionSprites();
    }
    positionSprites() {
      const lv = this.sim.level;
      const ts = this.tileSize;
      if (lv.wallCol >= 0 && this.zoneLabels.length >= 2) {
        const leftCols = lv.wallCol;
        const rightCols = lv.cols - lv.wallCol - 1;
        const leftCenterX = this.boardX + leftCols * ts / 2;
        const rightCenterX = this.boardX + (lv.wallCol + 1) * ts + rightCols * ts / 2;
        const topY = this.boardY - 8;
        if (lv.outdoorSide === "RIGHT") {
          this.zoneLabels[0].setPosition(leftCenterX, topY);
          this.zoneLabels[1].setPosition(rightCenterX, topY);
        } else {
          this.zoneLabels[0].setPosition(rightCenterX, topY);
          this.zoneLabels[1].setPosition(leftCenterX, topY);
        }
      } else if (this.zoneLabels.length === 1) {
        this.zoneLabels[0].setPosition(this.boardX + lv.cols * ts / 2, this.boardY - 8);
      }
      for (let r = 0; r < lv.rows; r++) {
        for (let c = 0; c < lv.cols; c++) {
          const key = `${c},${r}`;
          const pos = this.gridToCenter(c, r);
          const evap = this.tileSprites.get(`evap_${key}`);
          if (evap) {
            evap.setPosition(pos.x, pos.y - ts * 0.05);
            evap.setDisplaySize(ts * 0.78, ts * 0.78);
          }
          const cool = this.tileSprites.get(`cool_${key}`);
          if (cool) {
            cool.setPosition(pos.x, pos.y);
            cool.setDisplaySize(ts * 0.36, ts * 0.72);
          }
          const shield = this.tileSprites.get(`shield_${key}`);
          if (shield) {
            shield.setPosition(pos.x, pos.y);
            shield.setDisplaySize(ts * 0.86, ts * 0.86);
          }
          const lbl = this.tileLabels.get(key);
          if (lbl) {
            lbl.setFontSize(Math.max(9, Math.floor(ts * 0.125)));
            lbl.setPosition(pos.x, pos.y + ts * 0.35);
          }
        }
      }
    }
    gridToCenter(col, row) {
      return {
        x: this.boardX + (col + 0.5) * this.tileSize,
        y: this.boardY + (row + 0.5) * this.tileSize
      };
    }
    screenToGrid(x, y) {
      const col = Math.floor((x - this.boardX) / this.tileSize);
      const row = Math.floor((y - this.boardY) / this.tileSize);
      if (col < 0 || col >= this.sim.level.cols || row < 0 || row >= this.sim.level.rows) {
        return null;
      }
      return { col, row };
    }
    handleTileClick(col, row) {
      const tile = this.sim.getTile(col, row);
      if (!tile) return;
      const pos = this.gridToCenter(col, row);
      const key = `${col},${row}`;
      if (tile.hasCoolant) {
        if (this.sim.collectCoolant(col, row)) {
          const spr = this.tileSprites.get(`cool_${key}`);
          if (spr) {
            spr.destroy();
            this.tileSprites.delete(`cool_${key}`);
          }
          this.audio.playSfx("coolant");
          this.spawnSparks(pos.x, pos.y, 58879, 12);
          this.spawnFloatText(pos.x, pos.y - 14, "+1 COOLANT", "#00e5ff");
          this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
          return;
        }
      }
      const tool = this.sim.state.tool;
      if (tool === "WELD" && tile.weakened && !tile.welded || tool === "ROTATE" && tile.leaking && !tile.welded && this.sim.state.coolantCount > 0) {
        const res = this.sim.weldTile(col, row);
        if (res === "welded") {
          this.audio.playSfx("weld");
          this.spawnSparks(pos.x, pos.y, 8321535, 18);
          this.spawnFloatText(pos.x, pos.y - 16, "JOINT WELDED!", "#7ee787");
          this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
          return;
        } else if (res === "no_coolant") {
          this.audio.playSfx("fail", { volume: 0.4, rate: 1.4 });
          this.spawnFloatText(pos.x, pos.y - 16, "NEED COOLANT!", "#ff7043");
          return;
        }
      }
      if (tool === "SHIELD" || tool === "ROTATE" && tile.kind === "FRAGILE") {
        const res = this.sim.toggleShield(col, row);
        if (res === "placed") {
          const spr = this.add.image(pos.x, pos.y, "spr_shield").setDepth(10);
          spr.setDisplaySize(this.tileSize * 0.86, this.tileSize * 0.86);
          spr.setAlpha(0.92);
          this.tileSprites.set(`shield_${key}`, spr);
          this.audio.playSfx("shield");
          this.spawnSparks(pos.x, pos.y, 16757504, 10);
          this.spawnFloatText(pos.x, pos.y - 16, "SHIELD ON", "#ffd166");
          this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
          return;
        } else if (res === "removed") {
          const spr = this.tileSprites.get(`shield_${key}`);
          if (spr) {
            spr.destroy();
            this.tileSprites.delete(`shield_${key}`);
          }
          this.audio.playSfx("ui", { rate: 0.85 });
          this.spawnFloatText(pos.x, pos.y - 16, "SHIELD RECALLED", "#a8cce8");
          this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
          return;
        } else if (tile.kind === "FRAGILE" && this.sim.state.shieldsLeft <= 0) {
          this.spawnFloatText(pos.x, pos.y - 16, "NO SHIELDS LEFT", "#ff7043");
          return;
        }
      }
      if (tile.rotatable) {
        if (this.sim.rotateTile(col, row)) {
          this.audio.playSfx("valve", { jitter: 0.08 });
          this.spawnSparks(pos.x, pos.y, tile.flux === "HOT" ? 16740419 : 58879, 6);
          this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
        }
      }
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 45 + Math.random() * 90;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.2
        });
      }
    }
    spawnFloatText(x, y, text, color) {
      const obj = this.add.text(x, y, text, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#06101c",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.floatTexts.push({ x, y, text, color, life: 0, maxLife: 1, obj });
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
      this.renderBoard();
    }
    stepSimulation(dt) {
      this.animTime += dt;
      this.sim.step(dt);
      if (this.sim.state.screen === "playing") {
        for (let r = 0; r < this.sim.level.rows; r++) {
          for (let c = 0; c < this.sim.level.cols; c++) {
            const t = this.sim.grid[r][c];
            if (t.leaking && !t.welded && Math.random() < dt * 11) {
              const pos = this.gridToCenter(c, r);
              this.steamPuffs.push({
                x: pos.x + (Math.random() - 0.5) * this.tileSize * 0.25,
                y: pos.y + (Math.random() - 0.5) * this.tileSize * 0.25,
                vx: (Math.random() - 0.5) * 32,
                vy: -18 - Math.random() * 24,
                radius: this.tileSize * 0.16,
                maxRadius: this.tileSize * (0.72 + Math.random() * 0.35),
                alpha: 0.62,
                life: 0,
                maxLife: 1.4 + Math.random() * 0.7
              });
            }
          }
        }
      }
      for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
        const p = this.steamPuffs[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.steamPuffs.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const frac = p.life / p.maxLife;
        p.radius = this.tileSize * 0.16 + (p.maxRadius - this.tileSize * 0.16) * Math.sqrt(frac);
        p.alpha = (1 - frac) * 0.58;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.92;
        s.vy *= 0.92;
      }
      for (let i = this.floatTexts.length - 1; i >= 0; i--) {
        const f = this.floatTexts[i];
        f.life += dt;
        if (f.life >= f.maxLife) {
          f.obj.destroy();
          this.floatTexts.splice(i, 1);
          continue;
        }
        f.y -= 34 * dt;
        f.obj.setPosition(f.x, f.y);
        f.obj.setAlpha(1 - f.life / f.maxLife);
      }
      for (let r = 0; r < this.sim.level.rows; r++) {
        for (let c = 0; c < this.sim.level.cols; c++) {
          const key = `${c},${r}`;
          const cool = this.tileSprites.get(`cool_${key}`);
          if (cool) {
            const pos = this.gridToCenter(c, r);
            cool.setY(pos.y + Math.sin(this.animTime * 3.5 + c + r) * 4);
          }
        }
      }
      if (this.sim.state.screen === "playing") {
        this.hud.sync(this.sim.state, this.sim.level, this.sim.getAnyFragileDanger());
      }
    }
    renderBoard() {
      const lv = this.sim.level;
      const ts = this.tileSize;
      const bx = this.boardX;
      const by = this.boardY;
      const bw = lv.cols * ts;
      const bh = lv.rows * ts;
      this.roomGraphics.clear();
      this.pipeGraphics.clear();
      this.arrowGraphics.clear();
      this.overlayGraphics.clear();
      this.steamGraphics.clear();
      const tempDelta = import_phaser.default.Math.Clamp((this.sim.state.roomTemp - 22) / 12, -1, 1);
      const indoorBg = tempDelta > 0.1 ? import_phaser.default.Display.Color.Interpolate.ColorWithColor(
        new import_phaser.default.Display.Color(12, 26, 44),
        new import_phaser.default.Display.Color(52, 22, 24),
        100,
        Math.floor(tempDelta * 100)
      ) : import_phaser.default.Display.Color.Interpolate.ColorWithColor(
        new import_phaser.default.Display.Color(12, 26, 44),
        new import_phaser.default.Display.Color(10, 42, 62),
        100,
        Math.floor(Math.abs(tempDelta) * 100)
      );
      const indoorColor = import_phaser.default.Display.Color.GetColor(indoorBg.r, indoorBg.g, indoorBg.b);
      const outdoorColor = lv.mode === "HEAT_PUMP" ? 860728 : 2497820;
      if (lv.wallCol >= 0) {
        const leftW = lv.wallCol * ts;
        const rightX = bx + (lv.wallCol + 1) * ts;
        const rightW = (lv.cols - lv.wallCol - 1) * ts;
        if (lv.outdoorSide === "RIGHT") {
          this.roomGraphics.fillStyle(indoorColor, 0.88);
          this.roomGraphics.fillRect(bx, by, leftW, bh);
          this.roomGraphics.fillStyle(outdoorColor, 0.78);
          this.roomGraphics.fillRect(rightX, by, rightW, bh);
        } else {
          this.roomGraphics.fillStyle(outdoorColor, 0.78);
          this.roomGraphics.fillRect(bx, by, leftW, bh);
          this.roomGraphics.fillStyle(indoorColor, 0.88);
          this.roomGraphics.fillRect(rightX, by, rightW, bh);
        }
      } else {
        this.roomGraphics.fillStyle(indoorColor, 0.9);
        this.roomGraphics.fillRect(bx, by, bw, bh);
      }
      this.roomGraphics.lineStyle(1, 2642040, 0.35);
      for (let c = 0; c <= lv.cols; c++) {
        this.roomGraphics.lineBetween(bx + c * ts, by, bx + c * ts, by + bh);
      }
      for (let r = 0; r <= lv.rows; r++) {
        this.roomGraphics.lineBetween(bx, by + r * ts, bx + bw, by + r * ts);
      }
      this.roomGraphics.lineStyle(4, 5023964, 0.85);
      this.roomGraphics.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);
      for (let r = 0; r < lv.rows; r++) {
        for (let c = 0; c < lv.cols; c++) {
          const tile = this.sim.grid[r][c];
          const x = bx + c * ts;
          const y = by + r * ts;
          const cx = x + ts / 2;
          const cy = y + ts / 2;
          if (c === this.hoverCol && r === this.hoverRow && this.sim.state.screen === "playing") {
            const hoverCol = this.sim.state.tool === "SHIELD" ? 16757504 : this.sim.state.tool === "WELD" ? 58879 : 5227511;
            this.overlayGraphics.fillStyle(hoverCol, 0.14);
            this.overlayGraphics.fillRect(x + 2, y + 2, ts - 4, ts - 4);
            this.overlayGraphics.lineStyle(2, hoverCol, 0.7);
            this.overlayGraphics.strokeRect(x + 3, y + 3, ts - 6, ts - 6);
          }
          if (tile.kind === "WALL") {
            this.drawWallTile(x, y, ts);
          } else if (tile.kind === "WINDOW_PORT") {
            this.drawWindowPort(x, y, ts, tile);
          } else if (tile.kind === "EVAPORATOR") {
            this.drawEvaporatorTile(x, y, cx, cy, ts, tile);
          } else if (tile.kind === "COMPRESSOR") {
            this.drawCompressorTile(x, y, cx, cy, ts, tile);
          } else if (tile.kind === "SINK_INDOOR" || tile.kind === "SINK_OUTDOOR") {
            this.drawSinkTile(x, y, cx, cy, ts, tile);
          } else if (tile.kind === "FRAGILE") {
            this.drawFragileTile(x, y, cx, cy, ts, tile);
          } else if (tile.rotatable) {
            this.drawPipeTile(x, y, cx, cy, ts, tile);
          }
          if (this.sim.state.tool === "SHIELD" && tile.kind === "FRAGILE" && !tile.hasShield && this.sim.state.shieldsLeft > 0) {
            const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 6);
            this.overlayGraphics.lineStyle(2.5, 16757504, 0.55 + pulse * 0.4);
            this.overlayGraphics.strokeRect(x + 5, y + 5, ts - 10, ts - 10);
          }
          if ((this.sim.state.tool === "WELD" || tile.leaking) && tile.weakened && !tile.welded) {
            const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 8);
            this.overlayGraphics.lineStyle(2.5, tile.leaking ? 16733986 : 16757504, 0.6 + pulse * 0.4);
            this.overlayGraphics.strokeCircle(cx, cy, ts * 0.34);
          }
          if (tile.hasCoolant) {
            const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4 + c);
            this.overlayGraphics.lineStyle(2, 58879, 0.45 + pulse * 0.45);
            this.overlayGraphics.strokeCircle(cx, cy, ts * (0.32 + pulse * 0.05));
          }
          if (tile.flux !== "NONE") {
            this.drawFluxArrows(cx, cy, ts, tile);
          }
        }
      }
      for (let r = 0; r < lv.rows; r++) {
        for (let c = 0; c < lv.cols; c++) {
          const tile = this.sim.grid[r][c];
          if (tile.kind !== "FRAGILE" || !tile.dangerActive || tile.hasShield) continue;
          const pos = this.gridToCenter(c, r);
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 10);
          for (let d = 0; d < 4; d++) {
            const nb = this.sim.getTile(c + DX2[d], r + DY2[d]);
            if (nb && (nb.flux === "HOT" || nb.leaking && !nb.welded)) {
              const npos = this.gridToCenter(nb.col, nb.row);
              this.overlayGraphics.lineStyle(3, 16727296, 0.4 + pulse * 0.55);
              this.overlayGraphics.lineBetween(npos.x, npos.y, pos.x, pos.y);
            }
          }
        }
      }
      for (const s of this.sparks) {
        const a = 1 - s.life / s.maxLife;
        this.overlayGraphics.fillStyle(s.color, a);
        this.overlayGraphics.fillCircle(s.x, s.y, 3.2);
      }
      for (const p of this.steamPuffs) {
        this.steamGraphics.fillStyle(14479103, p.alpha * 0.78);
        this.steamGraphics.fillCircle(p.x, p.y, p.radius);
        this.steamGraphics.fillStyle(16755601, p.alpha * 0.25);
        this.steamGraphics.fillCircle(p.x, p.y, p.radius * 0.55);
      }
    }
    drawWallTile(x, y, ts) {
      this.roomGraphics.fillStyle(1846338, 0.96);
      this.roomGraphics.fillRect(x + 2, y + 2, ts - 4, ts - 4);
      this.roomGraphics.lineStyle(2, 6064821, 0.65);
      this.roomGraphics.strokeRect(x + 4, y + 4, ts - 8, ts - 8);
      this.roomGraphics.lineStyle(1.5, 3892106, 0.55);
      for (let i = -ts; i < ts * 2; i += 14) {
        const x1 = import_phaser.default.Math.Clamp(x + i, x + 5, x + ts - 5);
        const y1 = import_phaser.default.Math.Clamp(y + (x1 - (x + i)), y + 5, y + ts - 5);
        const x2 = import_phaser.default.Math.Clamp(x + i + ts, x + 5, x + ts - 5);
        const y2 = import_phaser.default.Math.Clamp(y + ts, y + 5, y + ts - 5);
        if (x2 > x1 && y2 > y1) {
          this.roomGraphics.lineBetween(x1, y + 5, x2, y + ts - 5);
        }
      }
    }
    drawWindowPort(x, y, ts, tile) {
      this.roomGraphics.fillStyle(1846338, 0.96);
      this.roomGraphics.fillRect(x + 2, y + 2, ts - 4, ts * 0.24);
      this.roomGraphics.fillRect(x + 2, y + ts * 0.76, ts - 4, ts * 0.22);
      this.roomGraphics.fillStyle(731714, 0.72);
      this.roomGraphics.fillRect(x + 6, y + ts * 0.24, ts - 12, ts * 0.52);
      this.roomGraphics.lineStyle(2, 6609151, 0.8);
      this.roomGraphics.strokeRect(x + 6, y + ts * 0.24, ts - 12, ts * 0.52);
      const cx = x + ts / 2;
      const cy = y + ts / 2;
      this.drawPipeArms(cx, cy, ts, [1, 3], tile.flux, false, false);
    }
    drawEvaporatorTile(x, y, cx, cy, ts, tile) {
      this.pipeGraphics.fillStyle(599869, 0.9);
      this.pipeGraphics.fillRoundedRect(x + 5, y + 5, ts - 10, ts - 10, 10);
      this.pipeGraphics.lineStyle(2.5, 58879, 0.9);
      this.pipeGraphics.strokeRoundedRect(x + 5, y + 5, ts - 10, ts - 10, 10);
      this.drawPipeArms(cx, cy, ts, tile.outPorts, "COOL", false, false);
    }
    drawCompressorTile(x, y, cx, cy, ts, tile) {
      const active = tile.flux === "HOT";
      const pulse = active ? 0.5 + 0.5 * Math.sin(this.animTime * 8) : 0;
      this.drawPipeArms(cx, cy, ts, tile.inPorts, active ? "COOL" : "NONE", false, false);
      this.drawPipeArms(cx, cy, ts, tile.outPorts, active ? "HOT" : "NONE", false, false);
      this.pipeGraphics.fillStyle(active ? 3875348 : 1713720, 0.95);
      this.pipeGraphics.fillRoundedRect(x + 8, y + 8, ts - 16, ts - 16, 10);
      this.pipeGraphics.lineStyle(2.5, active ? 16757504 : 7047848, 0.95);
      this.pipeGraphics.strokeRoundedRect(x + 8, y + 8, ts - 16, ts - 16, 10);
      const r = ts * 0.17;
      this.pipeGraphics.lineStyle(2.5, active ? 16765286 : 6323609, 0.9);
      this.pipeGraphics.strokeCircle(cx, cy - ts * 0.05, r);
      const ang = active ? this.animTime * 6 : 0;
      for (let i = 0; i < 3; i++) {
        const a = ang + i * Math.PI * 2 / 3;
        this.pipeGraphics.lineBetween(
          cx,
          cy - ts * 0.05,
          cx + Math.cos(a) * r,
          cy - ts * 0.05 + Math.sin(a) * r
        );
      }
      if (active) {
        this.pipeGraphics.fillStyle(16757504, 0.16 + pulse * 0.14);
        this.pipeGraphics.fillCircle(cx, cy - ts * 0.05, r * 1.45);
      }
    }
    drawSinkTile(x, y, cx, cy, ts, tile) {
      const hot = tile.flux === "HOT";
      this.drawPipeArms(cx, cy, ts, tile.inPorts, hot ? "HOT" : "NONE", false, false);
      this.pipeGraphics.fillStyle(hot ? 4528660 : 1582390, 0.95);
      this.pipeGraphics.fillRoundedRect(x + 8, y + 8, ts - 16, ts - 16, 10);
      this.pipeGraphics.lineStyle(2.5, hot ? 16733986 : 7376040, 0.95);
      this.pipeGraphics.strokeRoundedRect(x + 8, y + 8, ts - 16, ts - 16, 10);
      const finColor = hot ? 16740419 : 5665681;
      this.pipeGraphics.lineStyle(3, finColor, 0.95);
      for (let i = -2; i <= 2; i++) {
        const fy = cy - ts * 0.06 + i * (ts * 0.09);
        this.pipeGraphics.lineBetween(cx - ts * 0.22, fy, cx + ts * 0.22, fy);
      }
    }
    drawFragileTile(x, y, cx, cy, ts, tile) {
      const danger = tile.dangerActive && !tile.hasShield;
      const pulse = danger ? 0.5 + 0.5 * Math.sin(this.animTime * 10) : 0;
      this.pipeGraphics.fillStyle(danger ? 4855318 : tile.hasShield ? 1190714 : 1450547, 0.92);
      this.pipeGraphics.fillRoundedRect(x + 7, y + 7, ts - 14, ts - 14, 9);
      this.pipeGraphics.lineStyle(
        2.5,
        danger ? 16727296 : tile.hasShield ? 16757504 : 4880030,
        0.8 + pulse * 0.2
      );
      this.pipeGraphics.strokeRoundedRect(x + 7, y + 7, ts - 14, ts - 14, 9);
      this.pipeGraphics.lineStyle(2, danger ? 16747109 : 9226495, 0.9);
      this.pipeGraphics.strokeCircle(cx, cy - ts * 0.08, ts * 0.14);
      this.pipeGraphics.fillStyle(danger ? 16727296 : 58879, 0.85);
      this.pipeGraphics.fillCircle(cx, cy - ts * 0.08, ts * 0.07);
      const barW = ts - 22;
      const barH = 6;
      const bx = x + 11;
      const by = y + 11;
      this.overlayGraphics.fillStyle(528412, 0.85);
      this.overlayGraphics.fillRect(bx, by, barW, barH);
      const ratio = tile.integrity / 100;
      const barColor = ratio > 0.55 ? 3731325 : ratio > 0.28 ? 16757504 : 16727296;
      this.overlayGraphics.fillStyle(barColor, 0.95);
      this.overlayGraphics.fillRect(bx, by, barW * ratio, barH);
    }
    drawPipeTile(x, y, cx, cy, ts, tile) {
      this.pipeGraphics.fillStyle(1056304, 0.55);
      this.pipeGraphics.fillRoundedRect(x + 4, y + 4, ts - 8, ts - 8, 8);
      const ports = getTilePorts(tile);
      this.drawPipeArms(cx, cy, ts, ports, tile.flux, tile.weakened && !tile.welded, tile.welded);
    }
    drawPipeArms(cx, cy, ts, ports, flux, weakened, welded) {
      const outerW = Math.max(12, ts * 0.26);
      const innerW = Math.max(6, ts * 0.13);
      const half = ts / 2;
      const casingColor = weakened ? 7031334 : welded ? 2911075 : 2901347;
      const coreColor = flux === "HOT" ? 16733986 : flux === "COOL" ? 58879 : 1451576;
      this.pipeGraphics.lineStyle(outerW, casingColor, 1);
      for (const d of ports) {
        this.pipeGraphics.lineBetween(cx, cy, cx + DX2[d] * half, cy + DY2[d] * half);
      }
      this.pipeGraphics.fillStyle(casingColor, 1);
      this.pipeGraphics.fillCircle(cx, cy, outerW * 0.55);
      this.pipeGraphics.lineStyle(innerW, coreColor, flux === "NONE" ? 0.9 : 1);
      for (const d of ports) {
        this.pipeGraphics.lineBetween(cx, cy, cx + DX2[d] * half, cy + DY2[d] * half);
      }
      this.pipeGraphics.fillStyle(coreColor, 1);
      this.pipeGraphics.fillCircle(cx, cy, innerW * 0.58);
      if (weakened) {
        this.pipeGraphics.lineStyle(2.5, 16757504, 0.95);
        this.pipeGraphics.strokeCircle(cx, cy, outerW * 0.62);
      } else if (welded) {
        this.pipeGraphics.lineStyle(2.5, 3731325, 0.95);
        this.pipeGraphics.strokeCircle(cx, cy, outerW * 0.62);
      } else {
        this.pipeGraphics.fillStyle(4942735, 0.9);
        this.pipeGraphics.fillCircle(cx, cy, outerW * 0.24);
      }
    }
    drawFluxArrows(cx, cy, ts, tile) {
      const half = ts / 2;
      const color = tile.flux === "HOT" ? 16765312 : 11728383;
      const phase = this.animTime * 1.45 % 1;
      for (const dir of tile.flowDirs) {
        for (let k = 0; k < 2; k++) {
          const t = (phase + k * 0.5) % 1;
          const ax = cx + DX2[dir] * (t * half);
          const ay = cy + DY2[dir] * (t * half);
          this.drawChevron(ax, ay, dir, ts * 0.085, color);
        }
      }
      for (const inDir of tile.inFlowDirs) {
        const travelDir = (inDir + 2) % 4;
        const t = phase;
        const startX = cx + DX2[inDir] * half;
        const startY = cy + DY2[inDir] * half;
        const ax = startX + DX2[travelDir] * (t * half);
        const ay = startY + DY2[travelDir] * (t * half);
        this.drawChevron(ax, ay, travelDir, ts * 0.085, color);
      }
    }
    drawChevron(x, y, dir, size, color) {
      const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
      const ang = angles[dir];
      const tipX = x + Math.cos(ang) * size;
      const tipY = y + Math.sin(ang) * size;
      const leftX = x + Math.cos(ang + 2.4) * size;
      const leftY = y + Math.sin(ang + 2.4) * size;
      const rightX = x + Math.cos(ang - 2.4) * size;
      const rightY = y + Math.sin(ang - 2.4) * size;
      this.arrowGraphics.lineStyle(2.4, color, 0.95);
      this.arrowGraphics.lineBetween(leftX, leftY, tipX, tipY);
      this.arrowGraphics.lineBetween(rightX, rightY, tipX, tipY);
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#08101c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [ThermalPuzzleScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXRjZEVlUi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9nYW1lU2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3RoZXJtb1NpbS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVGhlcm1hbFB1enpsZVNjZW5lIH0gZnJvbSAnLi9nYW1lU2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIGZvbnQgbG9hZGluZyB0aW1lb3V0XG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwODEwMWMnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtUaGVybWFsUHV6emxlU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBHdWFyZCBhZ2FpbnN0IFdlYkdMIGNvbnRleHQgbG9zc1xuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvLCBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IGdldFRpbGVQb3J0cywgVGhlcm1vU2ltdWxhdGlvbiB9IGZyb20gJy4vdGhlcm1vU2ltJztcbmltcG9ydCB7IERpcmVjdGlvbiwgVGlsZVJ1bnRpbWUsIFRvb2xNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5cbmludGVyZmFjZSBTdGVhbVB1ZmYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwYXJrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRUZXh0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHRleHQ6IHN0cmluZztcbiAgY29sb3I6IHN0cmluZztcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmNvbnN0IERYID0gWzAsIDEsIDAsIC0xXTtcbmNvbnN0IERZID0gWy0xLCAwLCAxLCAwXTtcblxuZXhwb3J0IGNsYXNzIFRoZXJtYWxQdXp6bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBzaW0hOiBUaGVybW9TaW11bGF0aW9uO1xuICBwdWJsaWMgaHVkITogSHVkQ29udHJvbGxlcjtcbiAgcHVibGljIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByb29tR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGlwZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFycm93R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RlYW1HcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSB0aWxlU3ByaXRlczogTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSB0aWxlTGFiZWxzOiBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgem9uZUxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuXG4gIHByaXZhdGUgc3RlYW1QdWZmczogU3RlYW1QdWZmW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdFRleHRzOiBGbG9hdFRleHRbXSA9IFtdO1xuXG4gIHByaXZhdGUgYm9hcmRYID0gMDtcbiAgcHJpdmF0ZSBib2FyZFkgPSAwO1xuICBwcml2YXRlIHRpbGVTaXplID0gODQ7XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuICBwcml2YXRlIGhvdmVyQ29sID0gLTE7XG4gIHByaXZhdGUgaG92ZXJSb3cgPSAtMTtcbiAgcHJpdmF0ZSBhdWRpb0xvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjdXJyZW50U2NvcmUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGhlcm1hbFB1enpsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfYmx1ZXByaW50JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aGVybWFsX2JsdWVwcmludF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwcl9mcmlkZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvZnJpZGdlX3VuaXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcHJfY29vbGFudCcsICdhc3NldHMvc3ByaXRlcy9jb29sYW50X2NhbmlzdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3ByX3NoaWVsZCcsICdhc3NldHMvc3ByaXRlcy90aGVybWFsX3NoaWVsZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwcl9kZXRlY3RpdmUnLCAnYXNzZXRzL3Nwcml0ZXMvZGV0ZWN0aXZlX2JhZGdlLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpbGVTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy50aWxlTGFiZWxzLmNsZWFyKCk7XG4gICAgdGhpcy56b25lTGFiZWxzID0gW107XG4gICAgdGhpcy5zdGVhbVB1ZmZzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmZsb2F0VGV4dHMgPSBbXTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLmhvdmVyQ29sID0gLTE7XG4gICAgdGhpcy5ob3ZlclJvdyA9IC0xO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICAvLyBBdWRpbyBzZXR1cCB2aWEgQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpb1xuICAgIGlmICghdGhpcy5hdWRpbykge1xuICAgICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICAgIG11dGVTdG9yYWdlS2V5OiAnZnJpZGdlX2hlYXRfcGFyYWRveF9tdXRlJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfYmx1ZXByaW50Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0QWxwaGEoMC43Mik7XG5cbiAgICAvLyBMYXllcmVkIGdyYXBoaWNzIGZvciBjcmlzcCB2ZWN0b3IgY3V0YXdheSByb29tICsgdGhlcm1hbCBmbHV4XG4gICAgdGhpcy5yb29tR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucGlwZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmFycm93R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5zdGVhbUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBIVUQgY29udHJvbGxlclxuICAgIHRoaXMuaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uU2VsZWN0VG9vbDogKHRvb2wpID0+IHRoaXMuc2VsZWN0VG9vbCh0b29sKSxcbiAgICAgIG9uUmVzZXQ6ICgpID0+IHRoaXMubG9hZExldmVsKHRoaXMuc2ltLmxldmVsSW5kZXgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudW5sb2NrQW5kTG9hZEF1ZGlvKCk7XG4gICAgICAgIGNvbnN0IG0gPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5odWQuc2V0TXV0ZWQobSk7XG4gICAgICB9LFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLnNpbS5sZXZlbEluZGV4ICsgMSkgJSBMRVZFTFMubGVuZ3RoO1xuICAgICAgICBpZiAobmV4dElkeCA9PT0gMCkgdGhpcy5jdXJyZW50U2NvcmUgPSAwO1xuICAgICAgICB0aGlzLmxvYWRMZXZlbChuZXh0SWR4KTtcbiAgICAgIH0sXG4gICAgICBvblJlcGxheUxldmVsOiAoKSA9PiB0aGlzLmxvYWRMZXZlbCh0aGlzLnNpbS5sZXZlbEluZGV4KSxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZC5zZXRNdXRlZCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICAvLyBCb290IGRpcmVjdGx5IGludG8gTGV2ZWwgMSBsaXZlIGJvYXJkIGJlaGluZCBUaXRsZSBvdmVybGF5XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgdHJ1ZSk7XG4gICAgdGhpcy5odWQuc2hvd1RpdGxlKCk7XG5cbiAgICAvLyBJbnB1dCBsaXN0ZW5lcnNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2NyZWVuVG9HcmlkKHAueCwgcC55KTtcbiAgICAgIHRoaXMuaG92ZXJDb2wgPSBjZWxsID8gY2VsbC5jb2wgOiAtMTtcbiAgICAgIHRoaXMuaG92ZXJSb3cgPSBjZWxsID8gY2VsbC5yb3cgOiAtMTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0FuZExvYWRBdWRpbygpO1xuICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5zY3JlZW5Ub0dyaWQocC54LCBwLnkpO1xuICAgICAgaWYgKGNlbGwpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVUaWxlQ2xpY2soY2VsbC5jb2wsIGNlbGwucm93KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGV2LmtleSA9PT0gJzEnKSB0aGlzLnNlbGVjdFRvb2woJ1JPVEFURScpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicgfHwgZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdzJykgdGhpcy5zZWxlY3RUb29sKCdTSElFTEQnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzMnIHx8IGV2LmtleS50b0xvd2VyQ2FzZSgpID09PSAndycpIHRoaXMuc2VsZWN0VG9vbCgnV0VMRCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdyJykgdGhpcy5sb2FkTGV2ZWwodGhpcy5zaW0ubGV2ZWxJbmRleCk7XG4gICAgICBlbHNlIGlmIChldi5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICAgIHRoaXMudW5sb2NrQW5kTG9hZEF1ZGlvKCk7XG4gICAgICAgIHRoaXMuaHVkLnNldE11dGVkKHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5sYXlvdXQsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMubGF5b3V0LCB0aGlzKTtcbiAgICB9KTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuc2ltLnN0YXRlLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IDEgLyA2MDtcbiAgICAgICAgbGV0IHJlbSA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgICB3aGlsZSAocmVtID4gMCkge1xuICAgICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcER0LCByZW0pO1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICAgIHJlbSAtPSBkdDtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBsb2FkTGV2ZWw6IChpZHg6IG51bWJlcikgPT4gdGhpcy5sb2FkTGV2ZWwoaWR4LCBmYWxzZSksXG4gICAgICBzZWxlY3RUb29sOiAodG9vbDogVG9vbE1vZGUpID0+IHRoaXMuc2VsZWN0VG9vbCh0b29sKSxcbiAgICAgIGNsaWNrVGlsZTogKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcikgPT4gdGhpcy5oYW5kbGVUaWxlQ2xpY2soY29sLCByb3cpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHVubG9ja0FuZExvYWRBdWRpbygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5hdWRpb0xvYWRlZCkge1xuICAgICAgdGhpcy5hdWRpb0xvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3RoZXJtYWxfbGFiLm1wMycsXG4gICAgICAgIHZhbHZlOiAnYXNzZXRzL2F1ZGlvL3NmeF92YWx2ZS53YXYnLFxuICAgICAgICBzaGllbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZC53YXYnLFxuICAgICAgICBjb29sYW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb29sYW50LndhdicsXG4gICAgICAgIHdlbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3dlbGQud2F2JyxcbiAgICAgICAgbGVhazogJ2Fzc2V0cy9hdWRpby9zZnhfbGVhay53YXYnLFxuICAgICAgICB3aW46ICdhc3NldHMvYXVkaW8vc2Z4X3dpbi53YXYnLFxuICAgICAgICBmYWlsOiAnYXNzZXRzL2F1ZGlvL3NmeF9mYWlsLndhdicsXG4gICAgICAgIHVpOiAnYXNzZXRzL2F1ZGlvL3NmeF91aS53YXYnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuc2ltPy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQW5kTG9hZEF1ZGlvKCk7XG4gICAgdGhpcy5zaW0uc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkLnNob3dHYW1lcGxheSh0aGlzLnNpbS5sZXZlbCk7XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLnNpbS5zdGF0ZSwgdGhpcy5zaW0ubGV2ZWwsIHRoaXMuc2ltLmdldEFueUZyYWdpbGVEYW5nZXIoKSk7XG4gICAgaWYgKHRoaXMuYXVkaW9Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aScpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFRvb2wodG9vbDogVG9vbE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0FuZExvYWRBdWRpbygpO1xuICAgIHRoaXMuc2ltLnNldFRvb2wodG9vbCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aScsIHsgcmF0ZTogMS4wNSB9KTtcbiAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc2ltLnN0YXRlLCB0aGlzLnNpbS5sZXZlbCwgdGhpcy5zaW0uZ2V0QW55RnJhZ2lsZURhbmdlcigpKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgc3RheU9uVGl0bGUgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVJZHggPSAoKGluZGV4ICUgTEVWRUxTLmxlbmd0aCkgKyBMRVZFTFMubGVuZ3RoKSAlIExFVkVMUy5sZW5ndGg7XG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbc2FmZUlkeF07XG5cbiAgICB0aGlzLnNpbSA9IG5ldyBUaGVybW9TaW11bGF0aW9uKGxldmVsLCBzYWZlSWR4LCB0aGlzLmN1cnJlbnRTY29yZSwge1xuICAgICAgb25MZWFrUnVwdHVyZTogKGMsIHIpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsZWFrJyk7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZFRvQ2VudGVyKGMsIHIpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KHBvcy54LCBwb3MueSAtIDE4LCAnU1RFQU0gTEVBSyEnLCAnI2ZmYjMwMCcpO1xuICAgICAgfSxcbiAgICAgIG9uTGV2ZWxDb21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmN1cnJlbnRTY29yZSA9IHRoaXMuc2ltLnN0YXRlLnNjb3JlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dpbicpO1xuICAgICAgICBjb25zdCBpc0ZpbmFsID0gc2FmZUlkeCA9PT0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgICAgIGlmIChpc0ZpbmFsKSB0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICAgIHRoaXMuaHVkLnNob3dMZXZlbENvbXBsZXRlKGxldmVsLCB0aGlzLnNpbS5zdGF0ZSwgaXNGaW5hbCk7XG4gICAgICB9LFxuICAgICAgb25PdmVyaGVhdEZhaWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYWlsJyk7XG4gICAgICAgIHRoaXMuaHVkLnNob3dPdmVyaGVhdChsZXZlbCwgdGhpcy5zaW0uc3RhdGUsIHRoaXMuc2ltLm92ZXJoZWF0UmVhc29uKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICBpZiAoc3RheU9uVGl0bGUpIHtcbiAgICAgIHRoaXMuc2ltLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkLnNob3dHYW1lcGxheShsZXZlbCk7XG4gICAgfVxuXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIH1cblxuICAgIHRoaXMuc3RlYW1QdWZmcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5yZWJ1aWxkQm9hcmRTcHJpdGVzKCk7XG4gICAgdGhpcy5sYXlvdXQoKTtcbiAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc2ltLnN0YXRlLCB0aGlzLnNpbS5sZXZlbCwgdGhpcy5zaW0uZ2V0QW55RnJhZ2lsZURhbmdlcigpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEJvYXJkU3ByaXRlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy50aWxlU3ByaXRlcy52YWx1ZXMoKSkgcy5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGlsZUxhYmVscy52YWx1ZXMoKSkgdC5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCB6IG9mIHRoaXMuem9uZUxhYmVscykgei5kZXN0cm95KCk7XG4gICAgdGhpcy50aWxlU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMudGlsZUxhYmVscy5jbGVhcigpO1xuICAgIHRoaXMuem9uZUxhYmVscyA9IFtdO1xuXG4gICAgY29uc3QgbHYgPSB0aGlzLnNpbS5sZXZlbDtcblxuICAgIC8vIFpvbmUgbGFiZWxzIChJTkRPT1IgUk9PTSB2cyBPVVRTSURFIEFJUilcbiAgICBpZiAobHYud2FsbENvbCA+PSAwKSB7XG4gICAgICBjb25zdCBpbmRvb3JMYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBsdi5tb2RlID09PSAnSEVBVF9QVU1QJyA/ICdDT1pZIEhPVVNFIElOVEVSSU9SJyA6ICdJTkRPT1IgUk9PTScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzdjZDhmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg4LDE2LDI4LDAuNzUpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgICBjb25zdCBvdXRMYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICAwLFxuICAgICAgICAgIDAsXG4gICAgICAgICAgbHYubW9kZSA9PT0gJ0hFQVRfUFVNUCdcbiAgICAgICAgICAgID8gYE9VVFNJREUgV0lOVEVSICgke2x2Lm91dGRvb3JUZW1wfVx1MDBCMEMpYFxuICAgICAgICAgICAgOiBgT1VUU0lERSBBSVIgKCR7bHYub3V0ZG9vclRlbXB9XHUwMEIwQylgLFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgIGNvbG9yOiBsdi5tb2RlID09PSAnSEVBVF9QVU1QJyA/ICcjODBlOGZmJyA6ICcjZmZhYjY2JyxcbiAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoOCwxNiwyOCwwLjc1KScsXG4gICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgICB9XG4gICAgICAgIClcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgICB0aGlzLnpvbmVMYWJlbHMucHVzaChpbmRvb3JMYmwsIG91dExibCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNlYWxlZExibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICdTRUFMRUQgSU5TVUxBVEVEIFJPT00gKE5PIFdJTkRPVyBWRU5UKScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmOWU2ZCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg4LDE2LDI4LDAuNzUpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgICB0aGlzLnpvbmVMYWJlbHMucHVzaChzZWFsZWRMYmwpO1xuICAgIH1cblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgbHYucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGx2LmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5zaW0uZ3JpZFtyXVtjXTtcbiAgICAgICAgY29uc3Qga2V5ID0gYCR7Y30sJHtyfWA7XG5cbiAgICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ0VWQVBPUkFUT1InKSB7XG4gICAgICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Nwcl9mcmlkZ2UnKS5zZXREZXB0aCg3KTtcbiAgICAgICAgICB0aGlzLnRpbGVTcHJpdGVzLnNldChgZXZhcF8ke2tleX1gLCBzcHIpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRpbGUuaGFzQ29vbGFudCkge1xuICAgICAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzcHJfY29vbGFudCcpLnNldERlcHRoKDkpO1xuICAgICAgICAgIHRoaXMudGlsZVNwcml0ZXMuc2V0KGBjb29sXyR7a2V5fWAsIHNwcik7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMYWJlbHMgZm9yIGtleSB0aGVybWFsIGRldmljZXNcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHRpbGUua2luZCA9PT0gJ0VWQVBPUkFUT1InIHx8XG4gICAgICAgICAgdGlsZS5raW5kID09PSAnQ09NUFJFU1NPUicgfHxcbiAgICAgICAgICB0aWxlLmtpbmQgPT09ICdTSU5LX0lORE9PUicgfHxcbiAgICAgICAgICB0aWxlLmtpbmQgPT09ICdTSU5LX09VVERPT1InIHx8XG4gICAgICAgICAgdGlsZS5raW5kID09PSAnRlJBR0lMRScgfHxcbiAgICAgICAgICB0aWxlLmtpbmQgPT09ICdXSU5ET1dfUE9SVCdcbiAgICAgICAgKSB7XG4gICAgICAgICAgY29uc3QgY29sb3IgPVxuICAgICAgICAgICAgdGlsZS5raW5kID09PSAnRVZBUE9SQVRPUidcbiAgICAgICAgICAgICAgPyAnIzdjZjJmZidcbiAgICAgICAgICAgICAgOiB0aWxlLmtpbmQgPT09ICdDT01QUkVTU09SJ1xuICAgICAgICAgICAgICAgID8gJyNmZmQxNjYnXG4gICAgICAgICAgICAgICAgOiB0aWxlLmtpbmQgPT09ICdGUkFHSUxFJ1xuICAgICAgICAgICAgICAgICAgPyAnI2ZmOWQ3YSdcbiAgICAgICAgICAgICAgICAgIDogdGlsZS5raW5kID09PSAnV0lORE9XX1BPUlQnXG4gICAgICAgICAgICAgICAgICAgID8gJyNhNmUzZmYnXG4gICAgICAgICAgICAgICAgICAgIDogJyNmZjhhNjUnO1xuICAgICAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgICAgICAudGV4dCgwLCAwLCB0aWxlLmxhYmVsLCB7XG4gICAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgICAgY29sb3IsXG4gICAgICAgICAgICAgIHN0cm9rZTogJyMwNjEwMWMnLFxuICAgICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAgICAgLnNldERlcHRoKDExKTtcbiAgICAgICAgICB0aGlzLnRpbGVMYWJlbHMuc2V0KGtleSwgbGJsKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdG9wU2FmZSA9IHcgPCA4NjAgPyA3OCA6IDg4O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSB3IDwgODYwID8gNzggOiA5NjtcbiAgICBjb25zdCBzaWRlUGFkID0gdyA8IDg2MCA/IDE4IDogMzQ7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNDAsIHcgLSBzaWRlUGFkICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3QgY29scyA9IHRoaXMuc2ltLmxldmVsLmNvbHM7XG4gICAgY29uc3Qgcm93cyA9IHRoaXMuc2ltLmxldmVsLnJvd3M7XG5cbiAgICB0aGlzLnRpbGVTaXplID0gTWF0aC5mbG9vcihNYXRoLm1pbihhdmFpbFcgLyBjb2xzLCBhdmFpbEggLyByb3dzLCAxMTQpKTtcbiAgICBjb25zdCBib2FyZFcgPSB0aGlzLnRpbGVTaXplICogY29scztcbiAgICBjb25zdCBib2FyZEggPSB0aGlzLnRpbGVTaXplICogcm93cztcblxuICAgIHRoaXMuYm9hcmRYID0gTWF0aC5mbG9vcigodyAtIGJvYXJkVykgLyAyKTtcbiAgICB0aGlzLmJvYXJkWSA9IE1hdGguZmxvb3IodG9wU2FmZSArIChhdmFpbEggLSBib2FyZEgpIC8gMik7XG5cbiAgICB0aGlzLnBvc2l0aW9uU3ByaXRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvblNwcml0ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgbHYgPSB0aGlzLnNpbS5sZXZlbDtcbiAgICBjb25zdCB0cyA9IHRoaXMudGlsZVNpemU7XG5cbiAgICAvLyBQb3NpdGlvbiB6b25lIGhlYWRlcnNcbiAgICBpZiAobHYud2FsbENvbCA+PSAwICYmIHRoaXMuem9uZUxhYmVscy5sZW5ndGggPj0gMikge1xuICAgICAgY29uc3QgbGVmdENvbHMgPSBsdi53YWxsQ29sO1xuICAgICAgY29uc3QgcmlnaHRDb2xzID0gbHYuY29scyAtIGx2LndhbGxDb2wgLSAxO1xuICAgICAgY29uc3QgbGVmdENlbnRlclggPSB0aGlzLmJvYXJkWCArIChsZWZ0Q29scyAqIHRzKSAvIDI7XG4gICAgICBjb25zdCByaWdodENlbnRlclggPSB0aGlzLmJvYXJkWCArIChsdi53YWxsQ29sICsgMSkgKiB0cyArIChyaWdodENvbHMgKiB0cykgLyAyO1xuICAgICAgY29uc3QgdG9wWSA9IHRoaXMuYm9hcmRZIC0gODtcblxuICAgICAgaWYgKGx2Lm91dGRvb3JTaWRlID09PSAnUklHSFQnKSB7XG4gICAgICAgIHRoaXMuem9uZUxhYmVsc1swXS5zZXRQb3NpdGlvbihsZWZ0Q2VudGVyWCwgdG9wWSk7XG4gICAgICAgIHRoaXMuem9uZUxhYmVsc1sxXS5zZXRQb3NpdGlvbihyaWdodENlbnRlclgsIHRvcFkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy56b25lTGFiZWxzWzBdLnNldFBvc2l0aW9uKHJpZ2h0Q2VudGVyWCwgdG9wWSk7XG4gICAgICAgIHRoaXMuem9uZUxhYmVsc1sxXS5zZXRQb3NpdGlvbihsZWZ0Q2VudGVyWCwgdG9wWSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnpvbmVMYWJlbHMubGVuZ3RoID09PSAxKSB7XG4gICAgICB0aGlzLnpvbmVMYWJlbHNbMF0uc2V0UG9zaXRpb24odGhpcy5ib2FyZFggKyAobHYuY29scyAqIHRzKSAvIDIsIHRoaXMuYm9hcmRZIC0gOCk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBsdi5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbHYuY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IGtleSA9IGAke2N9LCR7cn1gO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmdyaWRUb0NlbnRlcihjLCByKTtcblxuICAgICAgICBjb25zdCBldmFwID0gdGhpcy50aWxlU3ByaXRlcy5nZXQoYGV2YXBfJHtrZXl9YCk7XG4gICAgICAgIGlmIChldmFwKSB7XG4gICAgICAgICAgZXZhcC5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkgLSB0cyAqIDAuMDUpO1xuICAgICAgICAgIGV2YXAuc2V0RGlzcGxheVNpemUodHMgKiAwLjc4LCB0cyAqIDAuNzgpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgY29vbCA9IHRoaXMudGlsZVNwcml0ZXMuZ2V0KGBjb29sXyR7a2V5fWApO1xuICAgICAgICBpZiAoY29vbCkge1xuICAgICAgICAgIGNvb2wuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgICAgICBjb29sLnNldERpc3BsYXlTaXplKHRzICogMC4zNiwgdHMgKiAwLjcyKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHNoaWVsZCA9IHRoaXMudGlsZVNwcml0ZXMuZ2V0KGBzaGllbGRfJHtrZXl9YCk7XG4gICAgICAgIGlmIChzaGllbGQpIHtcbiAgICAgICAgICBzaGllbGQuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgICAgICBzaGllbGQuc2V0RGlzcGxheVNpemUodHMgKiAwLjg2LCB0cyAqIDAuODYpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgbGJsID0gdGhpcy50aWxlTGFiZWxzLmdldChrZXkpO1xuICAgICAgICBpZiAobGJsKSB7XG4gICAgICAgICAgbGJsLnNldEZvbnRTaXplKE1hdGgubWF4KDksIE1hdGguZmxvb3IodHMgKiAwLjEyNSkpKTtcbiAgICAgICAgICBsYmwuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55ICsgdHMgKiAwLjM1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ3JpZFRvQ2VudGVyKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuYm9hcmRYICsgKGNvbCArIDAuNSkgKiB0aGlzLnRpbGVTaXplLFxuICAgICAgeTogdGhpcy5ib2FyZFkgKyAocm93ICsgMC41KSAqIHRoaXMudGlsZVNpemUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9HcmlkKHg6IG51bWJlciwgeTogbnVtYmVyKTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3IoKHggLSB0aGlzLmJvYXJkWCkgLyB0aGlzLnRpbGVTaXplKTtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKCh5IC0gdGhpcy5ib2FyZFkpIC8gdGhpcy50aWxlU2l6ZSk7XG4gICAgaWYgKGNvbCA8IDAgfHwgY29sID49IHRoaXMuc2ltLmxldmVsLmNvbHMgfHwgcm93IDwgMCB8fCByb3cgPj0gdGhpcy5zaW0ubGV2ZWwucm93cykge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIHJldHVybiB7IGNvbCwgcm93IH07XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlVGlsZUNsaWNrKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLnNpbS5nZXRUaWxlKGNvbCwgcm93KTtcbiAgICBpZiAoIXRpbGUpIHJldHVybjtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmdyaWRUb0NlbnRlcihjb2wsIHJvdyk7XG4gICAgY29uc3Qga2V5ID0gYCR7Y29sfSwke3Jvd31gO1xuXG4gICAgLy8gQWx3YXlzIGFsbG93IGluc3RhbnQgY29vbGFudCBwaWNrdXAgcmVnYXJkbGVzcyBvZiBhY3RpdmUgdG9vbCFcbiAgICBpZiAodGlsZS5oYXNDb29sYW50KSB7XG4gICAgICBpZiAodGhpcy5zaW0uY29sbGVjdENvb2xhbnQoY29sLCByb3cpKSB7XG4gICAgICAgIGNvbnN0IHNwciA9IHRoaXMudGlsZVNwcml0ZXMuZ2V0KGBjb29sXyR7a2V5fWApO1xuICAgICAgICBpZiAoc3ByKSB7XG4gICAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnRpbGVTcHJpdGVzLmRlbGV0ZShgY29vbF8ke2tleX1gKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Nvb2xhbnQnKTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhwb3MueCwgcG9zLnksIDB4MDBlNWZmLCAxMik7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocG9zLngsIHBvcy55IC0gMTQsICcrMSBDT09MQU5UJywgJyMwMGU1ZmYnKTtcbiAgICAgICAgdGhpcy5odWQuc3luYyh0aGlzLnNpbS5zdGF0ZSwgdGhpcy5zaW0ubGV2ZWwsIHRoaXMuc2ltLmdldEFueUZyYWdpbGVEYW5nZXIoKSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB0b29sID0gdGhpcy5zaW0uc3RhdGUudG9vbDtcblxuICAgIC8vIENvbnRleHQtc21hcnQgV2VsZDogaWYgV2VsZCB0b29sIE9SIGNsaWNraW5nIGFuIGFjdGl2ZWx5IGxlYWtpbmcgam9pbnQgd2hpbGUgaG9sZGluZyBjb29sYW50XG4gICAgaWYgKFxuICAgICAgKHRvb2wgPT09ICdXRUxEJyAmJiB0aWxlLndlYWtlbmVkICYmICF0aWxlLndlbGRlZCkgfHxcbiAgICAgICh0b29sID09PSAnUk9UQVRFJyAmJiB0aWxlLmxlYWtpbmcgJiYgIXRpbGUud2VsZGVkICYmIHRoaXMuc2ltLnN0YXRlLmNvb2xhbnRDb3VudCA+IDApXG4gICAgKSB7XG4gICAgICBjb25zdCByZXMgPSB0aGlzLnNpbS53ZWxkVGlsZShjb2wsIHJvdyk7XG4gICAgICBpZiAocmVzID09PSAnd2VsZGVkJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dlbGQnKTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhwb3MueCwgcG9zLnksIDB4N2VmOWZmLCAxOCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocG9zLngsIHBvcy55IC0gMTYsICdKT0lOVCBXRUxERUQhJywgJyM3ZWU3ODcnKTtcbiAgICAgICAgdGhpcy5odWQuc3luYyh0aGlzLnNpbS5zdGF0ZSwgdGhpcy5zaW0ubGV2ZWwsIHRoaXMuc2ltLmdldEFueUZyYWdpbGVEYW5nZXIoKSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gZWxzZSBpZiAocmVzID09PSAnbm9fY29vbGFudCcpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYWlsJywgeyB2b2x1bWU6IDAuNCwgcmF0ZTogMS40IH0pO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KHBvcy54LCBwb3MueSAtIDE2LCAnTkVFRCBDT09MQU5UIScsICcjZmY3MDQzJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaGllbGQgZGVwbG95bWVudCAvIHJlbW92YWxcbiAgICBpZiAodG9vbCA9PT0gJ1NISUVMRCcgfHwgKHRvb2wgPT09ICdST1RBVEUnICYmIHRpbGUua2luZCA9PT0gJ0ZSQUdJTEUnKSkge1xuICAgICAgY29uc3QgcmVzID0gdGhpcy5zaW0udG9nZ2xlU2hpZWxkKGNvbCwgcm93KTtcbiAgICAgIGlmIChyZXMgPT09ICdwbGFjZWQnKSB7XG4gICAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkLmltYWdlKHBvcy54LCBwb3MueSwgJ3Nwcl9zaGllbGQnKS5zZXREZXB0aCgxMCk7XG4gICAgICAgIHNwci5zZXREaXNwbGF5U2l6ZSh0aGlzLnRpbGVTaXplICogMC44NiwgdGhpcy50aWxlU2l6ZSAqIDAuODYpO1xuICAgICAgICBzcHIuc2V0QWxwaGEoMC45Mik7XG4gICAgICAgIHRoaXMudGlsZVNwcml0ZXMuc2V0KGBzaGllbGRfJHtrZXl9YCwgc3ByKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzaGllbGQnKTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhwb3MueCwgcG9zLnksIDB4ZmZiMzAwLCAxMCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocG9zLngsIHBvcy55IC0gMTYsICdTSElFTEQgT04nLCAnI2ZmZDE2NicpO1xuICAgICAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc2ltLnN0YXRlLCB0aGlzLnNpbS5sZXZlbCwgdGhpcy5zaW0uZ2V0QW55RnJhZ2lsZURhbmdlcigpKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChyZXMgPT09ICdyZW1vdmVkJykge1xuICAgICAgICBjb25zdCBzcHIgPSB0aGlzLnRpbGVTcHJpdGVzLmdldChgc2hpZWxkXyR7a2V5fWApO1xuICAgICAgICBpZiAoc3ByKSB7XG4gICAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnRpbGVTcHJpdGVzLmRlbGV0ZShgc2hpZWxkXyR7a2V5fWApO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWknLCB7IHJhdGU6IDAuODUgfSk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocG9zLngsIHBvcy55IC0gMTYsICdTSElFTEQgUkVDQUxMRUQnLCAnI2E4Y2NlOCcpO1xuICAgICAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc2ltLnN0YXRlLCB0aGlzLnNpbS5sZXZlbCwgdGhpcy5zaW0uZ2V0QW55RnJhZ2lsZURhbmdlcigpKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmICh0aWxlLmtpbmQgPT09ICdGUkFHSUxFJyAmJiB0aGlzLnNpbS5zdGF0ZS5zaGllbGRzTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocG9zLngsIHBvcy55IC0gMTYsICdOTyBTSElFTERTIExFRlQnLCAnI2ZmNzA0MycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUm90YXRlIHBpcGUgLyB2YWx2ZVxuICAgIGlmICh0aWxlLnJvdGF0YWJsZSkge1xuICAgICAgaWYgKHRoaXMuc2ltLnJvdGF0ZVRpbGUoY29sLCByb3cpKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndmFsdmUnLCB7IGppdHRlcjogMC4wOCB9KTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhwb3MueCwgcG9zLnksIHRpbGUuZmx1eCA9PT0gJ0hPVCcgPyAweGZmNzA0MyA6IDB4MDBlNWZmLCA2KTtcbiAgICAgICAgdGhpcy5odWQuc3luYyh0aGlzLnNpbS5zdGF0ZSwgdGhpcy5zaW0ubGV2ZWwsIHRoaXMuc2ltLmdldEFueUZyYWdpbGVEYW5nZXIoKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA5MDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdFRleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IG9iaiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwNjEwMWMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5mbG9hdFRleHRzLnB1c2goeyB4LCB5LCB0ZXh0LCBjb2xvciwgbGlmZTogMCwgbWF4TGlmZTogMS4wLCBvYmogfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIC8vIEVtaXQgYmlsbG93aW5nIHN0ZWFtIGNsb3VkcyBmcm9tIGFjdGl2ZSBwcmVzc3VyZSBsZWFrc1xuICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnNpbS5sZXZlbC5yb3dzOyByKyspIHtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLnNpbS5sZXZlbC5jb2xzOyBjKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gdGhpcy5zaW0uZ3JpZFtyXVtjXTtcbiAgICAgICAgICBpZiAodC5sZWFraW5nICYmICF0LndlbGRlZCAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAxMSkge1xuICAgICAgICAgICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9DZW50ZXIoYywgcik7XG4gICAgICAgICAgICB0aGlzLnN0ZWFtUHVmZnMucHVzaCh7XG4gICAgICAgICAgICAgIHg6IHBvcy54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy50aWxlU2l6ZSAqIDAuMjUsXG4gICAgICAgICAgICAgIHk6IHBvcy55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy50aWxlU2l6ZSAqIDAuMjUsXG4gICAgICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMixcbiAgICAgICAgICAgICAgdnk6IC0xOCAtIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgICAgICAgICAgcmFkaXVzOiB0aGlzLnRpbGVTaXplICogMC4xNixcbiAgICAgICAgICAgICAgbWF4UmFkaXVzOiB0aGlzLnRpbGVTaXplICogKDAuNzIgKyBNYXRoLnJhbmRvbSgpICogMC4zNSksXG4gICAgICAgICAgICAgIGFscGhhOiAwLjYyLFxuICAgICAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgICAgICBtYXhMaWZlOiAxLjQgKyBNYXRoLnJhbmRvbSgpICogMC43LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN0ZWFtIHB1ZmZzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3RlYW1QdWZmcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3RlYW1QdWZmc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3RlYW1QdWZmcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBmcmFjID0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgcC5yYWRpdXMgPSB0aGlzLnRpbGVTaXplICogMC4xNiArIChwLm1heFJhZGl1cyAtIHRoaXMudGlsZVNpemUgKiAwLjE2KSAqIE1hdGguc3FydChmcmFjKTtcbiAgICAgIHAuYWxwaGEgPSAoMSAtIGZyYWMpICogMC41ODtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBzLnZ4ICo9IDAuOTI7XG4gICAgICBzLnZ5ICo9IDAuOTI7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIHRleHRcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdFRleHRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmID0gdGhpcy5mbG9hdFRleHRzW2ldO1xuICAgICAgZi5saWZlICs9IGR0O1xuICAgICAgaWYgKGYubGlmZSA+PSBmLm1heExpZmUpIHtcbiAgICAgICAgZi5vYmouZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0VGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGYueSAtPSAzNCAqIGR0O1xuICAgICAgZi5vYmouc2V0UG9zaXRpb24oZi54LCBmLnkpO1xuICAgICAgZi5vYmouc2V0QWxwaGEoMSAtIGYubGlmZSAvIGYubWF4TGlmZSk7XG4gICAgfVxuXG4gICAgLy8gQm9iIGNvb2xhbnQgY2FuaXN0ZXJzIGdlbnRseVxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5zaW0ubGV2ZWwucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuc2ltLmxldmVsLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBrZXkgPSBgJHtjfSwke3J9YDtcbiAgICAgICAgY29uc3QgY29vbCA9IHRoaXMudGlsZVNwcml0ZXMuZ2V0KGBjb29sXyR7a2V5fWApO1xuICAgICAgICBpZiAoY29vbCkge1xuICAgICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZFRvQ2VudGVyKGMsIHIpO1xuICAgICAgICAgIGNvb2wuc2V0WShwb3MueSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzLjUgKyBjICsgcikgKiA0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5odWQuc3luYyh0aGlzLnNpbS5zdGF0ZSwgdGhpcy5zaW0ubGV2ZWwsIHRoaXMuc2ltLmdldEFueUZyYWdpbGVEYW5nZXIoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCb2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdiA9IHRoaXMuc2ltLmxldmVsO1xuICAgIGNvbnN0IHRzID0gdGhpcy50aWxlU2l6ZTtcbiAgICBjb25zdCBieCA9IHRoaXMuYm9hcmRYO1xuICAgIGNvbnN0IGJ5ID0gdGhpcy5ib2FyZFk7XG4gICAgY29uc3QgYncgPSBsdi5jb2xzICogdHM7XG4gICAgY29uc3QgYmggPSBsdi5yb3dzICogdHM7XG5cbiAgICB0aGlzLnJvb21HcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMucGlwZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgdGhpcy5hcnJvd0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuY2xlYXIoKTtcbiAgICB0aGlzLnN0ZWFtR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIDEuIEN1dGF3YXkgUm9vbSBBcmNoaXRlY3R1cmFsIFNoZWxsXG4gICAgLy8gVGhlcm1hbCB0aW50IG9mIGluZG9vciByb29tIGJhc2VkIG9uIGxpdmUgcm9vbVRlbXBcbiAgICBjb25zdCB0ZW1wRGVsdGEgPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5zaW0uc3RhdGUucm9vbVRlbXAgLSAyMikgLyAxMiwgLTEsIDEpO1xuICAgIGNvbnN0IGluZG9vckJnID1cbiAgICAgIHRlbXBEZWx0YSA+IDAuMVxuICAgICAgICA/IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVycG9sYXRlLkNvbG9yV2l0aENvbG9yKFxuICAgICAgICAgICAgbmV3IFBoYXNlci5EaXNwbGF5LkNvbG9yKDEyLCAyNiwgNDQpLFxuICAgICAgICAgICAgbmV3IFBoYXNlci5EaXNwbGF5LkNvbG9yKDUyLCAyMiwgMjQpLFxuICAgICAgICAgICAgMTAwLFxuICAgICAgICAgICAgTWF0aC5mbG9vcih0ZW1wRGVsdGEgKiAxMDApXG4gICAgICAgICAgKVxuICAgICAgICA6IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVycG9sYXRlLkNvbG9yV2l0aENvbG9yKFxuICAgICAgICAgICAgbmV3IFBoYXNlci5EaXNwbGF5LkNvbG9yKDEyLCAyNiwgNDQpLFxuICAgICAgICAgICAgbmV3IFBoYXNlci5EaXNwbGF5LkNvbG9yKDEwLCA0MiwgNjIpLFxuICAgICAgICAgICAgMTAwLFxuICAgICAgICAgICAgTWF0aC5mbG9vcihNYXRoLmFicyh0ZW1wRGVsdGEpICogMTAwKVxuICAgICAgICAgICk7XG4gICAgY29uc3QgaW5kb29yQ29sb3IgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5HZXRDb2xvcihpbmRvb3JCZy5yLCBpbmRvb3JCZy5nLCBpbmRvb3JCZy5iKTtcblxuICAgIC8vIE91dGRvb3Igc2t5L2F0bW9zcGhlcmUgY29sb3JcbiAgICBjb25zdCBvdXRkb29yQ29sb3IgPSBsdi5tb2RlID09PSAnSEVBVF9QVU1QJyA/IDB4MGQyMjM4IDogMHgyNjFkMWM7XG5cbiAgICBpZiAobHYud2FsbENvbCA+PSAwKSB7XG4gICAgICBjb25zdCBsZWZ0VyA9IGx2LndhbGxDb2wgKiB0cztcbiAgICAgIGNvbnN0IHJpZ2h0WCA9IGJ4ICsgKGx2LndhbGxDb2wgKyAxKSAqIHRzO1xuICAgICAgY29uc3QgcmlnaHRXID0gKGx2LmNvbHMgLSBsdi53YWxsQ29sIC0gMSkgKiB0cztcblxuICAgICAgaWYgKGx2Lm91dGRvb3JTaWRlID09PSAnUklHSFQnKSB7XG4gICAgICAgIHRoaXMucm9vbUdyYXBoaWNzLmZpbGxTdHlsZShpbmRvb3JDb2xvciwgMC44OCk7XG4gICAgICAgIHRoaXMucm9vbUdyYXBoaWNzLmZpbGxSZWN0KGJ4LCBieSwgbGVmdFcsIGJoKTtcbiAgICAgICAgdGhpcy5yb29tR3JhcGhpY3MuZmlsbFN0eWxlKG91dGRvb3JDb2xvciwgMC43OCk7XG4gICAgICAgIHRoaXMucm9vbUdyYXBoaWNzLmZpbGxSZWN0KHJpZ2h0WCwgYnksIHJpZ2h0VywgYmgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yb29tR3JhcGhpY3MuZmlsbFN0eWxlKG91dGRvb3JDb2xvciwgMC43OCk7XG4gICAgICAgIHRoaXMucm9vbUdyYXBoaWNzLmZpbGxSZWN0KGJ4LCBieSwgbGVmdFcsIGJoKTtcbiAgICAgICAgdGhpcy5yb29tR3JhcGhpY3MuZmlsbFN0eWxlKGluZG9vckNvbG9yLCAwLjg4KTtcbiAgICAgICAgdGhpcy5yb29tR3JhcGhpY3MuZmlsbFJlY3QocmlnaHRYLCBieSwgcmlnaHRXLCBiaCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm9vbUdyYXBoaWNzLmZpbGxTdHlsZShpbmRvb3JDb2xvciwgMC45KTtcbiAgICAgIHRoaXMucm9vbUdyYXBoaWNzLmZpbGxSZWN0KGJ4LCBieSwgYncsIGJoKTtcbiAgICB9XG5cbiAgICAvLyBCbHVlcHJpbnQgZ3JpZCBsaW5lc1xuICAgIHRoaXMucm9vbUdyYXBoaWNzLmxpbmVTdHlsZSgxLCAweDI4NTA3OCwgMC4zNSk7XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPD0gbHYuY29sczsgYysrKSB7XG4gICAgICB0aGlzLnJvb21HcmFwaGljcy5saW5lQmV0d2VlbihieCArIGMgKiB0cywgYnksIGJ4ICsgYyAqIHRzLCBieSArIGJoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPD0gbHYucm93czsgcisrKSB7XG4gICAgICB0aGlzLnJvb21HcmFwaGljcy5saW5lQmV0d2VlbihieCwgYnkgKyByICogdHMsIGJ4ICsgYncsIGJ5ICsgciAqIHRzKTtcbiAgICB9XG5cbiAgICAvLyBUaGljayBjdXRhd2F5IHJvb20gb3V0ZXIgZnJhbWVcbiAgICB0aGlzLnJvb21HcmFwaGljcy5saW5lU3R5bGUoNCwgMHg0Y2E4ZGMsIDAuODUpO1xuICAgIHRoaXMucm9vbUdyYXBoaWNzLnN0cm9rZVJlY3QoYnggLSAyLCBieSAtIDIsIGJ3ICsgNCwgYmggKyA0KTtcblxuICAgIC8vIDIuIFJlbmRlciBFYWNoIFRpbGVcbiAgICBmb3IgKGxldCByID0gMDsgciA8IGx2LnJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBsdi5jb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGNvbnN0IHggPSBieCArIGMgKiB0cztcbiAgICAgICAgY29uc3QgeSA9IGJ5ICsgciAqIHRzO1xuICAgICAgICBjb25zdCBjeCA9IHggKyB0cyAvIDI7XG4gICAgICAgIGNvbnN0IGN5ID0geSArIHRzIC8gMjtcblxuICAgICAgICAvLyBIb3ZlciBoaWdobGlnaHRcbiAgICAgICAgaWYgKGMgPT09IHRoaXMuaG92ZXJDb2wgJiYgciA9PT0gdGhpcy5ob3ZlclJvdyAmJiB0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIGNvbnN0IGhvdmVyQ29sID1cbiAgICAgICAgICAgIHRoaXMuc2ltLnN0YXRlLnRvb2wgPT09ICdTSElFTEQnXG4gICAgICAgICAgICAgID8gMHhmZmIzMDBcbiAgICAgICAgICAgICAgOiB0aGlzLnNpbS5zdGF0ZS50b29sID09PSAnV0VMRCdcbiAgICAgICAgICAgICAgICA/IDB4MDBlNWZmXG4gICAgICAgICAgICAgICAgOiAweDRmYzNmNztcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5maWxsU3R5bGUoaG92ZXJDb2wsIDAuMTQpO1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmZpbGxSZWN0KHggKyAyLCB5ICsgMiwgdHMgLSA0LCB0cyAtIDQpO1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmxpbmVTdHlsZSgyLCBob3ZlckNvbCwgMC43KTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5zdHJva2VSZWN0KHggKyAzLCB5ICsgMywgdHMgLSA2LCB0cyAtIDYpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ1dBTEwnKSB7XG4gICAgICAgICAgdGhpcy5kcmF3V2FsbFRpbGUoeCwgeSwgdHMpO1xuICAgICAgICB9IGVsc2UgaWYgKHRpbGUua2luZCA9PT0gJ1dJTkRPV19QT1JUJykge1xuICAgICAgICAgIHRoaXMuZHJhd1dpbmRvd1BvcnQoeCwgeSwgdHMsIHRpbGUpO1xuICAgICAgICB9IGVsc2UgaWYgKHRpbGUua2luZCA9PT0gJ0VWQVBPUkFUT1InKSB7XG4gICAgICAgICAgdGhpcy5kcmF3RXZhcG9yYXRvclRpbGUoeCwgeSwgY3gsIGN5LCB0cywgdGlsZSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGlsZS5raW5kID09PSAnQ09NUFJFU1NPUicpIHtcbiAgICAgICAgICB0aGlzLmRyYXdDb21wcmVzc29yVGlsZSh4LCB5LCBjeCwgY3ksIHRzLCB0aWxlKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aWxlLmtpbmQgPT09ICdTSU5LX0lORE9PUicgfHwgdGlsZS5raW5kID09PSAnU0lOS19PVVRET09SJykge1xuICAgICAgICAgIHRoaXMuZHJhd1NpbmtUaWxlKHgsIHksIGN4LCBjeSwgdHMsIHRpbGUpO1xuICAgICAgICB9IGVsc2UgaWYgKHRpbGUua2luZCA9PT0gJ0ZSQUdJTEUnKSB7XG4gICAgICAgICAgdGhpcy5kcmF3RnJhZ2lsZVRpbGUoeCwgeSwgY3gsIGN5LCB0cywgdGlsZSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGlsZS5yb3RhdGFibGUpIHtcbiAgICAgICAgICB0aGlzLmRyYXdQaXBlVGlsZSh4LCB5LCBjeCwgY3ksIHRzLCB0aWxlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNoaWVsZCB0b29sIGhlbHBlciBicmFja2V0cyBvbiB1bnNoaWVsZGVkIGZyYWdpbGUgem9uZXNcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHRoaXMuc2ltLnN0YXRlLnRvb2wgPT09ICdTSElFTEQnICYmXG4gICAgICAgICAgdGlsZS5raW5kID09PSAnRlJBR0lMRScgJiZcbiAgICAgICAgICAhdGlsZS5oYXNTaGllbGQgJiZcbiAgICAgICAgICB0aGlzLnNpbS5zdGF0ZS5zaGllbGRzTGVmdCA+IDBcbiAgICAgICAgKSB7XG4gICAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNik7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDIuNSwgMHhmZmIzMDAsIDAuNTUgKyBwdWxzZSAqIDAuNCk7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlUmVjdCh4ICsgNSwgeSArIDUsIHRzIC0gMTAsIHRzIC0gMTApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2VsZCB0b29sIGhlbHBlciByaW5nIG9uIHdlYWtlbmVkIGpvaW50c1xuICAgICAgICBpZiAoXG4gICAgICAgICAgKHRoaXMuc2ltLnN0YXRlLnRvb2wgPT09ICdXRUxEJyB8fCB0aWxlLmxlYWtpbmcpICYmXG4gICAgICAgICAgdGlsZS53ZWFrZW5lZCAmJlxuICAgICAgICAgICF0aWxlLndlbGRlZFxuICAgICAgICApIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA4KTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMi41LCB0aWxlLmxlYWtpbmcgPyAweGZmNTcyMiA6IDB4ZmZiMzAwLCAwLjYgKyBwdWxzZSAqIDAuNCk7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgdHMgKiAwLjM0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEdsb3dpbmcgcGlja3VwIHJpbmcgYXJvdW5kIENvb2xhbnQgQ2FuaXN0ZXJzXG4gICAgICAgIGlmICh0aWxlLmhhc0Nvb2xhbnQpIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0ICsgYyk7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDIsIDB4MDBlNWZmLCAwLjQ1ICsgcHVsc2UgKiAwLjQ1KTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5zdHJva2VDaXJjbGUoY3gsIGN5LCB0cyAqICgwLjMyICsgcHVsc2UgKiAwLjA1KSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBBbmltYXRlZCBoZWF0LWZsdXggYXJyb3dzIGFsb25nIGFjdGl2ZSBwaXBlc1xuICAgICAgICBpZiAodGlsZS5mbHV4ICE9PSAnTk9ORScpIHtcbiAgICAgICAgICB0aGlzLmRyYXdGbHV4QXJyb3dzKGN4LCBjeSwgdHMsIHRpbGUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gRHJhdyBSYWRpYW50IEhlYXQgV2FybmluZyBBcmNzIGJldHdlZW4gaG90IHBpcGVzICYgdW5zaGllbGRlZCBmcmFnaWxlIHpvbmVzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBsdi5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbHYuY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLnNpbS5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAodGlsZS5raW5kICE9PSAnRlJBR0lMRScgfHwgIXRpbGUuZGFuZ2VyQWN0aXZlIHx8IHRpbGUuaGFzU2hpZWxkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9DZW50ZXIoYywgcik7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEwKTtcbiAgICAgICAgZm9yIChsZXQgZCA9IDA7IGQgPCA0OyBkKyspIHtcbiAgICAgICAgICBjb25zdCBuYiA9IHRoaXMuc2ltLmdldFRpbGUoYyArIERYW2RdLCByICsgRFlbZF0pO1xuICAgICAgICAgIGlmIChuYiAmJiAobmIuZmx1eCA9PT0gJ0hPVCcgfHwgKG5iLmxlYWtpbmcgJiYgIW5iLndlbGRlZCkpKSB7XG4gICAgICAgICAgICBjb25zdCBucG9zID0gdGhpcy5ncmlkVG9DZW50ZXIobmIuY29sLCBuYi5yb3cpO1xuICAgICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDMsIDB4ZmYzZDAwLCAwLjQgKyBwdWxzZSAqIDAuNTUpO1xuICAgICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZUJldHdlZW4obnBvcy54LCBucG9zLnksIHBvcy54LCBwb3MueSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gRHJhdyBTcGFya3NcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGEgPSAxIC0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuZmlsbFN0eWxlKHMuY29sb3IsIGEpO1xuICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuZmlsbENpcmNsZShzLngsIHMueSwgMy4yKTtcbiAgICB9XG5cbiAgICAvLyA1LiBEcmF3IEJpbGxvd2luZyBTdGVhbSBDbG91ZHMgZnJvbSBQcmVzc3VyZSBMZWFrcyAoY2xvdWRzIHZpc2lvbiEpXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3RlYW1QdWZmcykge1xuICAgICAgdGhpcy5zdGVhbUdyYXBoaWNzLmZpbGxTdHlsZSgweGRjZWVmZiwgcC5hbHBoYSAqIDAuNzgpO1xuICAgICAgdGhpcy5zdGVhbUdyYXBoaWNzLmZpbGxDaXJjbGUocC54LCBwLnksIHAucmFkaXVzKTtcbiAgICAgIHRoaXMuc3RlYW1HcmFwaGljcy5maWxsU3R5bGUoMHhmZmFiOTEsIHAuYWxwaGEgKiAwLjI1KTtcbiAgICAgIHRoaXMuc3RlYW1HcmFwaGljcy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnJhZGl1cyAqIDAuNTUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dhbGxUaWxlKHg6IG51bWJlciwgeTogbnVtYmVyLCB0czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yb29tR3JhcGhpY3MuZmlsbFN0eWxlKDB4MWMyYzQyLCAwLjk2KTtcbiAgICB0aGlzLnJvb21HcmFwaGljcy5maWxsUmVjdCh4ICsgMiwgeSArIDIsIHRzIC0gNCwgdHMgLSA0KTtcbiAgICB0aGlzLnJvb21HcmFwaGljcy5saW5lU3R5bGUoMiwgMHg1YzhhYjUsIDAuNjUpO1xuICAgIHRoaXMucm9vbUdyYXBoaWNzLnN0cm9rZVJlY3QoeCArIDQsIHkgKyA0LCB0cyAtIDgsIHRzIC0gOCk7XG4gICAgLy8gRGlhZ29uYWwgaW5zdWxhdGlvbiBoYXRjaFxuICAgIHRoaXMucm9vbUdyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4M2I2MzhhLCAwLjU1KTtcbiAgICBmb3IgKGxldCBpID0gLXRzOyBpIDwgdHMgKiAyOyBpICs9IDE0KSB7XG4gICAgICBjb25zdCB4MSA9IFBoYXNlci5NYXRoLkNsYW1wKHggKyBpLCB4ICsgNSwgeCArIHRzIC0gNSk7XG4gICAgICBjb25zdCB5MSA9IFBoYXNlci5NYXRoLkNsYW1wKHkgKyAoeDEgLSAoeCArIGkpKSwgeSArIDUsIHkgKyB0cyAtIDUpO1xuICAgICAgY29uc3QgeDIgPSBQaGFzZXIuTWF0aC5DbGFtcCh4ICsgaSArIHRzLCB4ICsgNSwgeCArIHRzIC0gNSk7XG4gICAgICBjb25zdCB5MiA9IFBoYXNlci5NYXRoLkNsYW1wKHkgKyB0cywgeSArIDUsIHkgKyB0cyAtIDUpO1xuICAgICAgaWYgKHgyID4geDEgJiYgeTIgPiB5MSkge1xuICAgICAgICB0aGlzLnJvb21HcmFwaGljcy5saW5lQmV0d2Vlbih4MSwgeSArIDUsIHgyLCB5ICsgdHMgLSA1KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdXaW5kb3dQb3J0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0czogbnVtYmVyLCB0aWxlOiBUaWxlUnVudGltZSk6IHZvaWQge1xuICAgIC8vIFdhbGwgcGlsbGFycyB0b3AvYm90dG9tICsgZ2xhc3Mgd2luZG93IHBhc3MtdGhyb3VnaFxuICAgIHRoaXMucm9vbUdyYXBoaWNzLmZpbGxTdHlsZSgweDFjMmM0MiwgMC45Nik7XG4gICAgdGhpcy5yb29tR3JhcGhpY3MuZmlsbFJlY3QoeCArIDIsIHkgKyAyLCB0cyAtIDQsIHRzICogMC4yNCk7XG4gICAgdGhpcy5yb29tR3JhcGhpY3MuZmlsbFJlY3QoeCArIDIsIHkgKyB0cyAqIDAuNzYsIHRzIC0gNCwgdHMgKiAwLjIyKTtcblxuICAgIHRoaXMucm9vbUdyYXBoaWNzLmZpbGxTdHlsZSgweDBiMmE0MiwgMC43Mik7XG4gICAgdGhpcy5yb29tR3JhcGhpY3MuZmlsbFJlY3QoeCArIDYsIHkgKyB0cyAqIDAuMjQsIHRzIC0gMTIsIHRzICogMC41Mik7XG4gICAgdGhpcy5yb29tR3JhcGhpY3MubGluZVN0eWxlKDIsIDB4NjRkOGZmLCAwLjgpO1xuICAgIHRoaXMucm9vbUdyYXBoaWNzLnN0cm9rZVJlY3QoeCArIDYsIHkgKyB0cyAqIDAuMjQsIHRzIC0gMTIsIHRzICogMC41Mik7XG5cbiAgICBjb25zdCBjeCA9IHggKyB0cyAvIDI7XG4gICAgY29uc3QgY3kgPSB5ICsgdHMgLyAyO1xuICAgIHRoaXMuZHJhd1BpcGVBcm1zKGN4LCBjeSwgdHMsIFsxLCAzXSwgdGlsZS5mbHV4LCBmYWxzZSwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RXZhcG9yYXRvclRpbGUoeDogbnVtYmVyLCB5OiBudW1iZXIsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHRzOiBudW1iZXIsIHRpbGU6IFRpbGVSdW50aW1lKTogdm9pZCB7XG4gICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbFN0eWxlKDB4MDkyNzNkLCAwLjkpO1xuICAgIHRoaXMucGlwZUdyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdCh4ICsgNSwgeSArIDUsIHRzIC0gMTAsIHRzIC0gMTAsIDEwKTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweDAwZTVmZiwgMC45KTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgNSwgeSArIDUsIHRzIC0gMTAsIHRzIC0gMTAsIDEwKTtcbiAgICB0aGlzLmRyYXdQaXBlQXJtcyhjeCwgY3ksIHRzLCB0aWxlLm91dFBvcnRzLCAnQ09PTCcsIGZhbHNlLCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb21wcmVzc29yVGlsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY3g6IG51bWJlciwgY3k6IG51bWJlciwgdHM6IG51bWJlciwgdGlsZTogVGlsZVJ1bnRpbWUpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSB0aWxlLmZsdXggPT09ICdIT1QnO1xuICAgIGNvbnN0IHB1bHNlID0gYWN0aXZlID8gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDgpIDogMDtcblxuICAgIHRoaXMuZHJhd1BpcGVBcm1zKGN4LCBjeSwgdHMsIHRpbGUuaW5Qb3J0cywgYWN0aXZlID8gJ0NPT0wnIDogJ05PTkUnLCBmYWxzZSwgZmFsc2UpO1xuICAgIHRoaXMuZHJhd1BpcGVBcm1zKGN4LCBjeSwgdHMsIHRpbGUub3V0UG9ydHMsIGFjdGl2ZSA/ICdIT1QnIDogJ05PTkUnLCBmYWxzZSwgZmFsc2UpO1xuXG4gICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbFN0eWxlKGFjdGl2ZSA/IDB4M2IyMjE0IDogMHgxYTI2MzgsIDAuOTUpO1xuICAgIHRoaXMucGlwZUdyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdCh4ICsgOCwgeSArIDgsIHRzIC0gMTYsIHRzIC0gMTYsIDEwKTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5saW5lU3R5bGUoMi41LCBhY3RpdmUgPyAweGZmYjMwMCA6IDB4NmI4YWE4LCAwLjk1KTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgOCwgeSArIDgsIHRzIC0gMTYsIHRzIC0gMTYsIDEwKTtcblxuICAgIC8vIFNwaW5uaW5nIHJvdG9yIGNvcmVcbiAgICBjb25zdCByID0gdHMgKiAwLjE3O1xuICAgIHRoaXMucGlwZUdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIGFjdGl2ZSA/IDB4ZmZkMTY2IDogMHg2MDdkOTksIDAuOSk7XG4gICAgdGhpcy5waXBlR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGN4LCBjeSAtIHRzICogMC4wNSwgcik7XG4gICAgY29uc3QgYW5nID0gYWN0aXZlID8gdGhpcy5hbmltVGltZSAqIDYgOiAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gYW5nICsgKGkgKiBNYXRoLlBJICogMikgLyAzO1xuICAgICAgdGhpcy5waXBlR3JhcGhpY3MubGluZUJldHdlZW4oXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIHRzICogMC4wNSxcbiAgICAgICAgY3ggKyBNYXRoLmNvcyhhKSAqIHIsXG4gICAgICAgIGN5IC0gdHMgKiAwLjA1ICsgTWF0aC5zaW4oYSkgKiByXG4gICAgICApO1xuICAgIH1cbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICB0aGlzLnBpcGVHcmFwaGljcy5maWxsU3R5bGUoMHhmZmIzMDAsIDAuMTYgKyBwdWxzZSAqIDAuMTQpO1xuICAgICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbENpcmNsZShjeCwgY3kgLSB0cyAqIDAuMDUsIHIgKiAxLjQ1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaW5rVGlsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY3g6IG51bWJlciwgY3k6IG51bWJlciwgdHM6IG51bWJlciwgdGlsZTogVGlsZVJ1bnRpbWUpOiB2b2lkIHtcbiAgICBjb25zdCBob3QgPSB0aWxlLmZsdXggPT09ICdIT1QnO1xuICAgIHRoaXMuZHJhd1BpcGVBcm1zKGN4LCBjeSwgdHMsIHRpbGUuaW5Qb3J0cywgaG90ID8gJ0hPVCcgOiAnTk9ORScsIGZhbHNlLCBmYWxzZSk7XG5cbiAgICB0aGlzLnBpcGVHcmFwaGljcy5maWxsU3R5bGUoaG90ID8gMHg0NTFhMTQgOiAweDE4MjUzNiwgMC45NSk7XG4gICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KHggKyA4LCB5ICsgOCwgdHMgLSAxNiwgdHMgLSAxNiwgMTApO1xuICAgIHRoaXMucGlwZUdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIGhvdCA/IDB4ZmY1NzIyIDogMHg3MDhjYTgsIDAuOTUpO1xuICAgIHRoaXMucGlwZUdyYXBoaWNzLnN0cm9rZVJvdW5kZWRSZWN0KHggKyA4LCB5ICsgOCwgdHMgLSAxNiwgdHMgLSAxNiwgMTApO1xuXG4gICAgLy8gQ29uZGVuc2VyIHJhZGlhdG9yIGZpbnNcbiAgICBjb25zdCBmaW5Db2xvciA9IGhvdCA/IDB4ZmY3MDQzIDogMHg1NjczOTE7XG4gICAgdGhpcy5waXBlR3JhcGhpY3MubGluZVN0eWxlKDMsIGZpbkNvbG9yLCAwLjk1KTtcbiAgICBmb3IgKGxldCBpID0gLTI7IGkgPD0gMjsgaSsrKSB7XG4gICAgICBjb25zdCBmeSA9IGN5IC0gdHMgKiAwLjA2ICsgaSAqICh0cyAqIDAuMDkpO1xuICAgICAgdGhpcy5waXBlR3JhcGhpY3MubGluZUJldHdlZW4oY3ggLSB0cyAqIDAuMjIsIGZ5LCBjeCArIHRzICogMC4yMiwgZnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZyYWdpbGVUaWxlKHg6IG51bWJlciwgeTogbnVtYmVyLCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCB0czogbnVtYmVyLCB0aWxlOiBUaWxlUnVudGltZSk6IHZvaWQge1xuICAgIGNvbnN0IGRhbmdlciA9IHRpbGUuZGFuZ2VyQWN0aXZlICYmICF0aWxlLmhhc1NoaWVsZDtcbiAgICBjb25zdCBwdWxzZSA9IGRhbmdlciA/IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxMCkgOiAwO1xuXG4gICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbFN0eWxlKGRhbmdlciA/IDB4NGExNjE2IDogdGlsZS5oYXNTaGllbGQgPyAweDEyMmIzYSA6IDB4MTYyMjMzLCAwLjkyKTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5maWxsUm91bmRlZFJlY3QoeCArIDcsIHkgKyA3LCB0cyAtIDE0LCB0cyAtIDE0LCA5KTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5saW5lU3R5bGUoXG4gICAgICAyLjUsXG4gICAgICBkYW5nZXIgPyAweGZmM2QwMCA6IHRpbGUuaGFzU2hpZWxkID8gMHhmZmIzMDAgOiAweDRhNzY5ZSxcbiAgICAgIDAuOCArIHB1bHNlICogMC4yXG4gICAgKTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgNywgeSArIDcsIHRzIC0gMTQsIHRzIC0gMTQsIDkpO1xuXG4gICAgLy8gRnJhZ2lsZSB0aGVybW9tZXRlciAvIGNpcmN1aXQgZ2x5cGggaW5zaWRlXG4gICAgdGhpcy5waXBlR3JhcGhpY3MubGluZVN0eWxlKDIsIGRhbmdlciA/IDB4ZmY4YTY1IDogMHg4Y2M4ZmYsIDAuOSk7XG4gICAgdGhpcy5waXBlR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGN4LCBjeSAtIHRzICogMC4wOCwgdHMgKiAwLjE0KTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5maWxsU3R5bGUoZGFuZ2VyID8gMHhmZjNkMDAgOiAweDAwZTVmZiwgMC44NSk7XG4gICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbENpcmNsZShjeCwgY3kgLSB0cyAqIDAuMDgsIHRzICogMC4wNyk7XG5cbiAgICAvLyBUaGVybWFsIGludGVncml0eSBiYXIgYXQgdG9wIG9mIHRpbGVcbiAgICBjb25zdCBiYXJXID0gdHMgLSAyMjtcbiAgICBjb25zdCBiYXJIID0gNjtcbiAgICBjb25zdCBieCA9IHggKyAxMTtcbiAgICBjb25zdCBieSA9IHkgKyAxMTtcbiAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5maWxsU3R5bGUoMHgwODEwMWMsIDAuODUpO1xuICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmZpbGxSZWN0KGJ4LCBieSwgYmFyVywgYmFySCk7XG4gICAgY29uc3QgcmF0aW8gPSB0aWxlLmludGVncml0eSAvIDEwMDtcbiAgICBjb25zdCBiYXJDb2xvciA9IHJhdGlvID4gMC41NSA/IDB4MzhlZjdkIDogcmF0aW8gPiAwLjI4ID8gMHhmZmIzMDAgOiAweGZmM2QwMDtcbiAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5maWxsU3R5bGUoYmFyQ29sb3IsIDAuOTUpO1xuICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmZpbGxSZWN0KGJ4LCBieSwgYmFyVyAqIHJhdGlvLCBiYXJIKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BpcGVUaWxlKHg6IG51bWJlciwgeTogbnVtYmVyLCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCB0czogbnVtYmVyLCB0aWxlOiBUaWxlUnVudGltZSk6IHZvaWQge1xuICAgIC8vIFN1YnRsZSB0aWxlIHBsYXRlXG4gICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbFN0eWxlKDB4MTAxZTMwLCAwLjU1KTtcbiAgICB0aGlzLnBpcGVHcmFwaGljcy5maWxsUm91bmRlZFJlY3QoeCArIDQsIHkgKyA0LCB0cyAtIDgsIHRzIC0gOCwgOCk7XG5cbiAgICBjb25zdCBwb3J0cyA9IGdldFRpbGVQb3J0cyh0aWxlKTtcbiAgICB0aGlzLmRyYXdQaXBlQXJtcyhjeCwgY3ksIHRzLCBwb3J0cywgdGlsZS5mbHV4LCB0aWxlLndlYWtlbmVkICYmICF0aWxlLndlbGRlZCwgdGlsZS53ZWxkZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGlwZUFybXMoXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHRzOiBudW1iZXIsXG4gICAgcG9ydHM6IERpcmVjdGlvbltdLFxuICAgIGZsdXg6ICdOT05FJyB8ICdDT09MJyB8ICdIT1QnLFxuICAgIHdlYWtlbmVkOiBib29sZWFuLFxuICAgIHdlbGRlZDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBvdXRlclcgPSBNYXRoLm1heCgxMiwgdHMgKiAwLjI2KTtcbiAgICBjb25zdCBpbm5lclcgPSBNYXRoLm1heCg2LCB0cyAqIDAuMTMpO1xuICAgIGNvbnN0IGhhbGYgPSB0cyAvIDI7XG5cbiAgICBjb25zdCBjYXNpbmdDb2xvciA9IHdlYWtlbmVkID8gMHg2YjRhMjYgOiB3ZWxkZWQgPyAweDJjNmI2MyA6IDB4MmM0NTYzO1xuICAgIGNvbnN0IGNvcmVDb2xvciA9XG4gICAgICBmbHV4ID09PSAnSE9UJyA/IDB4ZmY1NzIyIDogZmx1eCA9PT0gJ0NPT0wnID8gMHgwMGU1ZmYgOiAweDE2MjYzODtcblxuICAgIC8vIE91dGVyIHBpcGUgY2FzaW5nXG4gICAgdGhpcy5waXBlR3JhcGhpY3MubGluZVN0eWxlKG91dGVyVywgY2FzaW5nQ29sb3IsIDEpO1xuICAgIGZvciAoY29uc3QgZCBvZiBwb3J0cykge1xuICAgICAgdGhpcy5waXBlR3JhcGhpY3MubGluZUJldHdlZW4oY3gsIGN5LCBjeCArIERYW2RdICogaGFsZiwgY3kgKyBEWVtkXSAqIGhhbGYpO1xuICAgIH1cbiAgICB0aGlzLnBpcGVHcmFwaGljcy5maWxsU3R5bGUoY2FzaW5nQ29sb3IsIDEpO1xuICAgIHRoaXMucGlwZUdyYXBoaWNzLmZpbGxDaXJjbGUoY3gsIGN5LCBvdXRlclcgKiAwLjU1KTtcblxuICAgIC8vIElubmVyIGdsb3dpbmcgdGhlcm1hbCBjaGFubmVsXG4gICAgdGhpcy5waXBlR3JhcGhpY3MubGluZVN0eWxlKGlubmVyVywgY29yZUNvbG9yLCBmbHV4ID09PSAnTk9ORScgPyAwLjkgOiAxKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgcG9ydHMpIHtcbiAgICAgIHRoaXMucGlwZUdyYXBoaWNzLmxpbmVCZXR3ZWVuKGN4LCBjeSwgY3ggKyBEWFtkXSAqIGhhbGYsIGN5ICsgRFlbZF0gKiBoYWxmKTtcbiAgICB9XG4gICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbFN0eWxlKGNvcmVDb2xvciwgMSk7XG4gICAgdGhpcy5waXBlR3JhcGhpY3MuZmlsbENpcmNsZShjeCwgY3ksIGlubmVyVyAqIDAuNTgpO1xuXG4gICAgLy8gVmFsdmUgaHViIC8gd2Vha2VuZWQgaGF6YXJkIGNvbGxhciAvIHdlbGQgc2VhbVxuICAgIGlmICh3ZWFrZW5lZCkge1xuICAgICAgdGhpcy5waXBlR3JhcGhpY3MubGluZVN0eWxlKDIuNSwgMHhmZmIzMDAsIDAuOTUpO1xuICAgICAgdGhpcy5waXBlR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgb3V0ZXJXICogMC42Mik7XG4gICAgfSBlbHNlIGlmICh3ZWxkZWQpIHtcbiAgICAgIHRoaXMucGlwZUdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4MzhlZjdkLCAwLjk1KTtcbiAgICAgIHRoaXMucGlwZUdyYXBoaWNzLnN0cm9rZUNpcmNsZShjeCwgY3ksIG91dGVyVyAqIDAuNjIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBpcGVHcmFwaGljcy5maWxsU3R5bGUoMHg0YjZiOGYsIDAuOSk7XG4gICAgICB0aGlzLnBpcGVHcmFwaGljcy5maWxsQ2lyY2xlKGN4LCBjeSwgb3V0ZXJXICogMC4yNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Rmx1eEFycm93cyhjeDogbnVtYmVyLCBjeTogbnVtYmVyLCB0czogbnVtYmVyLCB0aWxlOiBUaWxlUnVudGltZSk6IHZvaWQge1xuICAgIGNvbnN0IGhhbGYgPSB0cyAvIDI7XG4gICAgY29uc3QgY29sb3IgPSB0aWxlLmZsdXggPT09ICdIT1QnID8gMHhmZmQxODAgOiAweGIyZjVmZjtcbiAgICBjb25zdCBwaGFzZSA9ICh0aGlzLmFuaW1UaW1lICogMS40NSkgJSAxO1xuXG4gICAgLy8gRHJhdyBhbmltYXRlZCBkaXJlY3Rpb25hbCBjaGV2cm9ucyBhbG9uZyBlYWNoIG91dGdvaW5nIGFjdGl2ZSBmbG93IGRpcmVjdGlvblxuICAgIGZvciAoY29uc3QgZGlyIG9mIHRpbGUuZmxvd0RpcnMpIHtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMjsgaysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSAocGhhc2UgKyBrICogMC41KSAlIDE7XG4gICAgICAgIGNvbnN0IGF4ID0gY3ggKyBEWFtkaXJdICogKHQgKiBoYWxmKTtcbiAgICAgICAgY29uc3QgYXkgPSBjeSArIERZW2Rpcl0gKiAodCAqIGhhbGYpO1xuICAgICAgICB0aGlzLmRyYXdDaGV2cm9uKGF4LCBheSwgZGlyLCB0cyAqIDAuMDg1LCBjb2xvcik7XG4gICAgICB9XG4gICAgfVxuICAgIC8vIEFsc28gZHJhdyBpbmNvbWluZyBhcnJvdyBwdWxzZSBzbyBmbG93IGZlZWxzIGNvbnRpbnVvdXMgYWNyb3NzIHRpbGUgYm9yZGVyc1xuICAgIGZvciAoY29uc3QgaW5EaXIgb2YgdGlsZS5pbkZsb3dEaXJzKSB7XG4gICAgICBjb25zdCB0cmF2ZWxEaXIgPSAoKGluRGlyICsgMikgJSA0KSBhcyBEaXJlY3Rpb247XG4gICAgICBjb25zdCB0ID0gcGhhc2U7XG4gICAgICBjb25zdCBzdGFydFggPSBjeCArIERYW2luRGlyXSAqIGhhbGY7XG4gICAgICBjb25zdCBzdGFydFkgPSBjeSArIERZW2luRGlyXSAqIGhhbGY7XG4gICAgICBjb25zdCBheCA9IHN0YXJ0WCArIERYW3RyYXZlbERpcl0gKiAodCAqIGhhbGYpO1xuICAgICAgY29uc3QgYXkgPSBzdGFydFkgKyBEWVt0cmF2ZWxEaXJdICogKHQgKiBoYWxmKTtcbiAgICAgIHRoaXMuZHJhd0NoZXZyb24oYXgsIGF5LCB0cmF2ZWxEaXIsIHRzICogMC4wODUsIGNvbG9yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDaGV2cm9uKHg6IG51bWJlciwgeTogbnVtYmVyLCBkaXI6IERpcmVjdGlvbiwgc2l6ZTogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYW5nbGVzID0gWy1NYXRoLlBJIC8gMiwgMCwgTWF0aC5QSSAvIDIsIE1hdGguUEldO1xuICAgIGNvbnN0IGFuZyA9IGFuZ2xlc1tkaXJdO1xuICAgIGNvbnN0IHRpcFggPSB4ICsgTWF0aC5jb3MoYW5nKSAqIHNpemU7XG4gICAgY29uc3QgdGlwWSA9IHkgKyBNYXRoLnNpbihhbmcpICogc2l6ZTtcbiAgICBjb25zdCBsZWZ0WCA9IHggKyBNYXRoLmNvcyhhbmcgKyAyLjQpICogc2l6ZTtcbiAgICBjb25zdCBsZWZ0WSA9IHkgKyBNYXRoLnNpbihhbmcgKyAyLjQpICogc2l6ZTtcbiAgICBjb25zdCByaWdodFggPSB4ICsgTWF0aC5jb3MoYW5nIC0gMi40KSAqIHNpemU7XG4gICAgY29uc3QgcmlnaHRZID0geSArIE1hdGguc2luKGFuZyAtIDIuNCkgKiBzaXplO1xuXG4gICAgdGhpcy5hcnJvd0dyYXBoaWNzLmxpbmVTdHlsZSgyLjQsIGNvbG9yLCAwLjk1KTtcbiAgICB0aGlzLmFycm93R3JhcGhpY3MubGluZUJldHdlZW4obGVmdFgsIGxlZnRZLCB0aXBYLCB0aXBZKTtcbiAgICB0aGlzLmFycm93R3JhcGhpY3MubGluZUJldHdlZW4ocmlnaHRYLCByaWdodFksIHRpcFgsIHRpcFkpO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IExldmVsQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbi8vIERpcmVjdGlvbnM6IDA9TiwgMT1FLCAyPVMsIDM9V1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgY29kZTogJ0NBU0UgMS80JyxcbiAgICB0aXRsZTogJ1RoZSBPcGVuIEZyaWRnZSBQYXJhZG94JyxcbiAgICBzdWJ0aXRsZTogJ1NlYWxlZCBSb29tIFx1MjAxNCBXaHkgYW4gb3BlbiBmcmlkZ2Ugd2FybXMgeW91ciByb29tJyxcbiAgICBtb2RlOiAnU0VBTEVEX0ZSSURHRScsXG4gICAgY29sczogOCxcbiAgICByb3dzOiA1LFxuICAgIHdhbGxDb2w6IC0xLFxuICAgIG91dGRvb3JTaWRlOiAnTk9ORScsXG4gICAgcUNvb2w6IDIwMCxcbiAgICB3b3JrOiAxMDAsXG4gICAgcUhvdDogMzAwLFxuICAgIHN0YXJ0VGVtcDogMjQuMCxcbiAgICB0YXJnZXRUZW1wOiAyNy41LFxuICAgIG91dGRvb3JUZW1wOiAyNC4wLFxuICAgIHNoaWVsZHNBdmFpbGFibGU6IDEsXG4gICAgc3RhcnRDb29sYW50OiAwLFxuICAgIGhpbnQ6ICdSb3RhdGUgdmFsdmVzIHRvIGNvbm5lY3QgRnJpZGdlIFx1MjE5MiBDb21wcmVzc29yIFx1MjE5MiBFeGhhdXN0LiBTaGllbGQgdGhlIGZyYWdpbGUgc2Vuc29yICYgd2VsZCB0aGUgbGVhayB3aXRoIENvb2xhbnQhJyxcbiAgICBmaW5kaW5nVGl0bGU6ICdQYXJhZG94IFByb3ZlbjogTmV0IEhlYXRlciAoKzEwMCBKL3MpJyxcbiAgICBmaW5kaW5nVGV4dDpcbiAgICAgICdFbmVyZ3kgaXMgY29uc2VydmVkISBPcGVuaW5nIHRoZSBmcmlkZ2UgcHVsbHMgMjAwIEovcyBmcm9tIHJvb20gYWlyLCBhZGRzIDEwMCBKL3Mgb2YgZWxlY3RyaWNhbCBjb21wcmVzc29yIHdvcmsgKCtXKSwgYW5kIGR1bXBzIDMwMCBKL3MgcmlnaHQgYmFjayBpbnRvIHRoZSBzYW1lIHNlYWxlZCByb29tLiBOZXQgcm9vbSBoZWF0ID0gKzEwMCBKL3MhJyxcbiAgICB0aWxlczogW1xuICAgICAgeyBjb2w6IDAsIHJvdzogMiwga2luZDogJ0VWQVBPUkFUT1InLCBsYWJlbDogJ09QRU4gRlJJREdFJywgb3V0UG9ydHM6IFsxXSB9LFxuICAgICAgeyBjb2w6IDEsIHJvdzogMiwga2luZDogJ1BJUEVfU1RSQUlHSFQnLCByb3RhdGlvbjogMCB9LCAvLyBuZWVkcyAxIChFLVcpXG4gICAgICB7IGNvbDogMiwgcm93OiAyLCBraW5kOiAnUElQRV9FTEJPVycsIHJvdGF0aW9uOiAyIH0sICAgIC8vIG5lZWRzIDMgKFctTilcbiAgICAgIHsgY29sOiAyLCByb3c6IDEsIGtpbmQ6ICdQSVBFX0VMQk9XJywgcm90YXRpb246IDAgfSwgICAgLy8gbmVlZHMgMSAoRS1TKVxuICAgICAgeyBjb2w6IDMsIHJvdzogMSwga2luZDogJ0NPTVBSRVNTT1InLCBsYWJlbDogJ0NPTVAgKzEwMFcnLCBpblBvcnRzOiBbM10sIG91dFBvcnRzOiBbMV0gfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDEsIGtpbmQ6ICdQSVBFX1NUUkFJR0hUJywgcm90YXRpb246IDAsIHdlYWtlbmVkOiB0cnVlIH0sIC8vIG5lZWRzIDEgKEUtVyksIGxlYWtzIVxuICAgICAgeyBjb2w6IDUsIHJvdzogMSwga2luZDogJ1BJUEVfRUxCT1cnLCByb3RhdGlvbjogMyB9LCAgICAvLyBuZWVkcyAyIChTLVcpXG4gICAgICB7IGNvbDogNSwgcm93OiAyLCBraW5kOiAnUElQRV9TVFJBSUdIVCcsIHJvdGF0aW9uOiAxIH0sIC8vIG5lZWRzIDAgKE4tUylcbiAgICAgIHsgY29sOiA1LCByb3c6IDMsIGtpbmQ6ICdQSVBFX0VMQk9XJywgcm90YXRpb246IDIgfSwgICAgLy8gbmVlZHMgMCAoTi1FKVxuICAgICAgeyBjb2w6IDYsIHJvdzogMywga2luZDogJ1NJTktfSU5ET09SJywgbGFiZWw6ICdCQUNLIENPSUxTJywgaW5Qb3J0czogWzNdIH0sXG4gICAgICAvLyBGcmFnaWxlIHpvbmUgYWRqYWNlbnQgdG8gaG90IHBpcGUgKDQsMSkgYW5kICg1LDIpXG4gICAgICB7IGNvbDogNCwgcm93OiAyLCBraW5kOiAnRlJBR0lMRScsIGxhYmVsOiAnTEFCIFNFTlNPUicgfSxcbiAgICAgIC8vIENvbGxlY3RpYmxlIENvb2xhbnQgY2FuaXN0ZXJzXG4gICAgICB7IGNvbDogMSwgcm93OiAzLCBraW5kOiAnRU1QVFknLCBoYXNDb29sYW50OiB0cnVlIH0sXG4gICAgICB7IGNvbDogNiwgcm93OiAxLCBraW5kOiAnRU1QVFknLCBoYXNDb29sYW50OiB0cnVlIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIGNvZGU6ICdDQVNFIDIvNCcsXG4gICAgdGl0bGU6ICdXaW5kb3cgVmVudGluZyAoQUMgTW9kZSknLFxuICAgIHN1YnRpdGxlOiAnUGxhY2UgY29uZGVuc2VyIGNvaWxzIG91dHNpZGUgdGhlIHdpbmRvdyB0byBjb29sIHRoZSByb29tJyxcbiAgICBtb2RlOiAnQUNfTU9ERScsXG4gICAgY29sczogOCxcbiAgICByb3dzOiA1LFxuICAgIHdhbGxDb2w6IDUsXG4gICAgb3V0ZG9vclNpZGU6ICdSSUdIVCcsXG4gICAgcUNvb2w6IDI1MCxcbiAgICB3b3JrOiAxMDAsXG4gICAgcUhvdDogMzUwLFxuICAgIHN0YXJ0VGVtcDogMzAuMCxcbiAgICB0YXJnZXRUZW1wOiAyMS4wLFxuICAgIG91dGRvb3JUZW1wOiAzMy4wLFxuICAgIHNoaWVsZHNBdmFpbGFibGU6IDIsXG4gICAgc3RhcnRDb29sYW50OiAwLFxuICAgIGhpbnQ6ICdQdW1wIGluZG9vciBoZWF0IHRocm91Z2ggdGhlIFdpbmRvdyBQb3J0IHRvIHRoZSBPdXRkb29yIEV4aGF1c3QuIFNoaWVsZCBib3RoIGluZG9vciBmcmFnaWxlIHpvbmVzICYgd2VsZCB0aGUgbGVha3MhJyxcbiAgICBmaW5kaW5nVGl0bGU6ICdBaXIgQ29uZGl0aW9uZXIgTW9kZSAoLTI1MCBKL3MgSW5kb29ycyknLFxuICAgIGZpbmRpbmdUZXh0OlxuICAgICAgJ1NhbWUgZnJpZGdlIHBoeXNpY3NcdTIwMTRkaWZmZXJlbnQgd2FsbCEgQnkgcm91dGluZyB0aGUgMzUwIEovcyBjb25kZW5zZXIgZXhoYXVzdCBvdXRzaWRlIHRoZSB3aW5kb3csIHRoZSBpbmRvb3Igcm9vbSBsb3NlcyAyNTAgSi9zIGFuZCBjb29scyBkb3duIHRvIDIxLjBcdTAwQjBDIHdoaWxlIHRoZSBvdXRzaWRlIGFpciBhYnNvcmJzIHRoZSB3YXN0ZSBoZWF0LicsXG4gICAgdGlsZXM6IFtcbiAgICAgIC8vIEV4dGVyaW9yIHdhbGwgYXQgY29sIDUgd2l0aCBXaW5kb3cgUG9ydCBhdCAoNSwxKVxuICAgICAgeyBjb2w6IDUsIHJvdzogMCwga2luZDogJ1dBTEwnIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAxLCBraW5kOiAnV0lORE9XX1BPUlQnLCBsYWJlbDogJ1dJTkRPVycgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDIsIGtpbmQ6ICdXQUxMJyB9LFxuICAgICAgeyBjb2w6IDUsIHJvdzogMywga2luZDogJ1dBTEwnIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiA0LCBraW5kOiAnV0FMTCcgfSxcblxuICAgICAgLy8gSW5kb29yIEV2YXBvcmF0b3IgLT4gQ29tcHJlc3NvciAtPiBXaW5kb3dcbiAgICAgIHsgY29sOiAwLCByb3c6IDMsIGtpbmQ6ICdFVkFQT1JBVE9SJywgbGFiZWw6ICdJTkRPT1IgQ09JTCcsIG91dFBvcnRzOiBbMV0gfSxcbiAgICAgIHsgY29sOiAxLCByb3c6IDMsIGtpbmQ6ICdQSVBFX0VMQk9XJywgcm90YXRpb246IDEgfSwgICAgLy8gbmVlZHMgMyAoVy1OKVxuICAgICAgeyBjb2w6IDEsIHJvdzogMiwga2luZDogJ1BJUEVfU1RSQUlHSFQnLCByb3RhdGlvbjogMSB9LCAvLyBuZWVkcyAwIChOLVMpXG4gICAgICB7IGNvbDogMSwgcm93OiAxLCBraW5kOiAnUElQRV9FTEJPVycsIHJvdGF0aW9uOiAzIH0sICAgIC8vIG5lZWRzIDEgKEUtUylcbiAgICAgIHsgY29sOiAyLCByb3c6IDEsIGtpbmQ6ICdDT01QUkVTU09SJywgbGFiZWw6ICdDT01QICsxMDBXJywgaW5Qb3J0czogWzNdLCBvdXRQb3J0czogWzFdIH0sXG4gICAgICB7IGNvbDogMywgcm93OiAxLCBraW5kOiAnUElQRV9TVFJBSUdIVCcsIHJvdGF0aW9uOiAwLCB3ZWFrZW5lZDogdHJ1ZSB9LCAvLyBuZWVkcyAxIChFLVcpXG4gICAgICB7IGNvbDogNCwgcm93OiAxLCBraW5kOiAnUElQRV9TVFJBSUdIVCcsIHJvdGF0aW9uOiAwIH0sIC8vIG5lZWRzIDEgKEUtVylcblxuICAgICAgLy8gT3V0ZG9vciBXaW5kb3cgLT4gRXhoYXVzdFxuICAgICAgeyBjb2w6IDYsIHJvdzogMSwga2luZDogJ1BJUEVfRUxCT1cnLCByb3RhdGlvbjogMCB9LCAgICAvLyBuZWVkcyAyIChTLVcpXG4gICAgICB7IGNvbDogNiwgcm93OiAyLCBraW5kOiAnUElQRV9TVFJBSUdIVCcsIHJvdGF0aW9uOiAxLCB3ZWFrZW5lZDogdHJ1ZSB9LCAvLyBuZWVkcyAwIChOLVMpXG4gICAgICB7IGNvbDogNiwgcm93OiAzLCBraW5kOiAnUElQRV9FTEJPVycsIHJvdGF0aW9uOiAzIH0sICAgIC8vIG5lZWRzIDAgKE4tRSlcbiAgICAgIHsgY29sOiA3LCByb3c6IDMsIGtpbmQ6ICdTSU5LX09VVERPT1InLCBsYWJlbDogJ09VVERPT1IgVkVOVCcsIGluUG9ydHM6IFszXSB9LFxuXG4gICAgICAvLyBGcmFnaWxlIFpvbmVzXG4gICAgICB7IGNvbDogMywgcm93OiAyLCBraW5kOiAnRlJBR0lMRScsIGxhYmVsOiAnTUlDUk9TQ09QRScgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDIsIGtpbmQ6ICdGUkFHSUxFJywgbGFiZWw6ICdHTEFTUyBQUk9CRScgfSxcblxuICAgICAgLy8gQ29vbGFudCBDYW5pc3RlcnNcbiAgICAgIHsgY29sOiAyLCByb3c6IDMsIGtpbmQ6ICdFTVBUWScsIGhhc0Nvb2xhbnQ6IHRydWUgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDMsIGtpbmQ6ICdFTVBUWScsIGhhc0Nvb2xhbnQ6IHRydWUgfSxcbiAgICAgIHsgY29sOiA3LCByb3c6IDEsIGtpbmQ6ICdFTVBUWScsIGhhc0Nvb2xhbnQ6IHRydWUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ0NBU0UgMy80JyxcbiAgICB0aXRsZTogJ1dpbnRlciBIZWF0IFB1bXAgTW9kZScsXG4gICAgc3VidGl0bGU6ICdSZXZlcnNlIHRoZSBsb29wOiBwdWxsIGhlYXQgZnJvbSBjb2xkIHdpbnRlciBhaXIgaW50byB0aGUgaG91c2UnLFxuICAgIG1vZGU6ICdIRUFUX1BVTVAnLFxuICAgIGNvbHM6IDgsXG4gICAgcm93czogNSxcbiAgICB3YWxsQ29sOiAyLFxuICAgIG91dGRvb3JTaWRlOiAnTEVGVCcsXG4gICAgcUNvb2w6IDI1MCxcbiAgICB3b3JrOiAxMDAsXG4gICAgcUhvdDogMzUwLFxuICAgIHN0YXJ0VGVtcDogMTQuMCxcbiAgICB0YXJnZXRUZW1wOiAyMi4wLFxuICAgIG91dGRvb3JUZW1wOiAtNS4wLFxuICAgIHNoaWVsZHNBdmFpbGFibGU6IDIsXG4gICAgc3RhcnRDb29sYW50OiAwLFxuICAgIGhpbnQ6ICdFdmVuIC01XHUwMEIwQyB3aW50ZXIgYWlyIGhvbGRzIHRoZXJtYWwgZW5lcmd5ISBQdWxsIGFtYmllbnQgaGVhdCBpbnNpZGUgdGhyb3VnaCB0aGUgd2luZG93IHRvIGRlbGl2ZXIgMzUwIEovcyBvZiBoZWF0aW5nLicsXG4gICAgZmluZGluZ1RpdGxlOiAnSGVhdCBQdW1wIEVmZmljaWVuY3k6IENPUCAzLjVcdTAwRDcgKDM1MCUgT3V0cHV0ISknLFxuICAgIGZpbmRpbmdUZXh0OlxuICAgICAgJ0Egd2ludGVyIGhlYXQgcHVtcCBydW5zIGFuIGFpciBjb25kaXRpb25lciBpbiByZXZlcnNlISBCeSBtb3ZpbmcgMjUwIEovcyBmcm9tIGNvbGQgb3V0ZG9vciBhaXIgcGx1cyAxMDAgSi9zIG9mIGVsZWN0cmljaXR5LCBpdCBkZWxpdmVycyAzNTAgSi9zIG9mIGNvenkgaGVhdCBpbmRvb3JzXHUyMDE0My41XHUwMEQ3IG1vcmUgZWZmaWNpZW50IHRoYW4gYW4gZWxlY3RyaWMgc3BhY2UgaGVhdGVyIScsXG4gICAgdGlsZXM6IFtcbiAgICAgIC8vIEV4dGVyaW9yIHdhbGwgYXQgY29sIDIgd2l0aCBXaW5kb3cgUG9ydCBhdCAoMiwyKVxuICAgICAgeyBjb2w6IDIsIHJvdzogMCwga2luZDogJ1dBTEwnIH0sXG4gICAgICB7IGNvbDogMiwgcm93OiAxLCBraW5kOiAnV0FMTCcgfSxcbiAgICAgIHsgY29sOiAyLCByb3c6IDIsIGtpbmQ6ICdXSU5ET1dfUE9SVCcsIGxhYmVsOiAnV0lORE9XJyB9LFxuICAgICAgeyBjb2w6IDIsIHJvdzogMywga2luZDogJ1dBTEwnIH0sXG4gICAgICB7IGNvbDogMiwgcm93OiA0LCBraW5kOiAnV0FMTCcgfSxcblxuICAgICAgLy8gT3V0ZG9vciBFdmFwb3JhdG9yICgtNVx1MDBCMEMgd2ludGVyIGFpciBzdGlsbCBoYXMgaGVhdCEpXG4gICAgICB7IGNvbDogMCwgcm93OiAxLCBraW5kOiAnRVZBUE9SQVRPUicsIGxhYmVsOiAnV0lOVEVSIENPSUwnLCBvdXRQb3J0czogWzFdIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiAxLCBraW5kOiAnUElQRV9FTEJPVycsIHJvdGF0aW9uOiAwIH0sIC8vIG5lZWRzIDIgKFMtVylcbiAgICAgIHsgY29sOiAxLCByb3c6IDIsIGtpbmQ6ICdQSVBFX0VMQk9XJywgcm90YXRpb246IDMgfSwgLy8gbmVlZHMgMCAoTi1FKVxuXG4gICAgICAvLyBJbmRvb3IgQ29tcHJlc3NvciAtPiBSYWRpYXRvclxuICAgICAgeyBjb2w6IDMsIHJvdzogMiwga2luZDogJ0NPTVBSRVNTT1InLCBsYWJlbDogJ0NPTVAgKzEwMFcnLCBpblBvcnRzOiBbM10sIG91dFBvcnRzOiBbMV0gfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDIsIGtpbmQ6ICdQSVBFX0VMQk9XJywgcm90YXRpb246IDEgfSwgLy8gbmVlZHMgMyAoVy1OKVxuICAgICAgeyBjb2w6IDQsIHJvdzogMSwga2luZDogJ1BJUEVfRUxCT1cnLCByb3RhdGlvbjogMiwgd2Vha2VuZWQ6IHRydWUgfSwgLy8gbmVlZHMgMSAoRS1TKVxuICAgICAgeyBjb2w6IDUsIHJvdzogMSwga2luZDogJ1BJUEVfU1RSQUlHSFQnLCByb3RhdGlvbjogMCB9LCAvLyBuZWVkcyAxIChFLVcpXG4gICAgICB7IGNvbDogNiwgcm93OiAxLCBraW5kOiAnUElQRV9FTEJPVycsIHJvdGF0aW9uOiAzLCB3ZWFrZW5lZDogdHJ1ZSB9LCAvLyBuZWVkcyAyIChTLVcpXG4gICAgICB7IGNvbDogNiwgcm93OiAyLCBraW5kOiAnUElQRV9TVFJBSUdIVCcsIHJvdGF0aW9uOiAxIH0sIC8vIG5lZWRzIDAgKE4tUylcbiAgICAgIHsgY29sOiA2LCByb3c6IDMsIGtpbmQ6ICdQSVBFX0VMQk9XJywgcm90YXRpb246IDIgfSwgLy8gbmVlZHMgMCAoTi1FKVxuICAgICAgeyBjb2w6IDcsIHJvdzogMywga2luZDogJ1NJTktfSU5ET09SJywgbGFiZWw6ICdSQURJQVRPUicsIGluUG9ydHM6IFszXSB9LFxuXG4gICAgICAvLyBGcmFnaWxlIFpvbmVzXG4gICAgICB7IGNvbDogNSwgcm93OiAyLCBraW5kOiAnRlJBR0lMRScsIGxhYmVsOiAnVEhFUk1PR1JBUEgnIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAwLCBraW5kOiAnRlJBR0lMRScsIGxhYmVsOiAnU01PS0UgTk9ERScgfSxcblxuICAgICAgLy8gQ29vbGFudCBDYW5pc3RlcnNcbiAgICAgIHsgY29sOiAwLCByb3c6IDMsIGtpbmQ6ICdFTVBUWScsIGhhc0Nvb2xhbnQ6IHRydWUgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDMsIGtpbmQ6ICdFTVBUWScsIGhhc0Nvb2xhbnQ6IHRydWUgfSxcbiAgICAgIHsgY29sOiA3LCByb3c6IDEsIGtpbmQ6ICdFTVBUWScsIGhhc0Nvb2xhbnQ6IHRydWUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ0NBU0UgNC80JyxcbiAgICB0aXRsZTogJ0R1YWwtVmVudCBUaGVybWFsIENyaXNpcycsXG4gICAgc3VidGl0bGU6ICdNYXN0ZXIgQ2FzZSBcdTIwMTQgU3BsaXQgNTUwIEovcyBleGhhdXN0IGFjcm9zcyB0d28gZXh0ZXJpb3Igd2luZG93IHZlbnRzJyxcbiAgICBtb2RlOiAnQUNfTU9ERScsXG4gICAgY29sczogOCxcbiAgICByb3dzOiA1LFxuICAgIHdhbGxDb2w6IDUsXG4gICAgb3V0ZG9vclNpZGU6ICdSSUdIVCcsXG4gICAgcUNvb2w6IDQwMCxcbiAgICB3b3JrOiAxNTAsXG4gICAgcUhvdDogNTUwLFxuICAgIHN0YXJ0VGVtcDogMzQuMCxcbiAgICB0YXJnZXRUZW1wOiAyMC4wLFxuICAgIG91dGRvb3JUZW1wOiAzNi4wLFxuICAgIHNoaWVsZHNBdmFpbGFibGU6IDMsXG4gICAgc3RhcnRDb29sYW50OiAxLFxuICAgIGhpbnQ6ICdSb3RhdGUgdGhlIFQtVmFsdmUgdG8gc3BsaXQgaG90IGV4aGF1c3QgdGhyb3VnaCBCT1RIIHdpbmRvdyBwb3J0cy4gRGVwbG95IDMgU2hpZWxkcyAmIHdlbGQgdGhlIHByZXNzdXJpemVkIGxlYWtzIScsXG4gICAgZmluZGluZ1RpdGxlOiAnTWFzdGVyIFRoZXJtb2R5bmFtaWNzIERldGVjdGl2ZSEnLFxuICAgIGZpbmRpbmdUZXh0OlxuICAgICAgJ0FsbCA0IHRoZXJtYWwgY2FzZXMgc29sdmVkISBXaGV0aGVyIGNvb2xpbmcgYSBoZWF0d2F2ZSBsYWIgb3Igd2FybWluZyBhIHdpbnRlciBob21lLCBoZWF0IGlzIG5ldmVyIGRlc3Ryb3llZFx1MjAxNG9ubHkgbW92ZWQgYWNyb3NzIGJvdW5kYXJpZXMgd2l0aCBjb21wcmVzc29yIHdvcmsgYWRkZWQuJyxcbiAgICB0aWxlczogW1xuICAgICAgLy8gRXh0ZXJpb3Igd2FsbCBhdCBjb2wgNSB3aXRoIFRXTyB3aW5kb3cgcG9ydHMgYXQgKDUsMSkgYW5kICg1LDMpXG4gICAgICB7IGNvbDogNSwgcm93OiAwLCBraW5kOiAnV0FMTCcgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDEsIGtpbmQ6ICdXSU5ET1dfUE9SVCcsIGxhYmVsOiAnVkVOVCBBJyB9LFxuICAgICAgeyBjb2w6IDUsIHJvdzogMiwga2luZDogJ1dBTEwnIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAzLCBraW5kOiAnV0lORE9XX1BPUlQnLCBsYWJlbDogJ1ZFTlQgQicgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDQsIGtpbmQ6ICdXQUxMJyB9LFxuXG4gICAgICAvLyBNYWluIHRydW5rXG4gICAgICB7IGNvbDogMCwgcm93OiAyLCBraW5kOiAnRVZBUE9SQVRPUicsIGxhYmVsOiAnQ1JZTyBDT1JFJywgb3V0UG9ydHM6IFsxXSB9LFxuICAgICAgeyBjb2w6IDEsIHJvdzogMiwga2luZDogJ1BJUEVfU1RSQUlHSFQnLCByb3RhdGlvbjogMCB9LCAvLyBuZWVkcyAxIChFLVcpXG4gICAgICB7IGNvbDogMiwgcm93OiAyLCBraW5kOiAnQ09NUFJFU1NPUicsIGxhYmVsOiAnQ09NUCArMTUwVycsIGluUG9ydHM6IFszXSwgb3V0UG9ydHM6IFsxXSB9LFxuICAgICAgeyBjb2w6IDMsIHJvdzogMiwga2luZDogJ1BJUEVfU1RSQUlHSFQnLCByb3RhdGlvbjogMCwgd2Vha2VuZWQ6IHRydWUgfSwgLy8gbmVlZHMgMSAoRS1XKVxuICAgICAgeyBjb2w6IDQsIHJvdzogMiwga2luZDogJ1BJUEVfVEVFJywgcm90YXRpb246IDAgfSwgLy8gbmVlZHMgMiAoUyxXLE4pXG5cbiAgICAgIC8vIFRvcCBCcmFuY2hcbiAgICAgIHsgY29sOiA0LCByb3c6IDEsIGtpbmQ6ICdQSVBFX0VMQk9XJywgcm90YXRpb246IDMgfSwgLy8gbmVlZHMgMSAoRS1TKVxuICAgICAgeyBjb2w6IDYsIHJvdzogMSwga2luZDogJ1BJUEVfU1RSQUlHSFQnLCByb3RhdGlvbjogMCwgd2Vha2VuZWQ6IHRydWUgfSwgLy8gbmVlZHMgMSAoRS1XKVxuICAgICAgeyBjb2w6IDcsIHJvdzogMSwga2luZDogJ1NJTktfT1VURE9PUicsIGxhYmVsOiAnRVhIQVVTVCBBJywgaW5Qb3J0czogWzNdIH0sXG5cbiAgICAgIC8vIEJvdHRvbSBCcmFuY2hcbiAgICAgIHsgY29sOiA0LCByb3c6IDMsIGtpbmQ6ICdQSVBFX0VMQk9XJywgcm90YXRpb246IDIgfSwgLy8gbmVlZHMgMCAoTi1FKVxuICAgICAgeyBjb2w6IDYsIHJvdzogMywga2luZDogJ1BJUEVfU1RSQUlHSFQnLCByb3RhdGlvbjogMCB9LCAvLyBuZWVkcyAxIChFLVcpXG4gICAgICB7IGNvbDogNywgcm93OiAzLCBraW5kOiAnU0lOS19PVVRET09SJywgbGFiZWw6ICdFWEhBVVNUIEInLCBpblBvcnRzOiBbM10gfSxcblxuICAgICAgLy8gMyBGcmFnaWxlIFpvbmVzXG4gICAgICB7IGNvbDogMywgcm93OiAxLCBraW5kOiAnRlJBR0lMRScsIGxhYmVsOiAnQ1JZTyBWSUFMUycgfSxcbiAgICAgIHsgY29sOiAzLCByb3c6IDMsIGtpbmQ6ICdGUkFHSUxFJywgbGFiZWw6ICdTRVJWRVIgUkFDSycgfSxcbiAgICAgIHsgY29sOiA2LCByb3c6IDIsIGtpbmQ6ICdGUkFHSUxFJywgbGFiZWw6ICdEUk9ORSBCQVknIH0sXG5cbiAgICAgIC8vIENvb2xhbnQgQ2FuaXN0ZXJzXG4gICAgICB7IGNvbDogMSwgcm93OiAxLCBraW5kOiAnRU1QVFknLCBoYXNDb29sYW50OiB0cnVlIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiAzLCBraW5kOiAnRU1QVFknLCBoYXNDb29sYW50OiB0cnVlIH0sXG4gICAgICB7IGNvbDogNywgcm93OiAyLCBraW5kOiAnRU1QVFknLCBoYXNDb29sYW50OiB0cnVlIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgRGlyZWN0aW9uLCBMZXZlbENvbmZpZywgU2ltU3RhdGUsIFRpbGVSdW50aW1lLCBUb29sTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBEWCA9IFswLCAxLCAwLCAtMV07XG5jb25zdCBEWSA9IFstMSwgMCwgMSwgMF07XG5cbmV4cG9ydCBmdW5jdGlvbiBvcHBvc2l0ZURpcihkOiBEaXJlY3Rpb24pOiBEaXJlY3Rpb24ge1xuICByZXR1cm4gKChkICsgMikgJSA0KSBhcyBEaXJlY3Rpb247XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByb3RhdGVEaXIoZDogRGlyZWN0aW9uLCBzdGVwczogbnVtYmVyKTogRGlyZWN0aW9uIHtcbiAgcmV0dXJuICgoZCArIHN0ZXBzKSAlIDQpIGFzIERpcmVjdGlvbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRpbGVQb3J0cyh0aWxlOiBUaWxlUnVudGltZSk6IERpcmVjdGlvbltdIHtcbiAgc3dpdGNoICh0aWxlLmtpbmQpIHtcbiAgICBjYXNlICdQSVBFX1NUUkFJR0hUJzpcbiAgICAgIHJldHVybiBbcm90YXRlRGlyKDAsIHRpbGUucm90YXRpb24pLCByb3RhdGVEaXIoMiwgdGlsZS5yb3RhdGlvbildO1xuICAgIGNhc2UgJ1BJUEVfRUxCT1cnOlxuICAgICAgcmV0dXJuIFtyb3RhdGVEaXIoMCwgdGlsZS5yb3RhdGlvbiksIHJvdGF0ZURpcigxLCB0aWxlLnJvdGF0aW9uKV07XG4gICAgY2FzZSAnUElQRV9URUUnOlxuICAgICAgcmV0dXJuIFtcbiAgICAgICAgcm90YXRlRGlyKDAsIHRpbGUucm90YXRpb24pLFxuICAgICAgICByb3RhdGVEaXIoMSwgdGlsZS5yb3RhdGlvbiksXG4gICAgICAgIHJvdGF0ZURpcigyLCB0aWxlLnJvdGF0aW9uKSxcbiAgICAgIF07XG4gICAgY2FzZSAnUElQRV9DUk9TUyc6XG4gICAgICByZXR1cm4gWzAsIDEsIDIsIDNdO1xuICAgIGNhc2UgJ1dJTkRPV19QT1JUJzpcbiAgICAgIHJldHVybiBbMSwgM107XG4gICAgY2FzZSAnRVZBUE9SQVRPUic6XG4gICAgICByZXR1cm4gdGlsZS5vdXRQb3J0cztcbiAgICBjYXNlICdDT01QUkVTU09SJzpcbiAgICAgIHJldHVybiBbLi4udGlsZS5pblBvcnRzLCAuLi50aWxlLm91dFBvcnRzXTtcbiAgICBjYXNlICdTSU5LX0lORE9PUic6XG4gICAgY2FzZSAnU0lOS19PVVRET09SJzpcbiAgICAgIHJldHVybiB0aWxlLmluUG9ydHM7XG4gICAgZGVmYXVsdDpcbiAgICAgIHJldHVybiBbXTtcbiAgfVxufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50Q2FsbGJhY2tzIHtcbiAgb25MZWFrUnVwdHVyZT86IChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTGV2ZWxDb21wbGV0ZT86ICgpID0+IHZvaWQ7XG4gIG9uT3ZlcmhlYXRGYWlsPzogKGxhYmVsOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBUaGVybW9TaW11bGF0aW9uIHtcbiAgcHVibGljIGxldmVsOiBMZXZlbENvbmZpZztcbiAgcHVibGljIGxldmVsSW5kZXg6IG51bWJlcjtcbiAgcHVibGljIGdyaWQ6IFRpbGVSdW50aW1lW11bXSA9IFtdO1xuICBwdWJsaWMgc3RhdGU6IFNpbVN0YXRlO1xuICBwdWJsaWMgY2FsbGJhY2tzOiBTaW1FdmVudENhbGxiYWNrcztcbiAgcHVibGljIG92ZXJoZWF0UmVhc29uID0gJyc7XG4gIHB1YmxpYyB0b3RhbFdlbGRzID0gMDtcblxuICBjb25zdHJ1Y3RvcihsZXZlbDogTGV2ZWxDb25maWcsIGxldmVsSW5kZXg6IG51bWJlciwgc2NvcmU6IG51bWJlciwgY2FsbGJhY2tzOiBTaW1FdmVudENhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5sZXZlbCA9IGxldmVsO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IGxldmVsSW5kZXg7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3BsYXlpbmcnLFxuICAgICAgbGV2ZWxJbmRleCxcbiAgICAgIGxldmVsSWQ6IGxldmVsLmlkLFxuICAgICAgc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHJvb21UZW1wOiBsZXZlbC5zdGFydFRlbXAsXG4gICAgICB0YXJnZXRUZW1wOiBsZXZlbC50YXJnZXRUZW1wLFxuICAgICAgcUNvb2xBY3RpdmU6IDAsXG4gICAgICB3b3JrQWN0aXZlOiAwLFxuICAgICAgcUhvdEFjdGl2ZTogMCxcbiAgICAgIG5ldEluZG9vckhlYXQ6IDAsXG4gICAgICBzdGFiaWxpemVQY3Q6IDAsXG4gICAgICBjaXJjdWl0Q29ubmVjdGVkOiBmYWxzZSxcbiAgICAgIGFjdGl2ZUxlYWtzOiAwLFxuICAgICAgY29vbGFudENvdW50OiBsZXZlbC5zdGFydENvb2xhbnQsXG4gICAgICBzaGllbGRzTGVmdDogbGV2ZWwuc2hpZWxkc0F2YWlsYWJsZSxcbiAgICAgIHRvb2w6ICdST1RBVEUnLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIHRvb2w6ICdST1RBVEUnIH0sXG4gICAgfTtcbiAgICB0aGlzLmJ1aWxkR3JpZCgpO1xuICAgIHRoaXMucmVjb21wdXRlRmx1eCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdyaWQoKTogdm9pZCB7XG4gICAgdGhpcy5ncmlkID0gW107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLmxldmVsLnJvd3M7IHIrKykge1xuICAgICAgY29uc3Qgcm93OiBUaWxlUnVudGltZVtdID0gW107XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMubGV2ZWwuY29sczsgYysrKSB7XG4gICAgICAgIHJvdy5wdXNoKHtcbiAgICAgICAgICBjb2w6IGMsXG4gICAgICAgICAgcm93OiByLFxuICAgICAgICAgIGtpbmQ6ICdFTVBUWScsXG4gICAgICAgICAgcm90YXRpb246IDAsXG4gICAgICAgICAgbGFiZWw6ICcnLFxuICAgICAgICAgIGluUG9ydHM6IFtdLFxuICAgICAgICAgIG91dFBvcnRzOiBbXSxcbiAgICAgICAgICByb3RhdGFibGU6IGZhbHNlLFxuICAgICAgICAgIHdlYWtlbmVkOiBmYWxzZSxcbiAgICAgICAgICBsZWFraW5nOiBmYWxzZSxcbiAgICAgICAgICBsZWFrVGltZXI6IDAsXG4gICAgICAgICAgd2VsZGVkOiBmYWxzZSxcbiAgICAgICAgICBoYXNDb29sYW50OiBmYWxzZSxcbiAgICAgICAgICBoYXNTaGllbGQ6IGZhbHNlLFxuICAgICAgICAgIGludGVncml0eTogMTAwLFxuICAgICAgICAgIGRhbmdlckFjdGl2ZTogZmFsc2UsXG4gICAgICAgICAgZmx1eDogJ05PTkUnLFxuICAgICAgICAgIGZsb3dEaXJzOiBbXSxcbiAgICAgICAgICBpbkZsb3dEaXJzOiBbXSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmdyaWQucHVzaChyb3cpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYnAgb2YgdGhpcy5sZXZlbC50aWxlcykge1xuICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFticC5yb3ddPy5bYnAuY29sXTtcbiAgICAgIGlmICghdCkgY29udGludWU7XG4gICAgICB0LmtpbmQgPSBicC5raW5kO1xuICAgICAgdC5yb3RhdGlvbiA9IGJwLnJvdGF0aW9uID8/IDA7XG4gICAgICB0LmxhYmVsID0gYnAubGFiZWwgPz8gJyc7XG4gICAgICB0LmluUG9ydHMgPSBicC5pblBvcnRzID8gWy4uLmJwLmluUG9ydHNdIDogW107XG4gICAgICB0Lm91dFBvcnRzID0gYnAub3V0UG9ydHMgPyBbLi4uYnAub3V0UG9ydHNdIDogW107XG4gICAgICB0LnJvdGF0YWJsZSA9XG4gICAgICAgIGJwLmtpbmQgPT09ICdQSVBFX1NUUkFJR0hUJyB8fFxuICAgICAgICBicC5raW5kID09PSAnUElQRV9FTEJPVycgfHxcbiAgICAgICAgYnAua2luZCA9PT0gJ1BJUEVfVEVFJyB8fFxuICAgICAgICBicC5raW5kID09PSAnUElQRV9DUk9TUyc7XG4gICAgICB0LndlYWtlbmVkID0gQm9vbGVhbihicC53ZWFrZW5lZCk7XG4gICAgICB0Lmhhc0Nvb2xhbnQgPSBCb29sZWFuKGJwLmhhc0Nvb2xhbnQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRUaWxlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IFRpbGVSdW50aW1lIHwgbnVsbCB7XG4gICAgaWYgKHJvdyA8IDAgfHwgcm93ID49IHRoaXMubGV2ZWwucm93cyB8fCBjb2wgPCAwIHx8IGNvbCA+PSB0aGlzLmxldmVsLmNvbHMpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB0aGlzLmdyaWRbcm93XVtjb2xdO1xuICB9XG5cbiAgcHVibGljIHNldFRvb2wodG9vbDogVG9vbE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnRvb2wgPSB0b29sO1xuICAgIHRoaXMuc3RhdGUucGxheWVyLnRvb2wgPSB0b29sO1xuICB9XG5cbiAgcHVibGljIHJvdGF0ZVRpbGUoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ2V0VGlsZShjb2wsIHJvdyk7XG4gICAgaWYgKCF0aWxlIHx8ICF0aWxlLnJvdGF0YWJsZSkgcmV0dXJuIGZhbHNlO1xuICAgIHRpbGUucm90YXRpb24gPSAodGlsZS5yb3RhdGlvbiArIDEpICUgNDtcbiAgICB0aGlzLnJlY29tcHV0ZUZsdXgoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjb2xsZWN0Q29vbGFudChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5nZXRUaWxlKGNvbCwgcm93KTtcbiAgICBpZiAoIXRpbGUgfHwgIXRpbGUuaGFzQ29vbGFudCkgcmV0dXJuIGZhbHNlO1xuICAgIHRpbGUuaGFzQ29vbGFudCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuY29vbGFudENvdW50ICs9IDE7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSArPSA3NTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVTaGllbGQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogJ3BsYWNlZCcgfCAncmVtb3ZlZCcgfCAnbm9uZScge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdldFRpbGUoY29sLCByb3cpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuICdub25lJztcbiAgICBpZiAodGlsZS5oYXNTaGllbGQpIHtcbiAgICAgIHRpbGUuaGFzU2hpZWxkID0gZmFsc2U7XG4gICAgICB0aGlzLnN0YXRlLnNoaWVsZHNMZWZ0ICs9IDE7XG4gICAgICB0aGlzLnJlY29tcHV0ZUZsdXgoKTtcbiAgICAgIHJldHVybiAncmVtb3ZlZCc7XG4gICAgfVxuICAgIC8vIFNoaWVsZHMgY2FuIGJlIGRlcGxveWVkIG9udG8gRlJBR0lMRSB6b25lcyAoaW5zdWxhdGluZyB0aGVtKSBvciBFTVBUWSB0aWxlcyAodGhlcm1hbCBiYXJyaWVyKVxuICAgIGlmICgodGlsZS5raW5kID09PSAnRlJBR0lMRScgfHwgdGlsZS5raW5kID09PSAnRU1QVFknKSAmJiAhdGlsZS5oYXNDb29sYW50ICYmIHRoaXMuc3RhdGUuc2hpZWxkc0xlZnQgPiAwKSB7XG4gICAgICB0aWxlLmhhc1NoaWVsZCA9IHRydWU7XG4gICAgICB0aGlzLnN0YXRlLnNoaWVsZHNMZWZ0IC09IDE7XG4gICAgICB0aGlzLnJlY29tcHV0ZUZsdXgoKTtcbiAgICAgIHJldHVybiAncGxhY2VkJztcbiAgICB9XG4gICAgcmV0dXJuICdub25lJztcbiAgfVxuXG4gIHB1YmxpYyB3ZWxkVGlsZShjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiAnd2VsZGVkJyB8ICdub19jb29sYW50JyB8ICdpbnZhbGlkJyB7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ2V0VGlsZShjb2wsIHJvdyk7XG4gICAgaWYgKCF0aWxlIHx8ICF0aWxlLndlYWtlbmVkIHx8IHRpbGUud2VsZGVkKSByZXR1cm4gJ2ludmFsaWQnO1xuICAgIGlmICh0aGlzLnN0YXRlLmNvb2xhbnRDb3VudCA8PSAwKSByZXR1cm4gJ25vX2Nvb2xhbnQnO1xuICAgIHRoaXMuc3RhdGUuY29vbGFudENvdW50IC09IDE7XG4gICAgdGlsZS53ZWxkZWQgPSB0cnVlO1xuICAgIHRpbGUubGVha2luZyA9IGZhbHNlO1xuICAgIHRpbGUubGVha1RpbWVyID0gMDtcbiAgICB0aGlzLnRvdGFsV2VsZHMgKz0gMTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDE1MDtcbiAgICB0aGlzLnJlY29tcHV0ZUZsdXgoKTtcbiAgICByZXR1cm4gJ3dlbGRlZCc7XG4gIH1cblxuICBwdWJsaWMgcmVjb21wdXRlRmx1eCgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMubGV2ZWwucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMubGV2ZWwuY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIHQuZmx1eCA9ICdOT05FJztcbiAgICAgICAgdC5mbG93RGlycyA9IFtdO1xuICAgICAgICB0LmluRmxvd0RpcnMgPSBbXTtcbiAgICAgICAgdC5kYW5nZXJBY3RpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBwb3dlcmVkQ29tcHJlc3NvcnMgPSBuZXcgU2V0PFRpbGVSdW50aW1lPigpO1xuICAgIGNvbnN0IGNvb2xRdWV1ZTogVGlsZVJ1bnRpbWVbXSA9IFtdO1xuXG4gICAgLy8gMS4gU2VlZCBDT09MIGZsdXggZnJvbSBFVkFQT1JBVE9Sc1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5sZXZlbC5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5sZXZlbC5jb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHQua2luZCA9PT0gJ0VWQVBPUkFUT1InKSB7XG4gICAgICAgICAgdC5mbHV4ID0gJ0NPT0wnO1xuICAgICAgICAgIGNvb2xRdWV1ZS5wdXNoKHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgd2hpbGUgKGNvb2xRdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjdXIgPSBjb29sUXVldWUuc2hpZnQoKSE7XG4gICAgICBjb25zdCBvdXREaXJzID0gY3VyLmtpbmQgPT09ICdFVkFQT1JBVE9SJyA/IGN1ci5vdXRQb3J0cyA6IGdldFRpbGVQb3J0cyhjdXIpO1xuICAgICAgZm9yIChjb25zdCBkaXIgb2Ygb3V0RGlycykge1xuICAgICAgICBjb25zdCBuZXh0ID0gdGhpcy5nZXRUaWxlKGN1ci5jb2wgKyBEWFtkaXJdLCBjdXIucm93ICsgRFlbZGlyXSk7XG4gICAgICAgIGlmICghbmV4dCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IG9wcCA9IG9wcG9zaXRlRGlyKGRpcik7XG4gICAgICAgIGlmIChuZXh0LmtpbmQgPT09ICdDT01QUkVTU09SJykge1xuICAgICAgICAgIGlmIChuZXh0LmluUG9ydHMuaW5jbHVkZXMob3BwKSkge1xuICAgICAgICAgICAgcG93ZXJlZENvbXByZXNzb3JzLmFkZChuZXh0KTtcbiAgICAgICAgICAgIGlmICghY3VyLmZsb3dEaXJzLmluY2x1ZGVzKGRpcikpIGN1ci5mbG93RGlycy5wdXNoKGRpcik7XG4gICAgICAgICAgICBpZiAoIW5leHQuaW5GbG93RGlycy5pbmNsdWRlcyhvcHApKSBuZXh0LmluRmxvd0RpcnMucHVzaChvcHApO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoXG4gICAgICAgICAgbmV4dC5raW5kID09PSAnUElQRV9TVFJBSUdIVCcgfHxcbiAgICAgICAgICBuZXh0LmtpbmQgPT09ICdQSVBFX0VMQk9XJyB8fFxuICAgICAgICAgIG5leHQua2luZCA9PT0gJ1BJUEVfVEVFJyB8fFxuICAgICAgICAgIG5leHQua2luZCA9PT0gJ1BJUEVfQ1JPU1MnIHx8XG4gICAgICAgICAgbmV4dC5raW5kID09PSAnV0lORE9XX1BPUlQnXG4gICAgICAgICkge1xuICAgICAgICAgIGNvbnN0IG5leHRQb3J0cyA9IGdldFRpbGVQb3J0cyhuZXh0KTtcbiAgICAgICAgICBpZiAobmV4dFBvcnRzLmluY2x1ZGVzKG9wcCkpIHtcbiAgICAgICAgICAgIGlmIChuZXh0LmZsdXggPT09ICdOT05FJykge1xuICAgICAgICAgICAgICBuZXh0LmZsdXggPSAnQ09PTCc7XG4gICAgICAgICAgICAgIGNvb2xRdWV1ZS5wdXNoKG5leHQpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKCFjdXIuZmxvd0RpcnMuaW5jbHVkZXMoZGlyKSAmJiAhbmV4dC5mbG93RGlycy5pbmNsdWRlcyhvcHApKSB7XG4gICAgICAgICAgICAgIGN1ci5mbG93RGlycy5wdXNoKGRpcik7XG4gICAgICAgICAgICAgIGlmICghbmV4dC5pbkZsb3dEaXJzLmluY2x1ZGVzKG9wcCkpIG5leHQuaW5GbG93RGlycy5wdXNoKG9wcCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gU2VlZCBIT1QgZmx1eCBmcm9tIHBvd2VyZWQgQ09NUFJFU1NPUnNcbiAgICBjb25zdCBob3RRdWV1ZTogVGlsZVJ1bnRpbWVbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgY29tcCBvZiBwb3dlcmVkQ29tcHJlc3NvcnMpIHtcbiAgICAgIGNvbXAuZmx1eCA9ICdIT1QnO1xuICAgICAgaG90UXVldWUucHVzaChjb21wKTtcbiAgICB9XG5cbiAgICB3aGlsZSAoaG90UXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY3VyID0gaG90UXVldWUuc2hpZnQoKSE7XG4gICAgICBjb25zdCBvdXREaXJzID0gY3VyLmtpbmQgPT09ICdDT01QUkVTU09SJyA/IGN1ci5vdXRQb3J0cyA6IGdldFRpbGVQb3J0cyhjdXIpO1xuICAgICAgZm9yIChjb25zdCBkaXIgb2Ygb3V0RGlycykge1xuICAgICAgICBjb25zdCBuZXh0ID0gdGhpcy5nZXRUaWxlKGN1ci5jb2wgKyBEWFtkaXJdLCBjdXIucm93ICsgRFlbZGlyXSk7XG4gICAgICAgIGlmICghbmV4dCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IG9wcCA9IG9wcG9zaXRlRGlyKGRpcik7XG4gICAgICAgIGlmIChuZXh0LmtpbmQgPT09ICdFVkFQT1JBVE9SJyB8fCBuZXh0LmtpbmQgPT09ICdDT01QUkVTU09SJykgY29udGludWU7XG4gICAgICAgIGNvbnN0IG5leHRQb3J0cyA9IGdldFRpbGVQb3J0cyhuZXh0KTtcbiAgICAgICAgaWYgKCFuZXh0UG9ydHMuaW5jbHVkZXMob3BwKSkgY29udGludWU7XG5cbiAgICAgICAgaWYgKG5leHQuZmx1eCAhPT0gJ0hPVCcpIHtcbiAgICAgICAgICBuZXh0LmZsdXggPSAnSE9UJztcbiAgICAgICAgICBpZiAobmV4dC5raW5kICE9PSAnU0lOS19JTkRPT1InICYmIG5leHQua2luZCAhPT0gJ1NJTktfT1VURE9PUicpIHtcbiAgICAgICAgICAgIGhvdFF1ZXVlLnB1c2gobmV4dCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmICghY3VyLmZsb3dEaXJzLmluY2x1ZGVzKGRpcikgJiYgIW5leHQuZmxvd0RpcnMuaW5jbHVkZXMob3BwKSkge1xuICAgICAgICAgIGN1ci5mbG93RGlycy5wdXNoKGRpcik7XG4gICAgICAgICAgaWYgKCFuZXh0LmluRmxvd0RpcnMuaW5jbHVkZXMob3BwKSkgbmV4dC5pbkZsb3dEaXJzLnB1c2gob3BwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEV2YWx1YXRlIHNpbmtzLCBsZWFrcywgYW5kIGZyYWdpbGUgem9uZSB0aGVybWFsIGV4cG9zdXJlXG4gICAgbGV0IHRvdGFsU2lua3MgPSAwO1xuICAgIGxldCBjb25uZWN0ZWRTaW5rcyA9IDA7XG4gICAgbGV0IGFjdGl2ZUxlYWtzID0gMDtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5sZXZlbC5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5sZXZlbC5jb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHQua2luZCA9PT0gJ1NJTktfSU5ET09SJyB8fCB0LmtpbmQgPT09ICdTSU5LX09VVERPT1InKSB7XG4gICAgICAgICAgdG90YWxTaW5rcysrO1xuICAgICAgICAgIGlmICh0LmZsdXggPT09ICdIT1QnKSBjb25uZWN0ZWRTaW5rcysrO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0LmxlYWtpbmcgJiYgIXQud2VsZGVkKSB7XG4gICAgICAgICAgYWN0aXZlTGVha3MrKztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5sZXZlbC5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5sZXZlbC5jb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHQua2luZCAhPT0gJ0ZSQUdJTEUnKSBjb250aW51ZTtcbiAgICAgICAgaWYgKHQuaGFzU2hpZWxkKSB7XG4gICAgICAgICAgdC5kYW5nZXJBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBsZXQgZXhwb3NlZCA9IGZhbHNlO1xuICAgICAgICBmb3IgKGxldCBkID0gMDsgZCA8IDQ7IGQrKykge1xuICAgICAgICAgIGNvbnN0IG5iID0gdGhpcy5nZXRUaWxlKGMgKyBEWFtkXSwgciArIERZW2RdKTtcbiAgICAgICAgICBpZiAoIW5iKSBjb250aW51ZTtcbiAgICAgICAgICBpZiAobmIuZmx1eCA9PT0gJ0hPVCcgfHwgKG5iLmxlYWtpbmcgJiYgIW5iLndlbGRlZCkpIHtcbiAgICAgICAgICAgIGV4cG9zZWQgPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHQuZGFuZ2VyQWN0aXZlID0gZXhwb3NlZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBjb21wQWN0aXZlID0gcG93ZXJlZENvbXByZXNzb3JzLnNpemUgPiAwO1xuICAgIHRoaXMuc3RhdGUucUNvb2xBY3RpdmUgPSBjb21wQWN0aXZlID8gdGhpcy5sZXZlbC5xQ29vbCA6IDA7XG4gICAgdGhpcy5zdGF0ZS53b3JrQWN0aXZlID0gY29tcEFjdGl2ZSA/IHRoaXMubGV2ZWwud29yayA6IDA7XG4gICAgdGhpcy5zdGF0ZS5xSG90QWN0aXZlID0gY29tcEFjdGl2ZSA/IHRoaXMubGV2ZWwucUhvdCA6IDA7XG4gICAgdGhpcy5zdGF0ZS5jaXJjdWl0Q29ubmVjdGVkID0gdG90YWxTaW5rcyA+IDAgJiYgY29ubmVjdGVkU2lua3MgPT09IHRvdGFsU2lua3M7XG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVMZWFrcyA9IGFjdGl2ZUxlYWtzO1xuXG4gICAgaWYgKCFjb21wQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YXRlLm5ldEluZG9vckhlYXQgPSAwO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sZXZlbC5tb2RlID09PSAnU0VBTEVEX0ZSSURHRScpIHtcbiAgICAgIHRoaXMuc3RhdGUubmV0SW5kb29ySGVhdCA9IHRoaXMubGV2ZWwucUhvdCAtIHRoaXMubGV2ZWwucUNvb2w7IC8vICtXXG4gICAgfSBlbHNlIGlmICh0aGlzLmxldmVsLm1vZGUgPT09ICdBQ19NT0RFJykge1xuICAgICAgdGhpcy5zdGF0ZS5uZXRJbmRvb3JIZWF0ID0gdGhpcy5zdGF0ZS5jaXJjdWl0Q29ubmVjdGVkID8gLXRoaXMubGV2ZWwucUNvb2wgOiB0aGlzLmxldmVsLndvcms7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEhFQVRfUFVNUFxuICAgICAgdGhpcy5zdGF0ZS5uZXRJbmRvb3JIZWF0ID0gdGhpcy5zdGF0ZS5jaXJjdWl0Q29ubmVjdGVkID8gdGhpcy5sZXZlbC5xSG90IDogMDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0QW55RnJhZ2lsZURhbmdlcigpOiBib29sZWFuIHtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMubGV2ZWwucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMubGV2ZWwuY29sczsgYysrKSB7XG4gICAgICAgIGlmICh0aGlzLmdyaWRbcl1bY10ua2luZCA9PT0gJ0ZSQUdJTEUnICYmIHRoaXMuZ3JpZFtyXVtjXS5kYW5nZXJBY3RpdmUpIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGxldCBsZWFrVHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgbGV0IGFjdGl2ZUxlYWtzID0gMDtcblxuICAgIC8vIDEuIFByZXNzdXJlIGxlYWtzIG9uIHdlYWtlbmVkIGpvaW50cyB3aGVuIHByZXNzdXJpemVkIGJ5IEhPVCBmbHV4XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLmxldmVsLnJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmxldmVsLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAodC53ZWFrZW5lZCAmJiAhdC53ZWxkZWQpIHtcbiAgICAgICAgICBpZiAodC5mbHV4ID09PSAnSE9UJyAmJiAhdC5sZWFraW5nKSB7XG4gICAgICAgICAgICB0LmxlYWtUaW1lciArPSBkdDtcbiAgICAgICAgICAgIGlmICh0LmxlYWtUaW1lciA+PSAwLjkpIHtcbiAgICAgICAgICAgICAgdC5sZWFraW5nID0gdHJ1ZTtcbiAgICAgICAgICAgICAgbGVha1RyaWdnZXJlZCA9IHRydWU7XG4gICAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGVha1J1cHR1cmU/LihjLCByKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHQubGVha2luZykgYWN0aXZlTGVha3MrKztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAobGVha1RyaWdnZXJlZCkge1xuICAgICAgdGhpcy5yZWNvbXB1dGVGbHV4KCk7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuYWN0aXZlTGVha3MgPSBhY3RpdmVMZWFrcztcblxuICAgIC8vIDIuIEZyYWdpbGUgem9uZSBpbnRlZ3JpdHkgZHJhaW4gLyByZWNvdmVyeVxuICAgIGxldCBhbnlEYW5nZXIgPSBmYWxzZTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMubGV2ZWwucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMubGV2ZWwuY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICh0LmtpbmQgIT09ICdGUkFHSUxFJykgY29udGludWU7XG4gICAgICAgIGlmICh0LmRhbmdlckFjdGl2ZSAmJiAhdC5oYXNTaGllbGQpIHtcbiAgICAgICAgICBhbnlEYW5nZXIgPSB0cnVlO1xuICAgICAgICAgIC8vIENoZWNrIGlmIGFkamFjZW50IHRvIGFuIGFjdGl2ZSBzdGVhbSBsZWFrIChkcmFpbnMgZmFzdGVyKVxuICAgICAgICAgIGxldCBuZWFyTGVhayA9IGZhbHNlO1xuICAgICAgICAgIGZvciAobGV0IGQgPSAwOyBkIDwgNDsgZCsrKSB7XG4gICAgICAgICAgICBjb25zdCBuYiA9IHRoaXMuZ2V0VGlsZShjICsgRFhbZF0sIHIgKyBEWVtkXSk7XG4gICAgICAgICAgICBpZiAobmIgJiYgbmIubGVha2luZyAmJiAhbmIud2VsZGVkKSBuZWFyTGVhayA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IGRyYWluUmF0ZSA9IG5lYXJMZWFrID8gMTQgOiA3LjU7XG4gICAgICAgICAgdC5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0LmludGVncml0eSAtIGRyYWluUmF0ZSAqIGR0KTtcbiAgICAgICAgICBpZiAodC5pbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICAgICAgdGhpcy5vdmVyaGVhdFJlYXNvbiA9IGAke3QubGFiZWwgfHwgJ0ZyYWdpbGUgWm9uZSd9IG92ZXJoZWF0ZWQgZnJvbSB1bnNoaWVsZGVkIHRoZXJtYWwgZXhoYXVzdCEgRGVwbG95IGEgU2hpZWxkIChcdUQ4M0RcdURFRTEpIG9udG8gZnJhZ2lsZSB6b25lcyBiZWZvcmUgcm91dGluZyBob3QgZmx1eC5gO1xuICAgICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25PdmVyaGVhdEZhaWw/Lih0LmxhYmVsIHx8ICdGcmFnaWxlIFpvbmUnKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gR2VudGxlIHJlY292ZXJ5IHdoZW4gc2FmZSBvciBzaGllbGRlZFxuICAgICAgICAgIHQuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0LmludGVncml0eSArIDggKiBkdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBTdGFiaWxpemF0aW9uICYgUm9vbSBUZW1wZXJhdHVyZSBwcm9ncmVzc2lvblxuICAgIGNvbnN0IGNhblN0YWJpbGl6ZSA9IHRoaXMuc3RhdGUuY2lyY3VpdENvbm5lY3RlZCAmJiBhY3RpdmVMZWFrcyA9PT0gMCAmJiAhYW55RGFuZ2VyO1xuICAgIGlmIChjYW5TdGFiaWxpemUpIHtcbiAgICAgIHRoaXMuc3RhdGUuc3RhYmlsaXplUGN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRlLnN0YWJpbGl6ZVBjdCArIDMyICogZHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRlLnN0YWJpbGl6ZVBjdCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuc3RhYmlsaXplUGN0IC0gMTggKiBkdCk7XG4gICAgfVxuXG4gICAgY29uc3QgZnJhYyA9IHRoaXMuc3RhdGUuc3RhYmlsaXplUGN0IC8gMTAwO1xuICAgIGNvbnN0IHRhcmdldERpc3BsYXlUZW1wID1cbiAgICAgIHRoaXMubGV2ZWwuc3RhcnRUZW1wICsgKHRoaXMubGV2ZWwudGFyZ2V0VGVtcCAtIHRoaXMubGV2ZWwuc3RhcnRUZW1wKSAqIGZyYWM7XG4gICAgdGhpcy5zdGF0ZS5yb29tVGVtcCArPSAodGFyZ2V0RGlzcGxheVRlbXAgLSB0aGlzLnN0YXRlLnJvb21UZW1wKSAqIE1hdGgubWluKDEsIGR0ICogNC41KTtcblxuICAgIGlmICh0aGlzLnN0YXRlLnN0YWJpbGl6ZVBjdCA+PSAxMDApIHtcbiAgICAgIHRoaXMuc3RhdGUucm9vbVRlbXAgPSB0aGlzLmxldmVsLnRhcmdldFRlbXA7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDEwMDAgKyB0aGlzLnN0YXRlLmNvb2xhbnRDb3VudCAqIDEwMDtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2xldmVsX2NvbXBsZXRlJztcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGV2ZWxDb21wbGV0ZT8uKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxDb25maWcsIFNpbVN0YXRlLCBUb29sTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpSGFuZGxlcnMge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFRvb2w6ICh0b29sOiBUb29sTW9kZSkgPT4gdm9pZDtcbiAgb25SZXNldDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbk5leHRMZXZlbDogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlMZXZlbDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHJlc3VsdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSBjYXNlQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2UtYmFkZ2UnKSE7XG4gIHByaXZhdGUgY2FzZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jYXNlLXRpdGxlJykhO1xuICBwcml2YXRlIGNhc2VTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2Utc3ViJykhO1xuXG4gIHByaXZhdGUgZXFRYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcS1xYycpITtcbiAgcHJpdmF0ZSBlcVcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtdycpITtcbiAgcHJpdmF0ZSBlcVFoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXFoJykhO1xuICBwcml2YXRlIGh1ZFRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRlbXAnKSE7XG4gIHByaXZhdGUgaHVkVGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10YXJnZXQnKSE7XG5cbiAgcHJpdmF0ZSBidG5Sb3RhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1yb3RhdGUnKSE7XG4gIHByaXZhdGUgYnRuU2hpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtc2hpZWxkJykhO1xuICBwcml2YXRlIGJ0bldlbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC13ZWxkJykhO1xuICBwcml2YXRlIGNvdW50U2hpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvdW50LXNoaWVsZCcpITtcbiAgcHJpdmF0ZSBjb3VudENvb2xhbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY291bnQtY29vbGFudCcpITtcblxuICBwcml2YXRlIHN0YWJMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFiLWxhYmVsJykhO1xuICBwcml2YXRlIHN0YWJQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhYi1wY3QnKSE7XG4gIHByaXZhdGUgc3RhYkZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhYi1maWxsJykhO1xuICBwcml2YXRlIGh1ZEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIGJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG5cbiAgcHJpdmF0ZSByZXNJbWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWltZycpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1raWNrZXInKSE7XG4gIHByaXZhdGUgcmVzVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc0ZpbmRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWZpbmRpbmcnKSE7XG4gIHByaXZhdGUgcmVzVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtdGVtcCcpITtcbiAgcHJpdmF0ZSByZXNOZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLW5ldCcpITtcbiAgcHJpdmF0ZSByZXNTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtc2NvcmUnKSE7XG4gIHByaXZhdGUgYnRuUmVzUHJpbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdWx0LXByaW1hcnknKSE7XG4gIHByaXZhdGUgYnRuUmVzU2Vjb25kYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtc2Vjb25kYXJ5JykhO1xuXG4gIHByaXZhdGUgcmVzdWx0QWN0aW9uOiAnbmV4dCcgfCAncmV0cnknIHwgJ3Jlc3RhcnRfYWxsJyA9ICduZXh0JztcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGhhbmRsZXJzOiBVaUhhbmRsZXJzKSB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25TdGFydCgpKTtcbiAgICB0aGlzLmJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblJlc2V0KCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgdGhpcy5idG5Sb3RhdGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0VG9vbCgnUk9UQVRFJykpO1xuICAgIHRoaXMuYnRuU2hpZWxkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblNlbGVjdFRvb2woJ1NISUVMRCcpKTtcbiAgICB0aGlzLmJ0bldlbGQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0VG9vbCgnV0VMRCcpKTtcblxuICAgIHRoaXMuYnRuUmVzUHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc3VsdEFjdGlvbiA9PT0gJ3JldHJ5Jykge1xuICAgICAgICB0aGlzLmhhbmRsZXJzLm9uUmVwbGF5TGV2ZWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaGFuZGxlcnMub25OZXh0TGV2ZWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmJ0blJlc1NlY29uZGFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25SZXBsYXlMZXZlbCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuXG4gICAgdGhpcy5jYXNlQmFkZ2UudGV4dENvbnRlbnQgPSBsZXZlbC5jb2RlO1xuICAgIHRoaXMuY2FzZVRpdGxlLnRleHRDb250ZW50ID0gbGV2ZWwudGl0bGU7XG4gICAgdGhpcy5jYXNlU3ViLnRleHRDb250ZW50ID0gbGV2ZWwuc3VidGl0bGU7XG4gICAgdGhpcy5odWRUYXJnZXQudGV4dENvbnRlbnQgPSBgXHUyMTkyICR7bGV2ZWwudGFyZ2V0VGVtcC50b0ZpeGVkKDEpfVx1MDBCMENgO1xuICAgIHRoaXMuaHVkSGludC50ZXh0Q29udGVudCA9IGxldmVsLmhpbnQ7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKHN0YXRlOiBTaW1TdGF0ZSwgbGV2ZWw6IExldmVsQ29uZmlnLCBhbnlEYW5nZXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBxYyA9IHN0YXRlLnFDb29sQWN0aXZlID4gMCA/IHN0YXRlLnFDb29sQWN0aXZlIDogbGV2ZWwucUNvb2w7XG4gICAgY29uc3QgdyA9IHN0YXRlLndvcmtBY3RpdmUgPiAwID8gc3RhdGUud29ya0FjdGl2ZSA6IGxldmVsLndvcms7XG4gICAgY29uc3QgcWggPSBzdGF0ZS5xSG90QWN0aXZlID4gMCA/IHN0YXRlLnFIb3RBY3RpdmUgOiBsZXZlbC5xSG90O1xuXG4gICAgdGhpcy5lcVFjLnRleHRDb250ZW50ID0gYFFjICR7cWN9SmA7XG4gICAgdGhpcy5lcVcudGV4dENvbnRlbnQgPSBgVyAke3d9SmA7XG4gICAgdGhpcy5lcVFoLnRleHRDb250ZW50ID0gYFFoICR7cWh9SmA7XG4gICAgdGhpcy5odWRUZW1wLnRleHRDb250ZW50ID0gYCR7c3RhdGUucm9vbVRlbXAudG9GaXhlZCgxKX1cdTAwQjBDYDtcblxuICAgIGlmIChzdGF0ZS5yb29tVGVtcCA+IGxldmVsLnN0YXJ0VGVtcCArIDAuNSkge1xuICAgICAgdGhpcy5odWRUZW1wLnN0eWxlLmNvbG9yID0gJyNmZjcwNDMnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUucm9vbVRlbXAgPCBsZXZlbC5zdGFydFRlbXAgLSAwLjUpIHtcbiAgICAgIHRoaXMuaHVkVGVtcC5zdHlsZS5jb2xvciA9ICcjMDBlNWZmJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRUZW1wLnN0eWxlLmNvbG9yID0gJyNmZmZmZmYnO1xuICAgIH1cblxuICAgIHRoaXMuY291bnRTaGllbGQudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2hpZWxkc0xlZnQpO1xuICAgIHRoaXMuY291bnRDb29sYW50LnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmNvb2xhbnRDb3VudCk7XG5cbiAgICB0aGlzLmJ0blJvdGF0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS50b29sID09PSAnUk9UQVRFJyk7XG4gICAgdGhpcy5idG5TaGllbGQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUudG9vbCA9PT0gJ1NISUVMRCcpO1xuICAgIHRoaXMuYnRuV2VsZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS50b29sID09PSAnV0VMRCcpO1xuXG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChzdGF0ZS5zdGFiaWxpemVQY3QpO1xuICAgIHRoaXMuc3RhYlBjdC50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLnN0YWJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuXG4gICAgaWYgKGFueURhbmdlcikge1xuICAgICAgdGhpcy5zdGFiTGFiZWwudGV4dENvbnRlbnQgPSAnXHUyNkEwIFNISUVMRCBGUkFHSUxFIFpPTkUhJztcbiAgICAgIHRoaXMuc3RhYkxhYmVsLnN0eWxlLmNvbG9yID0gJyNmZjcwNDMnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuYWN0aXZlTGVha3MgPiAwKSB7XG4gICAgICB0aGlzLnN0YWJMYWJlbC50ZXh0Q29udGVudCA9ICdcdTI2QTAgV0VMRCBTVEVBTSBMRUFLISc7XG4gICAgICB0aGlzLnN0YWJMYWJlbC5zdHlsZS5jb2xvciA9ICcjZmZiMzAwJztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmNpcmN1aXRDb25uZWN0ZWQpIHtcbiAgICAgIHRoaXMuc3RhYkxhYmVsLnRleHRDb250ZW50ID0gJ1NUQUJJTElaSU5HIENZQ0xFLi4uJztcbiAgICAgIHRoaXMuc3RhYkxhYmVsLnN0eWxlLmNvbG9yID0gJyM3ZWU3ODcnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YWJMYWJlbC50ZXh0Q29udGVudCA9ICdST1VURSBIRUFUIENJUkNVSVQnO1xuICAgICAgdGhpcy5zdGFiTGFiZWwuc3R5bGUuY29sb3IgPSAnI2E4Y2NlOCc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dMZXZlbENvbXBsZXRlKGxldmVsOiBMZXZlbENvbmZpZywgc3RhdGU6IFNpbVN0YXRlLCBpc0ZpbmFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzSW1nLnNyYyA9IGlzRmluYWxcbiAgICAgID8gJ2Fzc2V0cy9zcHJpdGVzL2RldGVjdGl2ZV9iYWRnZS5wbmcnXG4gICAgICA6ICdhc3NldHMvc3ByaXRlcy9mcmlkZ2VfdW5pdC5wbmcnO1xuICAgIHRoaXMucmVzS2lja2VyLnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdBTEwgQ0FTRVMgU09MVkVEJyA6IGAke2xldmVsLmNvZGV9IFNPTFZFRGA7XG4gICAgdGhpcy5yZXNLaWNrZXIuc3R5bGUuY29sb3IgPSAnIzdlZTc4Nyc7XG4gICAgdGhpcy5yZXNUaXRsZS50ZXh0Q29udGVudCA9IGxldmVsLmZpbmRpbmdUaXRsZTtcbiAgICB0aGlzLnJlc0ZpbmRpbmcuY2xhc3NOYW1lID0gJ2ZpbmRpbmctYm94JztcbiAgICB0aGlzLnJlc0ZpbmRpbmcudGV4dENvbnRlbnQgPSBsZXZlbC5maW5kaW5nVGV4dDtcblxuICAgIHRoaXMucmVzVGVtcC50ZXh0Q29udGVudCA9IGAke2xldmVsLnN0YXJ0VGVtcC50b0ZpeGVkKDEpfVx1MDBCMCBcdTIxOTIgJHtsZXZlbC50YXJnZXRUZW1wLnRvRml4ZWQoMSl9XHUwMEIwQ2A7XG4gICAgY29uc3Qgc2lnbiA9IHN0YXRlLm5ldEluZG9vckhlYXQgPiAwID8gJysnIDogJyc7XG4gICAgdGhpcy5yZXNOZXQudGV4dENvbnRlbnQgPSBgJHtzaWdufSR7c3RhdGUubmV0SW5kb29ySGVhdH0gSi9zYDtcbiAgICB0aGlzLnJlc1Njb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcblxuICAgIHRoaXMucmVzdWx0QWN0aW9uID0gaXNGaW5hbCA/ICdyZXN0YXJ0X2FsbCcgOiAnbmV4dCc7XG4gICAgdGhpcy5idG5SZXNQcmltYXJ5LnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdQbGF5IEFnYWluIChDYXNlIDEpJyA6ICdOZXh0IENhc2UgXHUyMTkyJztcbiAgICB0aGlzLmJ0blJlc1NlY29uZGFyeS50ZXh0Q29udGVudCA9ICdSZXBsYXkgQ2FzZSc7XG4gIH1cblxuICBwdWJsaWMgc2hvd092ZXJoZWF0KGxldmVsOiBMZXZlbENvbmZpZywgc3RhdGU6IFNpbVN0YXRlLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlc0ltZy5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvdGhlcm1hbF9zaGllbGQucG5nJztcbiAgICB0aGlzLnJlc0tpY2tlci50ZXh0Q29udGVudCA9ICdUSEVSTUFMIE9WRVJMT0FEJztcbiAgICB0aGlzLnJlc0tpY2tlci5zdHlsZS5jb2xvciA9ICcjZmY3MDQzJztcbiAgICB0aGlzLnJlc1RpdGxlLnRleHRDb250ZW50ID0gJ0ZyYWdpbGUgWm9uZSBPdmVyaGVhdGVkJztcbiAgICB0aGlzLnJlc0ZpbmRpbmcuY2xhc3NOYW1lID0gJ2ZpbmRpbmctYm94IHdhcm4nO1xuICAgIHRoaXMucmVzRmluZGluZy50ZXh0Q29udGVudCA9IHJlYXNvbjtcblxuICAgIHRoaXMucmVzVGVtcC50ZXh0Q29udGVudCA9IGAke3N0YXRlLnJvb21UZW1wLnRvRml4ZWQoMSl9XHUwMEIwQ2A7XG4gICAgdGhpcy5yZXNOZXQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5hY3RpdmVMZWFrc30gTGVhayhzKWA7XG4gICAgdGhpcy5yZXNTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG5cbiAgICB0aGlzLnJlc3VsdEFjdGlvbiA9ICdyZXRyeSc7XG4gICAgdGhpcy5idG5SZXNQcmltYXJ5LnRleHRDb250ZW50ID0gJ1JldHJ5IENhc2UgXHUyMUJBJztcbiAgICB0aGlzLmJ0blJlc1NlY29uZGFyeS50ZXh0Q29udGVudCA9ICdSZXNldCc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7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
