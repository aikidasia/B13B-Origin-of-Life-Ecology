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
  var BioAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    lastColonizeMs = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "slime_mold_transit_muted"
      });
      this.preload();
    }
    async preload() {
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/biolab_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
        if (this.bgmLoaded && this.bgmStarted && !this.manager.isMuted()) {
          this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
        }
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        if (this.bgmLoaded) {
          this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
        }
      }
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && this.bgmLoaded && this.bgmStarted) {
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    synthTone(freqStart, freqEnd, duration, type, gainPeak, delay = 0) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playPlaceOat() {
      this.synthTone(340, 520, 0.12, "triangle", 0.22);
      this.synthTone(680, 760, 0.09, "sine", 0.1, 0.03);
    }
    playPlaceHazard() {
      this.synthTone(980, 1480, 0.14, "sine", 0.16);
      this.synthTone(1320, 1760, 0.11, "triangle", 0.1, 0.02);
    }
    playPlaceInhibitor() {
      this.synthTone(440, 210, 0.18, "sine", 0.2);
      this.synthTone(280, 150, 0.14, "triangle", 0.12, 0.04);
    }
    playErase() {
      this.synthTone(320, 140, 0.1, "sine", 0.14);
    }
    playColonize() {
      const now = performance.now();
      if (now - this.lastColonizeMs < 180) return;
      this.lastColonizeMs = now;
      this.synthTone(523.25, 659.25, 0.16, "sine", 0.15);
      this.synthTone(783.99, 1046.5, 0.2, "triangle", 0.11, 0.06);
    }
    playDormancy(dormant) {
      if (dormant) {
        this.synthTone(440, 220, 0.24, "sine", 0.16);
      } else {
        this.synthTone(260, 520, 0.24, "triangle", 0.18);
      }
    }
    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        this.synthTone(f, f * 1.005, 0.32, "triangle", 0.16, i * 0.09);
      });
    }
    playClick() {
      this.synthTone(620, 500, 0.05, "sine", 0.1);
    }
  };

  // src/renderer.ts
  var PetriRenderer = class {
    canvas;
    ctx;
    dpr = 1;
    width = 1280;
    height = 720;
    dish = { cx: 640, cy: 360, radius: 280 };
    bgImg;
    oatImg;
    hazardImg;
    inhibitorImg;
    imagesReady = { bg: false, oat: false, hazard: false, inhibitor: false };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D Canvas context unavailable");
      this.ctx = ctx;
      this.bgImg = this.loadImg("assets/backgrounds/agar_dish.png", "bg");
      this.oatImg = this.loadImg("assets/sprites/oat_flake.png", "oat");
      this.hazardImg = this.loadImg("assets/sprites/light_hazard.png", "hazard");
      this.inhibitorImg = this.loadImg("assets/sprites/inhibitor.png", "inhibitor");
      this.resize();
    }
    loadImg(src, key) {
      const img = new Image();
      img.onload = () => {
        this.imagesReady[key] = true;
      };
      img.src = src;
      return img;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      const isShort = this.height < 460;
      const topReserve = isShort ? 52 : this.width < 860 ? 104 : 96;
      const bottomReserve = isShort ? 56 : this.width < 860 ? 116 : 86;
      const sideReserve = 18;
      const availW = Math.max(160, this.width - sideReserve * 2);
      const availH = Math.max(160, this.height - topReserve - bottomReserve);
      const radius = Math.floor(Math.min(availW, availH) * 0.485);
      this.dish = {
        cx: this.width * 0.5,
        cy: topReserve + availH * 0.5,
        radius: Math.max(80, radius)
      };
    }
    screenToNorm(sx, sy) {
      const nx = (sx - this.dish.cx) / this.dish.radius;
      const ny = (sy - this.dish.cy) / this.dish.radius;
      return { x: nx, y: ny, inside: nx * nx + ny * ny <= 0.94 * 0.94 };
    }
    normToScreen(nx, ny) {
      return {
        x: this.dish.cx + nx * this.dish.radius,
        y: this.dish.cy + ny * this.dish.radius
      };
    }
    render(sim, hoverNorm, activeTool) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#0e1013";
      ctx.fillRect(0, 0, this.width, this.height);
      const { cx, cy, radius } = this.dish;
      const time = sim.pulseVisualTime;
      const dormant = sim.params.dormant;
      const underGlow = ctx.createRadialGradient(cx, cy, radius * 0.82, cx, cy, radius * 1.15);
      underGlow.addColorStop(0, dormant ? "rgba(255, 184, 0, 0.07)" : "rgba(255, 184, 0, 0.14)");
      underGlow.addColorStop(1, "rgba(14, 16, 19, 0)");
      ctx.fillStyle = underGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#141619";
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      if (this.imagesReady.bg) {
        ctx.globalAlpha = 0.88;
        ctx.drawImage(this.bgImg, cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.globalAlpha = 1;
      }
      this.drawReticleGrid(ctx, cx, cy, radius);
      this.drawChemicalField(ctx, sim, time);
      this.drawExplorationGlow(ctx, sim, dormant);
      this.drawVeinNetwork(ctx, sim, time, dormant);
      if (!dormant) {
        this.drawFlowParticles(ctx, sim);
      }
      this.drawNodes(ctx, sim, time, dormant);
      if (hoverNorm && hoverNorm.inside) {
        this.drawHoverPreview(ctx, sim, hoverNorm.x, hoverNorm.y, activeTool);
      }
      ctx.restore();
      this.drawPetriRim(ctx, cx, cy, radius, dormant, sim.dormantNutrientHint);
      ctx.restore();
    }
    drawReticleGrid(ctx, cx, cy, radius) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 224, 102, 0.045)";
      ctx.lineWidth = 1;
      for (const frac of [0.33, 0.66, 0.92]) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius * frac, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();
      const step = radius * 0.25;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.025)";
      ctx.beginPath();
      for (let d = -radius; d <= radius; d += step) {
        ctx.moveTo(cx + d, cy - radius);
        ctx.lineTo(cx + d, cy + radius);
        ctx.moveTo(cx - radius, cy + d);
        ctx.lineTo(cx + radius, cy + d);
      }
      ctx.stroke();
      ctx.restore();
    }
    drawChemicalField(ctx, sim, time) {
      const pulse = 0.94 + 0.06 * Math.sin(time * 2.2);
      const chemR = this.dish.radius * 0.3 * pulse;
      ctx.save();
      for (const n of sim.nodes) {
        if (n.kind !== "inhibitor") continue;
        const p = this.normToScreen(n.x, n.y);
        const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, chemR);
        grad.addColorStop(0, "rgba(244, 63, 94, 0.34)");
        grad.addColorStop(0.55, "rgba(192, 38, 211, 0.14)");
        grad.addColorStop(1, "rgba(244, 63, 94, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, chemR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawExplorationGlow(ctx, sim, dormant) {
      const r = this.dish.radius * 0.045;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const n of sim.nodes) {
        if (n.presence < 0.25 || n.kind === "hazard") continue;
        let maxD = 0;
        const nbs = sim.adj[n.id];
        for (let k = 0; k < nbs.length; k++) {
          const d = sim.edges[nbs[k].edgeIdx].D;
          if (d > maxD) maxD = d;
        }
        if (maxD < 0.04) continue;
        const p = this.normToScreen(n.x, n.y);
        const alpha = Math.min(n.presence, maxD * 1.4) * (dormant ? 0.035 : 0.08);
        ctx.fillStyle = `rgba(255, 184, 0, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawVeinNetwork(ctx, sim, time, dormant) {
      const nodes = sim.nodes;
      const edges = sim.edges;
      const scale = this.dish.radius / 280;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        if (e.D < 0.025) continue;
        const na = nodes[e.a];
        const nb = nodes[e.b];
        const pa = this.normToScreen(na.x, na.y);
        const pb = this.normToScreen(nb.x, nb.y);
        const pulse = dormant ? 1 : 0.92 + 0.12 * Math.sin(time * 3.1 - na.pulsePhase);
        const thickness = (1.8 + Math.pow(e.D, 0.85) * 6.8) * scale * pulse;
        const alpha = Math.min(0.42, 0.08 + e.D * 0.22) * (dormant ? 0.55 : 1);
        ctx.strokeStyle = dormant ? `rgba(217, 155, 38, ${alpha.toFixed(3)})` : `rgba(255, 184, 0, ${alpha.toFixed(3)})`;
        ctx.lineWidth = thickness * 2.15;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        if (e.D < 0.025) continue;
        const na = nodes[e.a];
        const nb = nodes[e.b];
        const pa = this.normToScreen(na.x, na.y);
        const pb = this.normToScreen(nb.x, nb.y);
        const pulse = dormant ? 1 : 0.94 + 0.09 * Math.sin(time * 3.1 - na.pulsePhase);
        const thickness = (1.1 + Math.pow(e.D, 0.88) * 5.2) * scale * pulse;
        const alpha = Math.min(0.98, 0.28 + e.D * 0.72) * (dormant ? 0.72 : 1);
        ctx.strokeStyle = dormant ? `rgba(218, 165, 62, ${alpha.toFixed(3)})` : e.D > 0.65 ? `rgba(255, 224, 102, ${alpha.toFixed(3)})` : `rgba(255, 184, 0, ${alpha.toFixed(3)})`;
        ctx.lineWidth = thickness;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        if (e.D < 0.52) continue;
        const na = nodes[e.a];
        const nb = nodes[e.b];
        const pa = this.normToScreen(na.x, na.y);
        const pb = this.normToScreen(nb.x, nb.y);
        const coreW = Math.max(1, (e.D - 0.4) * 2.1 * scale);
        ctx.strokeStyle = dormant ? "rgba(255, 232, 160, 0.25)" : "rgba(255, 250, 215, 0.65)";
        ctx.lineWidth = coreW;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawFlowParticles(ctx, sim) {
      const nodes = sim.nodes;
      const edges = sim.edges;
      const scale = this.dish.radius / 280;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "#fff9d6";
      for (const p of sim.particles) {
        if (p.edgeIdx < 0) continue;
        const e = edges[p.edgeIdx];
        const na = nodes[e.a];
        const nb = nodes[e.b];
        const x = na.x + (nb.x - na.x) * p.t;
        const y = na.y + (nb.y - na.y) * p.t;
        const sp = this.normToScreen(x, y);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, p.size * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawNodes(ctx, sim, time, dormant) {
      const scale = this.dish.radius / 280;
      const hazardSize = 23 * scale;
      const inhibitorSize = 24 * scale;
      const oatSize = 30 * scale;
      for (const n of sim.nodes) {
        if (n.kind !== "hazard") continue;
        const p = this.normToScreen(n.x, n.y);
        const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, hazardSize * 0.95);
        glow.addColorStop(0, "rgba(56, 189, 248, 0.36)");
        glow.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, hazardSize * 0.95, 0, Math.PI * 2);
        ctx.fill();
        if (this.imagesReady.hazard) {
          ctx.drawImage(
            this.hazardImg,
            p.x - hazardSize * 0.5,
            p.y - hazardSize * 0.5,
            hazardSize,
            hazardSize
          );
        } else {
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(p.x, p.y, hazardSize * 0.36, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (const n of sim.nodes) {
        if (n.kind !== "inhibitor") continue;
        const p = this.normToScreen(n.x, n.y);
        if (this.imagesReady.inhibitor) {
          ctx.drawImage(
            this.inhibitorImg,
            p.x - inhibitorSize * 0.5,
            p.y - inhibitorSize * 0.5,
            inhibitorSize,
            inhibitorSize
          );
        } else {
          ctx.fillStyle = "#f43f5e";
          ctx.beginPath();
          ctx.arc(p.x, p.y, inhibitorSize * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (const n of sim.nodes) {
        if (n.kind !== "oat") continue;
        const p = this.normToScreen(n.x, n.y);
        const size = n.isTarget ? oatSize : oatSize * 0.82;
        const ringR = size * 0.62 + (n.colonized && !dormant ? Math.sin(time * 4 + n.id) * 1.5 : 0);
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
        if (n.colonized) {
          ctx.strokeStyle = dormant ? "rgba(218, 165, 62, 0.7)" : "rgba(255, 224, 102, 0.9)";
          ctx.lineWidth = 2.2 * scale;
          ctx.fillStyle = "rgba(255, 184, 0, 0.16)";
          ctx.fill();
        } else {
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = "rgba(255, 224, 102, 0.45)";
          ctx.lineWidth = 1.5 * scale;
        }
        ctx.stroke();
        ctx.restore();
        if (this.imagesReady.oat) {
          ctx.drawImage(this.oatImg, p.x - size * 0.5, p.y - size * 0.5, size, size);
        } else {
          ctx.fillStyle = "#ffe066";
          ctx.beginPath();
          ctx.arc(p.x, p.y, size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }
        if (n.cityName) {
          this.drawCityLabel(ctx, p.x, p.y + size * 0.62 + 8 * scale, n.cityName, n.colonized, scale);
        }
      }
    }
    drawCityLabel(ctx, x, y, label, colonized, scale) {
      const fontSize = Math.max(10, Math.round(11 * scale));
      ctx.save();
      ctx.font = `700 ${fontSize}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const textW = ctx.measureText(label).width;
      const padX = 6;
      const padY = 3;
      const boxW = textW + padX * 2;
      const boxH = fontSize + padY * 2;
      ctx.fillStyle = "rgba(14, 16, 20, 0.84)";
      ctx.strokeStyle = colonized ? "rgba(255, 224, 102, 0.65)" : "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - boxW * 0.5, y - boxH * 0.5, boxW, boxH, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = colonized ? "#ffe066" : "#d1d8e0";
      ctx.fillText(label, x, y + 0.5);
      ctx.restore();
    }
    drawHoverPreview(ctx, sim, nx, ny, tool) {
      const node = sim.findNearestNode(nx, ny, 0.11);
      if (!node) return;
      const p = this.normToScreen(node.x, node.y);
      const scale = this.dish.radius / 280;
      ctx.save();
      const color = node.fixed ? "rgba(255, 255, 255, 0.25)" : tool === "oat" ? "#ffe066" : tool === "hazard" ? "#38bdf8" : tool === "inhibitor" ? "#f43f5e" : "#cbd5e1";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 16 * scale, 0, Math.PI * 2);
      ctx.stroke();
      if (tool === "inhibitor" && !node.fixed) {
        ctx.strokeStyle = "rgba(244, 63, 94, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, this.dish.radius * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawPetriRim(ctx, cx, cy, radius, dormant, nutrientHint) {
      ctx.save();
      ctx.strokeStyle = dormant ? "rgba(255, 184, 0, 0.55)" : "rgba(255, 224, 102, 0.28)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 224, 102, 0.22)";
      ctx.lineWidth = 1;
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = deg * Math.PI / 180;
        const major = deg % 45 === 0;
        const r1 = radius + 4;
        const r2 = radius + (major ? 10 : 7);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
        ctx.lineTo(cx + Math.cos(rad) * r2, cy + Math.sin(rad) * r2);
        ctx.stroke();
      }
      if (dormant) {
        const msg = nutrientHint ? "SPORE DORMANCY \u2014 FRESH NUTRIENTS READY (WAKE TO GROW)" : "SPORE DORMANCY \u2014 PAUSED";
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const w = ctx.measureText(msg).width + 22;
        const y = cy - radius + 24;
        ctx.fillStyle = "rgba(20, 22, 25, 0.92)";
        ctx.strokeStyle = "#ffb800";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx - w * 0.5, y - 13, w, 26, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe066";
        ctx.fillText(msg, cx, y + 0.5);
      }
      ctx.restore();
    }
  };

  // src/levels.ts
  var LEVELS = {
    tokyo: {
      mode: "tokyo",
      title: "Tokyo Transit",
      subtitle: "Link all 10 Greater Tokyo oat-flake hubs and beat baseline rail score 82",
      targetScore: 82,
      timeLimit: 120,
      budget: { oat: 6, hazard: 10, inhibitor: 6 },
      defaultReinforcement: 1.45,
      defaultDecay: 0.58,
      placements: [
        // Central Tokyo seed hub
        { x: 0.04, y: 0.06, kind: "oat", cityName: "Tokyo", isTarget: true, isSeed: true },
        // Inner / surrounding Greater Tokyo rail hubs (inspired by Tero et al. 2010)
        { x: -0.14, y: 0.34, kind: "oat", cityName: "Yokohama", isTarget: true },
        { x: -0.26, y: 0.58, kind: "oat", cityName: "Kamakura", isTarget: true },
        { x: -0.34, y: 0.02, kind: "oat", cityName: "Tachikawa", isTarget: true },
        { x: -0.58, y: 0.14, kind: "oat", cityName: "Hachioji", isTarget: true },
        { x: -0.08, y: -0.32, kind: "oat", cityName: "Omiya", isTarget: true },
        { x: -0.36, y: -0.5, kind: "oat", cityName: "Kawagoe", isTarget: true },
        { x: 0.34, y: -0.46, kind: "oat", cityName: "Tsukuba", isTarget: true },
        { x: 0.44, y: 0.12, kind: "oat", cityName: "Chiba", isTarget: true },
        { x: 0.64, y: -0.14, kind: "oat", cityName: "Narita", isTarget: true },
        // Tokyo Bay coastal bitter inhibitor hint (mild marine repulsion)
        { x: 0.12, y: 0.42, kind: "inhibitor" }
      ],
      // Geographic light-hazard barriers: Tokyo Bay & Western Mountain Ridge
      hazardLines: [
        // Tokyo Bay inlet (south-east of Tokyo, between Yokohama and Chiba)
        { x1: 0.1, y1: 0.25, x2: 0.24, y2: 0.46, radius: 0.09 },
        { x1: 0.18, y1: 0.56, x2: 0.36, y2: 0.68, radius: 0.09 },
        // Western Okutama / Fuji foothills barrier
        { x1: -0.76, y1: -0.24, x2: -0.68, y2: -0.02, radius: 0.085 },
        { x1: -0.66, y1: 0.36, x2: -0.52, y2: 0.52, radius: 0.085 }
      ]
    },
    maze: {
      mode: "maze",
      title: "Maze Solver",
      subtitle: "Flood the agar labyrinth, link Start & Goal, and prune dead-end branches to score 85+",
      targetScore: 85,
      timeLimit: 90,
      budget: { oat: 3, hazard: 6, inhibitor: 5 },
      defaultReinforcement: 1.55,
      defaultDecay: 0.72,
      placements: [
        { x: -0.66, y: 0.04, kind: "oat", cityName: "Start", isTarget: true, isSeed: true },
        { x: 0.66, y: -0.04, kind: "oat", cityName: "Goal", isTarget: true },
        // Midpoint nutrient relay inside the upper corridor
        { x: 0.02, y: -0.46, kind: "oat", cityName: "Nexus", isTarget: true }
      ],
      // Classic agar maze walls made of Light-Hazard mountains
      hazardLines: [
        // Left-center vertical wall with top & bottom gaps
        { x1: -0.34, y1: -0.36, x2: -0.34, y2: 0.44, radius: 0.068 },
        // Center horizontal barrier splitting upper & lower maze routes
        { x1: -0.22, y1: 0.06, x2: 0.28, y2: 0.06, radius: 0.068 },
        // Right-center vertical wall with upper & lower passages
        { x1: 0.34, y1: -0.46, x2: 0.34, y2: 0.34, radius: 0.068 },
        // Dead-end pocket wall at bottom-left
        { x1: -0.58, y1: 0.44, x2: -0.08, y2: 0.44, radius: 0.065 },
        // Dead-end pocket wall at top-right
        { x1: 0.02, y1: -0.22, x2: 0.02, y2: -0.02, radius: 0.065 }
      ]
    },
    sandbox: {
      mode: "sandbox",
      title: "Free Petri Dish",
      subtitle: "Experiment freely with oat-flake cities, UV light barriers, and bitter inhibitors",
      targetScore: 0,
      timeLimit: 0,
      budget: { oat: -1, hazard: -1, inhibitor: -1 },
      defaultReinforcement: 1.4,
      defaultDecay: 0.52,
      placements: [
        { x: 0, y: 0, kind: "oat", cityName: "Origin", isTarget: true, isSeed: true },
        { x: -0.45, y: -0.28, kind: "oat", cityName: "North-West", isTarget: true },
        { x: 0.46, y: -0.22, kind: "oat", cityName: "North-East", isTarget: true },
        { x: 0.08, y: 0.46, kind: "oat", cityName: "South", isTarget: true }
      ]
    }
  };

  // src/simulation.ts
  var GRID_SIZE = 27;
  var DISH_CLIP_RADIUS = 0.9;
  var MAX_D = 2.4;
  var ACTIVE_EDGE_D = 0.075;
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function hash2(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-8) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }
  var PhysarumSimulation = class {
    mode = "tokyo";
    config = LEVELS.tokyo;
    nodes = [];
    edges = [];
    adj = [];
    particles = [];
    params = {
      reinforcement: 1.45,
      decay: 0.58,
      speed: 1,
      dormant: false
    };
    budget = { oat: 6, hazard: 10, inhibitor: 6 };
    metrics = {
      connectedTargets: 1,
      totalTargets: 10,
      flowScore: 0,
      efficiency: 0,
      activeLength: 0,
      optimalLength: 1,
      elapsedTime: 0,
      timeRemaining: 120,
      victoryHold: 0,
      won: false,
      lost: false
    };
    simTime = 0;
    pulseVisualTime = 0;
    dormantNutrientHint = false;
    sourceCycleIdx = 0;
    stepAccum = 0;
    metricTimer = 0;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.loadLevel("tokyo");
    }
    loadLevel(mode) {
      this.mode = mode;
      this.config = LEVELS[mode];
      this.params.reinforcement = this.config.defaultReinforcement;
      this.params.decay = this.config.defaultDecay;
      this.params.dormant = false;
      this.budget = { ...this.config.budget };
      this.simTime = 0;
      this.stepAccum = 0;
      this.metricTimer = 0;
      this.sourceCycleIdx = 0;
      this.dormantNutrientHint = false;
      this.buildGrid();
      this.applyLevelPlacements();
      this.recomputeChemicalField();
      this.seedInitialColony();
      this.initParticles();
      const optLen = this.computeOptimalTargetLength();
      this.metrics = {
        connectedTargets: this.countSeedTargets(),
        totalTargets: this.countTotalTargets(),
        flowScore: 0,
        efficiency: 0,
        activeLength: 0,
        optimalLength: optLen,
        elapsedTime: 0,
        timeRemaining: this.config.timeLimit,
        victoryHold: 0,
        won: false,
        lost: false
      };
      this.updateMetrics(0);
    }
    buildGrid() {
      this.nodes = [];
      this.edges = [];
      this.adj = [];
      const step = DISH_CLIP_RADIUS * 2 / (GRID_SIZE - 1);
      const idMap = Array.from(
        { length: GRID_SIZE },
        () => new Array(GRID_SIZE).fill(-1)
      );
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const baseX = -DISH_CLIP_RADIUS + c * step;
          const baseY = -DISH_CLIP_RADIUS + r * step;
          const dist = Math.hypot(baseX, baseY);
          if (dist > DISH_CLIP_RADIUS + 0.01) continue;
          const jitterScale = dist < DISH_CLIP_RADIUS - step ? step * 0.22 : step * 0.06;
          const jx = (hash2(c, r) - 0.5) * 2 * jitterScale;
          const jy = (hash2(r + 31, c + 17) - 0.5) * 2 * jitterScale;
          const id = this.nodes.length;
          idMap[r][c] = id;
          this.nodes.push({
            id,
            col: c,
            row: r,
            x: baseX + jx,
            y: baseY + jy,
            kind: "empty",
            fixed: false,
            isTarget: false,
            isSeed: false,
            cityName: "",
            colonized: false,
            presence: 0,
            chem: 0,
            pressure: 0,
            pulsePhase: hash2(c * 3, r * 5) * Math.PI * 2
          });
          this.adj.push([]);
        }
      }
      const dirs = [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1]
      ];
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const a = idMap[r][c];
          if (a === -1) continue;
          for (const [dc, dr] of dirs) {
            const nc = c + dc;
            const nr = r + dr;
            if (nc < 0 || nc >= GRID_SIZE || nr < 0 || nr >= GRID_SIZE) continue;
            const b = idMap[nr][nc];
            if (b === -1) continue;
            const na = this.nodes[a];
            const nb = this.nodes[b];
            const baseLen = Math.hypot(nb.x - na.x, nb.y - na.y);
            const edgeIdx = this.edges.length;
            this.edges.push({
              id: edgeIdx,
              a,
              b,
              baseLen,
              D: 0,
              Q: 0,
              dir: 1,
              chemAvg: 0
            });
            this.adj[a].push({ to: b, edgeIdx });
            this.adj[b].push({ to: a, edgeIdx });
          }
        }
      }
    }
    applyLevelPlacements() {
      if (this.config.hazardLines) {
        for (const line of this.config.hazardLines) {
          const rad = line.radius ?? 0.07;
          for (const node of this.nodes) {
            if (distToSegment(node.x, node.y, line.x1, line.y1, line.x2, line.y2) <= rad) {
              node.kind = "hazard";
              node.fixed = true;
            }
          }
        }
      }
      for (const p of this.config.placements) {
        const nearest = this.findNearestNode(p.x, p.y, 0.2);
        if (!nearest) continue;
        nearest.kind = p.kind;
        nearest.fixed = true;
        nearest.isTarget = Boolean(p.isTarget);
        nearest.isSeed = Boolean(p.isSeed);
        nearest.cityName = p.cityName ?? "";
        if (p.kind === "oat") {
          for (const nb of this.adj[nearest.id]) {
            const nn = this.nodes[nb.to];
            if (nn.kind === "hazard" && Math.hypot(nn.x - nearest.x, nn.y - nearest.y) < 0.08) {
              nn.kind = "empty";
              nn.fixed = false;
            }
          }
        }
      }
    }
    seedInitialColony() {
      let hasSeed = false;
      for (const node of this.nodes) {
        if (node.isSeed) {
          hasSeed = true;
          node.colonized = true;
          node.presence = 1;
          for (const nb of this.adj[node.id]) {
            const target = this.nodes[nb.to];
            if (target.kind !== "hazard") {
              this.edges[nb.edgeIdx].D = 0.55;
              target.presence = Math.max(target.presence, 0.55);
            }
          }
        }
      }
      if (!hasSeed && this.nodes.length > 0) {
        const center = this.findNearestNode(0, 0, 0.3);
        if (center) {
          center.kind = "oat";
          center.isSeed = true;
          center.colonized = true;
          center.presence = 1;
        }
      }
    }
    initParticles() {
      this.particles = [];
      const count = 90;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          edgeIdx: -1,
          t: Math.random(),
          speed: 0.6 + Math.random() * 0.9,
          size: 1.5 + Math.random() * 1.6
        });
      }
    }
    findNearestNode(nx, ny, maxDist = 0.11) {
      let best = null;
      let bestD = maxDist;
      for (const node of this.nodes) {
        const d = Math.hypot(node.x - nx, node.y - ny);
        if (d < bestD) {
          bestD = d;
          best = node;
        }
      }
      return best;
    }
    applyToolAt(nx, ny, tool) {
      const node = this.findNearestNode(nx, ny, 0.11);
      if (!node) return { changed: false };
      if (node.fixed) return { changed: false };
      if (tool === "erase") {
        if (node.kind === "empty") return { changed: false };
        const prev2 = node.kind;
        if (prev2 === "oat" && this.budget.oat >= 0) this.budget.oat++;
        if (prev2 === "hazard" && this.budget.hazard >= 0) this.budget.hazard++;
        if (prev2 === "inhibitor" && this.budget.inhibitor >= 0) this.budget.inhibitor++;
        node.kind = "empty";
        node.colonized = false;
        node.cityName = "";
        if (prev2 === "inhibitor") this.recomputeChemicalField();
        return { changed: true, kind: "empty" };
      }
      if (node.kind === tool) return { changed: false };
      if (tool === "oat" && this.budget.oat === 0) return { changed: false };
      if (tool === "hazard" && this.budget.hazard === 0) return { changed: false };
      if (tool === "inhibitor" && this.budget.inhibitor === 0) return { changed: false };
      const prev = node.kind;
      if (prev === "oat" && this.budget.oat >= 0) this.budget.oat++;
      if (prev === "hazard" && this.budget.hazard >= 0) this.budget.hazard++;
      if (prev === "inhibitor" && this.budget.inhibitor >= 0) this.budget.inhibitor++;
      if (tool === "oat" && this.budget.oat > 0) this.budget.oat--;
      if (tool === "hazard" && this.budget.hazard > 0) this.budget.hazard--;
      if (tool === "inhibitor" && this.budget.inhibitor > 0) this.budget.inhibitor--;
      node.kind = tool;
      node.colonized = false;
      if (tool === "hazard") {
        node.presence = 0;
        for (const nb of this.adj[node.id]) {
          this.edges[nb.edgeIdx].D = 0;
          this.edges[nb.edgeIdx].Q = 0;
        }
      } else if (tool === "oat") {
        if (node.presence > 0.35) {
          node.colonized = true;
        }
        if (this.params.dormant) {
          this.dormantNutrientHint = true;
        }
        for (const nb of this.adj[node.id]) {
          const other = this.nodes[nb.to];
          if (other.presence > 0.3) {
            this.edges[nb.edgeIdx].D = Math.max(this.edges[nb.edgeIdx].D, 0.32);
          }
        }
      }
      if (tool === "inhibitor" || prev === "inhibitor") {
        this.recomputeChemicalField();
      }
      return { changed: true, kind: tool };
    }
    recomputeChemicalField() {
      const inhibitors = [];
      for (const n of this.nodes) {
        n.chem = 0;
        if (n.kind === "inhibitor") inhibitors.push(n);
      }
      const chemRadius = 0.3;
      for (const n of this.nodes) {
        let c = 0;
        for (const inh of inhibitors) {
          const d = Math.hypot(n.x - inh.x, n.y - inh.y);
          if (d < chemRadius) {
            const norm = 1 - d / chemRadius;
            c += norm * norm;
          }
        }
        n.chem = clamp(c, 0, 1.2);
      }
      for (const e of this.edges) {
        e.chemAvg = 0.5 * (this.nodes[e.a].chem + this.nodes[e.b].chem);
      }
    }
    setDormant(dormant) {
      this.params.dormant = dormant;
      if (!dormant) {
        this.dormantNutrientHint = false;
      }
    }
    update(realDt) {
      const dt = clamp(realDt, 0, 0.1);
      this.pulseVisualTime += dt * (this.params.dormant ? 0.35 : 1);
      if (this.params.dormant || this.metrics.won || this.metrics.lost) {
        return;
      }
      const scaledDt = dt * this.params.speed;
      this.simTime += scaledDt;
      this.metrics.elapsedTime += scaledDt;
      if (this.config.timeLimit > 0) {
        this.metrics.timeRemaining = Math.max(0, this.config.timeLimit - this.metrics.elapsedTime);
        if (this.metrics.timeRemaining <= 0 && !this.metrics.won) {
          this.metrics.lost = true;
          this.callbacks.onTimeUp?.(this.metrics);
          return;
        }
      }
      const fixedStep = 0.05;
      this.stepAccum += scaledDt;
      let steps = 0;
      while (this.stepAccum >= fixedStep && steps < 6) {
        this.stepPhysarum(fixedStep);
        this.stepAccum -= fixedStep;
        steps++;
      }
      this.updateParticles(scaledDt);
      this.metricTimer += scaledDt;
      if (this.metricTimer >= 0.2) {
        this.updateMetrics(this.metricTimer);
        this.metricTimer = 0;
      }
    }
    stepPhysarum(dt) {
      const nodes = this.nodes;
      const edges = this.edges;
      const nCount = nodes.length;
      const nextPresence = new Float32Array(nCount);
      for (let i = 0; i < nCount; i++) {
        nextPresence[i] = nodes[i].presence;
      }
      const allTargetsColonized = this.areAllTargetsColonized();
      const expandRate = allTargetsColonized ? 0.45 : 2.35;
      for (let i = 0; i < nCount; i++) {
        const ni = nodes[i];
        if (ni.kind === "hazard" || ni.presence < 0.22) continue;
        const neighbors = this.adj[i];
        for (let k = 0; k < neighbors.length; k++) {
          const { to, edgeIdx } = neighbors[k];
          const nj = nodes[to];
          if (nj.kind === "hazard") continue;
          const e = edges[edgeIdx];
          const chemDeter = 1 / (1 + 4.5 * nj.chem);
          const oatBoost = nj.kind === "oat" ? 1.8 : 1;
          if (nj.presence < ni.presence) {
            const gain = expandRate * chemDeter * oatBoost * dt * (ni.presence - nj.presence + 0.25);
            const updated = clamp(nj.presence + gain, 0, 1);
            if (updated > nextPresence[to]) {
              nextPresence[to] = updated;
            }
            if (nj.presence < 0.65 && e.D < 0.3 && nj.chem < 0.55) {
              e.D = Math.min(0.32, e.D + 0.9 * chemDeter * dt);
            }
          }
        }
      }
      for (let i = 0; i < nCount; i++) {
        const ni = nodes[i];
        ni.presence = nextPresence[i];
        if (ni.kind === "oat" && !ni.colonized && ni.presence >= 0.42) {
          ni.colonized = true;
          ni.presence = 1;
          for (const nb of this.adj[i]) {
            if (nodes[nb.to].kind !== "hazard") {
              edges[nb.edgeIdx].D = Math.max(edges[nb.edgeIdx].D, 0.45);
            }
          }
          this.callbacks.onColonize?.(ni);
        }
      }
      const colonizedOats = [];
      for (let i = 0; i < nCount; i++) {
        if (nodes[i].kind === "oat" && nodes[i].colonized) {
          colonizedOats.push(i);
        }
      }
      if (colonizedOats.length < 2) {
        for (let i = 0; i < edges.length; i++) {
          const e = edges[i];
          if (e.chemAvg > 0.15 && e.D > 0) {
            e.D = Math.max(0, e.D - dt * this.params.decay * e.chemAvg * 1.4);
          }
        }
        return;
      }
      const sourceNode = colonizedOats[this.sourceCycleIdx % colonizedOats.length];
      this.sourceCycleIdx++;
      const I0 = 1.15 + 0.15 * colonizedOats.length;
      const sinkShare = -I0 / (colonizedOats.length - 1);
      const injection = new Float32Array(nCount);
      for (let k = 0; k < colonizedOats.length; k++) {
        const idx = colonizedOats[k];
        injection[idx] = idx === sourceNode ? I0 : sinkShare;
      }
      const cond = new Float32Array(edges.length);
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        if (e.D <= 1e-4) {
          cond[i] = 0;
        } else {
          const lEff = e.baseLen * (1 + 5.5 * e.chemAvg);
          cond[i] = e.D / lEff;
        }
      }
      const refNode = colonizedOats[0] === sourceNode ? colonizedOats[1] : colonizedOats[0];
      nodes[refNode].pressure = 0;
      const omega = 1.32;
      for (let iter = 0; iter < 22; iter++) {
        for (let i = 0; i < nCount; i++) {
          if (i === refNode || nodes[i].kind === "hazard") continue;
          const neighbors = this.adj[i];
          let sumC = 0;
          let sumCP = 0;
          for (let k = 0; k < neighbors.length; k++) {
            const nb = neighbors[k];
            const c = cond[nb.edgeIdx];
            if (c > 0) {
              sumC += c;
              sumCP += c * nodes[nb.to].pressure;
            }
          }
          if (sumC > 1e-6) {
            const targetP = (sumCP + injection[i]) / sumC;
            nodes[i].pressure = nodes[i].pressure + omega * (targetP - nodes[i].pressure);
          } else {
            nodes[i].pressure *= 0.85;
          }
        }
      }
      const alpha = this.params.reinforcement;
      const mu = this.params.decay;
      const gamma = 1.45;
      const fluxGain = 4.6;
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        const c = cond[i];
        if (c <= 0) {
          e.Q = 0;
          continue;
        }
        const dp = nodes[e.a].pressure - nodes[e.b].pressure;
        const flux = c * Math.abs(dp);
        e.Q = flux;
        e.dir = dp >= 0 ? 1 : -1;
        const qScaled = flux * fluxGain;
        const qPow = Math.pow(qScaled, gamma);
        const reinforce = alpha * (qPow / (1 + qPow));
        const localDecay = mu * (1 + 2.8 * e.chemAvg);
        const exploreGrace = allTargetsColonized ? 1 : 0.42;
        e.D += dt * (reinforce - localDecay * exploreGrace * e.D);
        if (e.D < 0.016) {
          e.D = 0;
          e.Q = 0;
        } else if (e.D > MAX_D) {
          e.D = MAX_D;
        }
      }
      for (let i = 0; i < nCount; i++) {
        const ni = nodes[i];
        if (ni.kind === "oat" && ni.colonized) continue;
        let maxD = 0;
        for (const nb of this.adj[i]) {
          if (edges[nb.edgeIdx].D > maxD) maxD = edges[nb.edgeIdx].D;
        }
        if (maxD < 0.03) {
          ni.presence = Math.max(0, ni.presence - dt * 0.6);
        }
      }
    }
    updateParticles(dt) {
      const activeEdges = [];
      for (let i = 0; i < this.edges.length; i++) {
        if (this.edges[i].D >= 0.14 && this.edges[i].Q >= 0.02) {
          activeEdges.push(i);
        }
      }
      if (activeEdges.length === 0) {
        for (const p of this.particles) p.edgeIdx = -1;
        return;
      }
      for (const p of this.particles) {
        if (p.edgeIdx < 0 || this.edges[p.edgeIdx].D < 0.12) {
          p.edgeIdx = activeEdges[Math.floor(Math.random() * activeEdges.length)];
          p.t = Math.random();
        }
        const e = this.edges[p.edgeIdx];
        const flowSpeed = clamp(0.45 + e.Q * 3.5, 0.45, 2.8);
        p.t += dt * p.speed * flowSpeed * e.dir;
        if (p.t > 1 || p.t < 0) {
          const arrivedNode = p.t > 1 ? e.b : e.a;
          const candidates = this.adj[arrivedNode].filter(
            (nb) => nb.edgeIdx !== p.edgeIdx && this.edges[nb.edgeIdx].D >= 0.14
          );
          if (candidates.length > 0) {
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            p.edgeIdx = pick.edgeIdx;
            p.t = this.edges[pick.edgeIdx].a === arrivedNode ? 0.02 : 0.98;
          } else {
            p.edgeIdx = activeEdges[Math.floor(Math.random() * activeEdges.length)];
            p.t = Math.random();
          }
        }
      }
    }
    countTotalTargets() {
      let total = 0;
      for (const n of this.nodes) if (n.isTarget) total++;
      return total;
    }
    countSeedTargets() {
      let count = 0;
      for (const n of this.nodes) if (n.isTarget && n.isSeed) count++;
      return count;
    }
    areAllTargetsColonized() {
      for (const n of this.nodes) {
        if (n.isTarget && !n.colonized) return false;
      }
      return true;
    }
    /**
     * Computes an obstacle-aware MST length across all target oat-flake cities
     * so efficiency compares the slime mold's network against an optimal rail layout.
     */
    computeOptimalTargetLength() {
      const targets = [];
      for (const n of this.nodes) {
        if (n.isTarget) targets.push(n.id);
      }
      if (targets.length < 2) return 1;
      const k = targets.length;
      const distMat = Array.from({ length: k }, () => new Array(k).fill(Infinity));
      for (let s = 0; s < k; s++) {
        const startId = targets[s];
        const dist = new Float32Array(this.nodes.length).fill(Infinity);
        const visited = new Uint8Array(this.nodes.length);
        dist[startId] = 0;
        for (let step = 0; step < this.nodes.length; step++) {
          let u = -1;
          let best = Infinity;
          for (let i = 0; i < this.nodes.length; i++) {
            if (!visited[i] && dist[i] < best) {
              best = dist[i];
              u = i;
            }
          }
          if (u === -1 || best === Infinity) break;
          visited[u] = 1;
          for (const nb of this.adj[u]) {
            if (this.nodes[nb.to].kind === "hazard") continue;
            const nd = best + this.edges[nb.edgeIdx].baseLen;
            if (nd < dist[nb.to]) dist[nb.to] = nd;
          }
        }
        for (let t = 0; t < k; t++) {
          distMat[s][t] = dist[targets[t]];
        }
      }
      const inMst = new Uint8Array(k);
      const minEdge = new Float32Array(k).fill(Infinity);
      minEdge[0] = 0;
      let total = 0;
      for (let iter = 0; iter < k; iter++) {
        let u = -1;
        let best = Infinity;
        for (let i = 0; i < k; i++) {
          if (!inMst[i] && minEdge[i] < best) {
            best = minEdge[i];
            u = i;
          }
        }
        if (u === -1 || best === Infinity) break;
        inMst[u] = 1;
        total += best;
        for (let v = 0; v < k; v++) {
          if (!inMst[v] && distMat[u][v] < minEdge[v]) {
            minEdge[v] = distMat[u][v];
          }
        }
      }
      return Math.max(0.5, total);
    }
    updateMetrics(dt) {
      const visited = new Uint8Array(this.nodes.length);
      const queue = [];
      for (const n of this.nodes) {
        if (n.isSeed) {
          visited[n.id] = 1;
          queue.push(n.id);
        }
      }
      let head = 0;
      while (head < queue.length) {
        const u = queue[head++];
        for (const nb of this.adj[u]) {
          if (!visited[nb.to] && this.edges[nb.edgeIdx].D >= ACTIVE_EDGE_D) {
            visited[nb.to] = 1;
            queue.push(nb.to);
          }
        }
      }
      let connectedTargets = 0;
      let totalTargets = 0;
      for (const n of this.nodes) {
        if (n.isTarget) {
          totalTargets++;
          if (visited[n.id]) connectedTargets++;
        }
      }
      let activeLen = 0;
      let strongCount = 0;
      let dSum = 0;
      for (const e of this.edges) {
        if (e.D >= ACTIVE_EDGE_D) {
          activeLen += e.baseLen;
          dSum += e.D;
          if (e.D >= 0.45) strongCount++;
        }
      }
      const optLen = this.metrics.optimalLength;
      const lengthRatio = activeLen > 0.01 ? activeLen / (optLen * 1.18) : 99;
      const rawEff = activeLen < optLen * 0.45 ? 0 : clamp(100 / Math.max(1, Math.pow(lengthRatio, 0.72)), 0, 100);
      const connFrac = totalTargets > 0 ? connectedTargets / totalTargets : 1;
      const avgStrength = strongCount > 0 ? clamp(dSum / Math.max(1, strongCount) / 1.15, 0, 1) : 0;
      const flowScore = Math.round(
        clamp(connFrac * 48 + rawEff * 0.4 * connFrac + avgStrength * 12 * connFrac, 0, 100)
      );
      this.metrics.connectedTargets = connectedTargets;
      this.metrics.totalTargets = totalTargets;
      this.metrics.activeLength = activeLen;
      this.metrics.efficiency = Math.round(rawEff);
      this.metrics.flowScore = flowScore;
      if (this.config.targetScore > 0 && !this.metrics.won && !this.metrics.lost) {
        if (connectedTargets === totalTargets && flowScore >= this.config.targetScore) {
          this.metrics.victoryHold += dt;
          if (this.metrics.victoryHold >= 1) {
            this.metrics.won = true;
            this.callbacks.onVictory?.(this.metrics);
          }
        } else {
          this.metrics.victoryHold = Math.max(0, this.metrics.victoryHold - dt * 0.5);
        }
      }
    }
  };

  // src/main.ts
  var SlimeMoldApp = class {
    canvas;
    renderer;
    sim;
    audio;
    screen = "title";
    activeTool = "oat";
    selectedTitleMode = "tokyo";
    hoverNorm = null;
    isPointerDown = false;
    lastDragNodeId = -1;
    lastFrameMs = performance.now();
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    resultOverlay = document.getElementById("result-overlay");
    statCities = document.getElementById("stat-cities");
    statScore = document.getElementById("stat-score");
    statTarget = document.getElementById("stat-target");
    statTime = document.getElementById("stat-time");
    metricTarget = document.getElementById("metric-target");
    metricTime = document.getElementById("metric-time");
    countOat = document.getElementById("count-oat");
    countHazard = document.getElementById("count-hazard");
    countInhibitor = document.getElementById("count-inhibitor");
    hintToolName = document.getElementById("hint-tool-name");
    btnDormancy = document.getElementById("btn-dormancy");
    dormancyLabel = document.getElementById("dormancy-label");
    btnMute = document.getElementById("btn-mute");
    sliderReinforce = document.getElementById("slider-reinforce");
    sliderDecay = document.getElementById("slider-decay");
    valReinforce = document.getElementById("val-reinforce");
    valDecay = document.getElementById("val-decay");
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.audio = new BioAudio();
      this.renderer = new PetriRenderer(this.canvas);
      this.sim = new PhysarumSimulation({
        onColonize: () => {
          if (this.screen === "playing") this.audio.playColonize();
        },
        onVictory: (metrics) => this.handleResult(true, metrics),
        onTimeUp: (metrics) => this.handleResult(false, metrics)
      });
      this.bindUI();
      this.bindCanvasInput();
      this.bindKeyboard();
      this.syncUI();
      this.registerDebugHandle();
      window.addEventListener("resize", () => this.renderer.resize());
      requestAnimationFrame((t) => this.loop(t));
    }
    bindUI() {
      document.querySelectorAll(".title-mode-pick").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          const pick = btn.dataset.pick;
          this.selectedTitleMode = pick;
          document.querySelectorAll(".title-mode-pick").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          this.sim.loadLevel(pick);
          this.syncUI();
        });
      });
      document.getElementById("btn-start").addEventListener("click", () => {
        this.startGame(this.selectedTitleMode);
      });
      document.querySelectorAll(".mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          const mode = btn.dataset.mode;
          this.setMode(mode);
        });
      });
      document.querySelectorAll(".tool-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.setTool(btn.dataset.tool);
        });
      });
      this.sliderReinforce.addEventListener("input", () => {
        const v = parseFloat(this.sliderReinforce.value);
        this.sim.params.reinforcement = v;
        this.valReinforce.textContent = v.toFixed(2);
      });
      this.sliderDecay.addEventListener("input", () => {
        const v = parseFloat(this.sliderDecay.value);
        this.sim.params.decay = v;
        this.valDecay.textContent = v.toFixed(2);
      });
      document.querySelectorAll(".speed-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          const spd = parseFloat(btn.dataset.speed || "1");
          this.sim.params.speed = spd;
          if (this.sim.params.dormant) {
            this.sim.setDormant(false);
          }
          this.syncUI();
        });
      });
      this.btnDormancy.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.toggleDormancy();
      });
      document.getElementById("btn-reset").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.resetCurrentLevel();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncUI();
      });
      document.getElementById("btn-result-retry").addEventListener("click", () => {
        this.audio.playClick();
        this.resetCurrentLevel();
      });
      document.getElementById("btn-result-next").addEventListener("click", () => {
        this.audio.playClick();
        const next = this.sim.mode === "tokyo" ? "maze" : this.sim.mode === "maze" ? "sandbox" : "tokyo";
        this.setMode(next);
      });
    }
    bindCanvasInput() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return this.renderer.screenToNorm(e.clientX - rect.left, e.clientY - rect.top);
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.isPointerDown = true;
        this.lastDragNodeId = -1;
        const pos = getPos(e);
        this.hoverNorm = pos;
        if (pos.inside) {
          this.applyToolAtPosition(pos.x, pos.y);
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        const pos = getPos(e);
        this.hoverNorm = pos;
        if (this.isPointerDown && this.screen === "playing" && pos.inside) {
          if (this.activeTool === "hazard" || this.activeTool === "erase") {
            this.applyToolAtPosition(pos.x, pos.y);
          }
        }
      });
      window.addEventListener("pointerup", () => {
        this.isPointerDown = false;
        this.lastDragNodeId = -1;
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoverNorm = null;
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame(this.selectedTitleMode);
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "1") this.setTool("oat");
        else if (e.key === "2") this.setTool("hazard");
        else if (e.key === "3") this.setTool("inhibitor");
        else if (e.key === "4") this.setTool("erase");
        else if (e.key === " ") {
          e.preventDefault();
          this.toggleDormancy();
        } else if (e.key === "r" || e.key === "R") {
          this.resetCurrentLevel();
        } else if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.syncUI();
        }
      });
    }
    applyToolAtPosition(nx, ny) {
      const nearest = this.sim.findNearestNode(nx, ny, 0.11);
      if (!nearest || nearest.id === this.lastDragNodeId) return;
      this.lastDragNodeId = nearest.id;
      const res = this.sim.applyToolAt(nx, ny, this.activeTool);
      if (!res.changed) return;
      if (this.activeTool === "oat") this.audio.playPlaceOat();
      else if (this.activeTool === "hazard") this.audio.playPlaceHazard();
      else if (this.activeTool === "inhibitor") this.audio.playPlaceInhibitor();
      else if (this.activeTool === "erase") this.audio.playErase();
      this.syncUI();
    }
    startGame(mode) {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.resultOverlay.classList.add("hidden");
      document.getElementById("hud")?.classList.remove("hidden");
      document.getElementById("hint-pill")?.classList.remove("hidden");
      this.sim.loadLevel(mode);
      this.syncUI();
    }
    setMode(mode) {
      this.selectedTitleMode = mode;
      this.resultOverlay.classList.add("hidden");
      if (this.screen === "gameover") {
        this.screen = "playing";
      }
      this.sim.loadLevel(mode);
      this.syncUI();
    }
    resetCurrentLevel() {
      this.resultOverlay.classList.add("hidden");
      this.screen = "playing";
      this.sim.loadLevel(this.sim.mode);
      this.syncUI();
    }
    setTool(tool) {
      this.activeTool = tool;
      this.syncUI();
    }
    toggleDormancy() {
      const next = !this.sim.params.dormant;
      this.sim.setDormant(next);
      this.audio.playDormancy(next);
      this.syncUI();
    }
    handleResult(won, metrics) {
      this.screen = "gameover";
      if (won) this.audio.playVictory();
      const titleEl = document.getElementById("result-title");
      const descEl = document.getElementById("result-desc");
      document.getElementById("res-score").textContent = String(metrics.flowScore);
      document.getElementById("res-cities").textContent = `${metrics.connectedTargets}/${metrics.totalTargets}`;
      document.getElementById("res-time").textContent = `${Math.ceil(metrics.timeRemaining)}s`;
      if (won) {
        titleEl.textContent = this.sim.mode === "tokyo" ? "Tokyo Rail Benchmark Beaten!" : "Maze Solved & Optimized!";
        descEl.textContent = this.sim.mode === "tokyo" ? "Your brainless Physarum network linked all 10 Greater Tokyo hubs with higher transport efficiency than the baseline rail map." : "Your slime mold flooded the labyrinth and pruned every dead-end branch down to the optimal golden highway.";
      } else {
        titleEl.textContent = "Culture Time Elapsed";
        descEl.textContent = "Try raising Pruning to clear dead-end sprawl faster, or place Bitter Inhibitors to steer veins onto shorter routes.";
      }
      this.resultOverlay.classList.remove("hidden");
      this.syncWindowState();
    }
    syncUI() {
      document.querySelectorAll(".mode-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === this.sim.mode);
      });
      document.querySelectorAll(".tool-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tool === this.activeTool);
      });
      const toolLabels = {
        oat: "Oat Flake",
        hazard: "Light Hazard",
        inhibitor: "Bitter Inhibitor",
        erase: "Erase"
      };
      this.hintToolName.textContent = toolLabels[this.activeTool];
      const fmt = (v) => v < 0 ? "\u221E" : String(v);
      this.countOat.textContent = fmt(this.sim.budget.oat);
      this.countHazard.textContent = fmt(this.sim.budget.hazard);
      this.countInhibitor.textContent = fmt(this.sim.budget.inhibitor);
      this.sliderReinforce.value = String(this.sim.params.reinforcement);
      this.valReinforce.textContent = this.sim.params.reinforcement.toFixed(2);
      this.sliderDecay.value = String(this.sim.params.decay);
      this.valDecay.textContent = this.sim.params.decay.toFixed(2);
      document.querySelectorAll(".speed-btn").forEach((btn) => {
        const spd = parseFloat(btn.dataset.speed || "1");
        btn.classList.toggle("active", !this.sim.params.dormant && this.sim.params.speed === spd);
      });
      this.btnDormancy.classList.toggle("dormant-active", this.sim.params.dormant);
      this.dormancyLabel.textContent = this.sim.params.dormant ? "Wake Cell" : "Dormancy";
      this.btnMute.textContent = this.audio.isMuted() ? "SFX Off" : "SFX On";
      const isSandbox = this.sim.mode === "sandbox";
      this.metricTarget.style.display = isSandbox ? "none" : "flex";
      this.metricTime.style.display = isSandbox ? "none" : "flex";
      this.statTarget.textContent = String(this.sim.config.targetScore);
      this.syncTelemetry();
    }
    syncTelemetry() {
      const m = this.sim.metrics;
      this.statCities.textContent = `${m.connectedTargets}/${m.totalTargets}`;
      this.statCities.className = "metric-value" + (m.connectedTargets === m.totalTargets ? " ok" : "");
      this.statScore.textContent = String(m.flowScore);
      const meetsTarget = this.sim.config.targetScore > 0 && m.flowScore >= this.sim.config.targetScore;
      this.statScore.className = "metric-value" + (meetsTarget ? " ok" : "");
      if (this.sim.config.timeLimit > 0) {
        const secs = Math.ceil(m.timeRemaining);
        this.statTime.textContent = `${secs}s`;
        this.statTime.className = "metric-value" + (secs <= 15 ? " warn" : "");
      }
    }
    syncWindowState() {
      if (!window.game) return;
      const s = window.game.state;
      s.screen = this.screen;
      s.mode = this.sim.mode;
      s.score = this.sim.metrics.flowScore;
      s.lives = 1;
      s.connectedTargets = this.sim.metrics.connectedTargets;
      s.totalTargets = this.sim.metrics.totalTargets;
      s.dormant = this.sim.params.dormant;
      s.tool = this.activeTool;
      s.timeRemaining = Math.ceil(this.sim.metrics.timeRemaining);
    }
    registerDebugHandle() {
      window.game = {
        state: {
          screen: this.screen,
          mode: this.sim.mode,
          score: 0,
          lives: 1,
          connectedTargets: this.sim.metrics.connectedTargets,
          totalTargets: this.sim.metrics.totalTargets,
          dormant: false,
          tool: this.activeTool,
          timeRemaining: this.sim.config.timeLimit,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.sim.update(dt);
          }
          this.syncTelemetry();
          this.syncWindowState();
          this.renderer.render(this.sim, this.hoverNorm, this.activeTool);
        },
        pause: () => {
          this.sim.setDormant(true);
          this.syncUI();
        },
        resume: () => {
          this.sim.setDormant(false);
          this.syncUI();
        },
        setMode: (mode) => this.setMode(mode),
        setTool: (tool) => this.setTool(tool),
        toggleDormancy: () => this.toggleDormancy()
      };
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastFrameMs) / 1e3));
      this.lastFrameMs = now;
      if (this.screen === "title") {
        this.sim.update(dt * 0.75);
      } else if (this.screen === "playing") {
        this.sim.update(dt);
        this.syncTelemetry();
      }
      this.syncWindowState();
      this.renderer.render(this.sim, this.hoverNorm, this.activeTool);
      requestAnimationFrame((t) => this.loop(t));
    }
  };
  document.fonts.ready.then(() => {
    new SlimeMoldApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQmlvQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdENvbG9uaXplTXMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zOCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc2xpbWVfbW9sZF90cmFuc2l0X211dGVkJyxcbiAgICB9KTtcbiAgICB0aGlzLnByZWxvYWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmlvbGFiX2JnbS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmIHRoaXMuYmdtU3RhcnRlZCAmJiAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIHByZWxvYWQgZXJyb3JzIGluIGhlYWRsZXNzIGJyb3dzZXJzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMuYmdtTG9hZGVkICYmIHRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bnRoVG9uZShcbiAgICBmcmVxU3RhcnQ6IG51bWJlcixcbiAgICBmcmVxRW5kOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSxcbiAgICBnYWluUGVhazogbnVtYmVyLFxuICAgIGRlbGF5ID0gMCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWUgKyBkZWxheTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXFTdGFydCwgbm93KTtcbiAgICBpZiAoZnJlcUVuZCAhPT0gZnJlcVN0YXJ0KSB7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoMjAsIGZyZXFFbmQpLCBub3cgKyBkdXJhdGlvbik7XG4gICAgfVxuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoZ2FpblBlYWssIG5vdyArIDAuMDEyKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwdWJsaWMgcGxheVBsYWNlT2F0KCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDM0MCwgNTIwLCAwLjEyLCAndHJpYW5nbGUnLCAwLjIyKTtcbiAgICB0aGlzLnN5bnRoVG9uZSg2ODAsIDc2MCwgMC4wOSwgJ3NpbmUnLCAwLjEsIDAuMDMpO1xuICB9XG5cbiAgcHVibGljIHBsYXlQbGFjZUhhemFyZCgpOiB2b2lkIHtcbiAgICB0aGlzLnN5bnRoVG9uZSg5ODAsIDE0ODAsIDAuMTQsICdzaW5lJywgMC4xNik7XG4gICAgdGhpcy5zeW50aFRvbmUoMTMyMCwgMTc2MCwgMC4xMSwgJ3RyaWFuZ2xlJywgMC4xLCAwLjAyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGxhY2VJbmhpYml0b3IoKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aFRvbmUoNDQwLCAyMTAsIDAuMTgsICdzaW5lJywgMC4yKTtcbiAgICB0aGlzLnN5bnRoVG9uZSgyODAsIDE1MCwgMC4xNCwgJ3RyaWFuZ2xlJywgMC4xMiwgMC4wNCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVyYXNlKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDMyMCwgMTQwLCAwLjEsICdzaW5lJywgMC4xNCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvbG9uaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RDb2xvbml6ZU1zIDwgMTgwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0Q29sb25pemVNcyA9IG5vdztcbiAgICB0aGlzLnN5bnRoVG9uZSg1MjMuMjUsIDY1OS4yNSwgMC4xNiwgJ3NpbmUnLCAwLjE1KTtcbiAgICB0aGlzLnN5bnRoVG9uZSg3ODMuOTksIDEwNDYuNSwgMC4yLCAndHJpYW5nbGUnLCAwLjExLCAwLjA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RG9ybWFuY3koZG9ybWFudDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChkb3JtYW50KSB7XG4gICAgICB0aGlzLnN5bnRoVG9uZSg0NDAsIDIyMCwgMC4yNCwgJ3NpbmUnLCAwLjE2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zeW50aFRvbmUoMjYwLCA1MjAsIDAuMjQsICd0cmlhbmdsZScsIDAuMTgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZiwgaSkgPT4ge1xuICAgICAgdGhpcy5zeW50aFRvbmUoZiwgZiAqIDEuMDA1LCAwLjMyLCAndHJpYW5nbGUnLCAwLjE2LCBpICogMC4wOSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDYyMCwgNTAwLCAwLjA1LCAnc2luZScsIDAuMSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFBoeXNhcnVtU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IFRvb2xUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGlzaExheW91dCB7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgUGV0cmlSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG5cbiAgcHVibGljIGRpc2g6IERpc2hMYXlvdXQgPSB7IGN4OiA2NDAsIGN5OiAzNjAsIHJhZGl1czogMjgwIH07XG5cbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBvYXRJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgaGF6YXJkSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGluaGliaXRvckltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBpbWFnZXNSZWFkeSA9IHsgYmc6IGZhbHNlLCBvYXQ6IGZhbHNlLCBoYXphcmQ6IGZhbHNlLCBpbmhpYml0b3I6IGZhbHNlIH07XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIENhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1nID0gdGhpcy5sb2FkSW1nKCdhc3NldHMvYmFja2dyb3VuZHMvYWdhcl9kaXNoLnBuZycsICdiZycpO1xuICAgIHRoaXMub2F0SW1nID0gdGhpcy5sb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9vYXRfZmxha2UucG5nJywgJ29hdCcpO1xuICAgIHRoaXMuaGF6YXJkSW1nID0gdGhpcy5sb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9saWdodF9oYXphcmQucG5nJywgJ2hhemFyZCcpO1xuICAgIHRoaXMuaW5oaWJpdG9ySW1nID0gdGhpcy5sb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9pbmhpYml0b3IucG5nJywgJ2luaGliaXRvcicpO1xuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltZyhzcmM6IHN0cmluZywga2V5OiBrZXlvZiB0eXBlb2YgdGhpcy5pbWFnZXNSZWFkeSk6IEhUTUxJbWFnZUVsZW1lbnQge1xuICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmltYWdlc1JlYWR5W2tleV0gPSB0cnVlO1xuICAgIH07XG4gICAgaW1nLnNyYyA9IHNyYztcbiAgICByZXR1cm4gaW1nO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG5cbiAgICAvLyBDb21wdXRlIHBldHJpIGRpc2ggYm91bmRzIGNsZWFubHkgYmV0d2VlbiB0b3AgYW5kIGJvdHRvbSBIVUQgYmFyc1xuICAgIGNvbnN0IGlzU2hvcnQgPSB0aGlzLmhlaWdodCA8IDQ2MDtcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaXNTaG9ydCA/IDUyIDogdGhpcy53aWR0aCA8IDg2MCA/IDEwNCA6IDk2O1xuICAgIGNvbnN0IGJvdHRvbVJlc2VydmUgPSBpc1Nob3J0ID8gNTYgOiB0aGlzLndpZHRoIDwgODYwID8gMTE2IDogODY7XG4gICAgY29uc3Qgc2lkZVJlc2VydmUgPSAxODtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDE2MCwgdGhpcy53aWR0aCAtIHNpZGVSZXNlcnZlICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCB0aGlzLmhlaWdodCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcbiAgICBjb25zdCByYWRpdXMgPSBNYXRoLmZsb29yKE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSAqIDAuNDg1KTtcblxuICAgIHRoaXMuZGlzaCA9IHtcbiAgICAgIGN4OiB0aGlzLndpZHRoICogMC41LFxuICAgICAgY3k6IHRvcFJlc2VydmUgKyBhdmFpbEggKiAwLjUsXG4gICAgICByYWRpdXM6IE1hdGgubWF4KDgwLCByYWRpdXMpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2NyZWVuVG9Ob3JtKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBpbnNpZGU6IGJvb2xlYW4gfSB7XG4gICAgY29uc3QgbnggPSAoc3ggLSB0aGlzLmRpc2guY3gpIC8gdGhpcy5kaXNoLnJhZGl1cztcbiAgICBjb25zdCBueSA9IChzeSAtIHRoaXMuZGlzaC5jeSkgLyB0aGlzLmRpc2gucmFkaXVzO1xuICAgIHJldHVybiB7IHg6IG54LCB5OiBueSwgaW5zaWRlOiBueCAqIG54ICsgbnkgKiBueSA8PSAwLjk0ICogMC45NCB9O1xuICB9XG5cbiAgcHVibGljIG5vcm1Ub1NjcmVlbihueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5kaXNoLmN4ICsgbnggKiB0aGlzLmRpc2gucmFkaXVzLFxuICAgICAgeTogdGhpcy5kaXNoLmN5ICsgbnkgKiB0aGlzLmRpc2gucmFkaXVzLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIHNpbTogUGh5c2FydW1TaW11bGF0aW9uLFxuICAgIGhvdmVyTm9ybTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgaW5zaWRlOiBib29sZWFuIH0gfCBudWxsLFxuICAgIGFjdGl2ZVRvb2w6IFRvb2xUeXBlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgLy8gMS4gTGFiIGJlbmNoIGNoYXJjb2FsIGJhY2tncm91bmRcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwZTEwMTMnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSB0aGlzLmRpc2g7XG4gICAgY29uc3QgdGltZSA9IHNpbS5wdWxzZVZpc3VhbFRpbWU7XG4gICAgY29uc3QgZG9ybWFudCA9IHNpbS5wYXJhbXMuZG9ybWFudDtcblxuICAgIC8vIFN1YnRsZSBhbWJpZW50IHVuZGVyLWRpc2ggZ2xvd1xuICAgIGNvbnN0IHVuZGVyR2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHJhZGl1cyAqIDAuODIsIGN4LCBjeSwgcmFkaXVzICogMS4xNSk7XG4gICAgdW5kZXJHbG93LmFkZENvbG9yU3RvcCgwLCBkb3JtYW50ID8gJ3JnYmEoMjU1LCAxODQsIDAsIDAuMDcpJyA6ICdyZ2JhKDI1NSwgMTg0LCAwLCAwLjE0KScpO1xuICAgIHVuZGVyR2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTQsIDE2LCAxOSwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdW5kZXJHbG93O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzICogMS4xNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyAyLiBDbGlwcGVkIFBldHJpIERpc2ggSW50ZXJpb3JcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIENoYXJjb2FsIGFnYXIgYmFzZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzE0MTYxOSc7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gcmFkaXVzLCBjeSAtIHJhZGl1cywgcmFkaXVzICogMiwgcmFkaXVzICogMik7XG5cbiAgICBpZiAodGhpcy5pbWFnZXNSZWFkeS5iZykge1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC44ODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgY3ggLSByYWRpdXMsIGN5IC0gcmFkaXVzLCByYWRpdXMgKiAyLCByYWRpdXMgKiAyKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHNjaWVudGlmaWMgcGV0cmktZGlzaCByZXRpY2xlIGdyaWRcbiAgICB0aGlzLmRyYXdSZXRpY2xlR3JpZChjdHgsIGN4LCBjeSwgcmFkaXVzKTtcblxuICAgIC8vIDMuIEJpdHRlciBDaGVtaWNhbCBJbmhpYml0b3IgZ3JhZGllbnQgaGFsb3NcbiAgICB0aGlzLmRyYXdDaGVtaWNhbEZpZWxkKGN0eCwgc2ltLCB0aW1lKTtcblxuICAgIC8vIDQuIFByb3RvcGxhc21pYyBFeHBsb3JhdGlvbiBBdXJhIChsZWFkaW5nIGVkZ2UgZ2xvdylcbiAgICB0aGlzLmRyYXdFeHBsb3JhdGlvbkdsb3coY3R4LCBzaW0sIGRvcm1hbnQpO1xuXG4gICAgLy8gNS4gR2xvd2luZyBBbWJlciBQaHlzYXJ1bSBWZWluIE5ldHdvcmtcbiAgICB0aGlzLmRyYXdWZWluTmV0d29yayhjdHgsIHNpbSwgdGltZSwgZG9ybWFudCk7XG5cbiAgICAvLyA2LiBDeXRvcGxhc21pYyBTaHV0dGxlLVN0cmVhbWluZyBGbG93IFBhcnRpY2xlc1xuICAgIGlmICghZG9ybWFudCkge1xuICAgICAgdGhpcy5kcmF3Rmxvd1BhcnRpY2xlcyhjdHgsIHNpbSk7XG4gICAgfVxuXG4gICAgLy8gNy4gTm9kZXM6IExpZ2h0LUhhemFyZCBNb3VudGFpbnMsIEJpdHRlciBJbmhpYml0b3JzLCBPYXQtRmxha2UgQ2l0aWVzXG4gICAgdGhpcy5kcmF3Tm9kZXMoY3R4LCBzaW0sIHRpbWUsIGRvcm1hbnQpO1xuXG4gICAgLy8gOC4gSG92ZXIgLyBUb3VjaCBQbGFjZW1lbnQgUHJldmlld1xuICAgIGlmIChob3Zlck5vcm0gJiYgaG92ZXJOb3JtLmluc2lkZSkge1xuICAgICAgdGhpcy5kcmF3SG92ZXJQcmV2aWV3KGN0eCwgc2ltLCBob3Zlck5vcm0ueCwgaG92ZXJOb3JtLnksIGFjdGl2ZVRvb2wpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCBjaXJjdWxhciBkaXNoIGNsaXBcblxuICAgIC8vIDkuIEdsYXNzIFBldHJpLURpc2ggUmltICYgRGVncmVlIFRpY2tzXG4gICAgdGhpcy5kcmF3UGV0cmlSaW0oY3R4LCBjeCwgY3ksIHJhZGl1cywgZG9ybWFudCwgc2ltLmRvcm1hbnROdXRyaWVudEhpbnQpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JldGljbGVHcmlkKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyNCwgMTAyLCAwLjA0NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuXG4gICAgLy8gQ29uY2VudHJpYyByaW5nc1xuICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMC4zMywgMC42NiwgMC45Ml0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMgKiBmcmFjLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jvc3NoYWlyc1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gcmFkaXVzLCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIHJhZGl1cywgY3kpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gcmFkaXVzKTtcbiAgICBjdHgubGluZVRvKGN4LCBjeSArIHJhZGl1cyk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIG9ydGhvZ29uYWwgZ3JpZCBsaW5lc1xuICAgIGNvbnN0IHN0ZXAgPSByYWRpdXMgKiAwLjI1O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDI1KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGQgPSAtcmFkaXVzOyBkIDw9IHJhZGl1czsgZCArPSBzdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKGN4ICsgZCwgY3kgLSByYWRpdXMpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIGQsIGN5ICsgcmFkaXVzKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSByYWRpdXMsIGN5ICsgZCk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgcmFkaXVzLCBjeSArIGQpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NoZW1pY2FsRmllbGQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBQaHlzYXJ1bVNpbXVsYXRpb24sXG4gICAgdGltZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwdWxzZSA9IDAuOTQgKyAwLjA2ICogTWF0aC5zaW4odGltZSAqIDIuMik7XG4gICAgY29uc3QgY2hlbVIgPSB0aGlzLmRpc2gucmFkaXVzICogMC4zMCAqIHB1bHNlO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IG4gb2Ygc2ltLm5vZGVzKSB7XG4gICAgICBpZiAobi5raW5kICE9PSAnaW5oaWJpdG9yJykgY29udGludWU7XG4gICAgICBjb25zdCBwID0gdGhpcy5ub3JtVG9TY3JlZW4obi54LCBuLnkpO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwLngsIHAueSwgNCwgcC54LCBwLnksIGNoZW1SKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI0NCwgNjMsIDk0LCAwLjM0KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMTkyLCAzOCwgMjExLCAwLjE0KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ0LCA2MywgOTQsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIGNoZW1SLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RXhwbG9yYXRpb25HbG93KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogUGh5c2FydW1TaW11bGF0aW9uLFxuICAgIGRvcm1hbnQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmRpc2gucmFkaXVzICogMC4wNDU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGZvciAoY29uc3QgbiBvZiBzaW0ubm9kZXMpIHtcbiAgICAgIGlmIChuLnByZXNlbmNlIDwgMC4yNSB8fCBuLmtpbmQgPT09ICdoYXphcmQnKSBjb250aW51ZTtcbiAgICAgIGxldCBtYXhEID0gMDtcbiAgICAgIGNvbnN0IG5icyA9IHNpbS5hZGpbbi5pZF07XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IG5icy5sZW5ndGg7IGsrKykge1xuICAgICAgICBjb25zdCBkID0gc2ltLmVkZ2VzW25ic1trXS5lZGdlSWR4XS5EO1xuICAgICAgICBpZiAoZCA+IG1heEQpIG1heEQgPSBkO1xuICAgICAgfVxuICAgICAgaWYgKG1heEQgPCAwLjA0KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLm5vcm1Ub1NjcmVlbihuLngsIG4ueSk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKG4ucHJlc2VuY2UsIG1heEQgKiAxLjQpICogKGRvcm1hbnQgPyAwLjAzNSA6IDAuMDgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMTg0LCAwLCAke2FscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VmVpbk5ldHdvcmsoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBQaHlzYXJ1bVNpbXVsYXRpb24sXG4gICAgdGltZTogbnVtYmVyLFxuICAgIGRvcm1hbnQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gc2ltLm5vZGVzO1xuICAgIGNvbnN0IGVkZ2VzID0gc2ltLmVkZ2VzO1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5kaXNoLnJhZGl1cyAvIDI4MDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgICAvLyBQYXNzIDE6IFNvZnQgb3V0ZXIgYW1iZXIgYmxvb21cbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZWRnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSBlZGdlc1tpXTtcbiAgICAgIGlmIChlLkQgPCAwLjAyNSkgY29udGludWU7XG4gICAgICBjb25zdCBuYSA9IG5vZGVzW2UuYV07XG4gICAgICBjb25zdCBuYiA9IG5vZGVzW2UuYl07XG4gICAgICBjb25zdCBwYSA9IHRoaXMubm9ybVRvU2NyZWVuKG5hLngsIG5hLnkpO1xuICAgICAgY29uc3QgcGIgPSB0aGlzLm5vcm1Ub1NjcmVlbihuYi54LCBuYi55KTtcblxuICAgICAgY29uc3QgcHVsc2UgPSBkb3JtYW50ID8gMSA6IDAuOTIgKyAwLjEyICogTWF0aC5zaW4odGltZSAqIDMuMSAtIG5hLnB1bHNlUGhhc2UpO1xuICAgICAgY29uc3QgdGhpY2tuZXNzID0gKDEuOCArIE1hdGgucG93KGUuRCwgMC44NSkgKiA2LjgpICogc2NhbGUgKiBwdWxzZTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMC40MiwgMC4wOCArIGUuRCAqIDAuMjIpICogKGRvcm1hbnQgPyAwLjU1IDogMSk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGRvcm1hbnRcbiAgICAgICAgPyBgcmdiYSgyMTcsIDE1NSwgMzgsICR7YWxwaGEudG9GaXhlZCgzKX0pYFxuICAgICAgICA6IGByZ2JhKDI1NSwgMTg0LCAwLCAke2FscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gdGhpY2tuZXNzICogMi4xNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGEueCwgcGEueSk7XG4gICAgICBjdHgubGluZVRvKHBiLngsIHBiLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFBhc3MgMjogQ3Jpc3AgZ29sZGVuLWFtYmVyIHZlaW4gYm9keVxuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnc291cmNlLW92ZXInO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZWRnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSBlZGdlc1tpXTtcbiAgICAgIGlmIChlLkQgPCAwLjAyNSkgY29udGludWU7XG4gICAgICBjb25zdCBuYSA9IG5vZGVzW2UuYV07XG4gICAgICBjb25zdCBuYiA9IG5vZGVzW2UuYl07XG4gICAgICBjb25zdCBwYSA9IHRoaXMubm9ybVRvU2NyZWVuKG5hLngsIG5hLnkpO1xuICAgICAgY29uc3QgcGIgPSB0aGlzLm5vcm1Ub1NjcmVlbihuYi54LCBuYi55KTtcblxuICAgICAgY29uc3QgcHVsc2UgPSBkb3JtYW50ID8gMSA6IDAuOTQgKyAwLjA5ICogTWF0aC5zaW4odGltZSAqIDMuMSAtIG5hLnB1bHNlUGhhc2UpO1xuICAgICAgY29uc3QgdGhpY2tuZXNzID0gKDEuMSArIE1hdGgucG93KGUuRCwgMC44OCkgKiA1LjIpICogc2NhbGUgKiBwdWxzZTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMC45OCwgMC4yOCArIGUuRCAqIDAuNzIpICogKGRvcm1hbnQgPyAwLjcyIDogMSk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGRvcm1hbnRcbiAgICAgICAgPyBgcmdiYSgyMTgsIDE2NSwgNjIsICR7YWxwaGEudG9GaXhlZCgzKX0pYFxuICAgICAgICA6IGUuRCA+IDAuNjVcbiAgICAgICAgICA/IGByZ2JhKDI1NSwgMjI0LCAxMDIsICR7YWxwaGEudG9GaXhlZCgzKX0pYFxuICAgICAgICAgIDogYHJnYmEoMjU1LCAxODQsIDAsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSB0aGlja25lc3M7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhLngsIHBhLnkpO1xuICAgICAgY3R4LmxpbmVUbyhwYi54LCBwYi55KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBQYXNzIDM6IEx1bWlub3VzIHdoaXRlLWdvbGQgY29yZSBvbiB0aGljayBoaWdoLWZsb3cgaGlnaHdheXNcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZWRnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSBlZGdlc1tpXTtcbiAgICAgIGlmIChlLkQgPCAwLjUyKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG5hID0gbm9kZXNbZS5hXTtcbiAgICAgIGNvbnN0IG5iID0gbm9kZXNbZS5iXTtcbiAgICAgIGNvbnN0IHBhID0gdGhpcy5ub3JtVG9TY3JlZW4obmEueCwgbmEueSk7XG4gICAgICBjb25zdCBwYiA9IHRoaXMubm9ybVRvU2NyZWVuKG5iLngsIG5iLnkpO1xuXG4gICAgICBjb25zdCBjb3JlVyA9IE1hdGgubWF4KDEsIChlLkQgLSAwLjQpICogMi4xICogc2NhbGUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZG9ybWFudCA/ICdyZ2JhKDI1NSwgMjMyLCAxNjAsIDAuMjUpJyA6ICdyZ2JhKDI1NSwgMjUwLCAyMTUsIDAuNjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBjb3JlVztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGEueCwgcGEueSk7XG4gICAgICBjdHgubGluZVRvKHBiLngsIHBiLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGbG93UGFydGljbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IFBoeXNhcnVtU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gc2ltLm5vZGVzO1xuICAgIGNvbnN0IGVkZ2VzID0gc2ltLmVkZ2VzO1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5kaXNoLnJhZGl1cyAvIDI4MDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY5ZDYnO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHNpbS5wYXJ0aWNsZXMpIHtcbiAgICAgIGlmIChwLmVkZ2VJZHggPCAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGUgPSBlZGdlc1twLmVkZ2VJZHhdO1xuICAgICAgY29uc3QgbmEgPSBub2Rlc1tlLmFdO1xuICAgICAgY29uc3QgbmIgPSBub2Rlc1tlLmJdO1xuICAgICAgY29uc3QgeCA9IG5hLnggKyAobmIueCAtIG5hLngpICogcC50O1xuICAgICAgY29uc3QgeSA9IG5hLnkgKyAobmIueSAtIG5hLnkpICogcC50O1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLm5vcm1Ub1NjcmVlbih4LCB5KTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzcC54LCBzcC55LCBwLnNpemUgKiBzY2FsZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd05vZGVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogUGh5c2FydW1TaW11bGF0aW9uLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBkb3JtYW50OiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMuZGlzaC5yYWRpdXMgLyAyODA7XG4gICAgY29uc3QgaGF6YXJkU2l6ZSA9IDIzICogc2NhbGU7XG4gICAgY29uc3QgaW5oaWJpdG9yU2l6ZSA9IDI0ICogc2NhbGU7XG4gICAgY29uc3Qgb2F0U2l6ZSA9IDMwICogc2NhbGU7XG5cbiAgICAvLyAxLiBMaWdodC1IYXphcmQgTW91bnRhaW5zXG4gICAgZm9yIChjb25zdCBuIG9mIHNpbS5ub2Rlcykge1xuICAgICAgaWYgKG4ua2luZCAhPT0gJ2hhemFyZCcpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcCA9IHRoaXMubm9ybVRvU2NyZWVuKG4ueCwgbi55KTtcblxuICAgICAgLy8gQ29sZCBVViByZXB1bHNpb24gYXVyYVxuICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwLngsIHAueSwgMiwgcC54LCBwLnksIGhhemFyZFNpemUgKiAwLjk1KTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zNiknKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDU2LCAxODksIDI0OCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBnbG93O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgaGF6YXJkU2l6ZSAqIDAuOTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGlmICh0aGlzLmltYWdlc1JlYWR5LmhhemFyZCkge1xuICAgICAgICBjdHguZHJhd0ltYWdlKFxuICAgICAgICAgIHRoaXMuaGF6YXJkSW1nLFxuICAgICAgICAgIHAueCAtIGhhemFyZFNpemUgKiAwLjUsXG4gICAgICAgICAgcC55IC0gaGF6YXJkU2l6ZSAqIDAuNSxcbiAgICAgICAgICBoYXphcmRTaXplLFxuICAgICAgICAgIGhhemFyZFNpemUsXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzOGJkZjgnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocC54LCBwLnksIGhhemFyZFNpemUgKiAwLjM2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQml0dGVyIENoZW1pY2FsIEluaGliaXRvcnNcbiAgICBmb3IgKGNvbnN0IG4gb2Ygc2ltLm5vZGVzKSB7XG4gICAgICBpZiAobi5raW5kICE9PSAnaW5oaWJpdG9yJykgY29udGludWU7XG4gICAgICBjb25zdCBwID0gdGhpcy5ub3JtVG9TY3JlZW4obi54LCBuLnkpO1xuICAgICAgaWYgKHRoaXMuaW1hZ2VzUmVhZHkuaW5oaWJpdG9yKSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICAgICAgdGhpcy5pbmhpYml0b3JJbWcsXG4gICAgICAgICAgcC54IC0gaW5oaWJpdG9yU2l6ZSAqIDAuNSxcbiAgICAgICAgICBwLnkgLSBpbmhpYml0b3JTaXplICogMC41LFxuICAgICAgICAgIGluaGliaXRvclNpemUsXG4gICAgICAgICAgaW5oaWJpdG9yU2l6ZSxcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y0M2Y1ZSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgaW5oaWJpdG9yU2l6ZSAqIDAuMzUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBPYXQtRmxha2UgQ2l0aWVzXG4gICAgZm9yIChjb25zdCBuIG9mIHNpbS5ub2Rlcykge1xuICAgICAgaWYgKG4ua2luZCAhPT0gJ29hdCcpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcCA9IHRoaXMubm9ybVRvU2NyZWVuKG4ueCwgbi55KTtcbiAgICAgIGNvbnN0IHNpemUgPSBuLmlzVGFyZ2V0ID8gb2F0U2l6ZSA6IG9hdFNpemUgKiAwLjgyO1xuXG4gICAgICAvLyBTdGF0dXMgaGFsbyBhcm91bmQgb2F0IGZsYWtlXG4gICAgICBjb25zdCByaW5nUiA9IHNpemUgKiAwLjYyICsgKG4uY29sb25pemVkICYmICFkb3JtYW50ID8gTWF0aC5zaW4odGltZSAqIDQgKyBuLmlkKSAqIDEuNSA6IDApO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBpZiAobi5jb2xvbml6ZWQpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZG9ybWFudCA/ICdyZ2JhKDIxOCwgMTY1LCA2MiwgMC43KScgOiAncmdiYSgyNTUsIDIyNCwgMTAyLCAwLjkpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMiAqIHNjYWxlO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAxODQsIDAsIDAuMTYpJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyNCwgMTAyLCAwLjQ1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjUgKiBzY2FsZTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIGlmICh0aGlzLmltYWdlc1JlYWR5Lm9hdCkge1xuICAgICAgICBjdHguZHJhd0ltYWdlKHRoaXMub2F0SW1nLCBwLnggLSBzaXplICogMC41LCBwLnkgLSBzaXplICogMC41LCBzaXplLCBzaXplKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTA2Nic7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgc2l6ZSAqIDAuMzgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2l0eSBsYWJlbCB3aXRoIGNyaXNwIGRhcmsgY29udHJhc3QgcGlsbFxuICAgICAgaWYgKG4uY2l0eU5hbWUpIHtcbiAgICAgICAgdGhpcy5kcmF3Q2l0eUxhYmVsKGN0eCwgcC54LCBwLnkgKyBzaXplICogMC42MiArIDggKiBzY2FsZSwgbi5jaXR5TmFtZSwgbi5jb2xvbml6ZWQsIHNjYWxlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDaXR5TGFiZWwoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGNvbG9uaXplZDogYm9vbGVhbixcbiAgICBzY2FsZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKDExICogc2NhbGUpKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2ZvbnRTaXplfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICBjb25zdCB0ZXh0VyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGg7XG4gICAgY29uc3QgcGFkWCA9IDY7XG4gICAgY29uc3QgcGFkWSA9IDM7XG4gICAgY29uc3QgYm94VyA9IHRleHRXICsgcGFkWCAqIDI7XG4gICAgY29uc3QgYm94SCA9IGZvbnRTaXplICsgcGFkWSAqIDI7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQsIDE2LCAyMCwgMC44NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9uaXplZCA/ICdyZ2JhKDI1NSwgMjI0LCAxMDIsIDAuNjUpJyA6ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHggLSBib3hXICogMC41LCB5IC0gYm94SCAqIDAuNSwgYm94VywgYm94SCwgNSk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gY29sb25pemVkID8gJyNmZmUwNjYnIDogJyNkMWQ4ZTAnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgeCwgeSArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hvdmVyUHJldmlldyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IFBoeXNhcnVtU2ltdWxhdGlvbixcbiAgICBueDogbnVtYmVyLFxuICAgIG55OiBudW1iZXIsXG4gICAgdG9vbDogVG9vbFR5cGUsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGUgPSBzaW0uZmluZE5lYXJlc3ROb2RlKG54LCBueSwgMC4xMSk7XG4gICAgaWYgKCFub2RlKSByZXR1cm47XG4gICAgY29uc3QgcCA9IHRoaXMubm9ybVRvU2NyZWVuKG5vZGUueCwgbm9kZS55KTtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMuZGlzaC5yYWRpdXMgLyAyODA7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGNvbG9yID1cbiAgICAgIG5vZGUuZml4ZWRcbiAgICAgICAgPyAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjI1KSdcbiAgICAgICAgOiB0b29sID09PSAnb2F0J1xuICAgICAgICAgID8gJyNmZmUwNjYnXG4gICAgICAgICAgOiB0b29sID09PSAnaGF6YXJkJ1xuICAgICAgICAgICAgPyAnIzM4YmRmOCdcbiAgICAgICAgICAgIDogdG9vbCA9PT0gJ2luaGliaXRvcidcbiAgICAgICAgICAgICAgPyAnI2Y0M2Y1ZSdcbiAgICAgICAgICAgICAgOiAnI2NiZDVlMSc7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwLngsIHAueSwgMTYgKiBzY2FsZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGlmICh0b29sID09PSAnaW5oaWJpdG9yJyAmJiAhbm9kZS5maXhlZCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ0LCA2MywgOTQsIDAuMzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCB0aGlzLmRpc2gucmFkaXVzICogMC4zMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGV0cmlSaW0oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGRvcm1hbnQ6IGJvb2xlYW4sXG4gICAgbnV0cmllbnRIaW50OiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIE91dGVyIGdsYXNzIHJpbVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGRvcm1hbnQgPyAncmdiYSgyNTUsIDE4NCwgMCwgMC41NSknIDogJ3JnYmEoMjU1LCAyMjQsIDEwMiwgMC4yOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzICsgMS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgc3BlY3VsYXIgaGlnaGxpZ2h0IHJpbmdcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cyAtIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgc2NpZW50aWZpYyBkZWdyZWUgdGlja3MgYXJvdW5kIHJpbVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjI0LCAxMDIsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSAxNSkge1xuICAgICAgY29uc3QgcmFkID0gKGRlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgbWFqb3IgPSBkZWcgJSA0NSA9PT0gMDtcbiAgICAgIGNvbnN0IHIxID0gcmFkaXVzICsgNDtcbiAgICAgIGNvbnN0IHIyID0gcmFkaXVzICsgKG1ham9yID8gMTAgOiA3KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggKyBNYXRoLmNvcyhyYWQpICogcjEsIGN5ICsgTWF0aC5zaW4ocmFkKSAqIHIxKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhyYWQpICogcjIsIGN5ICsgTWF0aC5zaW4ocmFkKSAqIHIyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBEb3JtYW50IHN0YXRlIGJhbm5lciBvbiB0b3AgcmltIG9mIGRpc2hcbiAgICBpZiAoZG9ybWFudCkge1xuICAgICAgY29uc3QgbXNnID0gbnV0cmllbnRIaW50XG4gICAgICAgID8gJ1NQT1JFIERPUk1BTkNZIFx1MjAxNCBGUkVTSCBOVVRSSUVOVFMgUkVBRFkgKFdBS0UgVE8gR1JPVyknXG4gICAgICAgIDogJ1NQT1JFIERPUk1BTkNZIFx1MjAxNCBQQVVTRUQnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjb25zdCB3ID0gY3R4Lm1lYXN1cmVUZXh0KG1zZykud2lkdGggKyAyMjtcbiAgICAgIGNvbnN0IHkgPSBjeSAtIHJhZGl1cyArIDI0O1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjAsIDIyLCAyNSwgMC45MiknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmI4MDAnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoY3ggLSB3ICogMC41LCB5IC0gMTMsIHcsIDI2LCAxMyk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmUwNjYnO1xuICAgICAgY3R4LmZpbGxUZXh0KG1zZywgY3gsIHkgKyAwLjUpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEdhbWVNb2RlLCBMZXZlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBSZWNvcmQ8R2FtZU1vZGUsIExldmVsQ29uZmlnPiA9IHtcbiAgdG9reW86IHtcbiAgICBtb2RlOiAndG9reW8nLFxuICAgIHRpdGxlOiAnVG9reW8gVHJhbnNpdCcsXG4gICAgc3VidGl0bGU6ICdMaW5rIGFsbCAxMCBHcmVhdGVyIFRva3lvIG9hdC1mbGFrZSBodWJzIGFuZCBiZWF0IGJhc2VsaW5lIHJhaWwgc2NvcmUgODInLFxuICAgIHRhcmdldFNjb3JlOiA4MixcbiAgICB0aW1lTGltaXQ6IDEyMCxcbiAgICBidWRnZXQ6IHsgb2F0OiA2LCBoYXphcmQ6IDEwLCBpbmhpYml0b3I6IDYgfSxcbiAgICBkZWZhdWx0UmVpbmZvcmNlbWVudDogMS40NSxcbiAgICBkZWZhdWx0RGVjYXk6IDAuNTgsXG4gICAgcGxhY2VtZW50czogW1xuICAgICAgLy8gQ2VudHJhbCBUb2t5byBzZWVkIGh1YlxuICAgICAgeyB4OiAwLjA0LCB5OiAwLjA2LCBraW5kOiAnb2F0JywgY2l0eU5hbWU6ICdUb2t5bycsIGlzVGFyZ2V0OiB0cnVlLCBpc1NlZWQ6IHRydWUgfSxcbiAgICAgIC8vIElubmVyIC8gc3Vycm91bmRpbmcgR3JlYXRlciBUb2t5byByYWlsIGh1YnMgKGluc3BpcmVkIGJ5IFRlcm8gZXQgYWwuIDIwMTApXG4gICAgICB7IHg6IC0wLjE0LCB5OiAwLjM0LCBraW5kOiAnb2F0JywgY2l0eU5hbWU6ICdZb2tvaGFtYScsIGlzVGFyZ2V0OiB0cnVlIH0sXG4gICAgICB7IHg6IC0wLjI2LCB5OiAwLjU4LCBraW5kOiAnb2F0JywgY2l0eU5hbWU6ICdLYW1ha3VyYScsIGlzVGFyZ2V0OiB0cnVlIH0sXG4gICAgICB7IHg6IC0wLjM0LCB5OiAwLjAyLCBraW5kOiAnb2F0JywgY2l0eU5hbWU6ICdUYWNoaWthd2EnLCBpc1RhcmdldDogdHJ1ZSB9LFxuICAgICAgeyB4OiAtMC41OCwgeTogMC4xNCwga2luZDogJ29hdCcsIGNpdHlOYW1lOiAnSGFjaGlvamknLCBpc1RhcmdldDogdHJ1ZSB9LFxuICAgICAgeyB4OiAtMC4wOCwgeTogLTAuMzIsIGtpbmQ6ICdvYXQnLCBjaXR5TmFtZTogJ09taXlhJywgaXNUYXJnZXQ6IHRydWUgfSxcbiAgICAgIHsgeDogLTAuMzYsIHk6IC0wLjUwLCBraW5kOiAnb2F0JywgY2l0eU5hbWU6ICdLYXdhZ29lJywgaXNUYXJnZXQ6IHRydWUgfSxcbiAgICAgIHsgeDogMC4zNCwgeTogLTAuNDYsIGtpbmQ6ICdvYXQnLCBjaXR5TmFtZTogJ1RzdWt1YmEnLCBpc1RhcmdldDogdHJ1ZSB9LFxuICAgICAgeyB4OiAwLjQ0LCB5OiAwLjEyLCBraW5kOiAnb2F0JywgY2l0eU5hbWU6ICdDaGliYScsIGlzVGFyZ2V0OiB0cnVlIH0sXG4gICAgICB7IHg6IDAuNjQsIHk6IC0wLjE0LCBraW5kOiAnb2F0JywgY2l0eU5hbWU6ICdOYXJpdGEnLCBpc1RhcmdldDogdHJ1ZSB9LFxuICAgICAgLy8gVG9reW8gQmF5IGNvYXN0YWwgYml0dGVyIGluaGliaXRvciBoaW50IChtaWxkIG1hcmluZSByZXB1bHNpb24pXG4gICAgICB7IHg6IDAuMTIsIHk6IDAuNDIsIGtpbmQ6ICdpbmhpYml0b3InIH0sXG4gICAgXSxcbiAgICAvLyBHZW9ncmFwaGljIGxpZ2h0LWhhemFyZCBiYXJyaWVyczogVG9reW8gQmF5ICYgV2VzdGVybiBNb3VudGFpbiBSaWRnZVxuICAgIGhhemFyZExpbmVzOiBbXG4gICAgICAvLyBUb2t5byBCYXkgaW5sZXQgKHNvdXRoLWVhc3Qgb2YgVG9reW8sIGJldHdlZW4gWW9rb2hhbWEgYW5kIENoaWJhKVxuICAgICAgeyB4MTogMC4xMCwgeTE6IDAuMjUsIHgyOiAwLjI0LCB5MjogMC40NiwgcmFkaXVzOiAwLjA5IH0sXG4gICAgICB7IHgxOiAwLjE4LCB5MTogMC41NiwgeDI6IDAuMzYsIHkyOiAwLjY4LCByYWRpdXM6IDAuMDkgfSxcbiAgICAgIC8vIFdlc3Rlcm4gT2t1dGFtYSAvIEZ1amkgZm9vdGhpbGxzIGJhcnJpZXJcbiAgICAgIHsgeDE6IC0wLjc2LCB5MTogLTAuMjQsIHgyOiAtMC42OCwgeTI6IC0wLjAyLCByYWRpdXM6IDAuMDg1IH0sXG4gICAgICB7IHgxOiAtMC42NiwgeTE6IDAuMzYsIHgyOiAtMC41MiwgeTI6IDAuNTIsIHJhZGl1czogMC4wODUgfSxcbiAgICBdLFxuICB9LFxuXG4gIG1hemU6IHtcbiAgICBtb2RlOiAnbWF6ZScsXG4gICAgdGl0bGU6ICdNYXplIFNvbHZlcicsXG4gICAgc3VidGl0bGU6ICdGbG9vZCB0aGUgYWdhciBsYWJ5cmludGgsIGxpbmsgU3RhcnQgJiBHb2FsLCBhbmQgcHJ1bmUgZGVhZC1lbmQgYnJhbmNoZXMgdG8gc2NvcmUgODUrJyxcbiAgICB0YXJnZXRTY29yZTogODUsXG4gICAgdGltZUxpbWl0OiA5MCxcbiAgICBidWRnZXQ6IHsgb2F0OiAzLCBoYXphcmQ6IDYsIGluaGliaXRvcjogNSB9LFxuICAgIGRlZmF1bHRSZWluZm9yY2VtZW50OiAxLjU1LFxuICAgIGRlZmF1bHREZWNheTogMC43MixcbiAgICBwbGFjZW1lbnRzOiBbXG4gICAgICB7IHg6IC0wLjY2LCB5OiAwLjA0LCBraW5kOiAnb2F0JywgY2l0eU5hbWU6ICdTdGFydCcsIGlzVGFyZ2V0OiB0cnVlLCBpc1NlZWQ6IHRydWUgfSxcbiAgICAgIHsgeDogMC42NiwgeTogLTAuMDQsIGtpbmQ6ICdvYXQnLCBjaXR5TmFtZTogJ0dvYWwnLCBpc1RhcmdldDogdHJ1ZSB9LFxuICAgICAgLy8gTWlkcG9pbnQgbnV0cmllbnQgcmVsYXkgaW5zaWRlIHRoZSB1cHBlciBjb3JyaWRvclxuICAgICAgeyB4OiAwLjAyLCB5OiAtMC40Niwga2luZDogJ29hdCcsIGNpdHlOYW1lOiAnTmV4dXMnLCBpc1RhcmdldDogdHJ1ZSB9LFxuICAgIF0sXG4gICAgLy8gQ2xhc3NpYyBhZ2FyIG1hemUgd2FsbHMgbWFkZSBvZiBMaWdodC1IYXphcmQgbW91bnRhaW5zXG4gICAgaGF6YXJkTGluZXM6IFtcbiAgICAgIC8vIExlZnQtY2VudGVyIHZlcnRpY2FsIHdhbGwgd2l0aCB0b3AgJiBib3R0b20gZ2Fwc1xuICAgICAgeyB4MTogLTAuMzQsIHkxOiAtMC4zNiwgeDI6IC0wLjM0LCB5MjogMC40NCwgcmFkaXVzOiAwLjA2OCB9LFxuICAgICAgLy8gQ2VudGVyIGhvcml6b250YWwgYmFycmllciBzcGxpdHRpbmcgdXBwZXIgJiBsb3dlciBtYXplIHJvdXRlc1xuICAgICAgeyB4MTogLTAuMjIsIHkxOiAwLjA2LCB4MjogMC4yOCwgeTI6IDAuMDYsIHJhZGl1czogMC4wNjggfSxcbiAgICAgIC8vIFJpZ2h0LWNlbnRlciB2ZXJ0aWNhbCB3YWxsIHdpdGggdXBwZXIgJiBsb3dlciBwYXNzYWdlc1xuICAgICAgeyB4MTogMC4zNCwgeTE6IC0wLjQ2LCB4MjogMC4zNCwgeTI6IDAuMzQsIHJhZGl1czogMC4wNjggfSxcbiAgICAgIC8vIERlYWQtZW5kIHBvY2tldCB3YWxsIGF0IGJvdHRvbS1sZWZ0XG4gICAgICB7IHgxOiAtMC41OCwgeTE6IDAuNDQsIHgyOiAtMC4wOCwgeTI6IDAuNDQsIHJhZGl1czogMC4wNjUgfSxcbiAgICAgIC8vIERlYWQtZW5kIHBvY2tldCB3YWxsIGF0IHRvcC1yaWdodFxuICAgICAgeyB4MTogMC4wMiwgeTE6IC0wLjIyLCB4MjogMC4wMiwgeTI6IC0wLjAyLCByYWRpdXM6IDAuMDY1IH0sXG4gICAgXSxcbiAgfSxcblxuICBzYW5kYm94OiB7XG4gICAgbW9kZTogJ3NhbmRib3gnLFxuICAgIHRpdGxlOiAnRnJlZSBQZXRyaSBEaXNoJyxcbiAgICBzdWJ0aXRsZTogJ0V4cGVyaW1lbnQgZnJlZWx5IHdpdGggb2F0LWZsYWtlIGNpdGllcywgVVYgbGlnaHQgYmFycmllcnMsIGFuZCBiaXR0ZXIgaW5oaWJpdG9ycycsXG4gICAgdGFyZ2V0U2NvcmU6IDAsXG4gICAgdGltZUxpbWl0OiAwLFxuICAgIGJ1ZGdldDogeyBvYXQ6IC0xLCBoYXphcmQ6IC0xLCBpbmhpYml0b3I6IC0xIH0sXG4gICAgZGVmYXVsdFJlaW5mb3JjZW1lbnQ6IDEuNCxcbiAgICBkZWZhdWx0RGVjYXk6IDAuNTIsXG4gICAgcGxhY2VtZW50czogW1xuICAgICAgeyB4OiAwLjAsIHk6IDAuMCwga2luZDogJ29hdCcsIGNpdHlOYW1lOiAnT3JpZ2luJywgaXNUYXJnZXQ6IHRydWUsIGlzU2VlZDogdHJ1ZSB9LFxuICAgICAgeyB4OiAtMC40NSwgeTogLTAuMjgsIGtpbmQ6ICdvYXQnLCBjaXR5TmFtZTogJ05vcnRoLVdlc3QnLCBpc1RhcmdldDogdHJ1ZSB9LFxuICAgICAgeyB4OiAwLjQ2LCB5OiAtMC4yMiwga2luZDogJ29hdCcsIGNpdHlOYW1lOiAnTm9ydGgtRWFzdCcsIGlzVGFyZ2V0OiB0cnVlIH0sXG4gICAgICB7IHg6IDAuMDgsIHk6IDAuNDYsIGtpbmQ6ICdvYXQnLCBjaXR5TmFtZTogJ1NvdXRoJywgaXNUYXJnZXQ6IHRydWUgfSxcbiAgICBdLFxuICB9LFxufTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIEZsb3dQYXJ0aWNsZSxcbiAgR2FtZU1vZGUsXG4gIEdyaWRFZGdlLFxuICBHcmlkTm9kZSxcbiAgTGV2ZWxDb25maWcsXG4gIE5vZGVLaW5kLFxuICBTaW1NZXRyaWNzLFxuICBTaW1QYXJhbXMsXG4gIFRvb2xCdWRnZXQsXG4gIFRvb2xUeXBlLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcblxuY29uc3QgR1JJRF9TSVpFID0gMjc7IC8vIDI3eDI3IGdyaWQgY2xpcHBlZCB0byBjaXJjdWxhciBwZXRyaSBkaXNoICh+NTQwIG5vZGVzKVxuY29uc3QgRElTSF9DTElQX1JBRElVUyA9IDAuOTA7XG5jb25zdCBNQVhfRCA9IDIuNDtcbmNvbnN0IEFDVElWRV9FREdFX0QgPSAwLjA3NTtcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIHYgPCBsbyA/IGxvIDogdiA+IGhpID8gaGkgOiB2O1xufVxuXG4vLyBEZXRlcm1pbmlzdGljIGhhc2ggZm9yIHN1YnRsZSBvcmdhbmljIG5vZGUgaml0dGVyXG5mdW5jdGlvbiBoYXNoMihhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHMgPSBNYXRoLnNpbihhICogMTI3LjEgKyBiICogMzExLjcpICogNDM3NTguNTQ1MztcbiAgcmV0dXJuIHMgLSBNYXRoLmZsb29yKHMpO1xufVxuXG5mdW5jdGlvbiBkaXN0VG9TZWdtZW50KFxuICBweDogbnVtYmVyLFxuICBweTogbnVtYmVyLFxuICB4MTogbnVtYmVyLFxuICB5MTogbnVtYmVyLFxuICB4MjogbnVtYmVyLFxuICB5MjogbnVtYmVyLFxuKTogbnVtYmVyIHtcbiAgY29uc3QgZHggPSB4MiAtIHgxO1xuICBjb25zdCBkeSA9IHkyIC0geTE7XG4gIGNvbnN0IGxlblNxID0gZHggKiBkeCArIGR5ICogZHk7XG4gIGlmIChsZW5TcSA8IDFlLTgpIHJldHVybiBNYXRoLmh5cG90KHB4IC0geDEsIHB5IC0geTEpO1xuICBjb25zdCB0ID0gY2xhbXAoKChweCAtIHgxKSAqIGR4ICsgKHB5IC0geTEpICogZHkpIC8gbGVuU3EsIDAsIDEpO1xuICByZXR1cm4gTWF0aC5oeXBvdChweCAtICh4MSArIHQgKiBkeCksIHB5IC0gKHkxICsgdCAqIGR5KSk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25Db2xvbml6ZT86IChub2RlOiBHcmlkTm9kZSkgPT4gdm9pZDtcbiAgb25WaWN0b3J5PzogKG1ldHJpY3M6IFNpbU1ldHJpY3MpID0+IHZvaWQ7XG4gIG9uVGltZVVwPzogKG1ldHJpY3M6IFNpbU1ldHJpY3MpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBQaHlzYXJ1bVNpbXVsYXRpb24ge1xuICBwdWJsaWMgbW9kZTogR2FtZU1vZGUgPSAndG9reW8nO1xuICBwdWJsaWMgY29uZmlnOiBMZXZlbENvbmZpZyA9IExFVkVMUy50b2t5bztcbiAgcHVibGljIG5vZGVzOiBHcmlkTm9kZVtdID0gW107XG4gIHB1YmxpYyBlZGdlczogR3JpZEVkZ2VbXSA9IFtdO1xuICBwdWJsaWMgYWRqOiBBcnJheTxBcnJheTx7IHRvOiBudW1iZXI7IGVkZ2VJZHg6IG51bWJlciB9Pj4gPSBbXTtcbiAgcHVibGljIHBhcnRpY2xlczogRmxvd1BhcnRpY2xlW10gPSBbXTtcblxuICBwdWJsaWMgcGFyYW1zOiBTaW1QYXJhbXMgPSB7XG4gICAgcmVpbmZvcmNlbWVudDogMS40NSxcbiAgICBkZWNheTogMC41OCxcbiAgICBzcGVlZDogMSxcbiAgICBkb3JtYW50OiBmYWxzZSxcbiAgfTtcblxuICBwdWJsaWMgYnVkZ2V0OiBUb29sQnVkZ2V0ID0geyBvYXQ6IDYsIGhhemFyZDogMTAsIGluaGliaXRvcjogNiB9O1xuICBwdWJsaWMgbWV0cmljczogU2ltTWV0cmljcyA9IHtcbiAgICBjb25uZWN0ZWRUYXJnZXRzOiAxLFxuICAgIHRvdGFsVGFyZ2V0czogMTAsXG4gICAgZmxvd1Njb3JlOiAwLFxuICAgIGVmZmljaWVuY3k6IDAsXG4gICAgYWN0aXZlTGVuZ3RoOiAwLFxuICAgIG9wdGltYWxMZW5ndGg6IDEsXG4gICAgZWxhcHNlZFRpbWU6IDAsXG4gICAgdGltZVJlbWFpbmluZzogMTIwLFxuICAgIHZpY3RvcnlIb2xkOiAwLFxuICAgIHdvbjogZmFsc2UsXG4gICAgbG9zdDogZmFsc2UsXG4gIH07XG5cbiAgcHVibGljIHNpbVRpbWUgPSAwO1xuICBwdWJsaWMgcHVsc2VWaXN1YWxUaW1lID0gMDtcbiAgcHVibGljIGRvcm1hbnROdXRyaWVudEhpbnQgPSBmYWxzZTtcblxuICBwcml2YXRlIHNvdXJjZUN5Y2xlSWR4ID0gMDtcbiAgcHJpdmF0ZSBzdGVwQWNjdW0gPSAwO1xuICBwcml2YXRlIG1ldHJpY1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5sb2FkTGV2ZWwoJ3Rva3lvJyk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKG1vZGU6IEdhbWVNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gbW9kZTtcbiAgICB0aGlzLmNvbmZpZyA9IExFVkVMU1ttb2RlXTtcbiAgICB0aGlzLnBhcmFtcy5yZWluZm9yY2VtZW50ID0gdGhpcy5jb25maWcuZGVmYXVsdFJlaW5mb3JjZW1lbnQ7XG4gICAgdGhpcy5wYXJhbXMuZGVjYXkgPSB0aGlzLmNvbmZpZy5kZWZhdWx0RGVjYXk7XG4gICAgdGhpcy5wYXJhbXMuZG9ybWFudCA9IGZhbHNlO1xuICAgIHRoaXMuYnVkZ2V0ID0geyAuLi50aGlzLmNvbmZpZy5idWRnZXQgfTtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuc3RlcEFjY3VtID0gMDtcbiAgICB0aGlzLm1ldHJpY1RpbWVyID0gMDtcbiAgICB0aGlzLnNvdXJjZUN5Y2xlSWR4ID0gMDtcbiAgICB0aGlzLmRvcm1hbnROdXRyaWVudEhpbnQgPSBmYWxzZTtcblxuICAgIHRoaXMuYnVpbGRHcmlkKCk7XG4gICAgdGhpcy5hcHBseUxldmVsUGxhY2VtZW50cygpO1xuICAgIHRoaXMucmVjb21wdXRlQ2hlbWljYWxGaWVsZCgpO1xuICAgIHRoaXMuc2VlZEluaXRpYWxDb2xvbnkoKTtcbiAgICB0aGlzLmluaXRQYXJ0aWNsZXMoKTtcblxuICAgIGNvbnN0IG9wdExlbiA9IHRoaXMuY29tcHV0ZU9wdGltYWxUYXJnZXRMZW5ndGgoKTtcbiAgICB0aGlzLm1ldHJpY3MgPSB7XG4gICAgICBjb25uZWN0ZWRUYXJnZXRzOiB0aGlzLmNvdW50U2VlZFRhcmdldHMoKSxcbiAgICAgIHRvdGFsVGFyZ2V0czogdGhpcy5jb3VudFRvdGFsVGFyZ2V0cygpLFxuICAgICAgZmxvd1Njb3JlOiAwLFxuICAgICAgZWZmaWNpZW5jeTogMCxcbiAgICAgIGFjdGl2ZUxlbmd0aDogMCxcbiAgICAgIG9wdGltYWxMZW5ndGg6IG9wdExlbixcbiAgICAgIGVsYXBzZWRUaW1lOiAwLFxuICAgICAgdGltZVJlbWFpbmluZzogdGhpcy5jb25maWcudGltZUxpbWl0LFxuICAgICAgdmljdG9yeUhvbGQ6IDAsXG4gICAgICB3b246IGZhbHNlLFxuICAgICAgbG9zdDogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLnVwZGF0ZU1ldHJpY3MoMCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR3JpZCgpOiB2b2lkIHtcbiAgICB0aGlzLm5vZGVzID0gW107XG4gICAgdGhpcy5lZGdlcyA9IFtdO1xuICAgIHRoaXMuYWRqID0gW107XG5cbiAgICBjb25zdCBzdGVwID0gKERJU0hfQ0xJUF9SQURJVVMgKiAyKSAvIChHUklEX1NJWkUgLSAxKTtcbiAgICBjb25zdCBpZE1hcDogbnVtYmVyW11bXSA9IEFycmF5LmZyb20oeyBsZW5ndGg6IEdSSURfU0laRSB9LCAoKSA9PlxuICAgICAgbmV3IEFycmF5KEdSSURfU0laRSkuZmlsbCgtMSksXG4gICAgKTtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgICAgY29uc3QgYmFzZVggPSAtRElTSF9DTElQX1JBRElVUyArIGMgKiBzdGVwO1xuICAgICAgICBjb25zdCBiYXNlWSA9IC1ESVNIX0NMSVBfUkFESVVTICsgciAqIHN0ZXA7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGJhc2VYLCBiYXNlWSk7XG4gICAgICAgIGlmIChkaXN0ID4gRElTSF9DTElQX1JBRElVUyArIDAuMDEpIGNvbnRpbnVlO1xuXG4gICAgICAgIC8vIFNsaWdodCBvcmdhbmljIGppdHRlciBzbyB2ZWlucyBsb29rIGJpb2xvZ2ljYWwgcmF0aGVyIHRoYW4gcmlnaWRcbiAgICAgICAgY29uc3Qgaml0dGVyU2NhbGUgPSBkaXN0IDwgRElTSF9DTElQX1JBRElVUyAtIHN0ZXAgPyBzdGVwICogMC4yMiA6IHN0ZXAgKiAwLjA2O1xuICAgICAgICBjb25zdCBqeCA9IChoYXNoMihjLCByKSAtIDAuNSkgKiAyICogaml0dGVyU2NhbGU7XG4gICAgICAgIGNvbnN0IGp5ID0gKGhhc2gyKHIgKyAzMSwgYyArIDE3KSAtIDAuNSkgKiAyICogaml0dGVyU2NhbGU7XG5cbiAgICAgICAgY29uc3QgaWQgPSB0aGlzLm5vZGVzLmxlbmd0aDtcbiAgICAgICAgaWRNYXBbcl1bY10gPSBpZDtcbiAgICAgICAgdGhpcy5ub2Rlcy5wdXNoKHtcbiAgICAgICAgICBpZCxcbiAgICAgICAgICBjb2w6IGMsXG4gICAgICAgICAgcm93OiByLFxuICAgICAgICAgIHg6IGJhc2VYICsgangsXG4gICAgICAgICAgeTogYmFzZVkgKyBqeSxcbiAgICAgICAgICBraW5kOiAnZW1wdHknLFxuICAgICAgICAgIGZpeGVkOiBmYWxzZSxcbiAgICAgICAgICBpc1RhcmdldDogZmFsc2UsXG4gICAgICAgICAgaXNTZWVkOiBmYWxzZSxcbiAgICAgICAgICBjaXR5TmFtZTogJycsXG4gICAgICAgICAgY29sb25pemVkOiBmYWxzZSxcbiAgICAgICAgICBwcmVzZW5jZTogMCxcbiAgICAgICAgICBjaGVtOiAwLFxuICAgICAgICAgIHByZXNzdXJlOiAwLFxuICAgICAgICAgIHB1bHNlUGhhc2U6IGhhc2gyKGMgKiAzLCByICogNSkgKiBNYXRoLlBJICogMixcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYWRqLnB1c2goW10pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDgtY29ubmVjdGVkIG9yZ2FuaWMgbWVzaFxuICAgIGNvbnN0IGRpcnMgPSBbXG4gICAgICBbMSwgMF0sXG4gICAgICBbMCwgMV0sXG4gICAgICBbMSwgMV0sXG4gICAgICBbMSwgLTFdLFxuICAgIF07XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgICBjb25zdCBhID0gaWRNYXBbcl1bY107XG4gICAgICAgIGlmIChhID09PSAtMSkgY29udGludWU7XG4gICAgICAgIGZvciAoY29uc3QgW2RjLCBkcl0gb2YgZGlycykge1xuICAgICAgICAgIGNvbnN0IG5jID0gYyArIGRjO1xuICAgICAgICAgIGNvbnN0IG5yID0gciArIGRyO1xuICAgICAgICAgIGlmIChuYyA8IDAgfHwgbmMgPj0gR1JJRF9TSVpFIHx8IG5yIDwgMCB8fCBuciA+PSBHUklEX1NJWkUpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGIgPSBpZE1hcFtucl1bbmNdO1xuICAgICAgICAgIGlmIChiID09PSAtMSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgbmEgPSB0aGlzLm5vZGVzW2FdO1xuICAgICAgICAgIGNvbnN0IG5iID0gdGhpcy5ub2Rlc1tiXTtcbiAgICAgICAgICBjb25zdCBiYXNlTGVuID0gTWF0aC5oeXBvdChuYi54IC0gbmEueCwgbmIueSAtIG5hLnkpO1xuICAgICAgICAgIGNvbnN0IGVkZ2VJZHggPSB0aGlzLmVkZ2VzLmxlbmd0aDtcbiAgICAgICAgICB0aGlzLmVkZ2VzLnB1c2goe1xuICAgICAgICAgICAgaWQ6IGVkZ2VJZHgsXG4gICAgICAgICAgICBhLFxuICAgICAgICAgICAgYixcbiAgICAgICAgICAgIGJhc2VMZW4sXG4gICAgICAgICAgICBEOiAwLFxuICAgICAgICAgICAgUTogMCxcbiAgICAgICAgICAgIGRpcjogMSxcbiAgICAgICAgICAgIGNoZW1Bdmc6IDAsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5hZGpbYV0ucHVzaCh7IHRvOiBiLCBlZGdlSWR4IH0pO1xuICAgICAgICAgIHRoaXMuYWRqW2JdLnB1c2goeyB0bzogYSwgZWRnZUlkeCB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMZXZlbFBsYWNlbWVudHMoKTogdm9pZCB7XG4gICAgLy8gMS4gQXBwbHkgaGF6YXJkIGJhcnJpZXIgbGluZXMgZmlyc3RcbiAgICBpZiAodGhpcy5jb25maWcuaGF6YXJkTGluZXMpIHtcbiAgICAgIGZvciAoY29uc3QgbGluZSBvZiB0aGlzLmNvbmZpZy5oYXphcmRMaW5lcykge1xuICAgICAgICBjb25zdCByYWQgPSBsaW5lLnJhZGl1cyA/PyAwLjA3O1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgICAgIGlmIChkaXN0VG9TZWdtZW50KG5vZGUueCwgbm9kZS55LCBsaW5lLngxLCBsaW5lLnkxLCBsaW5lLngyLCBsaW5lLnkyKSA8PSByYWQpIHtcbiAgICAgICAgICAgIG5vZGUua2luZCA9ICdoYXphcmQnO1xuICAgICAgICAgICAgbm9kZS5maXhlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQXBwbHkgcHJlc2V0IG9hdCBjaXRpZXMgJiBpbmhpYml0b3JzIChvdmVycmlkaW5nIGFueSBoYXphcmQgaWYgb3ZlcmxhcHBpbmcpXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuY29uZmlnLnBsYWNlbWVudHMpIHtcbiAgICAgIGNvbnN0IG5lYXJlc3QgPSB0aGlzLmZpbmROZWFyZXN0Tm9kZShwLngsIHAueSwgMC4yKTtcbiAgICAgIGlmICghbmVhcmVzdCkgY29udGludWU7XG4gICAgICBuZWFyZXN0LmtpbmQgPSBwLmtpbmQ7XG4gICAgICBuZWFyZXN0LmZpeGVkID0gdHJ1ZTtcbiAgICAgIG5lYXJlc3QuaXNUYXJnZXQgPSBCb29sZWFuKHAuaXNUYXJnZXQpO1xuICAgICAgbmVhcmVzdC5pc1NlZWQgPSBCb29sZWFuKHAuaXNTZWVkKTtcbiAgICAgIG5lYXJlc3QuY2l0eU5hbWUgPSBwLmNpdHlOYW1lID8/ICcnO1xuICAgICAgLy8gQ2xlYXIgaW1tZWRpYXRlIG5laWdoYm9ycyBvZiBmaXhlZCBvYXQgZmxha2VzIGlmIHRoZXkgd2VyZSBoYXphcmQgd2FsbHNcbiAgICAgIGlmIChwLmtpbmQgPT09ICdvYXQnKSB7XG4gICAgICAgIGZvciAoY29uc3QgbmIgb2YgdGhpcy5hZGpbbmVhcmVzdC5pZF0pIHtcbiAgICAgICAgICBjb25zdCBubiA9IHRoaXMubm9kZXNbbmIudG9dO1xuICAgICAgICAgIGlmIChubi5raW5kID09PSAnaGF6YXJkJyAmJiBNYXRoLmh5cG90KG5uLnggLSBuZWFyZXN0LngsIG5uLnkgLSBuZWFyZXN0LnkpIDwgMC4wOCkge1xuICAgICAgICAgICAgbm4ua2luZCA9ICdlbXB0eSc7XG4gICAgICAgICAgICBubi5maXhlZCA9IGZhbHNlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VlZEluaXRpYWxDb2xvbnkoKTogdm9pZCB7XG4gICAgbGV0IGhhc1NlZWQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKG5vZGUuaXNTZWVkKSB7XG4gICAgICAgIGhhc1NlZWQgPSB0cnVlO1xuICAgICAgICBub2RlLmNvbG9uaXplZCA9IHRydWU7XG4gICAgICAgIG5vZGUucHJlc2VuY2UgPSAxLjA7XG4gICAgICAgIGZvciAoY29uc3QgbmIgb2YgdGhpcy5hZGpbbm9kZS5pZF0pIHtcbiAgICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLm5vZGVzW25iLnRvXTtcbiAgICAgICAgICBpZiAodGFyZ2V0LmtpbmQgIT09ICdoYXphcmQnKSB7XG4gICAgICAgICAgICB0aGlzLmVkZ2VzW25iLmVkZ2VJZHhdLkQgPSAwLjU1O1xuICAgICAgICAgICAgdGFyZ2V0LnByZXNlbmNlID0gTWF0aC5tYXgodGFyZ2V0LnByZXNlbmNlLCAwLjU1KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFoYXNTZWVkICYmIHRoaXMubm9kZXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY2VudGVyID0gdGhpcy5maW5kTmVhcmVzdE5vZGUoMCwgMCwgMC4zKTtcbiAgICAgIGlmIChjZW50ZXIpIHtcbiAgICAgICAgY2VudGVyLmtpbmQgPSAnb2F0JztcbiAgICAgICAgY2VudGVyLmlzU2VlZCA9IHRydWU7XG4gICAgICAgIGNlbnRlci5jb2xvbml6ZWQgPSB0cnVlO1xuICAgICAgICBjZW50ZXIucHJlc2VuY2UgPSAxLjA7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgY29uc3QgY291bnQgPSA5MDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICBlZGdlSWR4OiAtMSxcbiAgICAgICAgdDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgc3BlZWQ6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAwLjksXG4gICAgICAgIHNpemU6IDEuNSArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZmluZE5lYXJlc3ROb2RlKG54OiBudW1iZXIsIG55OiBudW1iZXIsIG1heERpc3QgPSAwLjExKTogR3JpZE5vZGUgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogR3JpZE5vZGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdEQgPSBtYXhEaXN0O1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChub2RlLnggLSBueCwgbm9kZS55IC0gbnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RCkge1xuICAgICAgICBiZXN0RCA9IGQ7XG4gICAgICAgIGJlc3QgPSBub2RlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHB1YmxpYyBhcHBseVRvb2xBdChueDogbnVtYmVyLCBueTogbnVtYmVyLCB0b29sOiBUb29sVHlwZSk6IHsgY2hhbmdlZDogYm9vbGVhbjsga2luZD86IE5vZGVLaW5kIH0ge1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLmZpbmROZWFyZXN0Tm9kZShueCwgbnksIDAuMTEpO1xuICAgIGlmICghbm9kZSkgcmV0dXJuIHsgY2hhbmdlZDogZmFsc2UgfTtcbiAgICBpZiAobm9kZS5maXhlZCkgcmV0dXJuIHsgY2hhbmdlZDogZmFsc2UgfTtcblxuICAgIGlmICh0b29sID09PSAnZXJhc2UnKSB7XG4gICAgICBpZiAobm9kZS5raW5kID09PSAnZW1wdHknKSByZXR1cm4geyBjaGFuZ2VkOiBmYWxzZSB9O1xuICAgICAgY29uc3QgcHJldiA9IG5vZGUua2luZDtcbiAgICAgIC8vIFJlZnVuZCBidWRnZXQgaWYgZmluaXRlXG4gICAgICBpZiAocHJldiA9PT0gJ29hdCcgJiYgdGhpcy5idWRnZXQub2F0ID49IDApIHRoaXMuYnVkZ2V0Lm9hdCsrO1xuICAgICAgaWYgKHByZXYgPT09ICdoYXphcmQnICYmIHRoaXMuYnVkZ2V0LmhhemFyZCA+PSAwKSB0aGlzLmJ1ZGdldC5oYXphcmQrKztcbiAgICAgIGlmIChwcmV2ID09PSAnaW5oaWJpdG9yJyAmJiB0aGlzLmJ1ZGdldC5pbmhpYml0b3IgPj0gMCkgdGhpcy5idWRnZXQuaW5oaWJpdG9yKys7XG4gICAgICBub2RlLmtpbmQgPSAnZW1wdHknO1xuICAgICAgbm9kZS5jb2xvbml6ZWQgPSBmYWxzZTtcbiAgICAgIG5vZGUuY2l0eU5hbWUgPSAnJztcbiAgICAgIGlmIChwcmV2ID09PSAnaW5oaWJpdG9yJykgdGhpcy5yZWNvbXB1dGVDaGVtaWNhbEZpZWxkKCk7XG4gICAgICByZXR1cm4geyBjaGFuZ2VkOiB0cnVlLCBraW5kOiAnZW1wdHknIH07XG4gICAgfVxuXG4gICAgaWYgKG5vZGUua2luZCA9PT0gdG9vbCkgcmV0dXJuIHsgY2hhbmdlZDogZmFsc2UgfTtcblxuICAgIC8vIENoZWNrIGJ1ZGdldCBmb3IgcGxhY2VtZW50XG4gICAgaWYgKHRvb2wgPT09ICdvYXQnICYmIHRoaXMuYnVkZ2V0Lm9hdCA9PT0gMCkgcmV0dXJuIHsgY2hhbmdlZDogZmFsc2UgfTtcbiAgICBpZiAodG9vbCA9PT0gJ2hhemFyZCcgJiYgdGhpcy5idWRnZXQuaGF6YXJkID09PSAwKSByZXR1cm4geyBjaGFuZ2VkOiBmYWxzZSB9O1xuICAgIGlmICh0b29sID09PSAnaW5oaWJpdG9yJyAmJiB0aGlzLmJ1ZGdldC5pbmhpYml0b3IgPT09IDApIHJldHVybiB7IGNoYW5nZWQ6IGZhbHNlIH07XG5cbiAgICAvLyBSZWZ1bmQgcHJldmlvdXMgbm9uLWVtcHR5IGtpbmQgaWYgcmVwbGFjaW5nXG4gICAgY29uc3QgcHJldiA9IG5vZGUua2luZDtcbiAgICBpZiAocHJldiA9PT0gJ29hdCcgJiYgdGhpcy5idWRnZXQub2F0ID49IDApIHRoaXMuYnVkZ2V0Lm9hdCsrO1xuICAgIGlmIChwcmV2ID09PSAnaGF6YXJkJyAmJiB0aGlzLmJ1ZGdldC5oYXphcmQgPj0gMCkgdGhpcy5idWRnZXQuaGF6YXJkKys7XG4gICAgaWYgKHByZXYgPT09ICdpbmhpYml0b3InICYmIHRoaXMuYnVkZ2V0LmluaGliaXRvciA+PSAwKSB0aGlzLmJ1ZGdldC5pbmhpYml0b3IrKztcblxuICAgIC8vIERlZHVjdCBuZXcga2luZFxuICAgIGlmICh0b29sID09PSAnb2F0JyAmJiB0aGlzLmJ1ZGdldC5vYXQgPiAwKSB0aGlzLmJ1ZGdldC5vYXQtLTtcbiAgICBpZiAodG9vbCA9PT0gJ2hhemFyZCcgJiYgdGhpcy5idWRnZXQuaGF6YXJkID4gMCkgdGhpcy5idWRnZXQuaGF6YXJkLS07XG4gICAgaWYgKHRvb2wgPT09ICdpbmhpYml0b3InICYmIHRoaXMuYnVkZ2V0LmluaGliaXRvciA+IDApIHRoaXMuYnVkZ2V0LmluaGliaXRvci0tO1xuXG4gICAgbm9kZS5raW5kID0gdG9vbDtcbiAgICBub2RlLmNvbG9uaXplZCA9IGZhbHNlO1xuXG4gICAgaWYgKHRvb2wgPT09ICdoYXphcmQnKSB7XG4gICAgICBub2RlLnByZXNlbmNlID0gMDtcbiAgICAgIGZvciAoY29uc3QgbmIgb2YgdGhpcy5hZGpbbm9kZS5pZF0pIHtcbiAgICAgICAgdGhpcy5lZGdlc1tuYi5lZGdlSWR4XS5EID0gMDtcbiAgICAgICAgdGhpcy5lZGdlc1tuYi5lZGdlSWR4XS5RID0gMDtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdvYXQnKSB7XG4gICAgICAvLyBJZiBzbGltZSBtb2xkIGlzIGFscmVhZHkgcHJlc2VudCBoZXJlLCBjb2xvbml6ZSBpbW1lZGlhdGVseSFcbiAgICAgIGlmIChub2RlLnByZXNlbmNlID4gMC4zNSkge1xuICAgICAgICBub2RlLmNvbG9uaXplZCA9IHRydWU7XG4gICAgICB9XG4gICAgICAvLyBJZiBkb3JtYW50LCBmbGFnIHRoYXQgZnJlc2ggbnV0cmllbnRzIHdlcmUgZHJvcHBlZFxuICAgICAgaWYgKHRoaXMucGFyYW1zLmRvcm1hbnQpIHtcbiAgICAgICAgdGhpcy5kb3JtYW50TnV0cmllbnRIaW50ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIC8vIEFsc28gc3RpbXVsYXRlIG5lYXJieSBwcmVzZW5jZSBzbGlnaHRseSB0byBkcmF3IGV4cGxvcmF0aW9uIHRvd2FyZCBmcmVzaCBudXRyaWVudHNcbiAgICAgIGZvciAoY29uc3QgbmIgb2YgdGhpcy5hZGpbbm9kZS5pZF0pIHtcbiAgICAgICAgY29uc3Qgb3RoZXIgPSB0aGlzLm5vZGVzW25iLnRvXTtcbiAgICAgICAgaWYgKG90aGVyLnByZXNlbmNlID4gMC4zKSB7XG4gICAgICAgICAgdGhpcy5lZGdlc1tuYi5lZGdlSWR4XS5EID0gTWF0aC5tYXgodGhpcy5lZGdlc1tuYi5lZGdlSWR4XS5ELCAwLjMyKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0b29sID09PSAnaW5oaWJpdG9yJyB8fCBwcmV2ID09PSAnaW5oaWJpdG9yJykge1xuICAgICAgdGhpcy5yZWNvbXB1dGVDaGVtaWNhbEZpZWxkKCk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgY2hhbmdlZDogdHJ1ZSwga2luZDogdG9vbCB9O1xuICB9XG5cbiAgcHVibGljIHJlY29tcHV0ZUNoZW1pY2FsRmllbGQoKTogdm9pZCB7XG4gICAgY29uc3QgaW5oaWJpdG9yczogR3JpZE5vZGVbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBuLmNoZW0gPSAwO1xuICAgICAgaWYgKG4ua2luZCA9PT0gJ2luaGliaXRvcicpIGluaGliaXRvcnMucHVzaChuKTtcbiAgICB9XG5cbiAgICBjb25zdCBjaGVtUmFkaXVzID0gMC4zMDtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgbGV0IGMgPSAwO1xuICAgICAgZm9yIChjb25zdCBpbmggb2YgaW5oaWJpdG9ycykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChuLnggLSBpbmgueCwgbi55IC0gaW5oLnkpO1xuICAgICAgICBpZiAoZCA8IGNoZW1SYWRpdXMpIHtcbiAgICAgICAgICBjb25zdCBub3JtID0gMSAtIGQgLyBjaGVtUmFkaXVzO1xuICAgICAgICAgIGMgKz0gbm9ybSAqIG5vcm07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG4uY2hlbSA9IGNsYW1wKGMsIDAsIDEuMik7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZWRnZXMpIHtcbiAgICAgIGUuY2hlbUF2ZyA9IDAuNSAqICh0aGlzLm5vZGVzW2UuYV0uY2hlbSArIHRoaXMubm9kZXNbZS5iXS5jaGVtKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0RG9ybWFudChkb3JtYW50OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXJhbXMuZG9ybWFudCA9IGRvcm1hbnQ7XG4gICAgaWYgKCFkb3JtYW50KSB7XG4gICAgICB0aGlzLmRvcm1hbnROdXRyaWVudEhpbnQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKHJlYWxEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBjbGFtcChyZWFsRHQsIDAsIDAuMSk7XG4gICAgdGhpcy5wdWxzZVZpc3VhbFRpbWUgKz0gZHQgKiAodGhpcy5wYXJhbXMuZG9ybWFudCA/IDAuMzUgOiAxLjApO1xuXG4gICAgaWYgKHRoaXMucGFyYW1zLmRvcm1hbnQgfHwgdGhpcy5tZXRyaWNzLndvbiB8fCB0aGlzLm1ldHJpY3MubG9zdCkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNjYWxlZER0ID0gZHQgKiB0aGlzLnBhcmFtcy5zcGVlZDtcbiAgICB0aGlzLnNpbVRpbWUgKz0gc2NhbGVkRHQ7XG4gICAgdGhpcy5tZXRyaWNzLmVsYXBzZWRUaW1lICs9IHNjYWxlZER0O1xuXG4gICAgaWYgKHRoaXMuY29uZmlnLnRpbWVMaW1pdCA+IDApIHtcbiAgICAgIHRoaXMubWV0cmljcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5jb25maWcudGltZUxpbWl0IC0gdGhpcy5tZXRyaWNzLmVsYXBzZWRUaW1lKTtcbiAgICAgIGlmICh0aGlzLm1ldHJpY3MudGltZVJlbWFpbmluZyA8PSAwICYmICF0aGlzLm1ldHJpY3Mud29uKSB7XG4gICAgICAgIHRoaXMubWV0cmljcy5sb3N0ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25UaW1lVXA/Lih0aGlzLm1ldHJpY3MpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRml4ZWQtc3RlcCBQaHlzYXJ1bSBzb2x2ZXIgZm9yIGRldGVybWluaXN0aWMgc3RhYmlsaXR5XG4gICAgY29uc3QgZml4ZWRTdGVwID0gMC4wNTtcbiAgICB0aGlzLnN0ZXBBY2N1bSArPSBzY2FsZWREdDtcbiAgICBsZXQgc3RlcHMgPSAwO1xuICAgIHdoaWxlICh0aGlzLnN0ZXBBY2N1bSA+PSBmaXhlZFN0ZXAgJiYgc3RlcHMgPCA2KSB7XG4gICAgICB0aGlzLnN0ZXBQaHlzYXJ1bShmaXhlZFN0ZXApO1xuICAgICAgdGhpcy5zdGVwQWNjdW0gLT0gZml4ZWRTdGVwO1xuICAgICAgc3RlcHMrKztcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhzY2FsZWREdCk7XG5cbiAgICB0aGlzLm1ldHJpY1RpbWVyICs9IHNjYWxlZER0O1xuICAgIGlmICh0aGlzLm1ldHJpY1RpbWVyID49IDAuMikge1xuICAgICAgdGhpcy51cGRhdGVNZXRyaWNzKHRoaXMubWV0cmljVGltZXIpO1xuICAgICAgdGhpcy5tZXRyaWNUaW1lciA9IDA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUGh5c2FydW0oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5ub2RlcztcbiAgICBjb25zdCBlZGdlcyA9IHRoaXMuZWRnZXM7XG4gICAgY29uc3QgbkNvdW50ID0gbm9kZXMubGVuZ3RoO1xuXG4gICAgLy8gMS4gUHJvdG9wbGFzbWljIEV4cGxvcmF0aW9uIEZyb250IChleHBhbmRzIGV2ZXJ5d2hlcmUgZmlyc3QhKVxuICAgIGNvbnN0IG5leHRQcmVzZW5jZSA9IG5ldyBGbG9hdDMyQXJyYXkobkNvdW50KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG5Db3VudDsgaSsrKSB7XG4gICAgICBuZXh0UHJlc2VuY2VbaV0gPSBub2Rlc1tpXS5wcmVzZW5jZTtcbiAgICB9XG5cbiAgICBjb25zdCBhbGxUYXJnZXRzQ29sb25pemVkID0gdGhpcy5hcmVBbGxUYXJnZXRzQ29sb25pemVkKCk7XG4gICAgLy8gRXhwbG9yZSBicmlza2x5IHVudGlsIGFsbCB0YXJnZXRzIGFyZSBmb3VuZDsgZ2VudGx5IGV4cGxvcmUgbmVhciBmcmVzaCBvYXRzIGFmdGVyd2FyZFxuICAgIGNvbnN0IGV4cGFuZFJhdGUgPSBhbGxUYXJnZXRzQ29sb25pemVkID8gMC40NSA6IDIuMzU7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG5Db3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBuaSA9IG5vZGVzW2ldO1xuICAgICAgaWYgKG5pLmtpbmQgPT09ICdoYXphcmQnIHx8IG5pLnByZXNlbmNlIDwgMC4yMikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IG5laWdoYm9ycyA9IHRoaXMuYWRqW2ldO1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCBuZWlnaGJvcnMubGVuZ3RoOyBrKyspIHtcbiAgICAgICAgY29uc3QgeyB0bywgZWRnZUlkeCB9ID0gbmVpZ2hib3JzW2tdO1xuICAgICAgICBjb25zdCBuaiA9IG5vZGVzW3RvXTtcbiAgICAgICAgaWYgKG5qLmtpbmQgPT09ICdoYXphcmQnKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBlID0gZWRnZXNbZWRnZUlkeF07XG4gICAgICAgIC8vIEJpdHRlciBpbmhpYml0b3JzIHN0cm9uZ2x5IHNsb3cgZXhwYW5zaW9uIGFuZCByZXBlbCB0aGUgZnJvbnRcbiAgICAgICAgY29uc3QgY2hlbURldGVyID0gMSAvICgxICsgNC41ICogbmouY2hlbSk7XG4gICAgICAgIC8vIFNsaWdodGx5IGZhc3RlciBhdHRyYWN0aW9uIGludG8gb2F0IGZsYWtlc1xuICAgICAgICBjb25zdCBvYXRCb29zdCA9IG5qLmtpbmQgPT09ICdvYXQnID8gMS44IDogMS4wO1xuXG4gICAgICAgIGlmIChuai5wcmVzZW5jZSA8IG5pLnByZXNlbmNlKSB7XG4gICAgICAgICAgY29uc3QgZ2FpbiA9IGV4cGFuZFJhdGUgKiBjaGVtRGV0ZXIgKiBvYXRCb29zdCAqIGR0ICogKG5pLnByZXNlbmNlIC0gbmoucHJlc2VuY2UgKyAwLjI1KTtcbiAgICAgICAgICBjb25zdCB1cGRhdGVkID0gY2xhbXAobmoucHJlc2VuY2UgKyBnYWluLCAwLCAxKTtcbiAgICAgICAgICBpZiAodXBkYXRlZCA+IG5leHRQcmVzZW5jZVt0b10pIHtcbiAgICAgICAgICAgIG5leHRQcmVzZW5jZVt0b10gPSB1cGRhdGVkO1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBTZWVkIG5ldyBleHBsb3JhdG9yeSB2ZWlucyBhcyB0aGUgeWVsbG93IHByb3RvcGxhc21pYyBmYW4gYWR2YW5jZXNcbiAgICAgICAgICBpZiAobmoucHJlc2VuY2UgPCAwLjY1ICYmIGUuRCA8IDAuMzAgJiYgbmouY2hlbSA8IDAuNTUpIHtcbiAgICAgICAgICAgIGUuRCA9IE1hdGgubWluKDAuMzIsIGUuRCArIDAuOSAqIGNoZW1EZXRlciAqIGR0KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG5Db3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBuaSA9IG5vZGVzW2ldO1xuICAgICAgbmkucHJlc2VuY2UgPSBuZXh0UHJlc2VuY2VbaV07XG4gICAgICBpZiAobmkua2luZCA9PT0gJ29hdCcgJiYgIW5pLmNvbG9uaXplZCAmJiBuaS5wcmVzZW5jZSA+PSAwLjQyKSB7XG4gICAgICAgIG5pLmNvbG9uaXplZCA9IHRydWU7XG4gICAgICAgIG5pLnByZXNlbmNlID0gMS4wO1xuICAgICAgICAvLyBCb29zdCBpbW1lZGlhdGUgZWRnZXMgYXJvdW5kIG5ld2x5IGNvbG9uaXplZCBvYXQgZmxha2VcbiAgICAgICAgZm9yIChjb25zdCBuYiBvZiB0aGlzLmFkaltpXSkge1xuICAgICAgICAgIGlmIChub2Rlc1tuYi50b10ua2luZCAhPT0gJ2hhemFyZCcpIHtcbiAgICAgICAgICAgIGVkZ2VzW25iLmVkZ2VJZHhdLkQgPSBNYXRoLm1heChlZGdlc1tuYi5lZGdlSWR4XS5ELCAwLjQ1KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Db2xvbml6ZT8uKG5pKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDb2xsZWN0IGNvbG9uaXplZCBvYXQgZmxha2VzIGZvciBLaXJjaGhvZmYgbnV0cmllbnQgdHJhbnNwb3J0XG4gICAgY29uc3QgY29sb25pemVkT2F0czogbnVtYmVyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG5Db3VudDsgaSsrKSB7XG4gICAgICBpZiAobm9kZXNbaV0ua2luZCA9PT0gJ29hdCcgJiYgbm9kZXNbaV0uY29sb25pemVkKSB7XG4gICAgICAgIGNvbG9uaXplZE9hdHMucHVzaChpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoY29sb25pemVkT2F0cy5sZW5ndGggPCAyKSB7XG4gICAgICAvLyBQdXJlIGV4cGxvcmF0aW9uIHBoYXNlOiBnZW50bGUgZGVjYXkgb25seSBvbiBiaXR0ZXIgem9uZXNcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZWRnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgZSA9IGVkZ2VzW2ldO1xuICAgICAgICBpZiAoZS5jaGVtQXZnID4gMC4xNSAmJiBlLkQgPiAwKSB7XG4gICAgICAgICAgZS5EID0gTWF0aC5tYXgoMCwgZS5EIC0gZHQgKiB0aGlzLnBhcmFtcy5kZWNheSAqIGUuY2hlbUF2ZyAqIDEuNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAzLiBLaXJjaGhvZmYgUHJlc3N1cmUgU29sdmVyIChUZXJvIGV0IGFsLiAyMDEwKVxuICAgIC8vIEN5Y2xlIHNvdXJjZSBhbW9uZyBjb2xvbml6ZWQgb2F0IGZsYWtlcyBzbyBldmVyeSBjaXR5IHBhaXIgZXhjaGFuZ2VzIG51dHJpZW50c1xuICAgIGNvbnN0IHNvdXJjZU5vZGUgPSBjb2xvbml6ZWRPYXRzW3RoaXMuc291cmNlQ3ljbGVJZHggJSBjb2xvbml6ZWRPYXRzLmxlbmd0aF07XG4gICAgdGhpcy5zb3VyY2VDeWNsZUlkeCsrO1xuXG4gICAgY29uc3QgSTAgPSAxLjE1ICsgMC4xNSAqIGNvbG9uaXplZE9hdHMubGVuZ3RoO1xuICAgIGNvbnN0IHNpbmtTaGFyZSA9IC1JMCAvIChjb2xvbml6ZWRPYXRzLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IGluamVjdGlvbiA9IG5ldyBGbG9hdDMyQXJyYXkobkNvdW50KTtcbiAgICBmb3IgKGxldCBrID0gMDsgayA8IGNvbG9uaXplZE9hdHMubGVuZ3RoOyBrKyspIHtcbiAgICAgIGNvbnN0IGlkeCA9IGNvbG9uaXplZE9hdHNba107XG4gICAgICBpbmplY3Rpb25baWR4XSA9IGlkeCA9PT0gc291cmNlTm9kZSA/IEkwIDogc2lua1NoYXJlO1xuICAgIH1cblxuICAgIC8vIFByZWNvbXB1dGUgZWZmZWN0aXZlIGVkZ2UgY29uZHVjdGFuY2VzIENfaWogPSBEX2lqIC8gTF9lZmZcbiAgICBjb25zdCBjb25kID0gbmV3IEZsb2F0MzJBcnJheShlZGdlcy5sZW5ndGgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZWRnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSBlZGdlc1tpXTtcbiAgICAgIGlmIChlLkQgPD0gMWUtNCkge1xuICAgICAgICBjb25kW2ldID0gMDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGxFZmYgPSBlLmJhc2VMZW4gKiAoMSArIDUuNSAqIGUuY2hlbUF2Zyk7XG4gICAgICAgIGNvbmRbaV0gPSBlLkQgLyBsRWZmO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuY2hvciBvbmUgc2luayBub2RlIHByZXNzdXJlIHRvIDAgZm9yIG51bWVyaWNhbCByZWZlcmVuY2VcbiAgICBjb25zdCByZWZOb2RlID0gY29sb25pemVkT2F0c1swXSA9PT0gc291cmNlTm9kZSA/IGNvbG9uaXplZE9hdHNbMV0gOiBjb2xvbml6ZWRPYXRzWzBdO1xuICAgIG5vZGVzW3JlZk5vZGVdLnByZXNzdXJlID0gMDtcblxuICAgIC8vIDIyIFNPUiBHYXVzcy1TZWlkZWwgaXRlcmF0aW9ucyAod2FybS1zdGFydGVkKVxuICAgIGNvbnN0IG9tZWdhID0gMS4zMjtcbiAgICBmb3IgKGxldCBpdGVyID0gMDsgaXRlciA8IDIyOyBpdGVyKyspIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbkNvdW50OyBpKyspIHtcbiAgICAgICAgaWYgKGkgPT09IHJlZk5vZGUgfHwgbm9kZXNbaV0ua2luZCA9PT0gJ2hhemFyZCcpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBuZWlnaGJvcnMgPSB0aGlzLmFkaltpXTtcbiAgICAgICAgbGV0IHN1bUMgPSAwO1xuICAgICAgICBsZXQgc3VtQ1AgPSAwO1xuICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IG5laWdoYm9ycy5sZW5ndGg7IGsrKykge1xuICAgICAgICAgIGNvbnN0IG5iID0gbmVpZ2hib3JzW2tdO1xuICAgICAgICAgIGNvbnN0IGMgPSBjb25kW25iLmVkZ2VJZHhdO1xuICAgICAgICAgIGlmIChjID4gMCkge1xuICAgICAgICAgICAgc3VtQyArPSBjO1xuICAgICAgICAgICAgc3VtQ1AgKz0gYyAqIG5vZGVzW25iLnRvXS5wcmVzc3VyZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHN1bUMgPiAxZS02KSB7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0UCA9IChzdW1DUCArIGluamVjdGlvbltpXSkgLyBzdW1DO1xuICAgICAgICAgIG5vZGVzW2ldLnByZXNzdXJlID0gbm9kZXNbaV0ucHJlc3N1cmUgKyBvbWVnYSAqICh0YXJnZXRQIC0gbm9kZXNbaV0ucHJlc3N1cmUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG5vZGVzW2ldLnByZXNzdXJlICo9IDAuODU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBGbHV4IENhbGN1bGF0aW9uICYgVHViZSBSZWluZm9yY2VtZW50IC8gRGVhZC1FbmQgUHJ1bmluZ1xuICAgIGNvbnN0IGFscGhhID0gdGhpcy5wYXJhbXMucmVpbmZvcmNlbWVudDtcbiAgICBjb25zdCBtdSA9IHRoaXMucGFyYW1zLmRlY2F5O1xuICAgIGNvbnN0IGdhbW1hID0gMS40NTtcbiAgICBjb25zdCBmbHV4R2FpbiA9IDQuNjtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZWRnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSBlZGdlc1tpXTtcbiAgICAgIGNvbnN0IGMgPSBjb25kW2ldO1xuICAgICAgaWYgKGMgPD0gMCkge1xuICAgICAgICBlLlEgPSAwO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGRwID0gbm9kZXNbZS5hXS5wcmVzc3VyZSAtIG5vZGVzW2UuYl0ucHJlc3N1cmU7XG4gICAgICBjb25zdCBmbHV4ID0gYyAqIE1hdGguYWJzKGRwKTtcbiAgICAgIGUuUSA9IGZsdXg7XG4gICAgICBlLmRpciA9IGRwID49IDAgPyAxIDogLTE7XG5cbiAgICAgIGNvbnN0IHFTY2FsZWQgPSBmbHV4ICogZmx1eEdhaW47XG4gICAgICBjb25zdCBxUG93ID0gTWF0aC5wb3cocVNjYWxlZCwgZ2FtbWEpO1xuICAgICAgY29uc3QgcmVpbmZvcmNlID0gYWxwaGEgKiAocVBvdyAvICgxICsgcVBvdykpO1xuXG4gICAgICAvLyBCaXR0ZXIgaW5oaWJpdG9ycyBhY2NlbGVyYXRlIGxvY2FsIHBydW5pbmcsIGZvcmNpbmcgY2xlYW4gZGV0b3Vyc1xuICAgICAgY29uc3QgbG9jYWxEZWNheSA9IG11ICogKDEgKyAyLjggKiBlLmNoZW1BdmcpO1xuXG4gICAgICAvLyBXaGlsZSBzdGlsbCBzZWFyY2hpbmcgZm9yIHVucmVhY2hlZCB0YXJnZXRzLCBzb2Z0ZW4gcHJ1bmluZyBzbGlnaHRseSBzbyBleHBsb3JhdGlvbiBpc24ndCBjaG9rZWRcbiAgICAgIGNvbnN0IGV4cGxvcmVHcmFjZSA9IGFsbFRhcmdldHNDb2xvbml6ZWQgPyAxLjAgOiAwLjQyO1xuXG4gICAgICBlLkQgKz0gZHQgKiAocmVpbmZvcmNlIC0gbG9jYWxEZWNheSAqIGV4cGxvcmVHcmFjZSAqIGUuRCk7XG5cbiAgICAgIGlmIChlLkQgPCAwLjAxNikge1xuICAgICAgICBlLkQgPSAwO1xuICAgICAgICBlLlEgPSAwO1xuICAgICAgfSBlbHNlIGlmIChlLkQgPiBNQVhfRCkge1xuICAgICAgICBlLkQgPSBNQVhfRDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZXRyYWN0IG5vZGUgcHJlc2VuY2UgZ2VudGx5IHdoZXJlIGFsbCBpbmNpZGVudCBlZGdlcyBoYXZlIHBydW5lZCBhd2F5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbmkgPSBub2Rlc1tpXTtcbiAgICAgIGlmIChuaS5raW5kID09PSAnb2F0JyAmJiBuaS5jb2xvbml6ZWQpIGNvbnRpbnVlO1xuICAgICAgbGV0IG1heEQgPSAwO1xuICAgICAgZm9yIChjb25zdCBuYiBvZiB0aGlzLmFkaltpXSkge1xuICAgICAgICBpZiAoZWRnZXNbbmIuZWRnZUlkeF0uRCA+IG1heEQpIG1heEQgPSBlZGdlc1tuYi5lZGdlSWR4XS5EO1xuICAgICAgfVxuICAgICAgaWYgKG1heEQgPCAwLjAzKSB7XG4gICAgICAgIG5pLnByZXNlbmNlID0gTWF0aC5tYXgoMCwgbmkucHJlc2VuY2UgLSBkdCAqIDAuNik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEJ1aWxkIGxpc3Qgb2YgaGlnaC1mbG93IGVkZ2VzIGZvciBjeXRvcGxhc21pYyBzaHV0dGxlIHN0cmVhbWluZ1xuICAgIGNvbnN0IGFjdGl2ZUVkZ2VzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5lZGdlcy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuZWRnZXNbaV0uRCA+PSAwLjE0ICYmIHRoaXMuZWRnZXNbaV0uUSA+PSAwLjAyKSB7XG4gICAgICAgIGFjdGl2ZUVkZ2VzLnB1c2goaSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGFjdGl2ZUVkZ2VzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSBwLmVkZ2VJZHggPSAtMTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGlmIChwLmVkZ2VJZHggPCAwIHx8IHRoaXMuZWRnZXNbcC5lZGdlSWR4XS5EIDwgMC4xMikge1xuICAgICAgICBwLmVkZ2VJZHggPSBhY3RpdmVFZGdlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhY3RpdmVFZGdlcy5sZW5ndGgpXTtcbiAgICAgICAgcC50ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGUgPSB0aGlzLmVkZ2VzW3AuZWRnZUlkeF07XG4gICAgICBjb25zdCBmbG93U3BlZWQgPSBjbGFtcCgwLjQ1ICsgZS5RICogMy41LCAwLjQ1LCAyLjgpO1xuICAgICAgcC50ICs9IGR0ICogcC5zcGVlZCAqIGZsb3dTcGVlZCAqIGUuZGlyO1xuICAgICAgaWYgKHAudCA+IDEgfHwgcC50IDwgMCkge1xuICAgICAgICAvLyBIb3AgdG8gYSBjb25uZWN0ZWQgYWN0aXZlIGVkZ2UgYXQgdGhlIGRlc3RpbmF0aW9uIG5vZGUgaWYgYXZhaWxhYmxlXG4gICAgICAgIGNvbnN0IGFycml2ZWROb2RlID0gcC50ID4gMSA/IGUuYiA6IGUuYTtcbiAgICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMuYWRqW2Fycml2ZWROb2RlXS5maWx0ZXIoXG4gICAgICAgICAgKG5iKSA9PiBuYi5lZGdlSWR4ICE9PSBwLmVkZ2VJZHggJiYgdGhpcy5lZGdlc1tuYi5lZGdlSWR4XS5EID49IDAuMTQsXG4gICAgICAgICk7XG4gICAgICAgIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICBjb25zdCBwaWNrID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgICAgIHAuZWRnZUlkeCA9IHBpY2suZWRnZUlkeDtcbiAgICAgICAgICBwLnQgPSB0aGlzLmVkZ2VzW3BpY2suZWRnZUlkeF0uYSA9PT0gYXJyaXZlZE5vZGUgPyAwLjAyIDogMC45ODtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwLmVkZ2VJZHggPSBhY3RpdmVFZGdlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhY3RpdmVFZGdlcy5sZW5ndGgpXTtcbiAgICAgICAgICBwLnQgPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb3VudFRvdGFsVGFyZ2V0cygpOiBudW1iZXIge1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIGlmIChuLmlzVGFyZ2V0KSB0b3RhbCsrO1xuICAgIHJldHVybiB0b3RhbDtcbiAgfVxuXG4gIHByaXZhdGUgY291bnRTZWVkVGFyZ2V0cygpOiBudW1iZXIge1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIGlmIChuLmlzVGFyZ2V0ICYmIG4uaXNTZWVkKSBjb3VudCsrO1xuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHByaXZhdGUgYXJlQWxsVGFyZ2V0c0NvbG9uaXplZCgpOiBib29sZWFuIHtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKG4uaXNUYXJnZXQgJiYgIW4uY29sb25pemVkKSByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgLyoqXG4gICAqIENvbXB1dGVzIGFuIG9ic3RhY2xlLWF3YXJlIE1TVCBsZW5ndGggYWNyb3NzIGFsbCB0YXJnZXQgb2F0LWZsYWtlIGNpdGllc1xuICAgKiBzbyBlZmZpY2llbmN5IGNvbXBhcmVzIHRoZSBzbGltZSBtb2xkJ3MgbmV0d29yayBhZ2FpbnN0IGFuIG9wdGltYWwgcmFpbCBsYXlvdXQuXG4gICAqL1xuICBwcml2YXRlIGNvbXB1dGVPcHRpbWFsVGFyZ2V0TGVuZ3RoKCk6IG51bWJlciB7XG4gICAgY29uc3QgdGFyZ2V0czogbnVtYmVyW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKG4uaXNUYXJnZXQpIHRhcmdldHMucHVzaChuLmlkKTtcbiAgICB9XG4gICAgaWYgKHRhcmdldHMubGVuZ3RoIDwgMikgcmV0dXJuIDEuMDtcblxuICAgIC8vIFBhaXJ3aXNlIHNob3J0ZXN0LXBhdGggZGlzdGFuY2VzIGF2b2lkaW5nIGZpeGVkIGhhemFyZHMgKERpamtzdHJhKVxuICAgIGNvbnN0IGsgPSB0YXJnZXRzLmxlbmd0aDtcbiAgICBjb25zdCBkaXN0TWF0OiBudW1iZXJbXVtdID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogayB9LCAoKSA9PiBuZXcgQXJyYXkoaykuZmlsbChJbmZpbml0eSkpO1xuXG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCBrOyBzKyspIHtcbiAgICAgIGNvbnN0IHN0YXJ0SWQgPSB0YXJnZXRzW3NdO1xuICAgICAgY29uc3QgZGlzdCA9IG5ldyBGbG9hdDMyQXJyYXkodGhpcy5ub2Rlcy5sZW5ndGgpLmZpbGwoSW5maW5pdHkpO1xuICAgICAgY29uc3QgdmlzaXRlZCA9IG5ldyBVaW50OEFycmF5KHRoaXMubm9kZXMubGVuZ3RoKTtcbiAgICAgIGRpc3Rbc3RhcnRJZF0gPSAwO1xuXG4gICAgICBmb3IgKGxldCBzdGVwID0gMDsgc3RlcCA8IHRoaXMubm9kZXMubGVuZ3RoOyBzdGVwKyspIHtcbiAgICAgICAgbGV0IHUgPSAtMTtcbiAgICAgICAgbGV0IGJlc3QgPSBJbmZpbml0eTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm5vZGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCF2aXNpdGVkW2ldICYmIGRpc3RbaV0gPCBiZXN0KSB7XG4gICAgICAgICAgICBiZXN0ID0gZGlzdFtpXTtcbiAgICAgICAgICAgIHUgPSBpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAodSA9PT0gLTEgfHwgYmVzdCA9PT0gSW5maW5pdHkpIGJyZWFrO1xuICAgICAgICB2aXNpdGVkW3VdID0gMTtcbiAgICAgICAgZm9yIChjb25zdCBuYiBvZiB0aGlzLmFkalt1XSkge1xuICAgICAgICAgIGlmICh0aGlzLm5vZGVzW25iLnRvXS5raW5kID09PSAnaGF6YXJkJykgY29udGludWU7XG4gICAgICAgICAgY29uc3QgbmQgPSBiZXN0ICsgdGhpcy5lZGdlc1tuYi5lZGdlSWR4XS5iYXNlTGVuO1xuICAgICAgICAgIGlmIChuZCA8IGRpc3RbbmIudG9dKSBkaXN0W25iLnRvXSA9IG5kO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGZvciAobGV0IHQgPSAwOyB0IDwgazsgdCsrKSB7XG4gICAgICAgIGRpc3RNYXRbc11bdF0gPSBkaXN0W3RhcmdldHNbdF1dO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFByaW0ncyBNU1RcbiAgICBjb25zdCBpbk1zdCA9IG5ldyBVaW50OEFycmF5KGspO1xuICAgIGNvbnN0IG1pbkVkZ2UgPSBuZXcgRmxvYXQzMkFycmF5KGspLmZpbGwoSW5maW5pdHkpO1xuICAgIG1pbkVkZ2VbMF0gPSAwO1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChsZXQgaXRlciA9IDA7IGl0ZXIgPCBrOyBpdGVyKyspIHtcbiAgICAgIGxldCB1ID0gLTE7XG4gICAgICBsZXQgYmVzdCA9IEluZmluaXR5O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBrOyBpKyspIHtcbiAgICAgICAgaWYgKCFpbk1zdFtpXSAmJiBtaW5FZGdlW2ldIDwgYmVzdCkge1xuICAgICAgICAgIGJlc3QgPSBtaW5FZGdlW2ldO1xuICAgICAgICAgIHUgPSBpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodSA9PT0gLTEgfHwgYmVzdCA9PT0gSW5maW5pdHkpIGJyZWFrO1xuICAgICAgaW5Nc3RbdV0gPSAxO1xuICAgICAgdG90YWwgKz0gYmVzdDtcbiAgICAgIGZvciAobGV0IHYgPSAwOyB2IDwgazsgdisrKSB7XG4gICAgICAgIGlmICghaW5Nc3Rbdl0gJiYgZGlzdE1hdFt1XVt2XSA8IG1pbkVkZ2Vbdl0pIHtcbiAgICAgICAgICBtaW5FZGdlW3ZdID0gZGlzdE1hdFt1XVt2XTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gTWF0aC5tYXgoMC41LCB0b3RhbCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1ldHJpY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEJGUyBmcm9tIHNlZWQgbm9kZShzKSBvdmVyIGFjdGl2ZSB2ZWlucyAoRCA+PSBBQ1RJVkVfRURHRV9EKVxuICAgIGNvbnN0IHZpc2l0ZWQgPSBuZXcgVWludDhBcnJheSh0aGlzLm5vZGVzLmxlbmd0aCk7XG4gICAgY29uc3QgcXVldWU6IG51bWJlcltdID0gW107XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGlmIChuLmlzU2VlZCkge1xuICAgICAgICB2aXNpdGVkW24uaWRdID0gMTtcbiAgICAgICAgcXVldWUucHVzaChuLmlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgaGVhZCA9IDA7XG4gICAgd2hpbGUgKGhlYWQgPCBxdWV1ZS5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHUgPSBxdWV1ZVtoZWFkKytdO1xuICAgICAgZm9yIChjb25zdCBuYiBvZiB0aGlzLmFkalt1XSkge1xuICAgICAgICBpZiAoIXZpc2l0ZWRbbmIudG9dICYmIHRoaXMuZWRnZXNbbmIuZWRnZUlkeF0uRCA+PSBBQ1RJVkVfRURHRV9EKSB7XG4gICAgICAgICAgdmlzaXRlZFtuYi50b10gPSAxO1xuICAgICAgICAgIHF1ZXVlLnB1c2gobmIudG8pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IGNvbm5lY3RlZFRhcmdldHMgPSAwO1xuICAgIGxldCB0b3RhbFRhcmdldHMgPSAwO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBpZiAobi5pc1RhcmdldCkge1xuICAgICAgICB0b3RhbFRhcmdldHMrKztcbiAgICAgICAgaWYgKHZpc2l0ZWRbbi5pZF0pIGNvbm5lY3RlZFRhcmdldHMrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNZWFzdXJlIHRvdGFsIGFjdGl2ZSB0dWJlIGxlbmd0aCBhbmQgYXZlcmFnZSBoaWdod2F5IHN0cmVuZ3RoXG4gICAgbGV0IGFjdGl2ZUxlbiA9IDA7XG4gICAgbGV0IHN0cm9uZ0NvdW50ID0gMDtcbiAgICBsZXQgZFN1bSA9IDA7XG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZWRnZXMpIHtcbiAgICAgIGlmIChlLkQgPj0gQUNUSVZFX0VER0VfRCkge1xuICAgICAgICBhY3RpdmVMZW4gKz0gZS5iYXNlTGVuO1xuICAgICAgICBkU3VtICs9IGUuRDtcbiAgICAgICAgaWYgKGUuRCA+PSAwLjQ1KSBzdHJvbmdDb3VudCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG9wdExlbiA9IHRoaXMubWV0cmljcy5vcHRpbWFsTGVuZ3RoO1xuICAgIC8vIElkZWFsIHNsaW1lLW1vbGQgbmV0d29yayBoYXMgbGVuZ3RoIH4xLjF4IC0gMS4zNXggTVNUIChpbmNsdWRlcyBzbGlnaHQgZmF1bHQtdG9sZXJhbnQgbG9vcHMpXG4gICAgY29uc3QgbGVuZ3RoUmF0aW8gPSBhY3RpdmVMZW4gPiAwLjAxID8gYWN0aXZlTGVuIC8gKG9wdExlbiAqIDEuMTgpIDogOTk7XG4gICAgLy8gRWZmaWNpZW5jeSByaXNlcyBzaGFycGx5IGFzIGRlYWQtZW5kIHNwcmF3bCBwcnVuZXMgZG93biB0b3dhcmQgdGhlIG9wdGltYWwgYmFja2JvbmVcbiAgICBjb25zdCByYXdFZmYgPVxuICAgICAgYWN0aXZlTGVuIDwgb3B0TGVuICogMC40NVxuICAgICAgICA/IDBcbiAgICAgICAgOiBjbGFtcCgxMDAgLyBNYXRoLm1heCgxLCBNYXRoLnBvdyhsZW5ndGhSYXRpbywgMC43MikpLCAwLCAxMDApO1xuXG4gICAgY29uc3QgY29ubkZyYWMgPSB0b3RhbFRhcmdldHMgPiAwID8gY29ubmVjdGVkVGFyZ2V0cyAvIHRvdGFsVGFyZ2V0cyA6IDE7XG4gICAgY29uc3QgYXZnU3RyZW5ndGggPSBzdHJvbmdDb3VudCA+IDAgPyBjbGFtcCgoZFN1bSAvIE1hdGgubWF4KDEsIHN0cm9uZ0NvdW50KSkgLyAxLjE1LCAwLCAxKSA6IDA7XG5cbiAgICAvLyBDb21iaW5lZCBUcmFuc2l0IEZsb3cgU2NvcmUgKDAuLjEwMClcbiAgICBjb25zdCBmbG93U2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgICAgY2xhbXAoY29ubkZyYWMgKiA0OCArIHJhd0VmZiAqIDAuNDAgKiBjb25uRnJhYyArIGF2Z1N0cmVuZ3RoICogMTIgKiBjb25uRnJhYywgMCwgMTAwKSxcbiAgICApO1xuXG4gICAgdGhpcy5tZXRyaWNzLmNvbm5lY3RlZFRhcmdldHMgPSBjb25uZWN0ZWRUYXJnZXRzO1xuICAgIHRoaXMubWV0cmljcy50b3RhbFRhcmdldHMgPSB0b3RhbFRhcmdldHM7XG4gICAgdGhpcy5tZXRyaWNzLmFjdGl2ZUxlbmd0aCA9IGFjdGl2ZUxlbjtcbiAgICB0aGlzLm1ldHJpY3MuZWZmaWNpZW5jeSA9IE1hdGgucm91bmQocmF3RWZmKTtcbiAgICB0aGlzLm1ldHJpY3MuZmxvd1Njb3JlID0gZmxvd1Njb3JlO1xuXG4gICAgLy8gQ2hlY2sgVmljdG9yeSBpbiBjaGFsbGVuZ2UgbW9kZXNcbiAgICBpZiAodGhpcy5jb25maWcudGFyZ2V0U2NvcmUgPiAwICYmICF0aGlzLm1ldHJpY3Mud29uICYmICF0aGlzLm1ldHJpY3MubG9zdCkge1xuICAgICAgaWYgKGNvbm5lY3RlZFRhcmdldHMgPT09IHRvdGFsVGFyZ2V0cyAmJiBmbG93U2NvcmUgPj0gdGhpcy5jb25maWcudGFyZ2V0U2NvcmUpIHtcbiAgICAgICAgdGhpcy5tZXRyaWNzLnZpY3RvcnlIb2xkICs9IGR0O1xuICAgICAgICBpZiAodGhpcy5tZXRyaWNzLnZpY3RvcnlIb2xkID49IDEuMCkge1xuICAgICAgICAgIHRoaXMubWV0cmljcy53b24gPSB0cnVlO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVmljdG9yeT8uKHRoaXMubWV0cmljcyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubWV0cmljcy52aWN0b3J5SG9sZCA9IE1hdGgubWF4KDAsIHRoaXMubWV0cmljcy52aWN0b3J5SG9sZCAtIGR0ICogMC41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCaW9BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgUGV0cmlSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHsgUGh5c2FydW1TaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgR2FtZU1vZGUsIFNjcmVlblN0YXRlLCBTaW1NZXRyaWNzLCBUb29sVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jbGFzcyBTbGltZU1vbGRBcHAge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IFBldHJpUmVuZGVyZXI7XG4gIHByaXZhdGUgc2ltOiBQaHlzYXJ1bVNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IEJpb0F1ZGlvO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgYWN0aXZlVG9vbDogVG9vbFR5cGUgPSAnb2F0JztcbiAgcHJpdmF0ZSBzZWxlY3RlZFRpdGxlTW9kZTogR2FtZU1vZGUgPSAndG9reW8nO1xuICBwcml2YXRlIGhvdmVyTm9ybTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgaW5zaWRlOiBib29sZWFuIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdERyYWdOb2RlSWQgPSAtMTtcbiAgcHJpdmF0ZSBsYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHJlc3VsdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc3RhdENpdGllcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWNpdGllcycpITtcbiAgcHJpdmF0ZSBzdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgcHJpdmF0ZSBzdGF0VGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdGFyZ2V0JykhO1xuICBwcml2YXRlIHN0YXRUaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdGltZScpITtcbiAgcHJpdmF0ZSBtZXRyaWNUYXJnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0cmljLXRhcmdldCcpITtcbiAgcHJpdmF0ZSBtZXRyaWNUaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldHJpYy10aW1lJykhO1xuICBwcml2YXRlIGNvdW50T2F0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvdW50LW9hdCcpITtcbiAgcHJpdmF0ZSBjb3VudEhhemFyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3VudC1oYXphcmQnKSE7XG4gIHByaXZhdGUgY291bnRJbmhpYml0b3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY291bnQtaW5oaWJpdG9yJykhO1xuICBwcml2YXRlIGhpbnRUb29sTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXRvb2wtbmFtZScpITtcbiAgcHJpdmF0ZSBidG5Eb3JtYW5jeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZG9ybWFuY3knKSE7XG4gIHByaXZhdGUgZG9ybWFuY3lMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3JtYW5jeS1sYWJlbCcpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIHNsaWRlclJlaW5mb3JjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItcmVpbmZvcmNlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJEZWNheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItZGVjYXknKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbFJlaW5mb3JjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcmVpbmZvcmNlJykhO1xuICBwcml2YXRlIHZhbERlY2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kZWNheScpITtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQmlvQXVkaW8oKTtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFBldHJpUmVuZGVyZXIodGhpcy5jYW52YXMpO1xuICAgIHRoaXMuc2ltID0gbmV3IFBoeXNhcnVtU2ltdWxhdGlvbih7XG4gICAgICBvbkNvbG9uaXplOiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLmF1ZGlvLnBsYXlDb2xvbml6ZSgpO1xuICAgICAgfSxcbiAgICAgIG9uVmljdG9yeTogKG1ldHJpY3MpID0+IHRoaXMuaGFuZGxlUmVzdWx0KHRydWUsIG1ldHJpY3MpLFxuICAgICAgb25UaW1lVXA6IChtZXRyaWNzKSA9PiB0aGlzLmhhbmRsZVJlc3VsdChmYWxzZSwgbWV0cmljcyksXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRVSSgpO1xuICAgIHRoaXMuYmluZENhbnZhc0lucHV0KCk7XG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICAgIHRoaXMucmVnaXN0ZXJEZWJ1Z0hhbmRsZSgpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFVJKCk6IHZvaWQge1xuICAgIC8vIFRpdGxlIHNjcmVlbiBtb2RlIHBpY2tlclxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudGl0bGUtbW9kZS1waWNrJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgY29uc3QgcGljayA9IGJ0bi5kYXRhc2V0LnBpY2sgYXMgR2FtZU1vZGU7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUaXRsZU1vZGUgPSBwaWNrO1xuICAgICAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcudGl0bGUtbW9kZS1waWNrJykuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZCcpKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICAgIHRoaXMuc2ltLmxvYWRMZXZlbChwaWNrKTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gU3RhcnQgQ3VsdHVyZSBidXR0b25cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUodGhpcy5zZWxlY3RlZFRpdGxlTW9kZSk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3AgbW9kZSBzd2l0Y2hlclxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9kZS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBjb25zdCBtb2RlID0gYnRuLmRhdGFzZXQubW9kZSBhcyBHYW1lTW9kZTtcbiAgICAgICAgdGhpcy5zZXRNb2RlKG1vZGUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBUb29sIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRvb2wtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zZXRUb29sKGJ0bi5kYXRhc2V0LnRvb2wgYXMgVG9vbFR5cGUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgdGhpcy5zbGlkZXJSZWluZm9yY2UuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2ID0gcGFyc2VGbG9hdCh0aGlzLnNsaWRlclJlaW5mb3JjZS52YWx1ZSk7XG4gICAgICB0aGlzLnNpbS5wYXJhbXMucmVpbmZvcmNlbWVudCA9IHY7XG4gICAgICB0aGlzLnZhbFJlaW5mb3JjZS50ZXh0Q29udGVudCA9IHYudG9GaXhlZCgyKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyRGVjYXkuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2ID0gcGFyc2VGbG9hdCh0aGlzLnNsaWRlckRlY2F5LnZhbHVlKTtcbiAgICAgIHRoaXMuc2ltLnBhcmFtcy5kZWNheSA9IHY7XG4gICAgICB0aGlzLnZhbERlY2F5LnRleHRDb250ZW50ID0gdi50b0ZpeGVkKDIpO1xuICAgIH0pO1xuXG4gICAgLy8gU3BlZWQgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc3BlZWQtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgY29uc3Qgc3BkID0gcGFyc2VGbG9hdChidG4uZGF0YXNldC5zcGVlZCB8fCAnMScpO1xuICAgICAgICB0aGlzLnNpbS5wYXJhbXMuc3BlZWQgPSBzcGQ7XG4gICAgICAgIGlmICh0aGlzLnNpbS5wYXJhbXMuZG9ybWFudCkge1xuICAgICAgICAgIHRoaXMuc2ltLnNldERvcm1hbnQoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIERvcm1hbmN5IHRvZ2dsZVxuICAgIHRoaXMuYnRuRG9ybWFuY3kuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRvZ2dsZURvcm1hbmN5KCk7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNldCBidXR0b25cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmVzZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzdWx0IG92ZXJsYXkgYWN0aW9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdWx0LXJldHJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmVzZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdWx0LW5leHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgY29uc3QgbmV4dDogR2FtZU1vZGUgPVxuICAgICAgICB0aGlzLnNpbS5tb2RlID09PSAndG9reW8nID8gJ21hemUnIDogdGhpcy5zaW0ubW9kZSA9PT0gJ21hemUnID8gJ3NhbmRib3gnIDogJ3Rva3lvJztcbiAgICAgIHRoaXMuc2V0TW9kZShuZXh0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENhbnZhc0lucHV0KCk6IHZvaWQge1xuICAgIGNvbnN0IGdldFBvcyA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHJldHVybiB0aGlzLnJlbmRlcmVyLnNjcmVlblRvTm9ybShlLmNsaWVudFggLSByZWN0LmxlZnQsIGUuY2xpZW50WSAtIHJlY3QudG9wKTtcbiAgICB9O1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuaXNQb2ludGVyRG93biA9IHRydWU7XG4gICAgICB0aGlzLmxhc3REcmFnTm9kZUlkID0gLTE7XG4gICAgICBjb25zdCBwb3MgPSBnZXRQb3MoZSk7XG4gICAgICB0aGlzLmhvdmVyTm9ybSA9IHBvcztcbiAgICAgIGlmIChwb3MuaW5zaWRlKSB7XG4gICAgICAgIHRoaXMuYXBwbHlUb29sQXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgY29uc3QgcG9zID0gZ2V0UG9zKGUpO1xuICAgICAgdGhpcy5ob3Zlck5vcm0gPSBwb3M7XG4gICAgICBpZiAodGhpcy5pc1BvaW50ZXJEb3duICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgcG9zLmluc2lkZSkge1xuICAgICAgICAvLyBBbGxvdyBzbW9vdGggZHJhZy1wYWludGluZyBmb3IgaGF6YXJkcyAmIGVyYXNlXG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdoYXphcmQnIHx8IHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2VyYXNlJykge1xuICAgICAgICAgIHRoaXMuYXBwbHlUb29sQXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgICB0aGlzLmxhc3REcmFnTm9kZUlkID0gLTE7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmhvdmVyTm9ybSA9IG51bGw7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUodGhpcy5zZWxlY3RlZFRpdGxlTW9kZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnNldFRvb2woJ29hdCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5zZXRUb29sKCdoYXphcmQnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHRoaXMuc2V0VG9vbCgnaW5oaWJpdG9yJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSB0aGlzLnNldFRvb2woJ2VyYXNlJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50b2dnbGVEb3JtYW5jeSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgICAgdGhpcy5yZXNldEN1cnJlbnRMZXZlbCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5VG9vbEF0UG9zaXRpb24obng6IG51bWJlciwgbnk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5lYXJlc3QgPSB0aGlzLnNpbS5maW5kTmVhcmVzdE5vZGUobngsIG55LCAwLjExKTtcbiAgICBpZiAoIW5lYXJlc3QgfHwgbmVhcmVzdC5pZCA9PT0gdGhpcy5sYXN0RHJhZ05vZGVJZCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdERyYWdOb2RlSWQgPSBuZWFyZXN0LmlkO1xuXG4gICAgY29uc3QgcmVzID0gdGhpcy5zaW0uYXBwbHlUb29sQXQobngsIG55LCB0aGlzLmFjdGl2ZVRvb2wpO1xuICAgIGlmICghcmVzLmNoYW5nZWQpIHJldHVybjtcblxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdvYXQnKSB0aGlzLmF1ZGlvLnBsYXlQbGFjZU9hdCgpO1xuICAgIGVsc2UgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2hhemFyZCcpIHRoaXMuYXVkaW8ucGxheVBsYWNlSGF6YXJkKCk7XG4gICAgZWxzZSBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnaW5oaWJpdG9yJykgdGhpcy5hdWRpby5wbGF5UGxhY2VJbmhpYml0b3IoKTtcbiAgICBlbHNlIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdlcmFzZScpIHRoaXMuYXVkaW8ucGxheUVyYXNlKCk7XG5cbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkJyk/LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXBpbGwnKT8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0ubG9hZExldmVsKG1vZGUpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRUaXRsZU1vZGUgPSBtb2RlO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIH1cbiAgICB0aGlzLnNpbS5sb2FkTGV2ZWwobW9kZSk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEN1cnJlbnRMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zaW0ubG9hZExldmVsKHRoaXMuc2ltLm1vZGUpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VG9vbCh0b29sOiBUb29sVHlwZSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9IHRvb2w7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVEb3JtYW5jeSgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gIXRoaXMuc2ltLnBhcmFtcy5kb3JtYW50O1xuICAgIHRoaXMuc2ltLnNldERvcm1hbnQobmV4dCk7XG4gICAgdGhpcy5hdWRpby5wbGF5RG9ybWFuY3kobmV4dCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzdWx0KHdvbjogYm9vbGVhbiwgbWV0cmljczogU2ltTWV0cmljcyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBpZiAod29uKSB0aGlzLmF1ZGlvLnBsYXlWaWN0b3J5KCk7XG5cbiAgICBjb25zdCB0aXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC10aXRsZScpITtcbiAgICBjb25zdCBkZXNjRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWRlc2MnKSE7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1zY29yZScpIS50ZXh0Q29udGVudCA9IFN0cmluZyhtZXRyaWNzLmZsb3dTY29yZSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1jaXRpZXMnKSEudGV4dENvbnRlbnQgPVxuICAgICAgYCR7bWV0cmljcy5jb25uZWN0ZWRUYXJnZXRzfS8ke21ldHJpY3MudG90YWxUYXJnZXRzfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy10aW1lJykhLnRleHRDb250ZW50ID0gYCR7TWF0aC5jZWlsKG1ldHJpY3MudGltZVJlbWFpbmluZyl9c2A7XG5cbiAgICBpZiAod29uKSB7XG4gICAgICB0aXRsZUVsLnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5zaW0ubW9kZSA9PT0gJ3Rva3lvJyA/ICdUb2t5byBSYWlsIEJlbmNobWFyayBCZWF0ZW4hJyA6ICdNYXplIFNvbHZlZCAmIE9wdGltaXplZCEnO1xuICAgICAgZGVzY0VsLnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5zaW0ubW9kZSA9PT0gJ3Rva3lvJ1xuICAgICAgICAgID8gJ1lvdXIgYnJhaW5sZXNzIFBoeXNhcnVtIG5ldHdvcmsgbGlua2VkIGFsbCAxMCBHcmVhdGVyIFRva3lvIGh1YnMgd2l0aCBoaWdoZXIgdHJhbnNwb3J0IGVmZmljaWVuY3kgdGhhbiB0aGUgYmFzZWxpbmUgcmFpbCBtYXAuJ1xuICAgICAgICAgIDogJ1lvdXIgc2xpbWUgbW9sZCBmbG9vZGVkIHRoZSBsYWJ5cmludGggYW5kIHBydW5lZCBldmVyeSBkZWFkLWVuZCBicmFuY2ggZG93biB0byB0aGUgb3B0aW1hbCBnb2xkZW4gaGlnaHdheS4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aXRsZUVsLnRleHRDb250ZW50ID0gJ0N1bHR1cmUgVGltZSBFbGFwc2VkJztcbiAgICAgIGRlc2NFbC50ZXh0Q29udGVudCA9XG4gICAgICAgICdUcnkgcmFpc2luZyBQcnVuaW5nIHRvIGNsZWFyIGRlYWQtZW5kIHNwcmF3bCBmYXN0ZXIsIG9yIHBsYWNlIEJpdHRlciBJbmhpYml0b3JzIHRvIHN0ZWVyIHZlaW5zIG9udG8gc2hvcnRlciByb3V0ZXMuJztcbiAgICB9XG5cbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKCk6IHZvaWQge1xuICAgIC8vIEFjdGl2ZSBtb2RlIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1vZGUtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQubW9kZSA9PT0gdGhpcy5zaW0ubW9kZSk7XG4gICAgfSk7XG5cbiAgICAvLyBBY3RpdmUgdG9vbCBidXR0b25zXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50b29sLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LnRvb2wgPT09IHRoaXMuYWN0aXZlVG9vbCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0b29sTGFiZWxzOiBSZWNvcmQ8VG9vbFR5cGUsIHN0cmluZz4gPSB7XG4gICAgICBvYXQ6ICdPYXQgRmxha2UnLFxuICAgICAgaGF6YXJkOiAnTGlnaHQgSGF6YXJkJyxcbiAgICAgIGluaGliaXRvcjogJ0JpdHRlciBJbmhpYml0b3InLFxuICAgICAgZXJhc2U6ICdFcmFzZScsXG4gICAgfTtcbiAgICB0aGlzLmhpbnRUb29sTmFtZS50ZXh0Q29udGVudCA9IHRvb2xMYWJlbHNbdGhpcy5hY3RpdmVUb29sXTtcblxuICAgIC8vIEJ1ZGdldHNcbiAgICBjb25zdCBmbXQgPSAodjogbnVtYmVyKSA9PiAodiA8IDAgPyAnXHUyMjFFJyA6IFN0cmluZyh2KSk7XG4gICAgdGhpcy5jb3VudE9hdC50ZXh0Q29udGVudCA9IGZtdCh0aGlzLnNpbS5idWRnZXQub2F0KTtcbiAgICB0aGlzLmNvdW50SGF6YXJkLnRleHRDb250ZW50ID0gZm10KHRoaXMuc2ltLmJ1ZGdldC5oYXphcmQpO1xuICAgIHRoaXMuY291bnRJbmhpYml0b3IudGV4dENvbnRlbnQgPSBmbXQodGhpcy5zaW0uYnVkZ2V0LmluaGliaXRvcik7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgdGhpcy5zbGlkZXJSZWluZm9yY2UudmFsdWUgPSBTdHJpbmcodGhpcy5zaW0ucGFyYW1zLnJlaW5mb3JjZW1lbnQpO1xuICAgIHRoaXMudmFsUmVpbmZvcmNlLnRleHRDb250ZW50ID0gdGhpcy5zaW0ucGFyYW1zLnJlaW5mb3JjZW1lbnQudG9GaXhlZCgyKTtcbiAgICB0aGlzLnNsaWRlckRlY2F5LnZhbHVlID0gU3RyaW5nKHRoaXMuc2ltLnBhcmFtcy5kZWNheSk7XG4gICAgdGhpcy52YWxEZWNheS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnBhcmFtcy5kZWNheS50b0ZpeGVkKDIpO1xuXG4gICAgLy8gU3BlZWQgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc3BlZWQtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBzcGQgPSBwYXJzZUZsb2F0KGJ0bi5kYXRhc2V0LnNwZWVkIHx8ICcxJyk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIXRoaXMuc2ltLnBhcmFtcy5kb3JtYW50ICYmIHRoaXMuc2ltLnBhcmFtcy5zcGVlZCA9PT0gc3BkKTtcbiAgICB9KTtcblxuICAgIC8vIERvcm1hbmN5XG4gICAgdGhpcy5idG5Eb3JtYW5jeS5jbGFzc0xpc3QudG9nZ2xlKCdkb3JtYW50LWFjdGl2ZScsIHRoaXMuc2ltLnBhcmFtcy5kb3JtYW50KTtcbiAgICB0aGlzLmRvcm1hbmN5TGFiZWwudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5wYXJhbXMuZG9ybWFudCA/ICdXYWtlIENlbGwnIDogJ0Rvcm1hbmN5JztcblxuICAgIC8vIE11dGVcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT2ZmJyA6ICdTRlggT24nO1xuXG4gICAgLy8gVGFyZ2V0ICYgVGltZSB2aXNpYmlsaXR5IChzYW5kYm94IGhpZGVzIHRpbWUvdGFyZ2V0KVxuICAgIGNvbnN0IGlzU2FuZGJveCA9IHRoaXMuc2ltLm1vZGUgPT09ICdzYW5kYm94JztcbiAgICB0aGlzLm1ldHJpY1RhcmdldC5zdHlsZS5kaXNwbGF5ID0gaXNTYW5kYm94ID8gJ25vbmUnIDogJ2ZsZXgnO1xuICAgIHRoaXMubWV0cmljVGltZS5zdHlsZS5kaXNwbGF5ID0gaXNTYW5kYm94ID8gJ25vbmUnIDogJ2ZsZXgnO1xuICAgIHRoaXMuc3RhdFRhcmdldC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5jb25maWcudGFyZ2V0U2NvcmUpO1xuXG4gICAgdGhpcy5zeW5jVGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuc2ltLm1ldHJpY3M7XG4gICAgdGhpcy5zdGF0Q2l0aWVzLnRleHRDb250ZW50ID0gYCR7bS5jb25uZWN0ZWRUYXJnZXRzfS8ke20udG90YWxUYXJnZXRzfWA7XG4gICAgdGhpcy5zdGF0Q2l0aWVzLmNsYXNzTmFtZSA9XG4gICAgICAnbWV0cmljLXZhbHVlJyArIChtLmNvbm5lY3RlZFRhcmdldHMgPT09IG0udG90YWxUYXJnZXRzID8gJyBvaycgOiAnJyk7XG5cbiAgICB0aGlzLnN0YXRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhtLmZsb3dTY29yZSk7XG4gICAgY29uc3QgbWVldHNUYXJnZXQgPSB0aGlzLnNpbS5jb25maWcudGFyZ2V0U2NvcmUgPiAwICYmIG0uZmxvd1Njb3JlID49IHRoaXMuc2ltLmNvbmZpZy50YXJnZXRTY29yZTtcbiAgICB0aGlzLnN0YXRTY29yZS5jbGFzc05hbWUgPSAnbWV0cmljLXZhbHVlJyArIChtZWV0c1RhcmdldCA/ICcgb2snIDogJycpO1xuXG4gICAgaWYgKHRoaXMuc2ltLmNvbmZpZy50aW1lTGltaXQgPiAwKSB7XG4gICAgICBjb25zdCBzZWNzID0gTWF0aC5jZWlsKG0udGltZVJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0YXRUaW1lLnRleHRDb250ZW50ID0gYCR7c2Vjc31zYDtcbiAgICAgIHRoaXMuc3RhdFRpbWUuY2xhc3NOYW1lID0gJ21ldHJpYy12YWx1ZScgKyAoc2VjcyA8PSAxNSA/ICcgd2FybicgOiAnJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHMgPSB3aW5kb3cuZ2FtZS5zdGF0ZTtcbiAgICBzLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHMubW9kZSA9IHRoaXMuc2ltLm1vZGU7XG4gICAgcy5zY29yZSA9IHRoaXMuc2ltLm1ldHJpY3MuZmxvd1Njb3JlO1xuICAgIHMubGl2ZXMgPSAxO1xuICAgIHMuY29ubmVjdGVkVGFyZ2V0cyA9IHRoaXMuc2ltLm1ldHJpY3MuY29ubmVjdGVkVGFyZ2V0cztcbiAgICBzLnRvdGFsVGFyZ2V0cyA9IHRoaXMuc2ltLm1ldHJpY3MudG90YWxUYXJnZXRzO1xuICAgIHMuZG9ybWFudCA9IHRoaXMuc2ltLnBhcmFtcy5kb3JtYW50O1xuICAgIHMudG9vbCA9IHRoaXMuYWN0aXZlVG9vbDtcbiAgICBzLnRpbWVSZW1haW5pbmcgPSBNYXRoLmNlaWwodGhpcy5zaW0ubWV0cmljcy50aW1lUmVtYWluaW5nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJEZWJ1Z0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIG1vZGU6IHRoaXMuc2ltLm1vZGUsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogMSxcbiAgICAgICAgY29ubmVjdGVkVGFyZ2V0czogdGhpcy5zaW0ubWV0cmljcy5jb25uZWN0ZWRUYXJnZXRzLFxuICAgICAgICB0b3RhbFRhcmdldHM6IHRoaXMuc2ltLm1ldHJpY3MudG90YWxUYXJnZXRzLFxuICAgICAgICBkb3JtYW50OiBmYWxzZSxcbiAgICAgICAgdG9vbDogdGhpcy5hY3RpdmVUb29sLFxuICAgICAgICB0aW1lUmVtYWluaW5nOiB0aGlzLnNpbS5jb25maWcudGltZUxpbWl0LFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2ltLnVwZGF0ZShkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zeW5jVGVsZW1ldHJ5KCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc2ltLCB0aGlzLmhvdmVyTm9ybSwgdGhpcy5hY3RpdmVUb29sKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS5zZXREb3JtYW50KHRydWUpO1xuICAgICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS5zZXREb3JtYW50KGZhbHNlKTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH0sXG4gICAgICBzZXRNb2RlOiAobW9kZTogR2FtZU1vZGUpID0+IHRoaXMuc2V0TW9kZShtb2RlKSxcbiAgICAgIHNldFRvb2w6ICh0b29sOiBUb29sVHlwZSkgPT4gdGhpcy5zZXRUb29sKHRvb2wpLFxuICAgICAgdG9nZ2xlRG9ybWFuY3k6ICgpID0+IHRoaXMudG9nZ2xlRG9ybWFuY3koKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKG5vdyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBub3c7XG5cbiAgICAvLyBPbiB0aXRsZSBzY3JlZW4sIHJ1biB0aGUgbGl2ZSBhbmltYXRlZCBzbGltZSBtb2xkIGluIHRoZSBiYWNrZ3JvdW5kIGF0IGdlbnRsZSBwYWNlIVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zaW0udXBkYXRlKGR0ICogMC43NSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNpbS51cGRhdGUoZHQpO1xuICAgICAgdGhpcy5zeW5jVGVsZW1ldHJ5KCk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNpbSwgdGhpcy5ob3Zlck5vcm0sIHRoaXMuYWN0aXZlVG9vbCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG59XG5cbmRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4ge1xuICBuZXcgU2xpbWVNb2xkQXBwKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FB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
