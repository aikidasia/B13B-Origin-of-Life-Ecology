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

  // ../tmp/pf-build-phaser-shim-OQkcU8/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-OQkcU8/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "yellowstone_magma_watch_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/observatory_ambient.mp3",
        click: "assets/audio/sfx_click.wav",
        water: "assets/audio/sfx_water.wav",
        gas: "assets/audio/sfx_gas.wav",
        heatsink: "assets/audio/sfx_heatsink.wav",
        dampener: "assets/audio/sfx_dampener.wav",
        charge: "assets/audio/sfx_charge.wav",
        geyser: "assets/audio/sfx_geyser.wav",
        alarm: "assets/audio/sfx_alarm.wav",
        eruption: "assets/audio/sfx_eruption.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.78,
        jitter: opts?.jitter ?? 0.04,
        minGapMs: key === "alarm" ? 1200 : 75
      });
    }
    toggleMute() {
      this.audio.unlock();
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/CrossSectionScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var CrossSectionScene = class extends import_phaser.default.Scene {
    sim;
    onHotspotAction;
    getIsPlaying;
    bgImage;
    stationLeft;
    stationRight;
    drillRig;
    dampenerLeft;
    dampenerRight;
    gfxUnder;
    gfxOver;
    scanLabel;
    hotspotLabels = [];
    bubbles = [];
    particles = [];
    crystals = [];
    elapsed = 0;
    // Cover-fit image transform metrics
    imgX = 0;
    imgY = 0;
    imgW = 1280;
    imgH = 720;
    constructor() {
      super({ key: "CrossSectionScene" });
    }
    bindRuntime(sim, onHotspotAction, getIsPlaying) {
      this.sim = sim;
      this.onHotspotAction = onHotspotAction;
      this.getIsPlaying = getIsPlaying;
    }
    preload() {
      this.load.image("caldera_bg", "assets/backgrounds/caldera_cross_section.png");
      this.load.image("seismic_station", "assets/sprites/seismic_station.png");
      this.load.image("drill_rig", "assets/sprites/drill_rig.png");
      this.load.image("hydraulic_dampener", "assets/sprites/hydraulic_dampener.png");
    }
    create() {
      this.elapsed = 0;
      this.particles = [];
      this.hotspotLabels = [];
      this.initMagmaEntities();
      this.bgImage = this.add.image(0, 0, "caldera_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.gfxUnder = this.add.graphics().setDepth(5);
      this.stationLeft = this.makeEquipment("seismic_station", "seismic_charge", "SEISMIC ARRAY");
      this.stationRight = this.makeEquipment("seismic_station", "heat_sinks", "HEAT SINK");
      this.drillRig = this.makeEquipment("drill_rig", "cold_water", "INJECT / VENT");
      this.dampenerLeft = this.makeEquipment("hydraulic_dampener", "dampeners", "FAULT CLAMP");
      this.dampenerRight = this.makeEquipment("hydraulic_dampener", "dampeners", "FAULT CLAMP");
      this.gfxOver = this.add.graphics().setDepth(15);
      this.scanLabel = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#38f2ff",
        backgroundColor: "rgba(6, 12, 20, 0.82)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(20).setVisible(false);
      this.layoutScene(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    makeEquipment(textureKey, actionId, labelText) {
      const img = this.add.image(0, 0, textureKey).setOrigin(0.5, 0.85).setDepth(10).setInteractive({ useHandCursor: true });
      img.on("pointerdown", () => {
        if (this.getIsPlaying()) {
          this.onHotspotAction(actionId);
        }
      });
      img.on("pointerover", () => {
        img.setTint(10483711);
      });
      img.on("pointerout", () => {
        img.clearTint();
      });
      const lbl = this.add.text(0, 0, labelText, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "9px",
        color: "#c9e8ff",
        backgroundColor: "rgba(7, 11, 17, 0.72)",
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5, 0).setDepth(12);
      lbl.setData("owner", img);
      this.hotspotLabels.push(lbl);
      return img;
    }
    initMagmaEntities() {
      this.bubbles = [];
      for (let i = 0; i < 34; i++) {
        this.bubbles.push({
          u: i * 37 % 100 / 50 - 1,
          v: i * 53 % 100 / 100,
          r: 3 + i % 5 * 1.4,
          speed: 0.12 + i * 19 % 10 * 0.025,
          phase: i * 0.7
        });
      }
      this.crystals = [];
      for (let i = 0; i < 58; i++) {
        const angle = i * 2.39996;
        const rad = Math.sqrt((i + 0.5) / 58);
        this.crystals.push({
          u: Math.cos(angle) * rad * 0.92,
          v: 0.14 + (Math.sin(angle) * rad * 0.42 + 0.42),
          size: 7 + i % 4 * 3.2,
          threshold: 22 + i / 58 * 68
        });
      }
    }
    handleResize(gameSize) {
      this.layoutScene(gameSize.width, gameSize.height);
    }
    layoutScene(w, h) {
      if (!this.bgImage || w <= 0 || h <= 0) return;
      const texW = 2048;
      const texH = 1024;
      const scale = Math.max(w / texW, h / texH);
      this.imgW = texW * scale;
      this.imgH = texH * scale;
      this.imgX = w * 0.5;
      this.imgY = h * 0.5;
      this.bgImage.setPosition(this.imgX, this.imgY).setDisplaySize(this.imgW, this.imgH);
      const eqScale = import_phaser.default.Math.Clamp(h / 720, 0.48, 1.15);
      const pLeft = this.normToWorld(0.27, 0.37);
      this.stationLeft.setPosition(pLeft.x, pLeft.y).setScale(0.24 * eqScale);
      const pRight = this.normToWorld(0.74, 0.37);
      this.stationRight.setPosition(pRight.x, pRight.y).setScale(0.24 * eqScale);
      const pDrill = this.normToWorld(0.5, 0.4);
      this.drillRig.setPosition(pDrill.x, pDrill.y).setScale(0.28 * eqScale);
      const pDampL = this.normToWorld(0.32, 0.57);
      this.dampenerLeft.setPosition(pDampL.x, pDampL.y).setOrigin(0.5, 0.5).setScale(0.2 * eqScale);
      const pDampR = this.normToWorld(0.68, 0.57);
      this.dampenerRight.setPosition(pDampR.x, pDampR.y).setOrigin(0.5, 0.5).setScale(0.2 * eqScale);
      for (const lbl of this.hotspotLabels) {
        const owner = lbl.getData("owner");
        if (owner) {
          lbl.setPosition(owner.x, owner.y + (owner.originY > 0.6 ? 4 : 26 * eqScale));
        }
      }
      const pScan = this.normToWorld(0.5, 0.83);
      this.scanLabel.setPosition(pScan.x, pScan.y);
    }
    normToWorld(nx, ny) {
      return {
        x: this.imgX - this.imgW * 0.5 + nx * this.imgW,
        y: this.imgY - this.imgH * 0.5 + ny * this.imgH
      };
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      this.gfxUnder.clear();
      this.gfxOver.clear();
      const t = this.sim.telemetry;
      const w = this.scale.width;
      const h = this.scale.height;
      if (t.eruptionTriggered) {
        const shake = Math.max(0, 1 - t.eruptionTimer * 0.25) * 9;
        this.cameras.main.setScroll(
          Math.sin(this.elapsed * 55) * shake | 0,
          Math.cos(this.elapsed * 49) * shake | 0
        );
      } else if (t.deepHarmonic > 0.55) {
        const shake = (t.deepHarmonic - 0.55) * 4.5;
        this.cameras.main.setScroll(
          Math.sin(this.elapsed * 38) * shake,
          Math.cos(this.elapsed * 31) * shake * 0.6
        );
      } else {
        this.cameras.main.setScroll(0, 0);
      }
      this.drawMagmaChamber(dt);
      this.drawShaftsAndHeatSinks();
      this.drawFaultLines();
      this.updateAndDrawParticles(dt);
      this.drawShockwavesAndSonar();
      if (t.eruptionTriggered) {
        this.drawEruptionSequence(w, h);
      }
    }
    drawMagmaChamber(dt) {
      const t = this.sim.telemetry;
      const center = this.normToWorld(0.5, 0.87);
      const rx = this.imgW * 0.235;
      const ry = this.imgH * 0.145;
      const silicaNorm = (t.silicaPct - 45) / 30;
      const meltFrac = (100 - t.crystalMushPct) / 100;
      const rCol = Math.round(255 - silicaNorm * 28);
      const gCol = Math.round(158 - silicaNorm * 116);
      const bCol = Math.round(32 + silicaNorm * 58);
      const magmaColor = rCol << 16 | gCol << 8 | bCol;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * (2.2 + t.deepHarmonic * 5));
      const glowAlpha = import_phaser.default.Math.Clamp(0.18 + meltFrac * 0.35 + pulse * 0.08, 0.14, 0.62);
      this.gfxUnder.fillStyle(magmaColor, glowAlpha);
      this.gfxUnder.fillEllipse(center.x, center.y, rx * 2.08, ry * 1.95);
      this.gfxUnder.fillStyle(magmaColor, import_phaser.default.Math.Clamp(0.32 + meltFrac * 0.55, 0.28, 0.88));
      this.gfxUnder.fillEllipse(center.x, center.y + ry * 0.08, rx * 1.72, ry * 1.48);
      const mushColor = 1709339;
      const mushEdge = 4535612;
      for (const c of this.crystals) {
        if (t.crystalMushPct < c.threshold) continue;
        const cx = center.x + c.u * rx * 0.84;
        const cy = center.y + (c.v - 0.5) * ry * 1.45;
        const scaleSize = c.size * (this.imgH / 760);
        this.gfxUnder.fillStyle(mushColor, 0.72);
        this.gfxUnder.lineStyle(1, mushEdge, 0.55);
        this.gfxUnder.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = Math.PI / 3 * k + 0.3;
          const px = cx + Math.cos(a) * scaleSize;
          const py = cy + Math.sin(a) * scaleSize * 0.75;
          if (k === 0) this.gfxUnder.moveTo(px, py);
          else this.gfxUnder.lineTo(px, py);
        }
        this.gfxUnder.closePath();
        this.gfxUnder.fillPath();
        this.gfxUnder.strokePath();
      }
      const riseRate = (1.15 - silicaNorm * 0.92) * (0.4 + meltFrac * 0.8);
      const activeBubbleCount = Math.floor(8 + t.gasPressurePct / 100 * (this.bubbles.length - 8));
      for (let i = 0; i < activeBubbleCount; i++) {
        const b = this.bubbles[i];
        b.v -= b.speed * riseRate * dt;
        if (b.v < 0.08) {
          if (silicaNorm > 0.62) {
            b.v = 0.08 + Math.sin(this.elapsed * 3.5 + b.phase) * 0.03;
          } else {
            b.v = 0.96;
          }
        }
        const bx = center.x + b.u * rx * 0.72 + Math.sin(this.elapsed * 2 + b.phase) * 4;
        const by = center.y + (b.v - 0.5) * ry * 1.25;
        const swell = 1 + silicaNorm * 0.55 + t.gasPressurePct / 100 * 0.45;
        const rad = b.r * swell * (this.imgH / 900);
        const bubbleColor = t.gasPressurePct > 70 ? 16773314 : 16765565;
        this.gfxUnder.fillStyle(bubbleColor, 0.72);
        this.gfxUnder.fillCircle(bx, by, rad);
        this.gfxUnder.lineStyle(1, 16777215, 0.6);
        this.gfxUnder.strokeCircle(bx, by, rad);
      }
    }
    drawShaftsAndHeatSinks() {
      const inv = this.sim.interventions;
      const shaftTop = this.normToWorld(0.5, 0.39);
      const shaftBot = this.normToWorld(0.5, 0.74);
      this.gfxUnder.lineStyle(4, 2767695, 0.9);
      this.gfxUnder.lineBetween(shaftTop.x, shaftTop.y, shaftBot.x, shaftBot.y);
      this.gfxUnder.lineStyle(1.5, 3732223, 0.45);
      this.gfxUnder.lineBetween(shaftTop.x, shaftTop.y, shaftBot.x, shaftBot.y);
      if (inv.cold_water.activeTimer > 0) {
        const flowY = shaftTop.y + this.elapsed * 260 % (shaftBot.y - shaftTop.y);
        this.gfxUnder.lineStyle(5, 3732223, 0.85);
        this.gfxUnder.lineBetween(shaftTop.x, shaftTop.y, shaftBot.x, shaftBot.y);
        this.gfxOver.fillStyle(10484479, 0.9);
        this.gfxOver.fillCircle(shaftTop.x, flowY, 6);
        this.spawnParticle(shaftBot.x, shaftBot.y, 3732223, -28, 12, 0.9);
      }
      if (inv.bleed_gas.activeTimer > 0) {
        const vent = this.normToWorld(0.515, 0.33);
        this.spawnParticle(vent.x, vent.y, 14219519, -95, 16, 0.85);
        this.gfxOver.lineStyle(2.5, 3073674, 0.8);
        this.gfxOver.lineBetween(shaftBot.x + 6, shaftBot.y, vent.x, vent.y);
      }
      const sinkL = this.normToWorld(0.18, 0.62);
      const sinkR = this.normToWorld(0.82, 0.62);
      const hsActive = inv.heat_sinks.activeTimer > 0;
      const sinkColor = hsActive ? 3073674 : 2386818;
      const sinkAlpha = hsActive ? 0.68 : 0.28;
      for (const pt of [sinkL, sinkR]) {
        this.gfxUnder.fillStyle(sinkColor, sinkAlpha);
        this.gfxUnder.fillEllipse(pt.x, pt.y, this.imgW * 0.085, this.imgH * 0.055);
        this.gfxUnder.lineStyle(1.5, hsActive ? 9306058 : 3732223, hsActive ? 0.9 : 0.35);
        this.gfxUnder.strokeEllipse(pt.x, pt.y, this.imgW * 0.085, this.imgH * 0.055);
      }
      if (hsActive) {
        const midL = this.normToWorld(0.36, 0.48);
        const midR = this.normToWorld(0.64, 0.48);
        this.gfxOver.lineStyle(3, 3073674, 0.85);
        this.gfxOver.lineBetween(midL.x, midL.y, sinkL.x, sinkL.y);
        this.gfxOver.lineBetween(midR.x, midR.y, sinkR.x, sinkR.y);
      }
    }
    drawFaultLines() {
      const t = this.sim.telemetry;
      const dampActive = this.sim.interventions.dampeners.activeTimer > 0;
      const stress = t.faultStressPct / 100;
      const faultColor = dampActive ? 3073674 : stress > 0.62 ? 16729943 : 16758832;
      const faultAlpha = dampActive ? 0.9 : import_phaser.default.Math.Clamp(0.2 + stress * 0.78, 0.2, 0.95);
      const thickness = dampActive ? 3 : 1.5 + stress * 3;
      const leftTop = this.normToWorld(0.28, 0.4);
      const leftMid = this.normToWorld(0.32, 0.57);
      const leftBot = this.normToWorld(0.36, 0.73);
      const rightTop = this.normToWorld(0.72, 0.4);
      const rightMid = this.normToWorld(0.68, 0.57);
      const rightBot = this.normToWorld(0.64, 0.73);
      this.gfxUnder.lineStyle(thickness, faultColor, faultAlpha);
      this.gfxUnder.beginPath();
      this.gfxUnder.moveTo(leftTop.x, leftTop.y);
      this.gfxUnder.lineTo(leftMid.x, leftMid.y);
      this.gfxUnder.lineTo(leftBot.x, leftBot.y);
      this.gfxUnder.strokePath();
      this.gfxUnder.beginPath();
      this.gfxUnder.moveTo(rightTop.x, rightTop.y);
      this.gfxUnder.lineTo(rightMid.x, rightMid.y);
      this.gfxUnder.lineTo(rightBot.x, rightBot.y);
      this.gfxUnder.strokePath();
      if (dampActive) {
        const pulse = 18 + Math.sin(this.elapsed * 10) * 3;
        this.gfxOver.lineStyle(2, 3073674, 0.85);
        this.gfxOver.strokeCircle(leftMid.x, leftMid.y, pulse);
        this.gfxOver.strokeCircle(rightMid.x, rightMid.y, pulse);
      }
    }
    spawnParticle(x, y, color, vy, spreadX, maxLife) {
      if (this.particles.length > 140) return;
      this.particles.push({
        x: x + (Math.random() - 0.5) * spreadX,
        y,
        vx: (Math.random() - 0.5) * 22,
        vy: vy * (0.75 + Math.random() * 0.5),
        size: 4 + Math.random() * 6,
        alpha: 0.75,
        life: 0,
        maxLife,
        color
      });
    }
    updateAndDrawParticles(dt) {
      for (const g of this.sim.activeGeysers) {
        const p = g.timer / g.duration;
        const env = Math.sin(Math.PI * p);
        if (Math.random() < env * g.intensity * 0.85) {
          const pos = this.normToWorld(g.xNorm, 0.36);
          this.spawnParticle(pos.x, pos.y, 14216440, -68 - env * 55, 14, 1.35);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.size += dt * 11;
        const frac = 1 - pt.life / pt.maxLife;
        this.gfxOver.fillStyle(pt.color, pt.alpha * frac * 0.65);
        this.gfxOver.fillCircle(pt.x, pt.y, pt.size);
      }
    }
    drawShockwavesAndSonar() {
      const t = this.sim.telemetry;
      for (const s of this.sim.shockwaves) {
        const pos = this.normToWorld(s.xNorm, s.yNorm);
        const radPx = s.radius * this.imgW;
        this.gfxOver.lineStyle(3, s.color, s.alpha);
        this.gfxOver.strokeCircle(pos.x, pos.y, radPx);
        this.gfxOver.lineStyle(1, 16777215, s.alpha * 0.6);
        this.gfxOver.strokeCircle(pos.x, pos.y, radPx * 0.86);
      }
      if (t.cavityScanTimer > 0) {
        const alpha = Math.min(1, t.cavityScanTimer / 1.5) * 0.75;
        const center = this.normToWorld(0.5, 0.85);
        const rx = this.imgW * 0.24;
        const ry = this.imgH * 0.14;
        this.gfxOver.lineStyle(1.5, 3732223, alpha);
        this.gfxOver.strokeEllipse(center.x, center.y, rx * 2, ry * 1.9);
        this.gfxOver.lineStyle(1, 3732223, alpha * 0.45);
        for (let i = -3; i <= 3; i++) {
          const gx = center.x + i / 3.5 * rx;
          this.gfxOver.lineBetween(gx, center.y - ry * 0.85, gx, center.y + ry * 0.85);
        }
        const meltPct = Math.round(100 - t.crystalMushPct);
        this.scanLabel.setText(
          `CAVITY SCAN: ${Math.round(t.crystalMushPct)}% SOLID MUSH \xB7 ${meltPct}% MELT`
        ).setAlpha(alpha).setVisible(true);
      } else {
        this.scanLabel.setVisible(false);
      }
    }
    drawEruptionSequence(_w, _h) {
      const et = this.sim.telemetry.eruptionTimer;
      const p = import_phaser.default.Math.Clamp(et / 2.2, 0, 1);
      const chamberTop = this.normToWorld(0.5, 0.76);
      const ventMouth = this.normToWorld(0.5, 0.36);
      const skyTop = this.normToWorld(0.5, 0.02);
      const conduitW = 16 + p * 34;
      this.gfxOver.fillStyle(16730923, 0.92);
      this.gfxOver.fillRect(
        ventMouth.x - conduitW * 0.5,
        ventMouth.y,
        conduitW,
        chamberTop.y - ventMouth.y
      );
      this.gfxOver.fillStyle(16769405, 0.9);
      this.gfxOver.fillRect(
        ventMouth.x - conduitW * 0.22,
        ventMouth.y,
        conduitW * 0.44,
        chamberTop.y - ventMouth.y
      );
      const plumeH = (ventMouth.y - skyTop.y) * p;
      const plumeTopY = ventMouth.y - plumeH;
      this.gfxOver.fillStyle(2629928, 0.92);
      this.gfxOver.fillEllipse(
        ventMouth.x,
        plumeTopY + plumeH * 0.35,
        conduitW * 3.8 + p * 160,
        plumeH * 1.05
      );
      if (p > 0.35) {
        const umb = (p - 0.35) / 0.65;
        this.gfxOver.fillStyle(2038048, 0.88 * umb);
        this.gfxOver.fillEllipse(
          ventMouth.x,
          skyTop.y + 34,
          this.imgW * (0.24 + umb * 0.56),
          this.imgH * 0.16
        );
      }
      if (Math.random() < 0.9) {
        this.spawnParticle(ventMouth.x, ventMouth.y, 16747051, -180, 48, 1.1);
        this.spawnParticle(ventMouth.x, ventMouth.y, 3878968, -140, 60, 1.4);
      }
    }
  };

  // src/sim/volcanoSim.ts
  var SCENARIOS = {
    realistic: {
      silicaPct: 68,
      gasInflowPct: 26,
      sensorGainPct: 58,
      chamberTempC: 755,
      gasPressurePct: 28,
      faultStressPct: 16,
      statusNote: "Chamber is ~85% solid crystal mush. Periodic geysers are normal."
    },
    gas_crisis: {
      silicaPct: 66,
      gasInflowPct: 76,
      sensorGainPct: 42,
      chamberTempC: 838,
      gasPressurePct: 62,
      faultStressPct: 44,
      statusNote: "Volatile gas surge detected. Bleed pressure and cool chamber."
    },
    silica_lockup: {
      silicaPct: 74,
      gasInflowPct: 86,
      sensorGainPct: 32,
      chamberTempC: 882,
      gasPressurePct: 74,
      faultStressPct: 58,
      statusNote: "High-silica rhyolitic lockup trapping gas! Pin faults & vent now."
    }
  };
  var VolcanoSim = class {
    telemetry;
    interventions;
    activeGeysers = [];
    shockwaves = [];
    seismoHistory = [];
    maxSeismoSamples = 200;
    simTime = 0;
    nextGeyserIn = 4;
    seismoSampleAccum = 0;
    prevAlert = "calm";
    rngState = 1337;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.interventions = this.createInterventions();
      this.telemetry = this.createInitialTelemetry("realistic");
      this.seedSeismoHistory();
    }
    createInterventions() {
      return {
        cold_water: {
          id: "cold_water",
          label: "Inject Cold Water",
          shortLabel: "Cold Water",
          hotkey: "1",
          cooldown: 0,
          maxCooldown: 6.5,
          activeTimer: 0,
          description: "Pumps cold water deep into crust to lower chamber temp & increase solid mush."
        },
        bleed_gas: {
          id: "bleed_gas",
          label: "Bleed Gas Valves",
          shortLabel: "Bleed Gas",
          hotkey: "2",
          cooldown: 0,
          maxCooldown: 5.5,
          activeTimer: 0,
          description: "Safely vents trapped volatile gas pressure through deep relief manifolds."
        },
        heat_sinks: {
          id: "heat_sinks",
          label: "Divert Heat Sinks",
          shortLabel: "Heat Sinks",
          hotkey: "3",
          cooldown: 0,
          maxCooldown: 6,
          activeTimer: 0,
          description: "Channels superheated water into underground sinks to calm geysers & crust heat."
        },
        dampeners: {
          id: "dampeners",
          label: "Hydraulic Dampeners",
          shortLabel: "Dampeners",
          hotkey: "4",
          cooldown: 0,
          maxCooldown: 7.5,
          activeTimer: 0,
          description: "Clamps unstable caldera fault lines to arrest seismic slip and harmonic tremors."
        },
        seismic_charge: {
          id: "seismic_charge",
          label: "Seismic Charge",
          shortLabel: "Seismic Charge",
          hotkey: "5",
          cooldown: 0,
          maxCooldown: 8.5,
          activeTimer: 0,
          description: "Drops an explosive pulse down the shaft to map magma chamber crystal-mush cavities."
        }
      };
    }
    createInitialTelemetry(scenario) {
      const cfg = SCENARIOS[scenario];
      const t = {
        silicaPct: cfg.silicaPct,
        gasInflowPct: cfg.gasInflowPct,
        sensorGainPct: cfg.sensorGainPct,
        chamberTempC: cfg.chamberTempC,
        crystalMushPct: 85,
        viscosityLog: 6.8,
        gasPressurePct: cfg.gasPressurePct,
        gasPressureMPa: 120,
        faultStressPct: cfg.faultStressPct,
        eruptionRiskPct: 12,
        surfaceNoise: 0.08,
        deepHarmonic: 0.05,
        chargeEcho: 0,
        cavityScanTimer: 0,
        projectedVEI: 4,
        projectedCoolingC: 0.8,
        ashVolumeKm3: 12,
        alertLevel: "calm",
        seismicDiagnosis: "CALM CRYSTAL MUSH",
        statusNote: cfg.statusNote,
        scenario,
        daysElapsed: 0,
        score: 0,
        eruptionTimer: 0,
        eruptionTriggered: false,
        interventionsUsed: 0
      };
      this.recomputeDerived(t);
      return t;
    }
    reset(scenario = this.telemetry.scenario) {
      this.simTime = 0;
      this.nextGeyserIn = 3.2;
      this.seismoSampleAccum = 0;
      this.rngState = 1337 + (scenario === "gas_crisis" ? 101 : scenario === "silica_lockup" ? 202 : 0);
      this.activeGeysers = [];
      this.shockwaves = [];
      this.interventions = this.createInterventions();
      this.telemetry = this.createInitialTelemetry(scenario);
      this.prevAlert = this.telemetry.alertLevel;
      this.seedSeismoHistory();
    }
    seedSeismoHistory() {
      this.seismoHistory = [];
      for (let i = 0; i < this.maxSeismoSamples; i++) {
        const wobble = Math.sin(i * 0.25) * 0.03;
        this.seismoHistory.push({ raw: wobble, filtered: wobble * 0.5, surface: 0, charge: 0 });
      }
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    setParameter(param, value) {
      const t = this.telemetry;
      if (param === "silicaPct") {
        t.silicaPct = clamp(value, 45, 75);
      } else if (param === "gasInflowPct") {
        t.gasInflowPct = clamp(value, 10, 100);
      } else if (param === "sensorGainPct") {
        t.sensorGainPct = clamp(value, 0, 100);
      }
      this.recomputeDerived(t);
    }
    triggerIntervention(id) {
      const item = this.interventions[id];
      const t = this.telemetry;
      if (!item || item.cooldown > 0 || t.eruptionTriggered) return false;
      item.cooldown = item.maxCooldown;
      t.interventionsUsed += 1;
      switch (id) {
        case "cold_water":
          item.activeTimer = 2.8;
          t.chamberTempC = clamp(t.chamberTempC - 26, 705, 980);
          t.gasPressurePct = clamp(t.gasPressurePct + 2.5, 0, 100);
          t.surfaceNoise = clamp(t.surfaceNoise + 0.25, 0, 1);
          t.score += 40;
          t.statusNote = "Cold water injected deep into crust: chamber cooling, crystal mush rising.";
          break;
        case "bleed_gas":
          item.activeTimer = 2.4;
          t.gasPressurePct = clamp(t.gasPressurePct - 18, 0, 100);
          t.eruptionRiskPct = clamp(t.eruptionRiskPct - 8, 0, 100);
          t.score += 45;
          t.statusNote = "Relief valves open: excess dissolved gas safely vented from upper chamber.";
          break;
        case "heat_sinks":
          item.activeTimer = 3.2;
          t.chamberTempC = clamp(t.chamberTempC - 12, 705, 980);
          t.faultStressPct = clamp(t.faultStressPct - 8, 0, 100);
          t.surfaceNoise *= 0.25;
          for (const g of this.activeGeysers) {
            g.intensity *= 0.35;
          }
          t.score += 40;
          t.statusNote = "Superheated water diverted into underground heat sinks: geysers stabilized.";
          break;
        case "dampeners":
          item.activeTimer = 4;
          t.faultStressPct = clamp(t.faultStressPct - 26, 0, 100);
          t.eruptionRiskPct = clamp(t.eruptionRiskPct - 10, 0, 100);
          t.score += 50;
          t.statusNote = "Hydraulic dampeners locked onto caldera faults: slip risk suppressed.";
          break;
        case "seismic_charge":
          item.activeTimer = 2;
          t.chargeEcho = 1;
          t.cavityScanTimer = 10;
          t.score += 65;
          this.shockwaves.push({
            xNorm: 0.5,
            yNorm: 0.56,
            radius: 0.01,
            maxRadius: 0.48,
            alpha: 1,
            color: 3732223
          });
          t.statusNote = `Seismic charge reflection mapped: ${Math.round(t.crystalMushPct)}% solid crystal mush cavity structure.`;
          break;
      }
      this.recomputeDerived(t);
      this.callbacks.onIntervention?.(id);
      return true;
    }
    step(dt, isPlaying) {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      this.simTime += safeDt;
      const t = this.telemetry;
      for (const key of Object.keys(this.interventions)) {
        const item = this.interventions[key];
        if (item.cooldown > 0) item.cooldown = Math.max(0, item.cooldown - safeDt);
        if (item.activeTimer > 0) item.activeTimer = Math.max(0, item.activeTimer - safeDt);
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const s = this.shockwaves[i];
        s.radius += safeDt * 0.42;
        s.alpha = Math.max(0, 1 - s.radius / s.maxRadius);
        if (s.radius >= s.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
      if (t.chargeEcho > 0) t.chargeEcho = Math.max(0, t.chargeEcho - safeDt * 1.15);
      if (t.cavityScanTimer > 0) t.cavityScanTimer = Math.max(0, t.cavityScanTimer - safeDt);
      this.nextGeyserIn -= safeDt;
      if (this.nextGeyserIn <= 0 && !t.eruptionTriggered) {
        const geyserSpots = [0.33, 0.44, 0.58, 0.67];
        const spot = geyserSpots[Math.floor(this.rand() * geyserSpots.length)];
        const heatFactor = clamp((t.chamberTempC - 720) / 220, 0.25, 1);
        const ev = {
          xNorm: spot,
          intensity: 0.45 + heatFactor * 0.45,
          timer: 0,
          duration: 2.6 + this.rand() * 1.4
        };
        this.activeGeysers.push(ev);
        this.callbacks.onGeyser?.(ev);
        this.nextGeyserIn = 5 + this.rand() * 5 - heatFactor * 1.6;
      }
      let geyserNoise = 0;
      for (let i = this.activeGeysers.length - 1; i >= 0; i--) {
        const g = this.activeGeysers[i];
        g.timer += safeDt;
        const p = g.timer / g.duration;
        if (p >= 1) {
          this.activeGeysers.splice(i, 1);
        } else {
          const env = Math.sin(Math.PI * p);
          geyserNoise = Math.max(geyserNoise, env * g.intensity * 0.72);
        }
      }
      t.surfaceNoise = clamp(t.surfaceNoise * Math.exp(-safeDt * 2.5) + geyserNoise * safeDt * 4.2, 0.03, 1);
      if (t.eruptionTriggered) {
        const prevTimer = t.eruptionTimer;
        t.eruptionTimer += safeDt;
        t.deepHarmonic = 1;
        t.alertLevel = "erupting";
        t.seismicDiagnosis = "CALDERA BREACH \u2014 ERUPTION";
        this.sampleSeismograph(safeDt);
        if (prevTimer < 3.1 && t.eruptionTimer >= 3.1) {
          this.callbacks.onEruptionComplete?.();
        }
        return;
      }
      if (isPlaying) {
        t.daysElapsed += safeDt * 1.25;
        const silicaNorm = (t.silicaPct - 45) / 30;
        const gasNorm = t.gasInflowPct / 100;
        const targetTemp = 748 + gasNorm * 142 + silicaNorm * 24;
        const tempRate = this.interventions.cold_water.activeTimer > 0 ? -9.5 : (targetTemp - t.chamberTempC) * 0.045;
        t.chamberTempC = clamp(t.chamberTempC + tempRate * safeDt, 705, 980);
        const trappingCoeff = 0.25 + silicaNorm * 0.95;
        const naturalVent = (1.15 - silicaNorm * 0.88) * (t.gasPressurePct / 100) * 8.2;
        const activeBleed = this.interventions.bleed_gas.activeTimer > 0 ? 7.5 : 0;
        const gasDelta = gasNorm * trappingCoeff * 7.4 - naturalVent - activeBleed;
        t.gasPressurePct = clamp(t.gasPressurePct + gasDelta * safeDt, 4, 100);
        this.recomputeDerived(t);
        const meltFrac = (100 - t.crystalMushPct) / 100;
        const pressurePush = Math.max(0, t.gasPressurePct - 48) * 0.16 * (0.45 + meltFrac * 0.9);
        const naturalRelax = (1 - meltFrac * 0.4) * 1.9;
        const dampenerHold = this.interventions.dampeners.activeTimer > 0 ? 11.5 : 0;
        const heatSinkRelief = this.interventions.heat_sinks.activeTimer > 0 ? 2.8 : 0;
        t.faultStressPct = clamp(
          t.faultStressPct + (pressurePush - naturalRelax - dampenerHold - heatSinkRelief) * safeDt,
          4,
          100
        );
        const harmonicTarget = clamp(
          Math.max(0, t.gasPressurePct - 35) / 65 * 0.55 + Math.max(0, t.faultStressPct - 30) / 70 * 0.35 + Math.max(0, meltFrac - 0.25) * 0.35,
          0.02,
          1
        );
        t.deepHarmonic += (harmonicTarget - t.deepHarmonic) * Math.min(1, safeDt * 2.5);
        const mobilityFactor = clamp((78 - t.crystalMushPct) / 48, 0.08, 1);
        const riskTarget = clamp(
          (t.gasPressurePct * 0.52 + t.faultStressPct * 0.38 + silicaNorm * 22) * (0.35 + mobilityFactor * 0.78),
          0,
          100
        );
        const riskSpeed = riskTarget > t.eruptionRiskPct ? 0.28 : 0.42;
        t.eruptionRiskPct = clamp(t.eruptionRiskPct + (riskTarget - t.eruptionRiskPct) * riskSpeed * safeDt * 3, 0, 100);
        const filterQuality = 1 - Math.abs(t.sensorGainPct - 62) / 62;
        if (t.eruptionRiskPct < 75) {
          t.score += (6 + filterQuality * 6) * safeDt;
        }
        if (t.eruptionRiskPct >= 97.5 && t.gasPressurePct >= 82 && t.faultStressPct >= 70) {
          t.eruptionTriggered = true;
          t.eruptionTimer = 0;
          t.alertLevel = "erupting";
          t.seismicDiagnosis = "CALDERA BREACH \u2014 ERUPTION";
          t.statusNote = "CRITICAL CONTAINMENT FAILURE: Pyroclastic conduit breached caldera surface!";
          this.shockwaves.push({
            xNorm: 0.5,
            yNorm: 0.38,
            radius: 0.02,
            maxRadius: 0.85,
            alpha: 1,
            color: 16730923
          });
          this.callbacks.onEruptionStart?.();
        }
      }
      this.recomputeDerived(t);
      this.updateAlertState();
      this.sampleSeismograph(safeDt);
    }
    recomputeDerived(t) {
      const silicaNorm = (t.silicaPct - 45) / 30;
      const meltFrac = clamp((t.chamberTempC - 720) / 235, 0.06, 0.82);
      t.crystalMushPct = clamp((1 - meltFrac) * 100, 18, 94);
      const tempReduction = clamp((t.chamberTempC - 750) / 220, 0, 1) * 0.7;
      t.viscosityLog = clamp(2.6 + silicaNorm * 5.6 - tempReduction, 2.2, 8.5);
      t.gasPressureMPa = Math.round(45 + t.gasPressurePct * 3.75);
      const explosivity = clamp(
        silicaNorm * 0.48 + t.gasPressurePct / 100 * 0.34 + meltFrac * 0.32,
        0.08,
        1
      );
      t.projectedVEI = Math.round(clamp(2 + explosivity * 6, 2, 8));
      t.ashVolumeKm3 = Math.round(Math.pow(10, explosivity * 3.05) * 10) / 10;
      t.projectedCoolingC = Math.round((0.15 + Math.pow(explosivity, 1.85) * 7.6) * 10) / 10;
    }
    updateAlertState() {
      const t = this.telemetry;
      if (t.eruptionTriggered) {
        t.alertLevel = "erupting";
        return;
      }
      let next = "calm";
      if (t.eruptionRiskPct >= 74 || t.gasPressurePct >= 82 || t.faultStressPct >= 76) {
        next = "critical";
        t.seismicDiagnosis = "DEEP HARMONIC PRECURSOR";
      } else if (t.eruptionRiskPct >= 46 || t.deepHarmonic >= 0.42) {
        next = "elevated";
        t.seismicDiagnosis = "ELEVATED DEEP TREMOR";
      } else if (t.surfaceNoise >= 0.34) {
        next = "geyser";
        t.seismicDiagnosis = t.sensorGainPct >= 48 ? "HARMLESS GEYSER NOISE" : "NOISY SURFACE SIGNAL";
      } else {
        next = "calm";
        t.seismicDiagnosis = "CALM CRYSTAL MUSH";
      }
      t.alertLevel = next;
      if (next !== this.prevAlert) {
        this.prevAlert = next;
        this.callbacks.onAlertChange?.(next);
      }
    }
    sampleSeismograph(dt) {
      this.seismoSampleAccum += dt;
      const step = 1 / 30;
      const t = this.telemetry;
      while (this.seismoSampleAccum >= step) {
        this.seismoSampleAccum -= step;
        const time = this.simTime;
        const surfaceWave = (Math.sin(time * 41) * 0.5 + Math.sin(time * 67 + 1.3) * 0.35 + (this.rand() - 0.5) * 0.6) * t.surfaceNoise;
        const harmonicWave = (Math.sin(time * 13.5) * 0.72 + Math.sin(time * 27) * 0.28) * t.deepHarmonic;
        const chargeWave = Math.sin(time * 54) * t.chargeEcho * 0.95;
        const filterAtten = clamp(1 - t.sensorGainPct / 100 * 0.88, 0.1, 1);
        const deepBoost = 0.7 + t.sensorGainPct / 100 * 0.65;
        const raw = clamp(surfaceWave * 0.85 + harmonicWave * 0.75 + chargeWave, -1, 1);
        const filtered = clamp(
          surfaceWave * filterAtten * 0.55 + harmonicWave * deepBoost + chargeWave,
          -1,
          1
        );
        this.seismoHistory.push({
          raw,
          filtered,
          surface: clamp(surfaceWave, -1, 1),
          charge: clamp(chargeWave, -1, 1)
        });
        if (this.seismoHistory.length > this.maxSeismoSamples) {
          this.seismoHistory.shift();
        }
      }
    }
  };
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // src/ui/observatoryHud.ts
  var ObservatoryHud = class {
    sim;
    sound;
    actions;
    // Cached DOM references
    titleOverlay;
    eruptionOverlay;
    alertPill;
    alertPillText;
    hudDays;
    hudScore;
    statusNote;
    riskInline;
    seismoDiag;
    seismoCanvas;
    seismoCtx;
    valTemp;
    valMush;
    barMush;
    valGas;
    valGasPct;
    barGas;
    valVisc;
    valMagmaType;
    valCooling;
    valVei;
    sliderSilica;
    sliderGas;
    sliderGain;
    lblSilica;
    lblGas;
    lblGain;
    btnMute;
    scenarioBtns;
    actionBtns = /* @__PURE__ */ new Map();
    repCooling;
    repVei;
    repAsh;
    repDays;
    constructor(sim, sound, actions) {
      this.sim = sim;
      this.sound = sound;
      this.actions = actions;
      this.titleOverlay = byId("title-overlay");
      this.eruptionOverlay = byId("eruption-overlay");
      this.alertPill = byId("alert-pill");
      this.alertPillText = byId("alert-pill-text");
      this.hudDays = byId("hud-days");
      this.hudScore = byId("hud-score");
      this.statusNote = byId("status-note");
      this.riskInline = byId("risk-inline");
      this.seismoDiag = byId("seismo-diag");
      this.seismoCanvas = byId("seismo-canvas");
      this.seismoCtx = this.seismoCanvas.getContext("2d");
      this.valTemp = byId("val-temp");
      this.valMush = byId("val-mush");
      this.barMush = byId("bar-mush");
      this.valGas = byId("val-gas");
      this.valGasPct = byId("val-gas-pct");
      this.barGas = byId("bar-gas");
      this.valVisc = byId("val-visc");
      this.valMagmaType = byId("val-magma-type");
      this.valCooling = byId("val-cooling");
      this.valVei = byId("val-vei");
      this.sliderSilica = byId("slider-silica");
      this.sliderGas = byId("slider-gas");
      this.sliderGain = byId("slider-gain");
      this.lblSilica = byId("lbl-silica");
      this.lblGas = byId("lbl-gas");
      this.lblGain = byId("lbl-gain");
      this.btnMute = byId("btn-mute");
      this.scenarioBtns = Array.from(document.querySelectorAll(".scenario-btn"));
      for (const btn of Array.from(document.querySelectorAll(".action-btn"))) {
        const id = btn.dataset.action;
        if (id) this.actionBtns.set(id, btn);
      }
      this.repCooling = byId("rep-cooling");
      this.repVei = byId("rep-vei");
      this.repAsh = byId("rep-ash");
      this.repDays = byId("rep-days");
      this.bindEvents();
      this.syncSlidersFromSim();
      this.updateMuteLabel();
    }
    bindEvents() {
      byId("btn-start").addEventListener("click", () => {
        this.actions.onStart();
      });
      byId("btn-restart-eruption").addEventListener("click", () => {
        this.actions.onReset();
      });
      byId("btn-reset").addEventListener("click", () => {
        this.sound.playSfx("click");
        this.actions.onReset();
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteLabel();
      });
      for (const btn of this.scenarioBtns) {
        btn.addEventListener("click", () => {
          const scenario = btn.dataset.scenario;
          if (!scenario) return;
          this.sound.playSfx("click");
          this.actions.onScenario(scenario);
        });
      }
      this.sliderSilica.addEventListener("input", () => {
        this.actions.onParamChange("silicaPct", Number(this.sliderSilica.value));
      });
      this.sliderGas.addEventListener("input", () => {
        this.actions.onParamChange("gasInflowPct", Number(this.sliderGas.value));
      });
      this.sliderGain.addEventListener("input", () => {
        this.actions.onParamChange("sensorGainPct", Number(this.sliderGain.value));
      });
      this.actionBtns.forEach((btn, id) => {
        btn.addEventListener("click", () => {
          this.actions.onIntervention(id);
        });
      });
      window.addEventListener("keydown", (e) => {
        if (e.target instanceof HTMLInputElement && e.key !== "Enter") return;
        if (e.key === "1") this.actions.onIntervention("cold_water");
        else if (e.key === "2") this.actions.onIntervention("bleed_gas");
        else if (e.key === "3") this.actions.onIntervention("heat_sinks");
        else if (e.key === "4") this.actions.onIntervention("dampeners");
        else if (e.key === "5") this.actions.onIntervention("seismic_charge");
        else if (e.key === "Enter" || e.key === " ") {
          if (!this.titleOverlay.classList.contains("hidden")) {
            e.preventDefault();
            this.actions.onStart();
          }
        }
      });
    }
    syncSlidersFromSim() {
      const t = this.sim.telemetry;
      this.sliderSilica.value = String(Math.round(t.silicaPct));
      this.sliderGas.value = String(Math.round(t.gasInflowPct));
      this.sliderGain.value = String(Math.round(t.sensorGainPct));
      for (const btn of this.scenarioBtns) {
        btn.classList.toggle("active", btn.dataset.scenario === t.scenario);
      }
    }
    setScreen(screen) {
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.eruptionOverlay.classList.toggle("hidden", screen !== "gameover");
      if (screen === "gameover") {
        const t = this.sim.telemetry;
        this.repCooling.textContent = `-${t.projectedCoolingC.toFixed(1)}\xB0C`;
        this.repVei.textContent = `VEI ${t.projectedVEI}`;
        this.repAsh.textContent = `${t.ashVolumeKm3} km\xB3`;
        this.repDays.textContent = `${Math.floor(t.daysElapsed)} d`;
      }
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.sound.isMuted() ? "SFX OFF" : "SFX ON";
    }
    render() {
      const t = this.sim.telemetry;
      this.alertPill.className = `alert-pill ${t.alertLevel}`;
      this.alertPillText.textContent = t.seismicDiagnosis;
      this.seismoDiag.textContent = t.seismicDiagnosis;
      this.seismoDiag.style.color = t.alertLevel === "critical" || t.alertLevel === "erupting" ? "var(--crimson)" : t.alertLevel === "elevated" ? "var(--amber)" : t.alertLevel === "geyser" ? "var(--cyan)" : "var(--emerald)";
      this.hudDays.textContent = String(Math.floor(t.daysElapsed));
      this.hudScore.textContent = String(Math.floor(t.score));
      this.statusNote.textContent = t.statusNote;
      const riskInt = Math.round(t.eruptionRiskPct);
      this.riskInline.textContent = `RISK ${riskInt}%`;
      this.riskInline.style.color = riskInt >= 72 ? "var(--crimson)" : riskInt >= 45 ? "var(--amber)" : "var(--emerald)";
      this.valTemp.textContent = `${Math.round(t.chamberTempC)}\xB0C`;
      const mushInt = Math.round(t.crystalMushPct);
      this.valMush.textContent = `${mushInt}% Solid Mush`;
      this.barMush.style.width = `${mushInt}%`;
      this.barMush.style.backgroundColor = mushInt >= 70 ? "var(--emerald)" : mushInt >= 50 ? "var(--amber)" : "var(--crimson)";
      this.valGas.textContent = `${t.gasPressureMPa} MPa`;
      const gasInt = Math.round(t.gasPressurePct);
      this.valGasPct.textContent = `${gasInt}% Critical`;
      this.barGas.style.width = `${gasInt}%`;
      this.barGas.style.backgroundColor = gasInt >= 75 ? "var(--crimson)" : gasInt >= 50 ? "var(--amber)" : "var(--cyan)";
      this.valVisc.textContent = `10^${t.viscosityLog.toFixed(1)} Pa\xB7s`;
      this.valMagmaType.textContent = t.silicaPct < 54 ? "Basaltic (Runny)" : t.silicaPct < 64 ? "Andesitic (Medium)" : "Rhyolitic (Thick)";
      this.valCooling.textContent = `-${t.projectedCoolingC.toFixed(1)}\xB0C`;
      this.valCooling.style.color = t.projectedCoolingC >= 4 ? "var(--crimson)" : t.projectedCoolingC >= 1.8 ? "var(--amber)" : "var(--cyan)";
      this.valVei.textContent = `VEI ${t.projectedVEI} \xB7 ${t.ashVolumeKm3} km\xB3`;
      this.lblSilica.textContent = `${Math.round(t.silicaPct)}%`;
      this.lblGas.textContent = `${Math.round(t.gasInflowPct)}%`;
      this.lblGain.textContent = `${Math.round(t.sensorGainPct)}%`;
      this.actionBtns.forEach((btn, id) => {
        const state = this.sim.interventions[id];
        const onCooldown = state.cooldown > 0 || t.eruptionTriggered;
        btn.disabled = onCooldown;
        btn.classList.toggle("active-effect", state.activeTimer > 0);
        const bar = btn.querySelector(".cd-bar");
        if (bar) {
          const pct = state.cooldown > 0 ? state.cooldown / state.maxCooldown * 100 : 0;
          bar.style.width = `${pct.toFixed(1)}%`;
        }
      });
      this.drawSeismograph();
    }
    drawSeismograph() {
      const ctx = this.seismoCtx;
      if (!ctx) return;
      const w = this.seismoCanvas.width;
      const h = this.seismoCanvas.height;
      const midY = h * 0.5;
      const history = this.sim.seismoHistory;
      const n = history.length;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 242, 255, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 32) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();
      const threshOffset = (0.14 + (1 - this.sim.telemetry.sensorGainPct / 100) * 0.28) * h;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(255, 184, 48, 0.35)";
      ctx.beginPath();
      ctx.moveTo(0, midY - threshOffset);
      ctx.lineTo(w, midY - threshOffset);
      ctx.moveTo(0, midY + threshOffset);
      ctx.lineTo(w, midY + threshOffset);
      ctx.stroke();
      ctx.restore();
      if (n < 2) return;
      ctx.strokeStyle = "rgba(255, 184, 48, 0.45)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = i / (n - 1) * w;
        const y = midY - history[i].surface * (h * 0.42);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const isCrit = this.sim.telemetry.alertLevel === "critical" || this.sim.telemetry.alertLevel === "erupting";
      ctx.save();
      ctx.strokeStyle = isCrit ? "#ff4757" : "#38f2ff";
      ctx.shadowColor = isCrit ? "#ff4757" : "#38f2ff";
      ctx.shadowBlur = 7;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = i / (n - 1) * w;
        const y = midY - history[i].filtered * (h * 0.44);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      if (this.sim.telemetry.chargeEcho > 0.02 || history.some((s) => Math.abs(s.charge) > 0.05)) {
        ctx.strokeStyle = "#2ee68a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const x = i / (n - 1) * w;
          const y = midY - history[i].charge * (h * 0.44);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  };
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required element #${id}`);
    return el;
  }

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    let screen = "title";
    let paused = false;
    const sound = new SoundEngine();
    void sound.preload();
    let hud;
    const sim = new VolcanoSim({
      onGeyser: () => {
        if (screen === "playing") {
          sound.playSfx("geyser", { volume: 0.35 });
        }
      },
      onIntervention: (id) => {
        const map = {
          cold_water: "water",
          bleed_gas: "gas",
          heat_sinks: "heatsink",
          dampeners: "dampener",
          seismic_charge: "charge"
        };
        sound.playSfx(map[id]);
      },
      onAlertChange: (level) => {
        if (screen === "playing" && (level === "elevated" || level === "critical")) {
          sound.playSfx("alarm", { volume: 0.62 });
        }
      },
      onEruptionStart: () => {
        sound.playSfx("eruption", { volume: 0.9 });
      },
      onEruptionComplete: () => {
        screen = "gameover";
        hud.setScreen("gameover");
        syncWindowState();
      }
    });
    const startGame = () => {
      sound.unlockAndStartBgm();
      sound.playSfx("click");
      screen = "playing";
      paused = false;
      hud.setScreen("playing");
      syncWindowState();
    };
    const resetGame = (scenario) => {
      sound.unlockAndStartBgm();
      sim.reset(scenario ?? sim.telemetry.scenario);
      screen = "playing";
      paused = false;
      hud.syncSlidersFromSim();
      hud.setScreen("playing");
      hud.render();
      syncWindowState();
    };
    const loadScenario = (scenario) => {
      sim.reset(scenario);
      hud.syncSlidersFromSim();
      if (screen === "gameover") {
        screen = "playing";
        hud.setScreen("playing");
      }
      hud.render();
      syncWindowState();
    };
    const triggerIntervention = (id) => {
      if (screen !== "playing") return false;
      const ok = sim.triggerIntervention(id);
      if (ok) {
        hud.render();
        syncWindowState();
      }
      return ok;
    };
    const setParameter = (param, value) => {
      sim.setParameter(param, value);
      hud.syncSlidersFromSim();
      hud.render();
      syncWindowState();
    };
    hud = new ObservatoryHud(sim, sound, {
      onStart: startGame,
      onReset: resetGame,
      onScenario: loadScenario,
      onIntervention: triggerIntervention,
      onParamChange: setParameter
    });
    hud.setScreen("title");
    const scene = new CrossSectionScene();
    scene.bindRuntime(sim, triggerIntervention, () => screen === "playing");
    const host = document.getElementById("game-canvas-host");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: host,
      backgroundColor: "#060a10",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: host.clientWidth || 800,
        height: host.clientHeight || 600,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          paused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          paused = false;
        });
      }
    });
    let lastTime = performance.now();
    let hudAccum = 0;
    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1e3, 0.05);
      lastTime = now;
      if (!paused) {
        sim.step(dt, screen === "playing");
        hudAccum += dt;
        if (hudAccum >= 1 / 30) {
          hudAccum = 0;
          hud.render();
          syncWindowState();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const syncWindowState = () => {
      if (!window.game) return;
      window.game.state.screen = screen;
      window.game.state.score = Math.floor(sim.telemetry.score);
      window.game.state.lives = sim.telemetry.eruptionTriggered ? 0 : 1;
      window.game.state.telemetry = { ...sim.telemetry };
    };
    window.game = {
      state: {
        screen,
        score: 0,
        lives: 1,
        player: { x: 0.5, y: 0.5 },
        telemetry: { ...sim.telemetry }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt, screen === "playing");
        }
        hud.render();
        syncWindowState();
      },
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
        lastTime = performance.now();
      },
      startGame,
      resetGame,
      triggerIntervention,
      setParameter,
      loadScenario
    };
    hud.render();
    syncWindowState();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU9Ra2NVOC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRFbmdpbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9Dcm9zc1NlY3Rpb25TY2VuZS50cyIsICIuLi9zcmMvc2ltL3ZvbGNhbm9TaW0udHMiLCAiLi4vc3JjL3VpL29ic2VydmF0b3J5SHVkLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBDcm9zc1NlY3Rpb25TY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Nyb3NzU2VjdGlvblNjZW5lJztcbmltcG9ydCB7IFZvbGNhbm9TaW0gfSBmcm9tICcuL3NpbS92b2xjYW5vU2ltJztcbmltcG9ydCB7IEdhbWVTY3JlZW4sIEludGVydmVudGlvbklkLCBTY2VuYXJpb0lkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeUh1ZCB9IGZyb20gJy4vdWkvb2JzZXJ2YXRvcnlIdWQnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGNsZWFubHkgaWYgRm9udEZhY2VTZXQgaXMgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGxldCBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBsZXQgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgbGV0IGh1ZCE6IE9ic2VydmF0b3J5SHVkO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBWb2xjYW5vU2ltKHtcbiAgICBvbkdleXNlcjogKCkgPT4ge1xuICAgICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ2dleXNlcicsIHsgdm9sdW1lOiAwLjM1IH0pO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25JbnRlcnZlbnRpb246IChpZCkgPT4ge1xuICAgICAgY29uc3QgbWFwOiBSZWNvcmQ8SW50ZXJ2ZW50aW9uSWQsICd3YXRlcicgfCAnZ2FzJyB8ICdoZWF0c2luaycgfCAnZGFtcGVuZXInIHwgJ2NoYXJnZSc+ID0ge1xuICAgICAgICBjb2xkX3dhdGVyOiAnd2F0ZXInLFxuICAgICAgICBibGVlZF9nYXM6ICdnYXMnLFxuICAgICAgICBoZWF0X3NpbmtzOiAnaGVhdHNpbmsnLFxuICAgICAgICBkYW1wZW5lcnM6ICdkYW1wZW5lcicsXG4gICAgICAgIHNlaXNtaWNfY2hhcmdlOiAnY2hhcmdlJyxcbiAgICAgIH07XG4gICAgICBzb3VuZC5wbGF5U2Z4KG1hcFtpZF0pO1xuICAgIH0sXG4gICAgb25BbGVydENoYW5nZTogKGxldmVsKSA9PiB7XG4gICAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycgJiYgKGxldmVsID09PSAnZWxldmF0ZWQnIHx8IGxldmVsID09PSAnY3JpdGljYWwnKSkge1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdhbGFybScsIHsgdm9sdW1lOiAwLjYyIH0pO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25FcnVwdGlvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdlcnVwdGlvbicsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgfSxcbiAgICBvbkVydXB0aW9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgIHNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICBodWQuc2V0U2NyZWVuKCdnYW1lb3ZlcicpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3Qgc3RhcnRHYW1lID0gKCk6IHZvaWQgPT4ge1xuICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgcGF1c2VkID0gZmFsc2U7XG4gICAgaHVkLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9O1xuXG4gIGNvbnN0IHJlc2V0R2FtZSA9IChzY2VuYXJpbz86IFNjZW5hcmlvSWQpOiB2b2lkID0+IHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNpbS5yZXNldChzY2VuYXJpbyA/PyBzaW0udGVsZW1ldHJ5LnNjZW5hcmlvKTtcbiAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgcGF1c2VkID0gZmFsc2U7XG4gICAgaHVkLnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICAgIGh1ZC5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICBodWQucmVuZGVyKCk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH07XG5cbiAgY29uc3QgbG9hZFNjZW5hcmlvID0gKHNjZW5hcmlvOiBTY2VuYXJpb0lkKTogdm9pZCA9PiB7XG4gICAgc2ltLnJlc2V0KHNjZW5hcmlvKTtcbiAgICBodWQuc3luY1NsaWRlcnNGcm9tU2ltKCk7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgaHVkLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIH1cbiAgICBodWQucmVuZGVyKCk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH07XG5cbiAgY29uc3QgdHJpZ2dlckludGVydmVudGlvbiA9IChpZDogSW50ZXJ2ZW50aW9uSWQpOiBib29sZWFuID0+IHtcbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBvayA9IHNpbS50cmlnZ2VySW50ZXJ2ZW50aW9uKGlkKTtcbiAgICBpZiAob2spIHtcbiAgICAgIGh1ZC5yZW5kZXIoKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH1cbiAgICByZXR1cm4gb2s7XG4gIH07XG5cbiAgY29uc3Qgc2V0UGFyYW1ldGVyID0gKFxuICAgIHBhcmFtOiAnc2lsaWNhUGN0JyB8ICdnYXNJbmZsb3dQY3QnIHwgJ3NlbnNvckdhaW5QY3QnLFxuICAgIHZhbHVlOiBudW1iZXJcbiAgKTogdm9pZCA9PiB7XG4gICAgc2ltLnNldFBhcmFtZXRlcihwYXJhbSwgdmFsdWUpO1xuICAgIGh1ZC5zeW5jU2xpZGVyc0Zyb21TaW0oKTtcbiAgICBodWQucmVuZGVyKCk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH07XG5cbiAgaHVkID0gbmV3IE9ic2VydmF0b3J5SHVkKHNpbSwgc291bmQsIHtcbiAgICBvblN0YXJ0OiBzdGFydEdhbWUsXG4gICAgb25SZXNldDogcmVzZXRHYW1lLFxuICAgIG9uU2NlbmFyaW86IGxvYWRTY2VuYXJpbyxcbiAgICBvbkludGVydmVudGlvbjogdHJpZ2dlckludGVydmVudGlvbixcbiAgICBvblBhcmFtQ2hhbmdlOiBzZXRQYXJhbWV0ZXIsXG4gIH0pO1xuICBodWQuc2V0U2NyZWVuKCd0aXRsZScpO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IENyb3NzU2VjdGlvblNjZW5lKCk7XG4gIHNjZW5lLmJpbmRSdW50aW1lKHNpbSwgdHJpZ2dlckludGVydmVudGlvbiwgKCkgPT4gc2NyZWVuID09PSAncGxheWluZycpO1xuXG4gIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMtaG9zdCcpITtcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBob3N0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjBhMTAnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IGhvc3QuY2xpZW50V2lkdGggfHwgODAwLFxuICAgICAgaGVpZ2h0OiBob3N0LmNsaWVudEhlaWdodCB8fCA2MDAsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBwYXVzZWQgPSB0cnVlO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBGaXhlZC1yYXRlIHNpbXVsYXRpb24gJiBIVUQgbG9vcCBzeW5jaHJvbml6ZWQgd2l0aCBhbmltYXRpb24gZnJhbWVzXG4gIGxldCBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBsZXQgaHVkQWNjdW0gPSAwO1xuXG4gIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSBsYXN0VGltZSkgLyAxMDAwLCAwLjA1KTtcbiAgICBsYXN0VGltZSA9IG5vdztcblxuICAgIGlmICghcGF1c2VkKSB7XG4gICAgICBzaW0uc3RlcChkdCwgc2NyZWVuID09PSAncGxheWluZycpO1xuICAgICAgaHVkQWNjdW0gKz0gZHQ7XG4gICAgICBpZiAoaHVkQWNjdW0gPj0gMSAvIDMwKSB7XG4gICAgICAgIGh1ZEFjY3VtID0gMDtcbiAgICAgICAgaHVkLnJlbmRlcigpO1xuICAgICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcblxuICBjb25zdCBzeW5jV2luZG93U3RhdGUgPSAoKTogdm9pZCA9PiB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHNjcmVlbjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IE1hdGguZmxvb3Ioc2ltLnRlbGVtZXRyeS5zY29yZSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSBzaW0udGVsZW1ldHJ5LmVydXB0aW9uVHJpZ2dlcmVkID8gMCA6IDE7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudGVsZW1ldHJ5ID0geyAuLi5zaW0udGVsZW1ldHJ5IH07XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBwbGF5ZXI6IHsgeDogMC41LCB5OiAwLjUgfSxcbiAgICAgIHRlbGVtZXRyeTogeyAuLi5zaW0udGVsZW1ldHJ5IH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQsIHNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICAgIH1cbiAgICAgIGh1ZC5yZW5kZXIoKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBwYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgcGF1c2VkID0gZmFsc2U7XG4gICAgICBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lLFxuICAgIHJlc2V0R2FtZSxcbiAgICB0cmlnZ2VySW50ZXJ2ZW50aW9uLFxuICAgIHNldFBhcmFtZXRlcixcbiAgICBsb2FkU2NlbmFyaW8sXG4gIH07XG5cbiAgaHVkLnJlbmRlcigpO1xuICBzeW5jV2luZG93U3RhdGUoKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAnd2F0ZXInXG4gIHwgJ2dhcydcbiAgfCAnaGVhdHNpbmsnXG4gIHwgJ2RhbXBlbmVyJ1xuICB8ICdjaGFyZ2UnXG4gIHwgJ2dleXNlcidcbiAgfCAnYWxhcm0nXG4gIHwgJ2VydXB0aW9uJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd5ZWxsb3dzdG9uZV9tYWdtYV93YXRjaF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vb2JzZXJ2YXRvcnlfYW1iaWVudC5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICB3YXRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F0ZXIud2F2JyxcbiAgICAgIGdhczogJ2Fzc2V0cy9hdWRpby9zZnhfZ2FzLndhdicsXG4gICAgICBoZWF0c2luazogJ2Fzc2V0cy9hdWRpby9zZnhfaGVhdHNpbmsud2F2JyxcbiAgICAgIGRhbXBlbmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9kYW1wZW5lci53YXYnLFxuICAgICAgY2hhcmdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGFyZ2Uud2F2JyxcbiAgICAgIGdleXNlcjogJ2Fzc2V0cy9hdWRpby9zZnhfZ2V5c2VyLndhdicsXG4gICAgICBhbGFybTogJ2Fzc2V0cy9hdWRpby9zZnhfYWxhcm0ud2F2JyxcbiAgICAgIGVydXB0aW9uOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnVwdGlvbi53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43OCxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDQsXG4gICAgICBtaW5HYXBNczoga2V5ID09PSAnYWxhcm0nID8gMTIwMCA6IDc1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBuZXh0ID0gIXRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBWb2xjYW5vU2ltIH0gZnJvbSAnLi4vc2ltL3ZvbGNhbm9TaW0nO1xuaW1wb3J0IHsgSW50ZXJ2ZW50aW9uSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBNYWdtYUJ1YmJsZSB7XG4gIHU6IG51bWJlcjsgLy8gLTEuLjEgaG9yaXpvbnRhbCBvZmZzZXQgaW5zaWRlIGNoYW1iZXJcbiAgdjogbnVtYmVyOyAvLyAwLi4xIHZlcnRpY2FsICgxPWJvdHRvbSwgMD1yb29mKVxuICByOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdGVhbVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDcnlzdGFsTm9kZSB7XG4gIHU6IG51bWJlcjtcbiAgdjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHRocmVzaG9sZDogbnVtYmVyOyAvLyB2aXNpYmxlIHdoZW4gY3J5c3RhbE11c2hQY3QgPj0gdGhyZXNob2xkXG59XG5cbmV4cG9ydCBjbGFzcyBDcm9zc1NlY3Rpb25TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogVm9sY2Fub1NpbTtcbiAgcHJpdmF0ZSBvbkhvdHNwb3RBY3Rpb24hOiAoaWQ6IEludGVydmVudGlvbklkKSA9PiB2b2lkO1xuICBwcml2YXRlIGdldElzUGxheWluZyE6ICgpID0+IGJvb2xlYW47XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXRpb25MZWZ0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXRpb25SaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkcmlsbFJpZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkYW1wZW5lckxlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGFtcGVuZXJSaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIGdmeFVuZGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdmeE92ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NhbkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaG90c3BvdExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuXG4gIHByaXZhdGUgYnViYmxlczogTWFnbWFCdWJibGVbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogU3RlYW1QYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgY3J5c3RhbHM6IENyeXN0YWxOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICAvLyBDb3Zlci1maXQgaW1hZ2UgdHJhbnNmb3JtIG1ldHJpY3NcbiAgcHJpdmF0ZSBpbWdYID0gMDtcbiAgcHJpdmF0ZSBpbWdZID0gMDtcbiAgcHJpdmF0ZSBpbWdXID0gMTI4MDtcbiAgcHJpdmF0ZSBpbWdIID0gNzIwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQ3Jvc3NTZWN0aW9uU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRSdW50aW1lKFxuICAgIHNpbTogVm9sY2Fub1NpbSxcbiAgICBvbkhvdHNwb3RBY3Rpb246IChpZDogSW50ZXJ2ZW50aW9uSWQpID0+IHZvaWQsXG4gICAgZ2V0SXNQbGF5aW5nOiAoKSA9PiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMub25Ib3RzcG90QWN0aW9uID0gb25Ib3RzcG90QWN0aW9uO1xuICAgIHRoaXMuZ2V0SXNQbGF5aW5nID0gZ2V0SXNQbGF5aW5nO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYWxkZXJhX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jYWxkZXJhX2Nyb3NzX3NlY3Rpb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzZWlzbWljX3N0YXRpb24nLCAnYXNzZXRzL3Nwcml0ZXMvc2Vpc21pY19zdGF0aW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZHJpbGxfcmlnJywgJ2Fzc2V0cy9zcHJpdGVzL2RyaWxsX3JpZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2h5ZHJhdWxpY19kYW1wZW5lcicsICdhc3NldHMvc3ByaXRlcy9oeWRyYXVsaWNfZGFtcGVuZXIucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmhvdHNwb3RMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmluaXRNYWdtYUVudGl0aWVzKCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGdlb2xvZ2ljYWwgY3Jvc3Mtc2VjdGlvblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYWxkZXJhX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1Yi1zdXJmYWNlIGR5bmFtaWMgZ3JhcGhpY3MgKG1hZ21hIGNoYW1iZXIsIGNyeXN0YWwgbXVzaCwgYnViYmxlcywgaGVhdCBzaW5rcywgc2hhZnRzKVxuICAgIHRoaXMuZ2Z4VW5kZXIgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgb2JzZXJ2YXRvcnkgZXF1aXBtZW50IHNwcml0ZXNcbiAgICB0aGlzLnN0YXRpb25MZWZ0ID0gdGhpcy5tYWtlRXF1aXBtZW50KCdzZWlzbWljX3N0YXRpb24nLCAnc2Vpc21pY19jaGFyZ2UnLCAnU0VJU01JQyBBUlJBWScpO1xuICAgIHRoaXMuc3RhdGlvblJpZ2h0ID0gdGhpcy5tYWtlRXF1aXBtZW50KCdzZWlzbWljX3N0YXRpb24nLCAnaGVhdF9zaW5rcycsICdIRUFUIFNJTksnKTtcbiAgICB0aGlzLmRyaWxsUmlnID0gdGhpcy5tYWtlRXF1aXBtZW50KCdkcmlsbF9yaWcnLCAnY29sZF93YXRlcicsICdJTkpFQ1QgLyBWRU5UJyk7XG4gICAgdGhpcy5kYW1wZW5lckxlZnQgPSB0aGlzLm1ha2VFcXVpcG1lbnQoJ2h5ZHJhdWxpY19kYW1wZW5lcicsICdkYW1wZW5lcnMnLCAnRkFVTFQgQ0xBTVAnKTtcbiAgICB0aGlzLmRhbXBlbmVyUmlnaHQgPSB0aGlzLm1ha2VFcXVpcG1lbnQoJ2h5ZHJhdWxpY19kYW1wZW5lcicsICdkYW1wZW5lcnMnLCAnRkFVTFQgQ0xBTVAnKTtcblxuICAgIC8vIEZvcmVncm91bmQgZHluYW1pYyBncmFwaGljcyAoc3RlYW0sIHNob2Nrd2F2ZXMsIGVydXB0aW9uIHBsdW1lLCBzb25hciBncmlkKVxuICAgIHRoaXMuZ2Z4T3ZlciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy5zY2FuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMzhmMmZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg2LCAxMiwgMjAsIDAuODIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG1ha2VFcXVpcG1lbnQoXG4gICAgdGV4dHVyZUtleTogc3RyaW5nLFxuICAgIGFjdGlvbklkOiBJbnRlcnZlbnRpb25JZCxcbiAgICBsYWJlbFRleHQ6IHN0cmluZ1xuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2Uge1xuICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgdGV4dHVyZUtleSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjg1KVxuICAgICAgLnNldERlcHRoKDEwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGltZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5nZXRJc1BsYXlpbmcoKSkge1xuICAgICAgICB0aGlzLm9uSG90c3BvdEFjdGlvbihhY3Rpb25JZCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgaW1nLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGltZy5zZXRUaW50KDB4OWZmN2ZmKTtcbiAgICB9KTtcbiAgICBpbWcub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBpbWcuY2xlYXJUaW50KCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWxUZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnOXB4JyxcbiAgICAgICAgY29sb3I6ICcjYzllOGZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg3LCAxMSwgMTcsIDAuNzIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAxIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuICAgIGxibC5zZXREYXRhKCdvd25lcicsIGltZyk7XG4gICAgdGhpcy5ob3RzcG90TGFiZWxzLnB1c2gobGJsKTtcblxuICAgIHJldHVybiBpbWc7XG4gIH1cblxuICBwcml2YXRlIGluaXRNYWdtYUVudGl0aWVzKCk6IHZvaWQge1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzQ7IGkrKykge1xuICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICB1OiAoKGkgKiAzNykgJSAxMDApIC8gNTAgLSAxLFxuICAgICAgICB2OiAoKGkgKiA1MykgJSAxMDApIC8gMTAwLFxuICAgICAgICByOiAzICsgKGkgJSA1KSAqIDEuNCxcbiAgICAgICAgc3BlZWQ6IDAuMTIgKyAoKGkgKiAxOSkgJSAxMCkgKiAwLjAyNSxcbiAgICAgICAgcGhhc2U6IGkgKiAwLjcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNyeXN0YWxzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1ODsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IGkgKiAyLjM5OTk2O1xuICAgICAgY29uc3QgcmFkID0gTWF0aC5zcXJ0KChpICsgMC41KSAvIDU4KTtcbiAgICAgIHRoaXMuY3J5c3RhbHMucHVzaCh7XG4gICAgICAgIHU6IE1hdGguY29zKGFuZ2xlKSAqIHJhZCAqIDAuOTIsXG4gICAgICAgIHY6IDAuMTQgKyAoTWF0aC5zaW4oYW5nbGUpICogcmFkICogMC40MiArIDAuNDIpLFxuICAgICAgICBzaXplOiA3ICsgKGkgJSA0KSAqIDMuMixcbiAgICAgICAgdGhyZXNob2xkOiAyMiArIChpIC8gNTgpICogNjgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UgfHwgdyA8PSAwIHx8IGggPD0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdGV4VyA9IDIwNDg7XG4gICAgY29uc3QgdGV4SCA9IDEwMjQ7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gdGV4VywgaCAvIHRleEgpO1xuICAgIHRoaXMuaW1nVyA9IHRleFcgKiBzY2FsZTtcbiAgICB0aGlzLmltZ0ggPSB0ZXhIICogc2NhbGU7XG4gICAgdGhpcy5pbWdYID0gdyAqIDAuNTtcbiAgICB0aGlzLmltZ1kgPSBoICogMC41O1xuXG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHRoaXMuaW1nWCwgdGhpcy5pbWdZKS5zZXREaXNwbGF5U2l6ZSh0aGlzLmltZ1csIHRoaXMuaW1nSCk7XG5cbiAgICAvLyBTY2FsZSBlcXVpcG1lbnQgcHJvcG9ydGlvbmFsbHkgdG8gdmlld3BvcnQgaGVpZ2h0XG4gICAgY29uc3QgZXFTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKGggLyA3MjAsIDAuNDgsIDEuMTUpO1xuXG4gICAgY29uc3QgcExlZnQgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuMjcsIDAuMzcpO1xuICAgIHRoaXMuc3RhdGlvbkxlZnQuc2V0UG9zaXRpb24ocExlZnQueCwgcExlZnQueSkuc2V0U2NhbGUoMC4yNCAqIGVxU2NhbGUpO1xuXG4gICAgY29uc3QgcFJpZ2h0ID0gdGhpcy5ub3JtVG9Xb3JsZCgwLjc0LCAwLjM3KTtcbiAgICB0aGlzLnN0YXRpb25SaWdodC5zZXRQb3NpdGlvbihwUmlnaHQueCwgcFJpZ2h0LnkpLnNldFNjYWxlKDAuMjQgKiBlcVNjYWxlKTtcblxuICAgIGNvbnN0IHBEcmlsbCA9IHRoaXMubm9ybVRvV29ybGQoMC41MCwgMC40MCk7XG4gICAgdGhpcy5kcmlsbFJpZy5zZXRQb3NpdGlvbihwRHJpbGwueCwgcERyaWxsLnkpLnNldFNjYWxlKDAuMjggKiBlcVNjYWxlKTtcblxuICAgIGNvbnN0IHBEYW1wTCA9IHRoaXMubm9ybVRvV29ybGQoMC4zMiwgMC41Nyk7XG4gICAgdGhpcy5kYW1wZW5lckxlZnQuc2V0UG9zaXRpb24ocERhbXBMLngsIHBEYW1wTC55KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFNjYWxlKDAuMiAqIGVxU2NhbGUpO1xuXG4gICAgY29uc3QgcERhbXBSID0gdGhpcy5ub3JtVG9Xb3JsZCgwLjY4LCAwLjU3KTtcbiAgICB0aGlzLmRhbXBlbmVyUmlnaHQuc2V0UG9zaXRpb24ocERhbXBSLngsIHBEYW1wUi55KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFNjYWxlKDAuMiAqIGVxU2NhbGUpO1xuXG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy5ob3RzcG90TGFiZWxzKSB7XG4gICAgICBjb25zdCBvd25lciA9IGxibC5nZXREYXRhKCdvd25lcicpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICAgIGlmIChvd25lcikge1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24ob3duZXIueCwgb3duZXIueSArIChvd25lci5vcmlnaW5ZID4gMC42ID8gNCA6IDI2ICogZXFTY2FsZSkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHBTY2FuID0gdGhpcy5ub3JtVG9Xb3JsZCgwLjUsIDAuODMpO1xuICAgIHRoaXMuc2NhbkxhYmVsLnNldFBvc2l0aW9uKHBTY2FuLngsIHBTY2FuLnkpO1xuICB9XG5cbiAgcHJpdmF0ZSBub3JtVG9Xb3JsZChueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5pbWdYIC0gdGhpcy5pbWdXICogMC41ICsgbnggKiB0aGlzLmltZ1csXG4gICAgICB5OiB0aGlzLmltZ1kgLSB0aGlzLmltZ0ggKiAwLjUgKyBueSAqIHRoaXMuaW1nSCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICB0aGlzLmdmeFVuZGVyLmNsZWFyKCk7XG4gICAgdGhpcy5nZnhPdmVyLmNsZWFyKCk7XG5cbiAgICBjb25zdCB0ID0gdGhpcy5zaW0udGVsZW1ldHJ5O1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFN1YnRsZSBjYW1lcmEgc2hha2UgZHVyaW5nIGRlZXAgaGFybW9uaWMgdHJlbW9ycyBvciBlcnVwdGlvblxuICAgIGlmICh0LmVydXB0aW9uVHJpZ2dlcmVkKSB7XG4gICAgICBjb25zdCBzaGFrZSA9IE1hdGgubWF4KDAsIDEgLSB0LmVydXB0aW9uVGltZXIgKiAwLjI1KSAqIDk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRTY3JvbGwoXG4gICAgICAgIChNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1NSkgKiBzaGFrZSkgfCAwLFxuICAgICAgICAoTWF0aC5jb3ModGhpcy5lbGFwc2VkICogNDkpICogc2hha2UpIHwgMFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHQuZGVlcEhhcm1vbmljID4gMC41NSkge1xuICAgICAgY29uc3Qgc2hha2UgPSAodC5kZWVwSGFybW9uaWMgLSAwLjU1KSAqIDQuNTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFNjcm9sbChcbiAgICAgICAgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMzgpICogc2hha2UsXG4gICAgICAgIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDMxKSAqIHNoYWtlICogMC42XG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRTY3JvbGwoMCwgMCk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3TWFnbWFDaGFtYmVyKGR0KTtcbiAgICB0aGlzLmRyYXdTaGFmdHNBbmRIZWF0U2lua3MoKTtcbiAgICB0aGlzLmRyYXdGYXVsdExpbmVzKCk7XG4gICAgdGhpcy51cGRhdGVBbmREcmF3UGFydGljbGVzKGR0KTtcbiAgICB0aGlzLmRyYXdTaG9ja3dhdmVzQW5kU29uYXIoKTtcblxuICAgIGlmICh0LmVydXB0aW9uVHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLmRyYXdFcnVwdGlvblNlcXVlbmNlKHcsIGgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd01hZ21hQ2hhbWJlcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuc2ltLnRlbGVtZXRyeTtcbiAgICBjb25zdCBjZW50ZXIgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuNSwgMC44Nyk7XG4gICAgY29uc3QgcnggPSB0aGlzLmltZ1cgKiAwLjIzNTtcbiAgICBjb25zdCByeSA9IHRoaXMuaW1nSCAqIDAuMTQ1O1xuXG4gICAgLy8gU2lsaWNhIHNoaWZ0cyBtYWdtYSBjb2xvciBmcm9tIGZsdWlkIGJhc2FsdGljIGFtYmVyLWdvbGQgKDQ1JSkgdG8gdGhpY2sgcmh5b2xpdGljIGNyaW1zb24tbWFnZW50YSAoNzUlKVxuICAgIGNvbnN0IHNpbGljYU5vcm0gPSAodC5zaWxpY2FQY3QgLSA0NSkgLyAzMDtcbiAgICBjb25zdCBtZWx0RnJhYyA9ICgxMDAgLSB0LmNyeXN0YWxNdXNoUGN0KSAvIDEwMDtcbiAgICBjb25zdCByQ29sID0gTWF0aC5yb3VuZCgyNTUgLSBzaWxpY2FOb3JtICogMjgpO1xuICAgIGNvbnN0IGdDb2wgPSBNYXRoLnJvdW5kKDE1OCAtIHNpbGljYU5vcm0gKiAxMTYpO1xuICAgIGNvbnN0IGJDb2wgPSBNYXRoLnJvdW5kKDMyICsgc2lsaWNhTm9ybSAqIDU4KTtcbiAgICBjb25zdCBtYWdtYUNvbG9yID0gKHJDb2wgPDwgMTYpIHwgKGdDb2wgPDwgOCkgfCBiQ29sO1xuXG4gICAgLy8gT3V0ZXIgdGhlcm1hbCBnbG93IHByb3BvcnRpb25hbCB0byBsaXF1aWQgbWVsdCAmIGdhcyBwcmVzc3VyZVxuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogKDIuMiArIHQuZGVlcEhhcm1vbmljICogNSkpO1xuICAgIGNvbnN0IGdsb3dBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKDAuMTggKyBtZWx0RnJhYyAqIDAuMzUgKyBwdWxzZSAqIDAuMDgsIDAuMTQsIDAuNjIpO1xuICAgIHRoaXMuZ2Z4VW5kZXIuZmlsbFN0eWxlKG1hZ21hQ29sb3IsIGdsb3dBbHBoYSk7XG4gICAgdGhpcy5nZnhVbmRlci5maWxsRWxsaXBzZShjZW50ZXIueCwgY2VudGVyLnksIHJ4ICogMi4wOCwgcnkgKiAxLjk1KTtcblxuICAgIC8vIEJyaWdodCBtb2x0ZW4gY29yZVxuICAgIHRoaXMuZ2Z4VW5kZXIuZmlsbFN0eWxlKG1hZ21hQ29sb3IsIFBoYXNlci5NYXRoLkNsYW1wKDAuMzIgKyBtZWx0RnJhYyAqIDAuNTUsIDAuMjgsIDAuODgpKTtcbiAgICB0aGlzLmdmeFVuZGVyLmZpbGxFbGxpcHNlKGNlbnRlci54LCBjZW50ZXIueSArIHJ5ICogMC4wOCwgcnggKiAxLjcyLCByeSAqIDEuNDgpO1xuXG4gICAgLy8gQ3J5c3RhbCBNdXNoIExhdHRpY2U6IHNvbGlkIGNyeXN0YWxsaW5lIGJsb2NrcyB2aXN1YWxseSBkb21pbmF0ZSB3aGVuIGNyeXN0YWxNdXNoUGN0IGlzIGhpZ2ghXG4gICAgY29uc3QgbXVzaENvbG9yID0gMHgxYTE1MWI7XG4gICAgY29uc3QgbXVzaEVkZ2UgPSAweDQ1MzUzYztcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcnlzdGFscykge1xuICAgICAgaWYgKHQuY3J5c3RhbE11c2hQY3QgPCBjLnRocmVzaG9sZCkgY29udGludWU7XG4gICAgICBjb25zdCBjeCA9IGNlbnRlci54ICsgYy51ICogcnggKiAwLjg0O1xuICAgICAgY29uc3QgY3kgPSBjZW50ZXIueSArIChjLnYgLSAwLjUpICogcnkgKiAxLjQ1O1xuICAgICAgY29uc3Qgc2NhbGVTaXplID0gYy5zaXplICogKHRoaXMuaW1nSCAvIDc2MCk7XG4gICAgICB0aGlzLmdmeFVuZGVyLmZpbGxTdHlsZShtdXNoQ29sb3IsIDAuNzIpO1xuICAgICAgdGhpcy5nZnhVbmRlci5saW5lU3R5bGUoMSwgbXVzaEVkZ2UsIDAuNTUpO1xuICAgICAgdGhpcy5nZnhVbmRlci5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNjsgaysrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAvIDMpICogayArIDAuMztcbiAgICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKGEpICogc2NhbGVTaXplO1xuICAgICAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oYSkgKiBzY2FsZVNpemUgKiAwLjc1O1xuICAgICAgICBpZiAoayA9PT0gMCkgdGhpcy5nZnhVbmRlci5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSB0aGlzLmdmeFVuZGVyLmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgdGhpcy5nZnhVbmRlci5jbG9zZVBhdGgoKTtcbiAgICAgIHRoaXMuZ2Z4VW5kZXIuZmlsbFBhdGgoKTtcbiAgICAgIHRoaXMuZ2Z4VW5kZXIuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIER5bmFtaWMgR2FzIEJ1YmJsZXM6IHJpc2UgZmFzdCBpbiBsb3ctc2lsaWNhIG1hZ21hLCBnZXQgdHJhcHBlZCAmIHN3ZWxsIGluIGhpZ2gtc2lsaWNhIG1hZ21hIVxuICAgIGNvbnN0IHJpc2VSYXRlID0gKDEuMTUgLSBzaWxpY2FOb3JtICogMC45MikgKiAoMC40ICsgbWVsdEZyYWMgKiAwLjgpO1xuICAgIGNvbnN0IGFjdGl2ZUJ1YmJsZUNvdW50ID0gTWF0aC5mbG9vcig4ICsgKHQuZ2FzUHJlc3N1cmVQY3QgLyAxMDApICogKHRoaXMuYnViYmxlcy5sZW5ndGggLSA4KSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhY3RpdmVCdWJibGVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5idWJibGVzW2ldO1xuICAgICAgYi52IC09IGIuc3BlZWQgKiByaXNlUmF0ZSAqIGR0O1xuICAgICAgaWYgKGIudiA8IDAuMDgpIHtcbiAgICAgICAgaWYgKHNpbGljYU5vcm0gPiAwLjYyKSB7XG4gICAgICAgICAgLy8gVHJhcHBlZCBiZW5lYXRoIGhpZ2gtc2lsaWNhIGNoYW1iZXIgcm9vZiBcdTIwMTQgb3NjaWxsYXRlICYgc3dlbGwhXG4gICAgICAgICAgYi52ID0gMC4wOCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuNSArIGIucGhhc2UpICogMC4wMztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBiLnYgPSAwLjk2O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJ4ID0gY2VudGVyLnggKyBiLnUgKiByeCAqIDAuNzIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyICsgYi5waGFzZSkgKiA0O1xuICAgICAgY29uc3QgYnkgPSBjZW50ZXIueSArIChiLnYgLSAwLjUpICogcnkgKiAxLjI1O1xuICAgICAgY29uc3Qgc3dlbGwgPSAxICsgc2lsaWNhTm9ybSAqIDAuNTUgKyAodC5nYXNQcmVzc3VyZVBjdCAvIDEwMCkgKiAwLjQ1O1xuICAgICAgY29uc3QgcmFkID0gYi5yICogc3dlbGwgKiAodGhpcy5pbWdIIC8gOTAwKTtcblxuICAgICAgY29uc3QgYnViYmxlQ29sb3IgPSB0Lmdhc1ByZXNzdXJlUGN0ID4gNzAgPyAweGZmZjBjMiA6IDB4ZmZkMjdkO1xuICAgICAgdGhpcy5nZnhVbmRlci5maWxsU3R5bGUoYnViYmxlQ29sb3IsIDAuNzIpO1xuICAgICAgdGhpcy5nZnhVbmRlci5maWxsQ2lyY2xlKGJ4LCBieSwgcmFkKTtcbiAgICAgIHRoaXMuZ2Z4VW5kZXIubGluZVN0eWxlKDEsIDB4ZmZmZmZmLCAwLjYpO1xuICAgICAgdGhpcy5nZnhVbmRlci5zdHJva2VDaXJjbGUoYngsIGJ5LCByYWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NoYWZ0c0FuZEhlYXRTaW5rcygpOiB2b2lkIHtcbiAgICBjb25zdCBpbnYgPSB0aGlzLnNpbS5pbnRlcnZlbnRpb25zO1xuXG4gICAgLy8gQ2VudHJhbCBkZWVwLWluamVjdGlvbiBib3JlaG9sZSBzaGFmdCBmcm9tIGRyaWxsIHJpZyBkb3duIHRvd2FyZCBjaGFtYmVyIHJvb2ZcbiAgICBjb25zdCBzaGFmdFRvcCA9IHRoaXMubm9ybVRvV29ybGQoMC41MCwgMC4zOSk7XG4gICAgY29uc3Qgc2hhZnRCb3QgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuNTAsIDAuNzQpO1xuICAgIHRoaXMuZ2Z4VW5kZXIubGluZVN0eWxlKDQsIDB4MmEzYjRmLCAwLjkpO1xuICAgIHRoaXMuZ2Z4VW5kZXIubGluZUJldHdlZW4oc2hhZnRUb3AueCwgc2hhZnRUb3AueSwgc2hhZnRCb3QueCwgc2hhZnRCb3QueSk7XG4gICAgdGhpcy5nZnhVbmRlci5saW5lU3R5bGUoMS41LCAweDM4ZjJmZiwgMC40NSk7XG4gICAgdGhpcy5nZnhVbmRlci5saW5lQmV0d2VlbihzaGFmdFRvcC54LCBzaGFmdFRvcC55LCBzaGFmdEJvdC54LCBzaGFmdEJvdC55KTtcblxuICAgIC8vIENvbGQgV2F0ZXIgSW5qZWN0aW9uIGFjdGl2ZSB2aXN1YWxcbiAgICBpZiAoaW52LmNvbGRfd2F0ZXIuYWN0aXZlVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBmbG93WSA9IHNoYWZ0VG9wLnkgKyAoKHRoaXMuZWxhcHNlZCAqIDI2MCkgJSAoc2hhZnRCb3QueSAtIHNoYWZ0VG9wLnkpKTtcbiAgICAgIHRoaXMuZ2Z4VW5kZXIubGluZVN0eWxlKDUsIDB4MzhmMmZmLCAwLjg1KTtcbiAgICAgIHRoaXMuZ2Z4VW5kZXIubGluZUJldHdlZW4oc2hhZnRUb3AueCwgc2hhZnRUb3AueSwgc2hhZnRCb3QueCwgc2hhZnRCb3QueSk7XG4gICAgICB0aGlzLmdmeE92ZXIuZmlsbFN0eWxlKDB4OWZmYWZmLCAwLjkpO1xuICAgICAgdGhpcy5nZnhPdmVyLmZpbGxDaXJjbGUoc2hhZnRUb3AueCwgZmxvd1ksIDYpO1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKHNoYWZ0Qm90LngsIHNoYWZ0Qm90LnksIDB4MzhmMmZmLCAtMjgsIDEyLCAwLjkpO1xuICAgIH1cblxuICAgIC8vIEdhcyBCbGVlZCBhY3RpdmUgdmlzdWFsIChyZWxpZWYgamV0IHVwd2FyZCBmcm9tIHJpZyBtYW5pZm9sZClcbiAgICBpZiAoaW52LmJsZWVkX2dhcy5hY3RpdmVUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHZlbnQgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuNTE1LCAwLjMzKTtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZSh2ZW50LngsIHZlbnQueSwgMHhkOGY4ZmYsIC05NSwgMTYsIDAuODUpO1xuICAgICAgdGhpcy5nZnhPdmVyLmxpbmVTdHlsZSgyLjUsIDB4MmVlNjhhLCAwLjgpO1xuICAgICAgdGhpcy5nZnhPdmVyLmxpbmVCZXR3ZWVuKHNoYWZ0Qm90LnggKyA2LCBzaGFmdEJvdC55LCB2ZW50LngsIHZlbnQueSk7XG4gICAgfVxuXG4gICAgLy8gTmF0dXJhbCBVbmRlcmdyb3VuZCBIZWF0IFNpbmtzIChmbGFua3MgYXQgeD0wLjE5IGFuZCB4PTAuODEsIHk9MC42MSlcbiAgICBjb25zdCBzaW5rTCA9IHRoaXMubm9ybVRvV29ybGQoMC4xOCwgMC42Mik7XG4gICAgY29uc3Qgc2lua1IgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuODIsIDAuNjIpO1xuICAgIGNvbnN0IGhzQWN0aXZlID0gaW52LmhlYXRfc2lua3MuYWN0aXZlVGltZXIgPiAwO1xuICAgIGNvbnN0IHNpbmtDb2xvciA9IGhzQWN0aXZlID8gMHgyZWU2OGEgOiAweDI0NmI4MjtcbiAgICBjb25zdCBzaW5rQWxwaGEgPSBoc0FjdGl2ZSA/IDAuNjggOiAwLjI4O1xuXG4gICAgZm9yIChjb25zdCBwdCBvZiBbc2lua0wsIHNpbmtSXSkge1xuICAgICAgdGhpcy5nZnhVbmRlci5maWxsU3R5bGUoc2lua0NvbG9yLCBzaW5rQWxwaGEpO1xuICAgICAgdGhpcy5nZnhVbmRlci5maWxsRWxsaXBzZShwdC54LCBwdC55LCB0aGlzLmltZ1cgKiAwLjA4NSwgdGhpcy5pbWdIICogMC4wNTUpO1xuICAgICAgdGhpcy5nZnhVbmRlci5saW5lU3R5bGUoMS41LCBoc0FjdGl2ZSA/IDB4OGRmZmNhIDogMHgzOGYyZmYsIGhzQWN0aXZlID8gMC45IDogMC4zNSk7XG4gICAgICB0aGlzLmdmeFVuZGVyLnN0cm9rZUVsbGlwc2UocHQueCwgcHQueSwgdGhpcy5pbWdXICogMC4wODUsIHRoaXMuaW1nSCAqIDAuMDU1KTtcbiAgICB9XG5cbiAgICBpZiAoaHNBY3RpdmUpIHtcbiAgICAgIGNvbnN0IG1pZEwgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuMzYsIDAuNDgpO1xuICAgICAgY29uc3QgbWlkUiA9IHRoaXMubm9ybVRvV29ybGQoMC42NCwgMC40OCk7XG4gICAgICB0aGlzLmdmeE92ZXIubGluZVN0eWxlKDMsIDB4MmVlNjhhLCAwLjg1KTtcbiAgICAgIHRoaXMuZ2Z4T3Zlci5saW5lQmV0d2VlbihtaWRMLngsIG1pZEwueSwgc2lua0wueCwgc2lua0wueSk7XG4gICAgICB0aGlzLmdmeE92ZXIubGluZUJldHdlZW4obWlkUi54LCBtaWRSLnksIHNpbmtSLngsIHNpbmtSLnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZhdWx0TGluZXMoKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuc2ltLnRlbGVtZXRyeTtcbiAgICBjb25zdCBkYW1wQWN0aXZlID0gdGhpcy5zaW0uaW50ZXJ2ZW50aW9ucy5kYW1wZW5lcnMuYWN0aXZlVGltZXIgPiAwO1xuICAgIGNvbnN0IHN0cmVzcyA9IHQuZmF1bHRTdHJlc3NQY3QgLyAxMDA7XG5cbiAgICBjb25zdCBmYXVsdENvbG9yID0gZGFtcEFjdGl2ZSA/IDB4MmVlNjhhIDogc3RyZXNzID4gMC42MiA/IDB4ZmY0NzU3IDogMHhmZmI4MzA7XG4gICAgY29uc3QgZmF1bHRBbHBoYSA9IGRhbXBBY3RpdmUgPyAwLjkgOiBQaGFzZXIuTWF0aC5DbGFtcCgwLjIgKyBzdHJlc3MgKiAwLjc4LCAwLjIsIDAuOTUpO1xuICAgIGNvbnN0IHRoaWNrbmVzcyA9IGRhbXBBY3RpdmUgPyAzIDogMS41ICsgc3RyZXNzICogMy4wO1xuXG4gICAgY29uc3QgbGVmdFRvcCA9IHRoaXMubm9ybVRvV29ybGQoMC4yOCwgMC40MCk7XG4gICAgY29uc3QgbGVmdE1pZCA9IHRoaXMubm9ybVRvV29ybGQoMC4zMiwgMC41Nyk7XG4gICAgY29uc3QgbGVmdEJvdCA9IHRoaXMubm9ybVRvV29ybGQoMC4zNiwgMC43Myk7XG5cbiAgICBjb25zdCByaWdodFRvcCA9IHRoaXMubm9ybVRvV29ybGQoMC43MiwgMC40MCk7XG4gICAgY29uc3QgcmlnaHRNaWQgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuNjgsIDAuNTcpO1xuICAgIGNvbnN0IHJpZ2h0Qm90ID0gdGhpcy5ub3JtVG9Xb3JsZCgwLjY0LCAwLjczKTtcblxuICAgIHRoaXMuZ2Z4VW5kZXIubGluZVN0eWxlKHRoaWNrbmVzcywgZmF1bHRDb2xvciwgZmF1bHRBbHBoYSk7XG4gICAgdGhpcy5nZnhVbmRlci5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmdmeFVuZGVyLm1vdmVUbyhsZWZ0VG9wLngsIGxlZnRUb3AueSk7XG4gICAgdGhpcy5nZnhVbmRlci5saW5lVG8obGVmdE1pZC54LCBsZWZ0TWlkLnkpO1xuICAgIHRoaXMuZ2Z4VW5kZXIubGluZVRvKGxlZnRCb3QueCwgbGVmdEJvdC55KTtcbiAgICB0aGlzLmdmeFVuZGVyLnN0cm9rZVBhdGgoKTtcblxuICAgIHRoaXMuZ2Z4VW5kZXIuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5nZnhVbmRlci5tb3ZlVG8ocmlnaHRUb3AueCwgcmlnaHRUb3AueSk7XG4gICAgdGhpcy5nZnhVbmRlci5saW5lVG8ocmlnaHRNaWQueCwgcmlnaHRNaWQueSk7XG4gICAgdGhpcy5nZnhVbmRlci5saW5lVG8ocmlnaHRCb3QueCwgcmlnaHRCb3QueSk7XG4gICAgdGhpcy5nZnhVbmRlci5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBEYW1wZW5lciBhY3RpdmUgY2xhbXAgaGFsb1xuICAgIGlmIChkYW1wQWN0aXZlKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDE4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTApICogMztcbiAgICAgIHRoaXMuZ2Z4T3Zlci5saW5lU3R5bGUoMiwgMHgyZWU2OGEsIDAuODUpO1xuICAgICAgdGhpcy5nZnhPdmVyLnN0cm9rZUNpcmNsZShsZWZ0TWlkLngsIGxlZnRNaWQueSwgcHVsc2UpO1xuICAgICAgdGhpcy5nZnhPdmVyLnN0cm9rZUNpcmNsZShyaWdodE1pZC54LCByaWdodE1pZC55LCBwdWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhcnRpY2xlKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICB2eTogbnVtYmVyLFxuICAgIHNwcmVhZFg6IG51bWJlcixcbiAgICBtYXhMaWZlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGFydGljbGVzLmxlbmd0aCA+IDE0MCkgcmV0dXJuO1xuICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgeDogeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNwcmVhZFgsXG4gICAgICB5LFxuICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIyLFxuICAgICAgdnk6IHZ5ICogKDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC41KSxcbiAgICAgIHNpemU6IDQgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgIGFscGhhOiAwLjc1LFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmUsXG4gICAgICBjb2xvcixcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW5kRHJhd1BhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gRW1pdCBjYWxtIGh5ZHJvdGhlcm1hbCBnZXlzZXIgc3RlYW0gcGx1bWVzXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuc2ltLmFjdGl2ZUdleXNlcnMpIHtcbiAgICAgIGNvbnN0IHAgPSBnLnRpbWVyIC8gZy5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IGVudiA9IE1hdGguc2luKE1hdGguUEkgKiBwKTtcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZW52ICogZy5pbnRlbnNpdHkgKiAwLjg1KSB7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybVRvV29ybGQoZy54Tm9ybSwgMC4zNik7XG4gICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShwb3MueCwgcG9zLnksIDB4ZDhlY2Y4LCAtNjggLSBlbnYgKiA1NSwgMTQsIDEuMzUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHB0LmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocHQubGlmZSA+PSBwdC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwdC54ICs9IHB0LnZ4ICogZHQ7XG4gICAgICBwdC55ICs9IHB0LnZ5ICogZHQ7XG4gICAgICBwdC5zaXplICs9IGR0ICogMTE7XG4gICAgICBjb25zdCBmcmFjID0gMSAtIHB0LmxpZmUgLyBwdC5tYXhMaWZlO1xuICAgICAgdGhpcy5nZnhPdmVyLmZpbGxTdHlsZShwdC5jb2xvciwgcHQuYWxwaGEgKiBmcmFjICogMC42NSk7XG4gICAgICB0aGlzLmdmeE92ZXIuZmlsbENpcmNsZShwdC54LCBwdC55LCBwdC5zaXplKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaG9ja3dhdmVzQW5kU29uYXIoKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuc2ltLnRlbGVtZXRyeTtcblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNpbS5zaG9ja3dhdmVzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1dvcmxkKHMueE5vcm0sIHMueU5vcm0pO1xuICAgICAgY29uc3QgcmFkUHggPSBzLnJhZGl1cyAqIHRoaXMuaW1nVztcbiAgICAgIHRoaXMuZ2Z4T3Zlci5saW5lU3R5bGUoMywgcy5jb2xvciwgcy5hbHBoYSk7XG4gICAgICB0aGlzLmdmeE92ZXIuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkUHgpO1xuICAgICAgdGhpcy5nZnhPdmVyLmxpbmVTdHlsZSgxLCAweGZmZmZmZiwgcy5hbHBoYSAqIDAuNik7XG4gICAgICB0aGlzLmdmeE92ZXIuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkUHggKiAwLjg2KTtcbiAgICB9XG5cbiAgICAvLyBTZWlzbWljIENoYXJnZSBjYXZpdHkgc2NhbiBvdmVybGF5XG4gICAgaWYgKHQuY2F2aXR5U2NhblRpbWVyID4gMCkge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigxLCB0LmNhdml0eVNjYW5UaW1lciAvIDEuNSkgKiAwLjc1O1xuICAgICAgY29uc3QgY2VudGVyID0gdGhpcy5ub3JtVG9Xb3JsZCgwLjUsIDAuODUpO1xuICAgICAgY29uc3QgcnggPSB0aGlzLmltZ1cgKiAwLjI0O1xuICAgICAgY29uc3QgcnkgPSB0aGlzLmltZ0ggKiAwLjE0O1xuXG4gICAgICB0aGlzLmdmeE92ZXIubGluZVN0eWxlKDEuNSwgMHgzOGYyZmYsIGFscGhhKTtcbiAgICAgIHRoaXMuZ2Z4T3Zlci5zdHJva2VFbGxpcHNlKGNlbnRlci54LCBjZW50ZXIueSwgcnggKiAyLCByeSAqIDEuOSk7XG4gICAgICB0aGlzLmdmeE92ZXIubGluZVN0eWxlKDEsIDB4MzhmMmZmLCBhbHBoYSAqIDAuNDUpO1xuICAgICAgZm9yIChsZXQgaSA9IC0zOyBpIDw9IDM7IGkrKykge1xuICAgICAgICBjb25zdCBneCA9IGNlbnRlci54ICsgKGkgLyAzLjUpICogcng7XG4gICAgICAgIHRoaXMuZ2Z4T3Zlci5saW5lQmV0d2VlbihneCwgY2VudGVyLnkgLSByeSAqIDAuODUsIGd4LCBjZW50ZXIueSArIHJ5ICogMC44NSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG1lbHRQY3QgPSBNYXRoLnJvdW5kKDEwMCAtIHQuY3J5c3RhbE11c2hQY3QpO1xuICAgICAgdGhpcy5zY2FuTGFiZWxcbiAgICAgICAgLnNldFRleHQoXG4gICAgICAgICAgYENBVklUWSBTQ0FOOiAke01hdGgucm91bmQodC5jcnlzdGFsTXVzaFBjdCl9JSBTT0xJRCBNVVNIIFx1MDBCNyAke21lbHRQY3R9JSBNRUxUYFxuICAgICAgICApXG4gICAgICAgIC5zZXRBbHBoYShhbHBoYSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NhbkxhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VydXB0aW9uU2VxdWVuY2UoX3c6IG51bWJlciwgX2g6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGV0ID0gdGhpcy5zaW0udGVsZW1ldHJ5LmVydXB0aW9uVGltZXI7XG4gICAgY29uc3QgcCA9IFBoYXNlci5NYXRoLkNsYW1wKGV0IC8gMi4yLCAwLCAxKTtcblxuICAgIGNvbnN0IGNoYW1iZXJUb3AgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuNSwgMC43Nik7XG4gICAgY29uc3QgdmVudE1vdXRoID0gdGhpcy5ub3JtVG9Xb3JsZCgwLjUsIDAuMzYpO1xuICAgIGNvbnN0IHNreVRvcCA9IHRoaXMubm9ybVRvV29ybGQoMC41LCAwLjAyKTtcblxuICAgIC8vIEJyZWFjaGluZyBtYWdtYSBjb25kdWl0XG4gICAgY29uc3QgY29uZHVpdFcgPSAxNiArIHAgKiAzNDtcbiAgICB0aGlzLmdmeE92ZXIuZmlsbFN0eWxlKDB4ZmY0YjJiLCAwLjkyKTtcbiAgICB0aGlzLmdmeE92ZXIuZmlsbFJlY3QoXG4gICAgICB2ZW50TW91dGgueCAtIGNvbmR1aXRXICogMC41LFxuICAgICAgdmVudE1vdXRoLnksXG4gICAgICBjb25kdWl0VyxcbiAgICAgIGNoYW1iZXJUb3AueSAtIHZlbnRNb3V0aC55XG4gICAgKTtcbiAgICB0aGlzLmdmeE92ZXIuZmlsbFN0eWxlKDB4ZmZlMTdkLCAwLjkpO1xuICAgIHRoaXMuZ2Z4T3Zlci5maWxsUmVjdChcbiAgICAgIHZlbnRNb3V0aC54IC0gY29uZHVpdFcgKiAwLjIyLFxuICAgICAgdmVudE1vdXRoLnksXG4gICAgICBjb25kdWl0VyAqIDAuNDQsXG4gICAgICBjaGFtYmVyVG9wLnkgLSB2ZW50TW91dGgueVxuICAgICk7XG5cbiAgICAvLyBUb3dlcmluZyBweXJvY2xhc3RpYyBhc2ggY29sdW1uIGludG8gdGhlIHN0cmF0b3NwaGVyZVxuICAgIGNvbnN0IHBsdW1lSCA9ICh2ZW50TW91dGgueSAtIHNreVRvcC55KSAqIHA7XG4gICAgY29uc3QgcGx1bWVUb3BZID0gdmVudE1vdXRoLnkgLSBwbHVtZUg7XG4gICAgdGhpcy5nZnhPdmVyLmZpbGxTdHlsZSgweDI4MjEyOCwgMC45Mik7XG4gICAgdGhpcy5nZnhPdmVyLmZpbGxFbGxpcHNlKFxuICAgICAgdmVudE1vdXRoLngsXG4gICAgICBwbHVtZVRvcFkgKyBwbHVtZUggKiAwLjM1LFxuICAgICAgY29uZHVpdFcgKiAzLjggKyBwICogMTYwLFxuICAgICAgcGx1bWVIICogMS4wNVxuICAgICk7XG5cbiAgICAvLyBTcHJlYWRpbmcgc3RyYXRvc3BoZXJpYyB1bWJyZWxsYSBjbG91ZFxuICAgIGlmIChwID4gMC4zNSkge1xuICAgICAgY29uc3QgdW1iID0gKHAgLSAwLjM1KSAvIDAuNjU7XG4gICAgICB0aGlzLmdmeE92ZXIuZmlsbFN0eWxlKDB4MWYxOTIwLCAwLjg4ICogdW1iKTtcbiAgICAgIHRoaXMuZ2Z4T3Zlci5maWxsRWxsaXBzZShcbiAgICAgICAgdmVudE1vdXRoLngsXG4gICAgICAgIHNreVRvcC55ICsgMzQsXG4gICAgICAgIHRoaXMuaW1nVyAqICgwLjI0ICsgdW1iICogMC41NiksXG4gICAgICAgIHRoaXMuaW1nSCAqIDAuMTZcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gSW5jYW5kZXNjZW50IHRlcGhyYSBzcGFya3NcbiAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuOSkge1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKHZlbnRNb3V0aC54LCB2ZW50TW91dGgueSwgMHhmZjhhMmIsIC0xODAsIDQ4LCAxLjEpO1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKHZlbnRNb3V0aC54LCB2ZW50TW91dGgueSwgMHgzYjMwMzgsIC0xNDAsIDYwLCAxLjQpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEFsZXJ0TGV2ZWwsXG4gIEdleXNlckV2ZW50LFxuICBJbnRlcnZlbnRpb25JZCxcbiAgSW50ZXJ2ZW50aW9uU3RhdGUsXG4gIFNjZW5hcmlvSWQsXG4gIFNob2Nrd2F2ZVB1bHNlLFxuICBWb2xjYW5vVGVsZW1ldHJ5LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2Vpc21vU2FtcGxlIHtcbiAgcmF3OiBudW1iZXI7IC8vIGNvbWJpbmVkIHN1cmZhY2UgKyBkZWVwICsgY2hhcmdlXG4gIGZpbHRlcmVkOiBudW1iZXI7IC8vIGRlZXAgaGFybW9uaWMgKyBjaGFyZ2Ugd2l0aCBzdXJmYWNlIG5vaXNlIGF0dGVudWF0ZWQgYnkgc2Vuc29yR2FpblxuICBzdXJmYWNlOiBudW1iZXI7IC8vIHNoYWxsb3cgZ2V5c2VyIHRyZW1vclxuICBjaGFyZ2U6IG51bWJlcjsgLy8gc2Vpc21pYyBjaGFyZ2UgcHVsc2Vcbn1cblxuaW50ZXJmYWNlIFNjZW5hcmlvQ29uZmlnIHtcbiAgc2lsaWNhUGN0OiBudW1iZXI7XG4gIGdhc0luZmxvd1BjdDogbnVtYmVyO1xuICBzZW5zb3JHYWluUGN0OiBudW1iZXI7XG4gIGNoYW1iZXJUZW1wQzogbnVtYmVyO1xuICBnYXNQcmVzc3VyZVBjdDogbnVtYmVyO1xuICBmYXVsdFN0cmVzc1BjdDogbnVtYmVyO1xuICBzdGF0dXNOb3RlOiBzdHJpbmc7XG59XG5cbmNvbnN0IFNDRU5BUklPUzogUmVjb3JkPFNjZW5hcmlvSWQsIFNjZW5hcmlvQ29uZmlnPiA9IHtcbiAgcmVhbGlzdGljOiB7XG4gICAgc2lsaWNhUGN0OiA2OCxcbiAgICBnYXNJbmZsb3dQY3Q6IDI2LFxuICAgIHNlbnNvckdhaW5QY3Q6IDU4LFxuICAgIGNoYW1iZXJUZW1wQzogNzU1LFxuICAgIGdhc1ByZXNzdXJlUGN0OiAyOCxcbiAgICBmYXVsdFN0cmVzc1BjdDogMTYsXG4gICAgc3RhdHVzTm90ZTogJ0NoYW1iZXIgaXMgfjg1JSBzb2xpZCBjcnlzdGFsIG11c2guIFBlcmlvZGljIGdleXNlcnMgYXJlIG5vcm1hbC4nLFxuICB9LFxuICBnYXNfY3Jpc2lzOiB7XG4gICAgc2lsaWNhUGN0OiA2NixcbiAgICBnYXNJbmZsb3dQY3Q6IDc2LFxuICAgIHNlbnNvckdhaW5QY3Q6IDQyLFxuICAgIGNoYW1iZXJUZW1wQzogODM4LFxuICAgIGdhc1ByZXNzdXJlUGN0OiA2MixcbiAgICBmYXVsdFN0cmVzc1BjdDogNDQsXG4gICAgc3RhdHVzTm90ZTogJ1ZvbGF0aWxlIGdhcyBzdXJnZSBkZXRlY3RlZC4gQmxlZWQgcHJlc3N1cmUgYW5kIGNvb2wgY2hhbWJlci4nLFxuICB9LFxuICBzaWxpY2FfbG9ja3VwOiB7XG4gICAgc2lsaWNhUGN0OiA3NCxcbiAgICBnYXNJbmZsb3dQY3Q6IDg2LFxuICAgIHNlbnNvckdhaW5QY3Q6IDMyLFxuICAgIGNoYW1iZXJUZW1wQzogODgyLFxuICAgIGdhc1ByZXNzdXJlUGN0OiA3NCxcbiAgICBmYXVsdFN0cmVzc1BjdDogNTgsXG4gICAgc3RhdHVzTm90ZTogJ0hpZ2gtc2lsaWNhIHJoeW9saXRpYyBsb2NrdXAgdHJhcHBpbmcgZ2FzISBQaW4gZmF1bHRzICYgdmVudCBub3cuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25HZXlzZXI/OiAoZXY6IEdleXNlckV2ZW50KSA9PiB2b2lkO1xuICBvbkludGVydmVudGlvbj86IChpZDogSW50ZXJ2ZW50aW9uSWQpID0+IHZvaWQ7XG4gIG9uQWxlcnRDaGFuZ2U/OiAobGV2ZWw6IEFsZXJ0TGV2ZWwpID0+IHZvaWQ7XG4gIG9uRXJ1cHRpb25TdGFydD86ICgpID0+IHZvaWQ7XG4gIG9uRXJ1cHRpb25Db21wbGV0ZT86ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBWb2xjYW5vU2ltIHtcbiAgcHVibGljIHRlbGVtZXRyeTogVm9sY2Fub1RlbGVtZXRyeTtcbiAgcHVibGljIGludGVydmVudGlvbnM6IFJlY29yZDxJbnRlcnZlbnRpb25JZCwgSW50ZXJ2ZW50aW9uU3RhdGU+O1xuICBwdWJsaWMgYWN0aXZlR2V5c2VyczogR2V5c2VyRXZlbnRbXSA9IFtdO1xuICBwdWJsaWMgc2hvY2t3YXZlczogU2hvY2t3YXZlUHVsc2VbXSA9IFtdO1xuICBwdWJsaWMgc2Vpc21vSGlzdG9yeTogU2Vpc21vU2FtcGxlW10gPSBbXTtcbiAgcHVibGljIHJlYWRvbmx5IG1heFNlaXNtb1NhbXBsZXMgPSAyMDA7XG5cbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBuZXh0R2V5c2VySW4gPSA0LjA7XG4gIHByaXZhdGUgc2Vpc21vU2FtcGxlQWNjdW0gPSAwO1xuICBwcml2YXRlIHByZXZBbGVydDogQWxlcnRMZXZlbCA9ICdjYWxtJztcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MgPSB7fSkge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuaW50ZXJ2ZW50aW9ucyA9IHRoaXMuY3JlYXRlSW50ZXJ2ZW50aW9ucygpO1xuICAgIHRoaXMudGVsZW1ldHJ5ID0gdGhpcy5jcmVhdGVJbml0aWFsVGVsZW1ldHJ5KCdyZWFsaXN0aWMnKTtcbiAgICB0aGlzLnNlZWRTZWlzbW9IaXN0b3J5KCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUludGVydmVudGlvbnMoKTogUmVjb3JkPEludGVydmVudGlvbklkLCBJbnRlcnZlbnRpb25TdGF0ZT4ge1xuICAgIHJldHVybiB7XG4gICAgICBjb2xkX3dhdGVyOiB7XG4gICAgICAgIGlkOiAnY29sZF93YXRlcicsXG4gICAgICAgIGxhYmVsOiAnSW5qZWN0IENvbGQgV2F0ZXInLFxuICAgICAgICBzaG9ydExhYmVsOiAnQ29sZCBXYXRlcicsXG4gICAgICAgIGhvdGtleTogJzEnLFxuICAgICAgICBjb29sZG93bjogMCxcbiAgICAgICAgbWF4Q29vbGRvd246IDYuNSxcbiAgICAgICAgYWN0aXZlVGltZXI6IDAsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnUHVtcHMgY29sZCB3YXRlciBkZWVwIGludG8gY3J1c3QgdG8gbG93ZXIgY2hhbWJlciB0ZW1wICYgaW5jcmVhc2Ugc29saWQgbXVzaC4nLFxuICAgICAgfSxcbiAgICAgIGJsZWVkX2dhczoge1xuICAgICAgICBpZDogJ2JsZWVkX2dhcycsXG4gICAgICAgIGxhYmVsOiAnQmxlZWQgR2FzIFZhbHZlcycsXG4gICAgICAgIHNob3J0TGFiZWw6ICdCbGVlZCBHYXMnLFxuICAgICAgICBob3RrZXk6ICcyJyxcbiAgICAgICAgY29vbGRvd246IDAsXG4gICAgICAgIG1heENvb2xkb3duOiA1LjUsXG4gICAgICAgIGFjdGl2ZVRpbWVyOiAwLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NhZmVseSB2ZW50cyB0cmFwcGVkIHZvbGF0aWxlIGdhcyBwcmVzc3VyZSB0aHJvdWdoIGRlZXAgcmVsaWVmIG1hbmlmb2xkcy4nLFxuICAgICAgfSxcbiAgICAgIGhlYXRfc2lua3M6IHtcbiAgICAgICAgaWQ6ICdoZWF0X3NpbmtzJyxcbiAgICAgICAgbGFiZWw6ICdEaXZlcnQgSGVhdCBTaW5rcycsXG4gICAgICAgIHNob3J0TGFiZWw6ICdIZWF0IFNpbmtzJyxcbiAgICAgICAgaG90a2V5OiAnMycsXG4gICAgICAgIGNvb2xkb3duOiAwLFxuICAgICAgICBtYXhDb29sZG93bjogNi4wLFxuICAgICAgICBhY3RpdmVUaW1lcjogMCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdDaGFubmVscyBzdXBlcmhlYXRlZCB3YXRlciBpbnRvIHVuZGVyZ3JvdW5kIHNpbmtzIHRvIGNhbG0gZ2V5c2VycyAmIGNydXN0IGhlYXQuJyxcbiAgICAgIH0sXG4gICAgICBkYW1wZW5lcnM6IHtcbiAgICAgICAgaWQ6ICdkYW1wZW5lcnMnLFxuICAgICAgICBsYWJlbDogJ0h5ZHJhdWxpYyBEYW1wZW5lcnMnLFxuICAgICAgICBzaG9ydExhYmVsOiAnRGFtcGVuZXJzJyxcbiAgICAgICAgaG90a2V5OiAnNCcsXG4gICAgICAgIGNvb2xkb3duOiAwLFxuICAgICAgICBtYXhDb29sZG93bjogNy41LFxuICAgICAgICBhY3RpdmVUaW1lcjogMCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdDbGFtcHMgdW5zdGFibGUgY2FsZGVyYSBmYXVsdCBsaW5lcyB0byBhcnJlc3Qgc2Vpc21pYyBzbGlwIGFuZCBoYXJtb25pYyB0cmVtb3JzLicsXG4gICAgICB9LFxuICAgICAgc2Vpc21pY19jaGFyZ2U6IHtcbiAgICAgICAgaWQ6ICdzZWlzbWljX2NoYXJnZScsXG4gICAgICAgIGxhYmVsOiAnU2Vpc21pYyBDaGFyZ2UnLFxuICAgICAgICBzaG9ydExhYmVsOiAnU2Vpc21pYyBDaGFyZ2UnLFxuICAgICAgICBob3RrZXk6ICc1JyxcbiAgICAgICAgY29vbGRvd246IDAsXG4gICAgICAgIG1heENvb2xkb3duOiA4LjUsXG4gICAgICAgIGFjdGl2ZVRpbWVyOiAwLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0Ryb3BzIGFuIGV4cGxvc2l2ZSBwdWxzZSBkb3duIHRoZSBzaGFmdCB0byBtYXAgbWFnbWEgY2hhbWJlciBjcnlzdGFsLW11c2ggY2F2aXRpZXMuJyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFRlbGVtZXRyeShzY2VuYXJpbzogU2NlbmFyaW9JZCk6IFZvbGNhbm9UZWxlbWV0cnkge1xuICAgIGNvbnN0IGNmZyA9IFNDRU5BUklPU1tzY2VuYXJpb107XG4gICAgY29uc3QgdDogVm9sY2Fub1RlbGVtZXRyeSA9IHtcbiAgICAgIHNpbGljYVBjdDogY2ZnLnNpbGljYVBjdCxcbiAgICAgIGdhc0luZmxvd1BjdDogY2ZnLmdhc0luZmxvd1BjdCxcbiAgICAgIHNlbnNvckdhaW5QY3Q6IGNmZy5zZW5zb3JHYWluUGN0LFxuICAgICAgY2hhbWJlclRlbXBDOiBjZmcuY2hhbWJlclRlbXBDLFxuICAgICAgY3J5c3RhbE11c2hQY3Q6IDg1LFxuICAgICAgdmlzY29zaXR5TG9nOiA2LjgsXG4gICAgICBnYXNQcmVzc3VyZVBjdDogY2ZnLmdhc1ByZXNzdXJlUGN0LFxuICAgICAgZ2FzUHJlc3N1cmVNUGE6IDEyMCxcbiAgICAgIGZhdWx0U3RyZXNzUGN0OiBjZmcuZmF1bHRTdHJlc3NQY3QsXG4gICAgICBlcnVwdGlvblJpc2tQY3Q6IDEyLFxuICAgICAgc3VyZmFjZU5vaXNlOiAwLjA4LFxuICAgICAgZGVlcEhhcm1vbmljOiAwLjA1LFxuICAgICAgY2hhcmdlRWNobzogMCxcbiAgICAgIGNhdml0eVNjYW5UaW1lcjogMCxcbiAgICAgIHByb2plY3RlZFZFSTogNCxcbiAgICAgIHByb2plY3RlZENvb2xpbmdDOiAwLjgsXG4gICAgICBhc2hWb2x1bWVLbTM6IDEyLFxuICAgICAgYWxlcnRMZXZlbDogJ2NhbG0nLFxuICAgICAgc2Vpc21pY0RpYWdub3NpczogJ0NBTE0gQ1JZU1RBTCBNVVNIJyxcbiAgICAgIHN0YXR1c05vdGU6IGNmZy5zdGF0dXNOb3RlLFxuICAgICAgc2NlbmFyaW8sXG4gICAgICBkYXlzRWxhcHNlZDogMCxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgZXJ1cHRpb25UaW1lcjogMCxcbiAgICAgIGVydXB0aW9uVHJpZ2dlcmVkOiBmYWxzZSxcbiAgICAgIGludGVydmVudGlvbnNVc2VkOiAwLFxuICAgIH07XG4gICAgdGhpcy5yZWNvbXB1dGVEZXJpdmVkKHQpO1xuICAgIHJldHVybiB0O1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHNjZW5hcmlvOiBTY2VuYXJpb0lkID0gdGhpcy50ZWxlbWV0cnkuc2NlbmFyaW8pOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMubmV4dEdleXNlckluID0gMy4yO1xuICAgIHRoaXMuc2Vpc21vU2FtcGxlQWNjdW0gPSAwO1xuICAgIHRoaXMucm5nU3RhdGUgPSAxMzM3ICsgKHNjZW5hcmlvID09PSAnZ2FzX2NyaXNpcycgPyAxMDEgOiBzY2VuYXJpbyA9PT0gJ3NpbGljYV9sb2NrdXAnID8gMjAyIDogMCk7XG4gICAgdGhpcy5hY3RpdmVHZXlzZXJzID0gW107XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5pbnRlcnZlbnRpb25zID0gdGhpcy5jcmVhdGVJbnRlcnZlbnRpb25zKCk7XG4gICAgdGhpcy50ZWxlbWV0cnkgPSB0aGlzLmNyZWF0ZUluaXRpYWxUZWxlbWV0cnkoc2NlbmFyaW8pO1xuICAgIHRoaXMucHJldkFsZXJ0ID0gdGhpcy50ZWxlbWV0cnkuYWxlcnRMZXZlbDtcbiAgICB0aGlzLnNlZWRTZWlzbW9IaXN0b3J5KCk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRTZWlzbW9IaXN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuc2Vpc21vSGlzdG9yeSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5tYXhTZWlzbW9TYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKGkgKiAwLjI1KSAqIDAuMDM7XG4gICAgICB0aGlzLnNlaXNtb0hpc3RvcnkucHVzaCh7IHJhdzogd29iYmxlLCBmaWx0ZXJlZDogd29iYmxlICogMC41LCBzdXJmYWNlOiAwLCBjaGFyZ2U6IDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByYW5kKCk6IG51bWJlciB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBMQ0cgZm9yIHJlcHJvZHVjaWJsZSBzaW11bGF0aW9uXG4gICAgdGhpcy5ybmdTdGF0ZSA9ICh0aGlzLnJuZ1N0YXRlICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiB0aGlzLnJuZ1N0YXRlIC8gNDI5NDk2NzI5NjtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXJhbWV0ZXIocGFyYW06ICdzaWxpY2FQY3QnIHwgJ2dhc0luZmxvd1BjdCcgfCAnc2Vuc29yR2FpblBjdCcsIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy50ZWxlbWV0cnk7XG4gICAgaWYgKHBhcmFtID09PSAnc2lsaWNhUGN0Jykge1xuICAgICAgdC5zaWxpY2FQY3QgPSBjbGFtcCh2YWx1ZSwgNDUsIDc1KTtcbiAgICB9IGVsc2UgaWYgKHBhcmFtID09PSAnZ2FzSW5mbG93UGN0Jykge1xuICAgICAgdC5nYXNJbmZsb3dQY3QgPSBjbGFtcCh2YWx1ZSwgMTAsIDEwMCk7XG4gICAgfSBlbHNlIGlmIChwYXJhbSA9PT0gJ3NlbnNvckdhaW5QY3QnKSB7XG4gICAgICB0LnNlbnNvckdhaW5QY3QgPSBjbGFtcCh2YWx1ZSwgMCwgMTAwKTtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVEZXJpdmVkKHQpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJJbnRlcnZlbnRpb24oaWQ6IEludGVydmVudGlvbklkKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaXRlbSA9IHRoaXMuaW50ZXJ2ZW50aW9uc1tpZF07XG4gICAgY29uc3QgdCA9IHRoaXMudGVsZW1ldHJ5O1xuICAgIGlmICghaXRlbSB8fCBpdGVtLmNvb2xkb3duID4gMCB8fCB0LmVydXB0aW9uVHJpZ2dlcmVkKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpdGVtLmNvb2xkb3duID0gaXRlbS5tYXhDb29sZG93bjtcbiAgICB0LmludGVydmVudGlvbnNVc2VkICs9IDE7XG5cbiAgICBzd2l0Y2ggKGlkKSB7XG4gICAgICBjYXNlICdjb2xkX3dhdGVyJzpcbiAgICAgICAgaXRlbS5hY3RpdmVUaW1lciA9IDIuODtcbiAgICAgICAgdC5jaGFtYmVyVGVtcEMgPSBjbGFtcCh0LmNoYW1iZXJUZW1wQyAtIDI2LCA3MDUsIDk4MCk7XG4gICAgICAgIC8vIFRyYWRlLW9mZjogZmxhc2hpbmcgY29sZCB3YXRlciBpbnRvIGhvdCByb2NrIGFkZHMgYnJpZWYgbWlub3IgaHlkcm90aGVybWFsIHN0ZWFtXG4gICAgICAgIHQuZ2FzUHJlc3N1cmVQY3QgPSBjbGFtcCh0Lmdhc1ByZXNzdXJlUGN0ICsgMi41LCAwLCAxMDApO1xuICAgICAgICB0LnN1cmZhY2VOb2lzZSA9IGNsYW1wKHQuc3VyZmFjZU5vaXNlICsgMC4yNSwgMCwgMSk7XG4gICAgICAgIHQuc2NvcmUgKz0gNDA7XG4gICAgICAgIHQuc3RhdHVzTm90ZSA9ICdDb2xkIHdhdGVyIGluamVjdGVkIGRlZXAgaW50byBjcnVzdDogY2hhbWJlciBjb29saW5nLCBjcnlzdGFsIG11c2ggcmlzaW5nLic7XG4gICAgICAgIGJyZWFrO1xuXG4gICAgICBjYXNlICdibGVlZF9nYXMnOlxuICAgICAgICBpdGVtLmFjdGl2ZVRpbWVyID0gMi40O1xuICAgICAgICB0Lmdhc1ByZXNzdXJlUGN0ID0gY2xhbXAodC5nYXNQcmVzc3VyZVBjdCAtIDE4LCAwLCAxMDApO1xuICAgICAgICB0LmVydXB0aW9uUmlza1BjdCA9IGNsYW1wKHQuZXJ1cHRpb25SaXNrUGN0IC0gOCwgMCwgMTAwKTtcbiAgICAgICAgdC5zY29yZSArPSA0NTtcbiAgICAgICAgdC5zdGF0dXNOb3RlID0gJ1JlbGllZiB2YWx2ZXMgb3BlbjogZXhjZXNzIGRpc3NvbHZlZCBnYXMgc2FmZWx5IHZlbnRlZCBmcm9tIHVwcGVyIGNoYW1iZXIuJztcbiAgICAgICAgYnJlYWs7XG5cbiAgICAgIGNhc2UgJ2hlYXRfc2lua3MnOlxuICAgICAgICBpdGVtLmFjdGl2ZVRpbWVyID0gMy4yO1xuICAgICAgICB0LmNoYW1iZXJUZW1wQyA9IGNsYW1wKHQuY2hhbWJlclRlbXBDIC0gMTIsIDcwNSwgOTgwKTtcbiAgICAgICAgdC5mYXVsdFN0cmVzc1BjdCA9IGNsYW1wKHQuZmF1bHRTdHJlc3NQY3QgLSA4LCAwLCAxMDApO1xuICAgICAgICB0LnN1cmZhY2VOb2lzZSAqPSAwLjI1O1xuICAgICAgICAvLyBDYWxtIGFjdGl2ZSBnZXlzZXJzXG4gICAgICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmFjdGl2ZUdleXNlcnMpIHtcbiAgICAgICAgICBnLmludGVuc2l0eSAqPSAwLjM1O1xuICAgICAgICB9XG4gICAgICAgIHQuc2NvcmUgKz0gNDA7XG4gICAgICAgIHQuc3RhdHVzTm90ZSA9ICdTdXBlcmhlYXRlZCB3YXRlciBkaXZlcnRlZCBpbnRvIHVuZGVyZ3JvdW5kIGhlYXQgc2lua3M6IGdleXNlcnMgc3RhYmlsaXplZC4nO1xuICAgICAgICBicmVhaztcblxuICAgICAgY2FzZSAnZGFtcGVuZXJzJzpcbiAgICAgICAgaXRlbS5hY3RpdmVUaW1lciA9IDQuMDtcbiAgICAgICAgdC5mYXVsdFN0cmVzc1BjdCA9IGNsYW1wKHQuZmF1bHRTdHJlc3NQY3QgLSAyNiwgMCwgMTAwKTtcbiAgICAgICAgdC5lcnVwdGlvblJpc2tQY3QgPSBjbGFtcCh0LmVydXB0aW9uUmlza1BjdCAtIDEwLCAwLCAxMDApO1xuICAgICAgICB0LnNjb3JlICs9IDUwO1xuICAgICAgICB0LnN0YXR1c05vdGUgPSAnSHlkcmF1bGljIGRhbXBlbmVycyBsb2NrZWQgb250byBjYWxkZXJhIGZhdWx0czogc2xpcCByaXNrIHN1cHByZXNzZWQuJztcbiAgICAgICAgYnJlYWs7XG5cbiAgICAgIGNhc2UgJ3NlaXNtaWNfY2hhcmdlJzpcbiAgICAgICAgaXRlbS5hY3RpdmVUaW1lciA9IDIuMDtcbiAgICAgICAgdC5jaGFyZ2VFY2hvID0gMS4wO1xuICAgICAgICB0LmNhdml0eVNjYW5UaW1lciA9IDEwLjA7XG4gICAgICAgIHQuc2NvcmUgKz0gNjU7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgICAgICB4Tm9ybTogMC41LFxuICAgICAgICAgIHlOb3JtOiAwLjU2LFxuICAgICAgICAgIHJhZGl1czogMC4wMSxcbiAgICAgICAgICBtYXhSYWRpdXM6IDAuNDgsXG4gICAgICAgICAgYWxwaGE6IDEuMCxcbiAgICAgICAgICBjb2xvcjogMHgzOGYyZmYsXG4gICAgICAgIH0pO1xuICAgICAgICB0LnN0YXR1c05vdGUgPSBgU2Vpc21pYyBjaGFyZ2UgcmVmbGVjdGlvbiBtYXBwZWQ6ICR7TWF0aC5yb3VuZCh0LmNyeXN0YWxNdXNoUGN0KX0lIHNvbGlkIGNyeXN0YWwgbXVzaCBjYXZpdHkgc3RydWN0dXJlLmA7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlRGVyaXZlZCh0KTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkludGVydmVudGlvbj8uKGlkKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIsIGlzUGxheWluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLnNpbVRpbWUgKz0gc2FmZUR0O1xuICAgIGNvbnN0IHQgPSB0aGlzLnRlbGVtZXRyeTtcblxuICAgIC8vIFVwZGF0ZSBjb29sZG93bnMgJiBhY3RpdmUgdGltZXJzXG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXModGhpcy5pbnRlcnZlbnRpb25zKSBhcyBJbnRlcnZlbnRpb25JZFtdKSB7XG4gICAgICBjb25zdCBpdGVtID0gdGhpcy5pbnRlcnZlbnRpb25zW2tleV07XG4gICAgICBpZiAoaXRlbS5jb29sZG93biA+IDApIGl0ZW0uY29vbGRvd24gPSBNYXRoLm1heCgwLCBpdGVtLmNvb2xkb3duIC0gc2FmZUR0KTtcbiAgICAgIGlmIChpdGVtLmFjdGl2ZVRpbWVyID4gMCkgaXRlbS5hY3RpdmVUaW1lciA9IE1hdGgubWF4KDAsIGl0ZW0uYWN0aXZlVGltZXIgLSBzYWZlRHQpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzaG9ja3dhdmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc2hvY2t3YXZlc1tpXTtcbiAgICAgIHMucmFkaXVzICs9IHNhZmVEdCAqIDAuNDI7XG4gICAgICBzLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHMucmFkaXVzIC8gcy5tYXhSYWRpdXMpO1xuICAgICAgaWYgKHMucmFkaXVzID49IHMubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGVjYXkgY2hhcmdlIGVjaG8gJiBjYXZpdHkgc2NhbiB0aW1lclxuICAgIGlmICh0LmNoYXJnZUVjaG8gPiAwKSB0LmNoYXJnZUVjaG8gPSBNYXRoLm1heCgwLCB0LmNoYXJnZUVjaG8gLSBzYWZlRHQgKiAxLjE1KTtcbiAgICBpZiAodC5jYXZpdHlTY2FuVGltZXIgPiAwKSB0LmNhdml0eVNjYW5UaW1lciA9IE1hdGgubWF4KDAsIHQuY2F2aXR5U2NhblRpbWVyIC0gc2FmZUR0KTtcblxuICAgIC8vIFBlcmlvZGljIGNhbG0gaHlkcm90aGVybWFsIGdleXNlcnMgKGhhcHBlbiBvbiB0aXRsZSBzY3JlZW4gdG9vIGZvciBsaXZlIGZlZWwhKVxuICAgIHRoaXMubmV4dEdleXNlckluIC09IHNhZmVEdDtcbiAgICBpZiAodGhpcy5uZXh0R2V5c2VySW4gPD0gMCAmJiAhdC5lcnVwdGlvblRyaWdnZXJlZCkge1xuICAgICAgY29uc3QgZ2V5c2VyU3BvdHMgPSBbMC4zMywgMC40NCwgMC41OCwgMC42N107XG4gICAgICBjb25zdCBzcG90ID0gZ2V5c2VyU3BvdHNbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIGdleXNlclNwb3RzLmxlbmd0aCldO1xuICAgICAgY29uc3QgaGVhdEZhY3RvciA9IGNsYW1wKCh0LmNoYW1iZXJUZW1wQyAtIDcyMCkgLyAyMjAsIDAuMjUsIDEuMCk7XG4gICAgICBjb25zdCBldjogR2V5c2VyRXZlbnQgPSB7XG4gICAgICAgIHhOb3JtOiBzcG90LFxuICAgICAgICBpbnRlbnNpdHk6IDAuNDUgKyBoZWF0RmFjdG9yICogMC40NSxcbiAgICAgICAgdGltZXI6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAyLjYgKyB0aGlzLnJhbmQoKSAqIDEuNCxcbiAgICAgIH07XG4gICAgICB0aGlzLmFjdGl2ZUdleXNlcnMucHVzaChldik7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkdleXNlcj8uKGV2KTtcbiAgICAgIHRoaXMubmV4dEdleXNlckluID0gNS4wICsgdGhpcy5yYW5kKCkgKiA1LjAgLSBoZWF0RmFjdG9yICogMS42O1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhY3RpdmUgZ2V5c2VycyBhbmQgc3VyZmFjZSBub2lzZVxuICAgIGxldCBnZXlzZXJOb2lzZSA9IDA7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYWN0aXZlR2V5c2Vycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWN0aXZlR2V5c2Vyc1tpXTtcbiAgICAgIGcudGltZXIgKz0gc2FmZUR0O1xuICAgICAgY29uc3QgcCA9IGcudGltZXIgLyBnLmR1cmF0aW9uO1xuICAgICAgaWYgKHAgPj0gMSkge1xuICAgICAgICB0aGlzLmFjdGl2ZUdleXNlcnMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZW52ID0gTWF0aC5zaW4oTWF0aC5QSSAqIHApO1xuICAgICAgICBnZXlzZXJOb2lzZSA9IE1hdGgubWF4KGdleXNlck5vaXNlLCBlbnYgKiBnLmludGVuc2l0eSAqIDAuNzIpO1xuICAgICAgfVxuICAgIH1cbiAgICB0LnN1cmZhY2VOb2lzZSA9IGNsYW1wKHQuc3VyZmFjZU5vaXNlICogTWF0aC5leHAoLXNhZmVEdCAqIDIuNSkgKyBnZXlzZXJOb2lzZSAqIHNhZmVEdCAqIDQuMiwgMC4wMywgMS4wKTtcblxuICAgIC8vIElmIGVydXB0aW9uIGlzIGFscmVhZHkgdHJpZ2dlcmVkLCBhZHZhbmNlIGVydXB0aW9uIHNlcXVlbmNlXG4gICAgaWYgKHQuZXJ1cHRpb25UcmlnZ2VyZWQpIHtcbiAgICAgIGNvbnN0IHByZXZUaW1lciA9IHQuZXJ1cHRpb25UaW1lcjtcbiAgICAgIHQuZXJ1cHRpb25UaW1lciArPSBzYWZlRHQ7XG4gICAgICB0LmRlZXBIYXJtb25pYyA9IDEuMDtcbiAgICAgIHQuYWxlcnRMZXZlbCA9ICdlcnVwdGluZyc7XG4gICAgICB0LnNlaXNtaWNEaWFnbm9zaXMgPSAnQ0FMREVSQSBCUkVBQ0ggXHUyMDE0IEVSVVBUSU9OJztcbiAgICAgIHRoaXMuc2FtcGxlU2Vpc21vZ3JhcGgoc2FmZUR0KTtcbiAgICAgIGlmIChwcmV2VGltZXIgPCAzLjEgJiYgdC5lcnVwdGlvblRpbWVyID49IDMuMSkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkVydXB0aW9uQ29tcGxldGU/LigpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENvcmUgZ2VvcGh5c2ljYWwgZXZvbHV0aW9uIG9ubHkgcnVucyBhY3RpdmVseSB3aGlsZSBwbGF5aW5nXG4gICAgaWYgKGlzUGxheWluZykge1xuICAgICAgdC5kYXlzRWxhcHNlZCArPSBzYWZlRHQgKiAxLjI1O1xuXG4gICAgICAvLyBOb3JtYWxpemVkIHZpc2Nvc2l0eSBmYWN0b3I6IDAgKGJhc2FsdGljIHJ1bm55KSB0byAxIChyaHlvbGl0aWMgdGhpY2spXG4gICAgICBjb25zdCBzaWxpY2FOb3JtID0gKHQuc2lsaWNhUGN0IC0gNDUpIC8gMzA7XG4gICAgICBjb25zdCBnYXNOb3JtID0gdC5nYXNJbmZsb3dQY3QgLyAxMDA7XG5cbiAgICAgIC8vIFRlbXBlcmF0dXJlIGRyaWZ0cyB0b3dhcmQgYSBnZW90aGVybWFsIGVxdWlsaWJyaXVtIGRyaXZlbiBieSBnYXMvbWFudGxlIHBsdW1lIGlucHV0XG4gICAgICBjb25zdCB0YXJnZXRUZW1wID0gNzQ4ICsgZ2FzTm9ybSAqIDE0MiArIHNpbGljYU5vcm0gKiAyNDtcbiAgICAgIGNvbnN0IHRlbXBSYXRlID0gdGhpcy5pbnRlcnZlbnRpb25zLmNvbGRfd2F0ZXIuYWN0aXZlVGltZXIgPiAwID8gLTkuNSA6ICh0YXJnZXRUZW1wIC0gdC5jaGFtYmVyVGVtcEMpICogMC4wNDU7XG4gICAgICB0LmNoYW1iZXJUZW1wQyA9IGNsYW1wKHQuY2hhbWJlclRlbXBDICsgdGVtcFJhdGUgKiBzYWZlRHQsIDcwNSwgOTgwKTtcblxuICAgICAgLy8gR2FzIHByZXNzdXJlIGJhbGFuY2U6IGluZmxvdyB0cmFwcyBzdHJvbmdseSB3aGVuIHNpbGljYS92aXNjb3NpdHkgaXMgaGlnaDsgZXNjYXBlcyBmcmVlbHkgd2hlbiBydW5ueVxuICAgICAgY29uc3QgdHJhcHBpbmdDb2VmZiA9IDAuMjUgKyBzaWxpY2FOb3JtICogMC45NTsgLy8gaGlnaCBzaWxpY2EgdHJhcHMgZ2FzIGJ1YmJsZXMhXG4gICAgICBjb25zdCBuYXR1cmFsVmVudCA9ICgxLjE1IC0gc2lsaWNhTm9ybSAqIDAuODgpICogKHQuZ2FzUHJlc3N1cmVQY3QgLyAxMDApICogOC4yO1xuICAgICAgY29uc3QgYWN0aXZlQmxlZWQgPSB0aGlzLmludGVydmVudGlvbnMuYmxlZWRfZ2FzLmFjdGl2ZVRpbWVyID4gMCA/IDcuNSA6IDA7XG4gICAgICBjb25zdCBnYXNEZWx0YSA9IGdhc05vcm0gKiB0cmFwcGluZ0NvZWZmICogNy40IC0gbmF0dXJhbFZlbnQgLSBhY3RpdmVCbGVlZDtcbiAgICAgIHQuZ2FzUHJlc3N1cmVQY3QgPSBjbGFtcCh0Lmdhc1ByZXNzdXJlUGN0ICsgZ2FzRGVsdGEgKiBzYWZlRHQsIDQsIDEwMCk7XG5cbiAgICAgIC8vIFJlY29tcHV0ZSBkZXJpdmVkIGNyeXN0YWwgbXVzaCAmIHZpc2Nvc2l0eVxuICAgICAgdGhpcy5yZWNvbXB1dGVEZXJpdmVkKHQpO1xuXG4gICAgICAvLyBGYXVsdCBzdHJlc3MgYnVpbGRzIHdoZW4gaGlnaCBnYXMgcHJlc3N1cmUgcHJlc3NlcyBhZ2FpbnN0IGEgbW9iaWxlIGNoYW1iZXIgKD4zNSUgbWVsdClcbiAgICAgIGNvbnN0IG1lbHRGcmFjID0gKDEwMCAtIHQuY3J5c3RhbE11c2hQY3QpIC8gMTAwO1xuICAgICAgY29uc3QgcHJlc3N1cmVQdXNoID0gTWF0aC5tYXgoMCwgdC5nYXNQcmVzc3VyZVBjdCAtIDQ4KSAqIDAuMTYgKiAoMC40NSArIG1lbHRGcmFjICogMC45KTtcbiAgICAgIGNvbnN0IG5hdHVyYWxSZWxheCA9ICgxIC0gbWVsdEZyYWMgKiAwLjQpICogMS45O1xuICAgICAgY29uc3QgZGFtcGVuZXJIb2xkID0gdGhpcy5pbnRlcnZlbnRpb25zLmRhbXBlbmVycy5hY3RpdmVUaW1lciA+IDAgPyAxMS41IDogMDtcbiAgICAgIGNvbnN0IGhlYXRTaW5rUmVsaWVmID0gdGhpcy5pbnRlcnZlbnRpb25zLmhlYXRfc2lua3MuYWN0aXZlVGltZXIgPiAwID8gMi44IDogMDtcbiAgICAgIHQuZmF1bHRTdHJlc3NQY3QgPSBjbGFtcChcbiAgICAgICAgdC5mYXVsdFN0cmVzc1BjdCArIChwcmVzc3VyZVB1c2ggLSBuYXR1cmFsUmVsYXggLSBkYW1wZW5lckhvbGQgLSBoZWF0U2lua1JlbGllZikgKiBzYWZlRHQsXG4gICAgICAgIDQsXG4gICAgICAgIDEwMFxuICAgICAgKTtcblxuICAgICAgLy8gRGVlcCBoYXJtb25pYyB0cmVtb3IgKHRydWUgZXJ1cHRpb24gcHJlY3Vyc29yKVxuICAgICAgY29uc3QgaGFybW9uaWNUYXJnZXQgPSBjbGFtcChcbiAgICAgICAgKE1hdGgubWF4KDAsIHQuZ2FzUHJlc3N1cmVQY3QgLSAzNSkgLyA2NSkgKiAwLjU1ICtcbiAgICAgICAgICAoTWF0aC5tYXgoMCwgdC5mYXVsdFN0cmVzc1BjdCAtIDMwKSAvIDcwKSAqIDAuMzUgK1xuICAgICAgICAgIE1hdGgubWF4KDAsIG1lbHRGcmFjIC0gMC4yNSkgKiAwLjM1LFxuICAgICAgICAwLjAyLFxuICAgICAgICAxLjBcbiAgICAgICk7XG4gICAgICB0LmRlZXBIYXJtb25pYyArPSAoaGFybW9uaWNUYXJnZXQgLSB0LmRlZXBIYXJtb25pYykgKiBNYXRoLm1pbigxLCBzYWZlRHQgKiAyLjUpO1xuXG4gICAgICAvLyBFcnVwdGlvbiBSaXNrIGNhbGN1bGF0aW9uOlxuICAgICAgLy8gUmVhbCBzY2llbmNlOiBldmVuIGhpZ2ggc2lsaWNhIHdvbid0IGVydXB0IGlmIGNoYW1iZXIgaXMgbW9zdGx5IHNvbGlkIGNyeXN0YWwgbXVzaCAoPjc1JSBzb2xpZCkgJiBsb3cgcHJlc3N1cmUhXG4gICAgICBjb25zdCBtb2JpbGl0eUZhY3RvciA9IGNsYW1wKCg3OCAtIHQuY3J5c3RhbE11c2hQY3QpIC8gNDgsIDAuMDgsIDEuMCk7XG4gICAgICBjb25zdCByaXNrVGFyZ2V0ID0gY2xhbXAoXG4gICAgICAgICh0Lmdhc1ByZXNzdXJlUGN0ICogMC41MiArIHQuZmF1bHRTdHJlc3NQY3QgKiAwLjM4ICsgc2lsaWNhTm9ybSAqIDIyKSAqICgwLjM1ICsgbW9iaWxpdHlGYWN0b3IgKiAwLjc4KSxcbiAgICAgICAgMCxcbiAgICAgICAgMTAwXG4gICAgICApO1xuICAgICAgY29uc3Qgcmlza1NwZWVkID0gcmlza1RhcmdldCA+IHQuZXJ1cHRpb25SaXNrUGN0ID8gMC4yOCA6IDAuNDI7XG4gICAgICB0LmVydXB0aW9uUmlza1BjdCA9IGNsYW1wKHQuZXJ1cHRpb25SaXNrUGN0ICsgKHJpc2tUYXJnZXQgLSB0LmVydXB0aW9uUmlza1BjdCkgKiByaXNrU3BlZWQgKiBzYWZlRHQgKiAzLjAsIDAsIDEwMCk7XG5cbiAgICAgIC8vIFNjb3JlIGFjY3VtdWxhdGlvbjogcmV3YXJkIGtlZXBpbmcgY2hhbWJlciBzdGFibGUgKyB0dW5pbmcgc2Vpc21pYyBmaWx0ZXIgd2VsbFxuICAgICAgY29uc3QgZmlsdGVyUXVhbGl0eSA9IDEgLSBNYXRoLmFicyh0LnNlbnNvckdhaW5QY3QgLSA2MikgLyA2MjtcbiAgICAgIGlmICh0LmVydXB0aW9uUmlza1BjdCA8IDc1KSB7XG4gICAgICAgIHQuc2NvcmUgKz0gKDYgKyBmaWx0ZXJRdWFsaXR5ICogNikgKiBzYWZlRHQ7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGVydXB0aW9uIHRyaWdnZXIgY29uZGl0aW9uXG4gICAgICBpZiAodC5lcnVwdGlvblJpc2tQY3QgPj0gOTcuNSAmJiB0Lmdhc1ByZXNzdXJlUGN0ID49IDgyICYmIHQuZmF1bHRTdHJlc3NQY3QgPj0gNzApIHtcbiAgICAgICAgdC5lcnVwdGlvblRyaWdnZXJlZCA9IHRydWU7XG4gICAgICAgIHQuZXJ1cHRpb25UaW1lciA9IDA7XG4gICAgICAgIHQuYWxlcnRMZXZlbCA9ICdlcnVwdGluZyc7XG4gICAgICAgIHQuc2Vpc21pY0RpYWdub3NpcyA9ICdDQUxERVJBIEJSRUFDSCBcdTIwMTQgRVJVUFRJT04nO1xuICAgICAgICB0LnN0YXR1c05vdGUgPSAnQ1JJVElDQUwgQ09OVEFJTk1FTlQgRkFJTFVSRTogUHlyb2NsYXN0aWMgY29uZHVpdCBicmVhY2hlZCBjYWxkZXJhIHN1cmZhY2UhJztcbiAgICAgICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goe1xuICAgICAgICAgIHhOb3JtOiAwLjUsXG4gICAgICAgICAgeU5vcm06IDAuMzgsXG4gICAgICAgICAgcmFkaXVzOiAwLjAyLFxuICAgICAgICAgIG1heFJhZGl1czogMC44NSxcbiAgICAgICAgICBhbHBoYTogMS4wLFxuICAgICAgICAgIGNvbG9yOiAweGZmNGIyYixcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRXJ1cHRpb25TdGFydD8uKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVEZXJpdmVkKHQpO1xuICAgIHRoaXMudXBkYXRlQWxlcnRTdGF0ZSgpO1xuICAgIHRoaXMuc2FtcGxlU2Vpc21vZ3JhcGgoc2FmZUR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlRGVyaXZlZCh0OiBWb2xjYW5vVGVsZW1ldHJ5KTogdm9pZCB7XG4gICAgY29uc3Qgc2lsaWNhTm9ybSA9ICh0LnNpbGljYVBjdCAtIDQ1KSAvIDMwOyAvLyAwLi4xXG5cbiAgICAvLyBDcnlzdGFsIG11c2ggJSBzb2xpZDogYXQgNzQwXHUwMEIwQyAtPiB+OTAlIHNvbGlkOyBhdCA5MjBcdTAwQjBDIC0+IH4zMCUgc29saWRcbiAgICBjb25zdCBtZWx0RnJhYyA9IGNsYW1wKCh0LmNoYW1iZXJUZW1wQyAtIDcyMCkgLyAyMzUsIDAuMDYsIDAuODIpO1xuICAgIHQuY3J5c3RhbE11c2hQY3QgPSBjbGFtcCgoMSAtIG1lbHRGcmFjKSAqIDEwMCwgMTgsIDk0KTtcblxuICAgIC8vIFZpc2Nvc2l0eSBsb2cxMChQYSpzKTogYmFzYWx0aWMgfjIuNiwgYW5kZXNpdGljIH41LjAsIHJoeW9saXRpYyB+Ny44Li44LjRcbiAgICBjb25zdCB0ZW1wUmVkdWN0aW9uID0gY2xhbXAoKHQuY2hhbWJlclRlbXBDIC0gNzUwKSAvIDIyMCwgMCwgMSkgKiAwLjc7XG4gICAgdC52aXNjb3NpdHlMb2cgPSBjbGFtcCgyLjYgKyBzaWxpY2FOb3JtICogNS42IC0gdGVtcFJlZHVjdGlvbiwgMi4yLCA4LjUpO1xuXG4gICAgLy8gR2FzIHByZXNzdXJlIGluIE1QYVxuICAgIHQuZ2FzUHJlc3N1cmVNUGEgPSBNYXRoLnJvdW5kKDQ1ICsgdC5nYXNQcmVzc3VyZVBjdCAqIDMuNzUpO1xuXG4gICAgLy8gU3RyYXRvc3BoZXJpYyBBc2ggQ29vbGluZyBNb2RlbCAocHJvamVjdGVkIGlmIGVydXB0aW9uIGhhcHBlbnMgYXQgY3VycmVudCBwYXJhbWV0ZXJzKVxuICAgIC8vIEhpZ2ggc2lsaWNhICsgaGlnaCB0cmFwcGVkIGdhcyArIGxvdyBjcnlzdGFsIG11c2ggKG1vcmUgbGlxdWlkIG1lbHQpIC0+IGV4cGxvc2l2ZSBWRUkgNy04IGFzaCBwbHVtZSFcbiAgICBjb25zdCBleHBsb3Npdml0eSA9IGNsYW1wKFxuICAgICAgc2lsaWNhTm9ybSAqIDAuNDggKyAodC5nYXNQcmVzc3VyZVBjdCAvIDEwMCkgKiAwLjM0ICsgbWVsdEZyYWMgKiAwLjMyLFxuICAgICAgMC4wOCxcbiAgICAgIDEuMFxuICAgICk7XG4gICAgdC5wcm9qZWN0ZWRWRUkgPSBNYXRoLnJvdW5kKGNsYW1wKDIgKyBleHBsb3Npdml0eSAqIDYsIDIsIDgpKTtcbiAgICB0LmFzaFZvbHVtZUttMyA9IE1hdGgucm91bmQoTWF0aC5wb3coMTAsIGV4cGxvc2l2aXR5ICogMy4wNSkgKiAxMCkgLyAxMDtcbiAgICB0LnByb2plY3RlZENvb2xpbmdDID0gTWF0aC5yb3VuZCgoMC4xNSArIE1hdGgucG93KGV4cGxvc2l2aXR5LCAxLjg1KSAqIDcuNikgKiAxMCkgLyAxMDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWxlcnRTdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy50ZWxlbWV0cnk7XG4gICAgaWYgKHQuZXJ1cHRpb25UcmlnZ2VyZWQpIHtcbiAgICAgIHQuYWxlcnRMZXZlbCA9ICdlcnVwdGluZyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgbGV0IG5leHQ6IEFsZXJ0TGV2ZWwgPSAnY2FsbSc7XG4gICAgaWYgKHQuZXJ1cHRpb25SaXNrUGN0ID49IDc0IHx8IHQuZ2FzUHJlc3N1cmVQY3QgPj0gODIgfHwgdC5mYXVsdFN0cmVzc1BjdCA+PSA3Nikge1xuICAgICAgbmV4dCA9ICdjcml0aWNhbCc7XG4gICAgICB0LnNlaXNtaWNEaWFnbm9zaXMgPSAnREVFUCBIQVJNT05JQyBQUkVDVVJTT1InO1xuICAgIH0gZWxzZSBpZiAodC5lcnVwdGlvblJpc2tQY3QgPj0gNDYgfHwgdC5kZWVwSGFybW9uaWMgPj0gMC40Mikge1xuICAgICAgbmV4dCA9ICdlbGV2YXRlZCc7XG4gICAgICB0LnNlaXNtaWNEaWFnbm9zaXMgPSAnRUxFVkFURUQgREVFUCBUUkVNT1InO1xuICAgIH0gZWxzZSBpZiAodC5zdXJmYWNlTm9pc2UgPj0gMC4zNCkge1xuICAgICAgbmV4dCA9ICdnZXlzZXInO1xuICAgICAgdC5zZWlzbWljRGlhZ25vc2lzID1cbiAgICAgICAgdC5zZW5zb3JHYWluUGN0ID49IDQ4ID8gJ0hBUk1MRVNTIEdFWVNFUiBOT0lTRScgOiAnTk9JU1kgU1VSRkFDRSBTSUdOQUwnO1xuICAgIH0gZWxzZSB7XG4gICAgICBuZXh0ID0gJ2NhbG0nO1xuICAgICAgdC5zZWlzbWljRGlhZ25vc2lzID0gJ0NBTE0gQ1JZU1RBTCBNVVNIJztcbiAgICB9XG5cbiAgICB0LmFsZXJ0TGV2ZWwgPSBuZXh0O1xuICAgIGlmIChuZXh0ICE9PSB0aGlzLnByZXZBbGVydCkge1xuICAgICAgdGhpcy5wcmV2QWxlcnQgPSBuZXh0O1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BbGVydENoYW5nZT8uKG5leHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlU2Vpc21vZ3JhcGgoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2Vpc21vU2FtcGxlQWNjdW0gKz0gZHQ7XG4gICAgY29uc3Qgc3RlcCA9IDEgLyAzMDsgLy8gMzAgSHogc2Nyb2xsaW5nIHRyYWNlXG4gICAgY29uc3QgdCA9IHRoaXMudGVsZW1ldHJ5O1xuXG4gICAgd2hpbGUgKHRoaXMuc2Vpc21vU2FtcGxlQWNjdW0gPj0gc3RlcCkge1xuICAgICAgdGhpcy5zZWlzbW9TYW1wbGVBY2N1bSAtPSBzdGVwO1xuICAgICAgY29uc3QgdGltZSA9IHRoaXMuc2ltVGltZTtcblxuICAgICAgLy8gU3VyZmFjZSBnZXlzZXIgbm9pc2U6IGphZ2dlZCBoaWdoLWZyZXF1ZW5jeSBjaGF0dGVyXG4gICAgICBjb25zdCBzdXJmYWNlV2F2ZSA9XG4gICAgICAgIChNYXRoLnNpbih0aW1lICogNDEpICogMC41ICsgTWF0aC5zaW4odGltZSAqIDY3ICsgMS4zKSAqIDAuMzUgKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMC42KSAqXG4gICAgICAgIHQuc3VyZmFjZU5vaXNlO1xuXG4gICAgICAvLyBEZWVwIGhhcm1vbmljIHRyZW1vcjogcmh5dGhtaWMgbG93LWZyZXF1ZW5jeSByZXNvbmFudCBvc2NpbGxhdGlvbiAoZGlzdGluY3RpdmUgdm9sY2Fub2xvZ3kgc2lnbmF0dXJlISlcbiAgICAgIGNvbnN0IGhhcm1vbmljV2F2ZSA9XG4gICAgICAgIChNYXRoLnNpbih0aW1lICogMTMuNSkgKiAwLjcyICsgTWF0aC5zaW4odGltZSAqIDI3LjApICogMC4yOCkgKiB0LmRlZXBIYXJtb25pYztcblxuICAgICAgLy8gU2Vpc21pYyBjaGFyZ2UgcmVmbGVjdGlvbjogY3Jpc3AgZGFtcGVkIHNvbmFyIGJ1cnN0XG4gICAgICBjb25zdCBjaGFyZ2VXYXZlID0gTWF0aC5zaW4odGltZSAqIDU0KSAqIHQuY2hhcmdlRWNobyAqIDAuOTU7XG5cbiAgICAgIC8vIFNlbnNvciBHYWluIC8gRmlsdGVyOlxuICAgICAgLy8gTG93IGdhaW4gKDAtMzUlKTogcGFzc2VzIGxvdHMgb2Ygc3VyZmFjZSBub2lzZSwgb2JzY3VyZXMgZGVlcCBzaWduYWxcbiAgICAgIC8vIEhpZ2ggZ2FpbiAoNTUtMTAwJSk6IGF0dGVudWF0ZXMgc2hhbGxvdyBnZXlzZXIgbm9pc2UgYW5kIGJvb3N0cyBkZWVwIGhhcm1vbmljIGNsYXJpdHlcbiAgICAgIGNvbnN0IGZpbHRlckF0dGVuID0gY2xhbXAoMSAtICh0LnNlbnNvckdhaW5QY3QgLyAxMDApICogMC44OCwgMC4xLCAxLjApO1xuICAgICAgY29uc3QgZGVlcEJvb3N0ID0gMC43ICsgKHQuc2Vuc29yR2FpblBjdCAvIDEwMCkgKiAwLjY1O1xuXG4gICAgICBjb25zdCByYXcgPSBjbGFtcChzdXJmYWNlV2F2ZSAqIDAuODUgKyBoYXJtb25pY1dhdmUgKiAwLjc1ICsgY2hhcmdlV2F2ZSwgLTEsIDEpO1xuICAgICAgY29uc3QgZmlsdGVyZWQgPSBjbGFtcChcbiAgICAgICAgc3VyZmFjZVdhdmUgKiBmaWx0ZXJBdHRlbiAqIDAuNTUgKyBoYXJtb25pY1dhdmUgKiBkZWVwQm9vc3QgKyBjaGFyZ2VXYXZlLFxuICAgICAgICAtMSxcbiAgICAgICAgMVxuICAgICAgKTtcblxuICAgICAgdGhpcy5zZWlzbW9IaXN0b3J5LnB1c2goe1xuICAgICAgICByYXcsXG4gICAgICAgIGZpbHRlcmVkLFxuICAgICAgICBzdXJmYWNlOiBjbGFtcChzdXJmYWNlV2F2ZSwgLTEsIDEpLFxuICAgICAgICBjaGFyZ2U6IGNsYW1wKGNoYXJnZVdhdmUsIC0xLCAxKSxcbiAgICAgIH0pO1xuICAgICAgaWYgKHRoaXMuc2Vpc21vSGlzdG9yeS5sZW5ndGggPiB0aGlzLm1heFNlaXNtb1NhbXBsZXMpIHtcbiAgICAgICAgdGhpcy5zZWlzbW9IaXN0b3J5LnNoaWZ0KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG4iLCAiaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBWb2xjYW5vU2ltIH0gZnJvbSAnLi4vc2ltL3ZvbGNhbm9TaW0nO1xuaW1wb3J0IHsgR2FtZVNjcmVlbiwgSW50ZXJ2ZW50aW9uSWQsIFNjZW5hcmlvSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQWN0aW9ucyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXQ6IChzY2VuYXJpbz86IFNjZW5hcmlvSWQpID0+IHZvaWQ7XG4gIG9uU2NlbmFyaW86IChzY2VuYXJpbzogU2NlbmFyaW9JZCkgPT4gdm9pZDtcbiAgb25JbnRlcnZlbnRpb246IChpZDogSW50ZXJ2ZW50aW9uSWQpID0+IHZvaWQ7XG4gIG9uUGFyYW1DaGFuZ2U6IChwYXJhbTogJ3NpbGljYVBjdCcgfCAnZ2FzSW5mbG93UGN0JyB8ICdzZW5zb3JHYWluUGN0JywgdmFsdWU6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5SHVkIHtcbiAgcHJpdmF0ZSBzaW06IFZvbGNhbm9TaW07XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIGFjdGlvbnM6IEh1ZEFjdGlvbnM7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlcnVwdGlvbk92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFsZXJ0UGlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYWxlcnRQaWxsVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRGF5czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXR1c05vdGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJpc2tJbmxpbmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlaXNtb0RpYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlaXNtb0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgc2Vpc21vQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuXG4gIHByaXZhdGUgdmFsVGVtcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsTXVzaDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyTXVzaDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsR2FzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxHYXNQY3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhckdhczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsVmlzYzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsTWFnbWFUeXBlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxDb29saW5nOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxWZWk6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc2xpZGVyU2lsaWNhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckdhczogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJHYWluOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGxibFNpbGljYTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGJsR2FzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYmxHYWluOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNjZW5hcmlvQnRuczogSFRNTEJ1dHRvbkVsZW1lbnRbXTtcbiAgcHJpdmF0ZSBhY3Rpb25CdG5zOiBNYXA8SW50ZXJ2ZW50aW9uSWQsIEhUTUxCdXR0b25FbGVtZW50PiA9IG5ldyBNYXAoKTtcblxuICBwcml2YXRlIHJlcENvb2xpbmc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlcFZlaTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVwQXNoOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXBEYXlzOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihzaW06IFZvbGNhbm9TaW0sIHNvdW5kOiBTb3VuZEVuZ2luZSwgYWN0aW9uczogSHVkQWN0aW9ucykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLmFjdGlvbnMgPSBhY3Rpb25zO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBieUlkKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5lcnVwdGlvbk92ZXJsYXkgPSBieUlkKCdlcnVwdGlvbi1vdmVybGF5Jyk7XG4gICAgdGhpcy5hbGVydFBpbGwgPSBieUlkKCdhbGVydC1waWxsJyk7XG4gICAgdGhpcy5hbGVydFBpbGxUZXh0ID0gYnlJZCgnYWxlcnQtcGlsbC10ZXh0Jyk7XG4gICAgdGhpcy5odWREYXlzID0gYnlJZCgnaHVkLWRheXMnKTtcbiAgICB0aGlzLmh1ZFNjb3JlID0gYnlJZCgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5zdGF0dXNOb3RlID0gYnlJZCgnc3RhdHVzLW5vdGUnKTtcbiAgICB0aGlzLnJpc2tJbmxpbmUgPSBieUlkKCdyaXNrLWlubGluZScpO1xuICAgIHRoaXMuc2Vpc21vRGlhZyA9IGJ5SWQoJ3NlaXNtby1kaWFnJyk7XG4gICAgdGhpcy5zZWlzbW9DYW52YXMgPSBieUlkKCdzZWlzbW8tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5zZWlzbW9DdHggPSB0aGlzLnNlaXNtb0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuXG4gICAgdGhpcy52YWxUZW1wID0gYnlJZCgndmFsLXRlbXAnKTtcbiAgICB0aGlzLnZhbE11c2ggPSBieUlkKCd2YWwtbXVzaCcpO1xuICAgIHRoaXMuYmFyTXVzaCA9IGJ5SWQoJ2Jhci1tdXNoJyk7XG4gICAgdGhpcy52YWxHYXMgPSBieUlkKCd2YWwtZ2FzJyk7XG4gICAgdGhpcy52YWxHYXNQY3QgPSBieUlkKCd2YWwtZ2FzLXBjdCcpO1xuICAgIHRoaXMuYmFyR2FzID0gYnlJZCgnYmFyLWdhcycpO1xuICAgIHRoaXMudmFsVmlzYyA9IGJ5SWQoJ3ZhbC12aXNjJyk7XG4gICAgdGhpcy52YWxNYWdtYVR5cGUgPSBieUlkKCd2YWwtbWFnbWEtdHlwZScpO1xuICAgIHRoaXMudmFsQ29vbGluZyA9IGJ5SWQoJ3ZhbC1jb29saW5nJyk7XG4gICAgdGhpcy52YWxWZWkgPSBieUlkKCd2YWwtdmVpJyk7XG5cbiAgICB0aGlzLnNsaWRlclNpbGljYSA9IGJ5SWQoJ3NsaWRlci1zaWxpY2EnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuc2xpZGVyR2FzID0gYnlJZCgnc2xpZGVyLWdhcycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5zbGlkZXJHYWluID0gYnlJZCgnc2xpZGVyLWdhaW4nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMubGJsU2lsaWNhID0gYnlJZCgnbGJsLXNpbGljYScpO1xuICAgIHRoaXMubGJsR2FzID0gYnlJZCgnbGJsLWdhcycpO1xuICAgIHRoaXMubGJsR2FpbiA9IGJ5SWQoJ2xibC1nYWluJyk7XG5cbiAgICB0aGlzLmJ0bk11dGUgPSBieUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc2NlbmFyaW9CdG5zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNjZW5hcmlvLWJ0bicpKTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5hY3Rpb24tYnRuJykpKSB7XG4gICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LmFjdGlvbiBhcyBJbnRlcnZlbnRpb25JZCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChpZCkgdGhpcy5hY3Rpb25CdG5zLnNldChpZCwgYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlcENvb2xpbmcgPSBieUlkKCdyZXAtY29vbGluZycpO1xuICAgIHRoaXMucmVwVmVpID0gYnlJZCgncmVwLXZlaScpO1xuICAgIHRoaXMucmVwQXNoID0gYnlJZCgncmVwLWFzaCcpO1xuICAgIHRoaXMucmVwRGF5cyA9IGJ5SWQoJ3JlcC1kYXlzJyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgYnlJZCgnYnRuLXN0YXJ0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgYnlJZCgnYnRuLXJlc3RhcnQtZXJ1cHRpb24nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJlc2V0KCk7XG4gICAgfSk7XG5cbiAgICBieUlkKCdidG4tcmVzZXQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJlc2V0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnNjZW5hcmlvQnRucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzY2VuYXJpbyA9IGJ0bi5kYXRhc2V0LnNjZW5hcmlvIGFzIFNjZW5hcmlvSWQ7XG4gICAgICAgIGlmICghc2NlbmFyaW8pIHJldHVybjtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25TY2VuYXJpbyhzY2VuYXJpbyk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnNsaWRlclNpbGljYS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblBhcmFtQ2hhbmdlKCdzaWxpY2FQY3QnLCBOdW1iZXIodGhpcy5zbGlkZXJTaWxpY2EudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckdhcy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblBhcmFtQ2hhbmdlKCdnYXNJbmZsb3dQY3QnLCBOdW1iZXIodGhpcy5zbGlkZXJHYXMudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckdhaW4uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25QYXJhbUNoYW5nZSgnc2Vuc29yR2FpblBjdCcsIE51bWJlcih0aGlzLnNsaWRlckdhaW4udmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYWN0aW9uQnRucy5mb3JFYWNoKChidG4sIGlkKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbkludGVydmVudGlvbihpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgJiYgZS5rZXkgIT09ICdFbnRlcicpIHJldHVybjtcbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLmFjdGlvbnMub25JbnRlcnZlbnRpb24oJ2NvbGRfd2F0ZXInKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHRoaXMuYWN0aW9ucy5vbkludGVydmVudGlvbignYmxlZWRfZ2FzJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLmFjdGlvbnMub25JbnRlcnZlbnRpb24oJ2hlYXRfc2lua3MnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnNCcpIHRoaXMuYWN0aW9ucy5vbkludGVydmVudGlvbignZGFtcGVuZXJzJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzUnKSB0aGlzLmFjdGlvbnMub25JbnRlcnZlbnRpb24oJ3NlaXNtaWNfY2hhcmdlJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGlmICghdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmFjdGlvbnMub25TdGFydCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3luY1NsaWRlcnNGcm9tU2ltKCk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50ZWxlbWV0cnk7XG4gICAgdGhpcy5zbGlkZXJTaWxpY2EudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0LnNpbGljYVBjdCkpO1xuICAgIHRoaXMuc2xpZGVyR2FzLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodC5nYXNJbmZsb3dQY3QpKTtcbiAgICB0aGlzLnNsaWRlckdhaW4udmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0LnNlbnNvckdhaW5QY3QpKTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuc2NlbmFyaW9CdG5zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuc2NlbmFyaW8gPT09IHQuc2NlbmFyaW8pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW4oc2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmVydXB0aW9uT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgaWYgKHNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLnRlbGVtZXRyeTtcbiAgICAgIHRoaXMucmVwQ29vbGluZy50ZXh0Q29udGVudCA9IGAtJHt0LnByb2plY3RlZENvb2xpbmdDLnRvRml4ZWQoMSl9XHUwMEIwQ2A7XG4gICAgICB0aGlzLnJlcFZlaS50ZXh0Q29udGVudCA9IGBWRUkgJHt0LnByb2plY3RlZFZFSX1gO1xuICAgICAgdGhpcy5yZXBBc2gudGV4dENvbnRlbnQgPSBgJHt0LmFzaFZvbHVtZUttM30ga21cdTAwQjNgO1xuICAgICAgdGhpcy5yZXBEYXlzLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcih0LmRheXNFbGFwc2VkKX0gZGA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuc2ltLnRlbGVtZXRyeTtcblxuICAgIC8vIEhlYWRlciBwaWxsXG4gICAgdGhpcy5hbGVydFBpbGwuY2xhc3NOYW1lID0gYGFsZXJ0LXBpbGwgJHt0LmFsZXJ0TGV2ZWx9YDtcbiAgICB0aGlzLmFsZXJ0UGlsbFRleHQudGV4dENvbnRlbnQgPSB0LnNlaXNtaWNEaWFnbm9zaXM7XG4gICAgdGhpcy5zZWlzbW9EaWFnLnRleHRDb250ZW50ID0gdC5zZWlzbWljRGlhZ25vc2lzO1xuICAgIHRoaXMuc2Vpc21vRGlhZy5zdHlsZS5jb2xvciA9XG4gICAgICB0LmFsZXJ0TGV2ZWwgPT09ICdjcml0aWNhbCcgfHwgdC5hbGVydExldmVsID09PSAnZXJ1cHRpbmcnXG4gICAgICAgID8gJ3ZhcigtLWNyaW1zb24pJ1xuICAgICAgICA6IHQuYWxlcnRMZXZlbCA9PT0gJ2VsZXZhdGVkJ1xuICAgICAgICAgID8gJ3ZhcigtLWFtYmVyKSdcbiAgICAgICAgICA6IHQuYWxlcnRMZXZlbCA9PT0gJ2dleXNlcidcbiAgICAgICAgICAgID8gJ3ZhcigtLWN5YW4pJ1xuICAgICAgICAgICAgOiAndmFyKC0tZW1lcmFsZCknO1xuXG4gICAgdGhpcy5odWREYXlzLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3IodC5kYXlzRWxhcHNlZCkpO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcih0LnNjb3JlKSk7XG4gICAgdGhpcy5zdGF0dXNOb3RlLnRleHRDb250ZW50ID0gdC5zdGF0dXNOb3RlO1xuXG4gICAgY29uc3Qgcmlza0ludCA9IE1hdGgucm91bmQodC5lcnVwdGlvblJpc2tQY3QpO1xuICAgIHRoaXMucmlza0lubGluZS50ZXh0Q29udGVudCA9IGBSSVNLICR7cmlza0ludH0lYDtcbiAgICB0aGlzLnJpc2tJbmxpbmUuc3R5bGUuY29sb3IgPVxuICAgICAgcmlza0ludCA+PSA3MiA/ICd2YXIoLS1jcmltc29uKScgOiByaXNrSW50ID49IDQ1ID8gJ3ZhcigtLWFtYmVyKScgOiAndmFyKC0tZW1lcmFsZCknO1xuXG4gICAgLy8gVGVsZW1ldHJ5IGNhcmRzXG4gICAgdGhpcy52YWxUZW1wLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0LmNoYW1iZXJUZW1wQyl9XHUwMEIwQ2A7XG4gICAgY29uc3QgbXVzaEludCA9IE1hdGgucm91bmQodC5jcnlzdGFsTXVzaFBjdCk7XG4gICAgdGhpcy52YWxNdXNoLnRleHRDb250ZW50ID0gYCR7bXVzaEludH0lIFNvbGlkIE11c2hgO1xuICAgIHRoaXMuYmFyTXVzaC5zdHlsZS53aWR0aCA9IGAke211c2hJbnR9JWA7XG4gICAgdGhpcy5iYXJNdXNoLnN0eWxlLmJhY2tncm91bmRDb2xvciA9XG4gICAgICBtdXNoSW50ID49IDcwID8gJ3ZhcigtLWVtZXJhbGQpJyA6IG11c2hJbnQgPj0gNTAgPyAndmFyKC0tYW1iZXIpJyA6ICd2YXIoLS1jcmltc29uKSc7XG5cbiAgICB0aGlzLnZhbEdhcy50ZXh0Q29udGVudCA9IGAke3QuZ2FzUHJlc3N1cmVNUGF9IE1QYWA7XG4gICAgY29uc3QgZ2FzSW50ID0gTWF0aC5yb3VuZCh0Lmdhc1ByZXNzdXJlUGN0KTtcbiAgICB0aGlzLnZhbEdhc1BjdC50ZXh0Q29udGVudCA9IGAke2dhc0ludH0lIENyaXRpY2FsYDtcbiAgICB0aGlzLmJhckdhcy5zdHlsZS53aWR0aCA9IGAke2dhc0ludH0lYDtcbiAgICB0aGlzLmJhckdhcy5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPVxuICAgICAgZ2FzSW50ID49IDc1ID8gJ3ZhcigtLWNyaW1zb24pJyA6IGdhc0ludCA+PSA1MCA/ICd2YXIoLS1hbWJlciknIDogJ3ZhcigtLWN5YW4pJztcblxuICAgIHRoaXMudmFsVmlzYy50ZXh0Q29udGVudCA9IGAxMF4ke3QudmlzY29zaXR5TG9nLnRvRml4ZWQoMSl9IFBhXHUwMEI3c2A7XG4gICAgdGhpcy52YWxNYWdtYVR5cGUudGV4dENvbnRlbnQgPVxuICAgICAgdC5zaWxpY2FQY3QgPCA1NFxuICAgICAgICA/ICdCYXNhbHRpYyAoUnVubnkpJ1xuICAgICAgICA6IHQuc2lsaWNhUGN0IDwgNjRcbiAgICAgICAgICA/ICdBbmRlc2l0aWMgKE1lZGl1bSknXG4gICAgICAgICAgOiAnUmh5b2xpdGljIChUaGljayknO1xuXG4gICAgdGhpcy52YWxDb29saW5nLnRleHRDb250ZW50ID0gYC0ke3QucHJvamVjdGVkQ29vbGluZ0MudG9GaXhlZCgxKX1cdTAwQjBDYDtcbiAgICB0aGlzLnZhbENvb2xpbmcuc3R5bGUuY29sb3IgPVxuICAgICAgdC5wcm9qZWN0ZWRDb29saW5nQyA+PSA0LjBcbiAgICAgICAgPyAndmFyKC0tY3JpbXNvbiknXG4gICAgICAgIDogdC5wcm9qZWN0ZWRDb29saW5nQyA+PSAxLjhcbiAgICAgICAgICA/ICd2YXIoLS1hbWJlciknXG4gICAgICAgICAgOiAndmFyKC0tY3lhbiknO1xuICAgIHRoaXMudmFsVmVpLnRleHRDb250ZW50ID0gYFZFSSAke3QucHJvamVjdGVkVkVJfSBcdTAwQjcgJHt0LmFzaFZvbHVtZUttM30ga21cdTAwQjNgO1xuXG4gICAgLy8gU2xpZGVyIGxhYmVsc1xuICAgIHRoaXMubGJsU2lsaWNhLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0LnNpbGljYVBjdCl9JWA7XG4gICAgdGhpcy5sYmxHYXMudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHQuZ2FzSW5mbG93UGN0KX0lYDtcbiAgICB0aGlzLmxibEdhaW4udGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHQuc2Vuc29yR2FpblBjdCl9JWA7XG5cbiAgICAvLyBJbnRlcnZlbnRpb24gY29vbGRvd25zICYgYWN0aXZlIGhpZ2hsaWdodFxuICAgIHRoaXMuYWN0aW9uQnRucy5mb3JFYWNoKChidG4sIGlkKSA9PiB7XG4gICAgICBjb25zdCBzdGF0ZSA9IHRoaXMuc2ltLmludGVydmVudGlvbnNbaWRdO1xuICAgICAgY29uc3Qgb25Db29sZG93biA9IHN0YXRlLmNvb2xkb3duID4gMCB8fCB0LmVydXB0aW9uVHJpZ2dlcmVkO1xuICAgICAgYnRuLmRpc2FibGVkID0gb25Db29sZG93bjtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtZWZmZWN0Jywgc3RhdGUuYWN0aXZlVGltZXIgPiAwKTtcbiAgICAgIGNvbnN0IGJhciA9IGJ0bi5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignLmNkLWJhcicpO1xuICAgICAgaWYgKGJhcikge1xuICAgICAgICBjb25zdCBwY3QgPSBzdGF0ZS5jb29sZG93biA+IDAgPyAoc3RhdGUuY29vbGRvd24gLyBzdGF0ZS5tYXhDb29sZG93bikgKiAxMDAgOiAwO1xuICAgICAgICBiYXIuc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgxKX0lYDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZHJhd1NlaXNtb2dyYXBoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTZWlzbW9ncmFwaCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnNlaXNtb0N0eDtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2Vpc21vQ2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNlaXNtb0NhbnZhcy5oZWlnaHQ7XG4gICAgY29uc3QgbWlkWSA9IGggKiAwLjU7XG4gICAgY29uc3QgaGlzdG9yeSA9IHRoaXMuc2ltLnNlaXNtb0hpc3Rvcnk7XG4gICAgY29uc3QgbiA9IGhpc3RvcnkubGVuZ3RoO1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBvc2NpbGxvc2NvcGUgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyNDIsIDI1NSwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDMyKSB7XG4gICAgICBjdHgubW92ZVRvKHggKyAwLjUsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgMC41LCBoKTtcbiAgICB9XG4gICAgY3R4Lm1vdmVUbygwLCBtaWRZKTtcbiAgICBjdHgubGluZVRvKHcsIG1pZFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNlbnNvciBmaWx0ZXIgdGhyZXNob2xkIGxpbmUgKHZpc3VhbGl6aW5nIGdhaW4pXG4gICAgY29uc3QgdGhyZXNoT2Zmc2V0ID0gKDAuMTQgKyAoMSAtIHRoaXMuc2ltLnRlbGVtZXRyeS5zZW5zb3JHYWluUGN0IC8gMTAwKSAqIDAuMjgpICogaDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTg0LCA0OCwgMC4zNSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIG1pZFkgLSB0aHJlc2hPZmZzZXQpO1xuICAgIGN0eC5saW5lVG8odywgbWlkWSAtIHRocmVzaE9mZnNldCk7XG4gICAgY3R4Lm1vdmVUbygwLCBtaWRZICsgdGhyZXNoT2Zmc2V0KTtcbiAgICBjdHgubGluZVRvKHcsIG1pZFkgKyB0aHJlc2hPZmZzZXQpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgaWYgKG4gPCAyKSByZXR1cm47XG5cbiAgICAvLyAxLiBTdXJmYWNlIGdleXNlciBub2lzZSB0cmFjZSAoZGltIGFtYmVyKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTg0LCA0OCwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gKGkgLyAobiAtIDEpKSAqIHc7XG4gICAgICBjb25zdCB5ID0gbWlkWSAtIGhpc3RvcnlbaV0uc3VyZmFjZSAqIChoICogMC40Mik7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gMi4gRmlsdGVyZWQgZGVlcCBoYXJtb25pYyB0cmFjZSAoZ2xvd2luZyBjeWFuIG9yIGNyaW1zb24gb24gY3JpdGljYWwpXG4gICAgY29uc3QgaXNDcml0ID1cbiAgICAgIHRoaXMuc2ltLnRlbGVtZXRyeS5hbGVydExldmVsID09PSAnY3JpdGljYWwnIHx8XG4gICAgICB0aGlzLnNpbS50ZWxlbWV0cnkuYWxlcnRMZXZlbCA9PT0gJ2VydXB0aW5nJztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzQ3JpdCA/ICcjZmY0NzU3JyA6ICcjMzhmMmZmJztcbiAgICBjdHguc2hhZG93Q29sb3IgPSBpc0NyaXQgPyAnI2ZmNDc1NycgOiAnIzM4ZjJmZic7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSA3O1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gKGkgLyAobiAtIDEpKSAqIHc7XG4gICAgICBjb25zdCB5ID0gbWlkWSAtIGhpc3RvcnlbaV0uZmlsdGVyZWQgKiAoaCAqIDAuNDQpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gMy4gU2Vpc21pYyBjaGFyZ2UgZWNobyB0cmFjZSAoYnJpZ2h0IGVtZXJhbGQpXG4gICAgaWYgKHRoaXMuc2ltLnRlbGVtZXRyeS5jaGFyZ2VFY2hvID4gMC4wMiB8fCBoaXN0b3J5LnNvbWUoKHMpID0+IE1hdGguYWJzKHMuY2hhcmdlKSA+IDAuMDUpKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJlZTY4YSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgICAgY29uc3QgeCA9IChpIC8gKG4gLSAxKSkgKiB3O1xuICAgICAgICBjb25zdCB5ID0gbWlkWSAtIGhpc3RvcnlbaV0uY2hhcmdlICogKGggKiAwLjQ0KTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH1cbn1cblxuZnVuY3Rpb24gYnlJZChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIHJlcXVpcmVkIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBlbDtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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akIsbUJBQVM7QUFBQSxRQUNYLENBQUM7QUFDRCxlQUFPLGlCQUFpQix3QkFBd0IsTUFBTTtBQUNwRCxtQkFBUztBQUFBLFFBQ1gsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFHRCxRQUFJLFdBQVcsWUFBWSxJQUFJO0FBQy9CLFFBQUksV0FBVztBQUVmLFVBQU0sT0FBTyxDQUFDLFFBQXNCO0FBQ2xDLFlBQU0sS0FBSyxLQUFLLEtBQUssTUFBTSxZQUFZLEtBQU0sSUFBSTtBQUNqRCxpQkFBVztBQUVYLFVBQUksQ0FBQyxRQUFRO0FBQ1gsWUFBSSxLQUFLLElBQUksV0FBVyxTQUFTO0FBQ2pDLG9CQUFZO0FBQ1osWUFBSSxZQUFZLElBQUksSUFBSTtBQUN0QixxQkFBVztBQUNYLGNBQUksT0FBTztBQUNYLDBCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUVBLDRCQUFzQixJQUFJO0FBQUEsSUFDNUI7QUFDQSwwQkFBc0IsSUFBSTtBQUUxQixVQUFNLGtCQUFrQixNQUFZO0FBQ2xDLFVBQUksQ0FBQyxPQUFPLEtBQU07QUFDbEIsYUFBTyxLQUFLLE1BQU0sU0FBUztBQUMzQixhQUFPLEtBQUssTUFBTSxRQUFRLEtBQUssTUFBTSxJQUFJLFVBQVUsS0FBSztBQUN4RCxhQUFPLEtBQUssTUFBTSxRQUFRLElBQUksVUFBVSxvQkFBb0IsSUFBSTtBQUNoRSxhQUFPLEtBQUssTUFBTSxZQUFZLEVBQUUsR0FBRyxJQUFJLFVBQVU7QUFBQSxJQUNuRDtBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osT0FBTztBQUFBLFFBQ0w7QUFBQSxRQUNBLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFFBQVEsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDekIsV0FBVyxFQUFFLEdBQUcsSUFBSSxVQUFVO0FBQUEsTUFDaEM7QUFBQSxNQUNBLElBQUksU0FBdUI7QUFDekIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLElBQUksQ0FBQztBQUNuRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLElBQUksV0FBVyxTQUFTO0FBQUEsUUFDbkM7QUFDQSxZQUFJLE9BQU87QUFDWCx3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsUUFBYztBQUNaLGlCQUFTO0FBQUEsTUFDWDtBQUFBLE1BQ0EsU0FBZTtBQUNiLGlCQUFTO0FBQ1QsbUJBQVcsWUFBWSxJQUFJO0FBQUEsTUFDN0I7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFFQSxRQUFJLE9BQU87QUFDWCxvQkFBZ0I7QUFBQSxFQUNsQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
