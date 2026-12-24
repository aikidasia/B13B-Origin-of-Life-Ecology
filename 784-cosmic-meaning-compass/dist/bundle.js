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

  // src/audio/soundEngine.ts
  var BGM_KEY = "cosmic_ambient";
  var BGM_URL = "assets/audio/cosmic_ambient.mp3";
  var ZOOM_SCALE = [220, 246.94, 293.66, 329.63, 369.99, 440, 493.88, 587.33];
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    lastZoomChimeTime = 0;
    lastZoomBucket = -1;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.65,
        muteStorageKey: "cosmic_meaning_compass_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({ [BGM_KEY]: BGM_URL });
        this.bgmLoaded = res.loaded.includes(BGM_KEY);
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.audio.playBgm(BGM_KEY, { loop: true, volume: 0.85, fadeMs: 1400 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.audio.playBgm(BGM_KEY, { loop: true, volume: 0.85, fadeMs: 900 });
      }
      return muted;
    }
    /** Soft harmonic chime as perspective zoom crosses smooth intervals */
    playZoomChime(zoom) {
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || this.audio.isMuted()) return;
      const bucket = Math.min(ZOOM_SCALE.length - 1, Math.max(0, Math.floor(zoom * ZOOM_SCALE.length)));
      const nowMs = performance.now();
      if (bucket === this.lastZoomBucket && nowMs - this.lastZoomChimeTime < 220) return;
      if (nowMs - this.lastZoomChimeTime < 90) return;
      this.lastZoomBucket = bucket;
      this.lastZoomChimeTime = nowMs;
      const freq = ZOOM_SCALE[bucket];
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(freq * 2, now);
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.08 + zoom * 0.08, now);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.65);
      osc.connect(gain);
      harmonic.connect(hGain);
      hGain.connect(gain);
      gain.connect(out);
      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 0.7);
      harmonic.stop(now + 0.7);
    }
    /** Lush warm sunrise chord when a dilemma is rewritten and resolved */
    playResolutionChord() {
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [293.66, 369.99, 440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, start);
        const peak = idx === 0 ? 0.14 : 0.095;
        gain.gain.setValueAtTime(1e-4, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(1e-4, start + 1.85);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 1.9);
      });
    }
    /** Delicate glockenspiel sparkle when catching a Starlight Drift */
    playStarlightSparkle() {
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const freqs = [783.99, 1046.5, 1318.51, 1567.98];
      freqs.forEach((freq, idx) => {
        const t = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.exponentialRampToValueAtTime(0.09, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.55);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    }
    /** Subtle resonant chime when entering the golden alignment zone */
    playResonantLock() {
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      [440, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        gain.gain.setValueAtTime(1e-4, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.04 + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + i * 0.04 + 0.7);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.75);
      });
    }
    /** Soft tactile glass click for UI buttons */
    playUiClick() {
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.07);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/data/dilemmas.ts
  var HORIZON_LENSES = [
    {
      index: 0,
      shortLabel: "Today",
      fullLabel: "Today's Embarrassment",
      zoomValue: 0.06
    },
    {
      index: 1,
      shortLabel: "1 Year",
      fullLabel: "1 Year Later",
      zoomValue: 0.36
    },
    {
      index: 2,
      shortLabel: "10 Years",
      fullLabel: "10 Years Later",
      zoomValue: 0.68
    },
    {
      index: 3,
      shortLabel: "100 Years",
      fullLabel: "100-Year Cosmic Horizon",
      zoomValue: 0.96
    }
  ];
  var DILEMMAS = [
    {
      id: "fear-of-failure",
      category: "Fear of Failure",
      title: "The Stumbled Pitch",
      thoughts: [
        '"My voice shook in front of the whole room. Everyone saw me falter\u2014I blew my one shot."',
        '"A year from now, most people will barely recall the slides\u2014only that I cared enough to show up."',
        '"In ten years, this shaky morning is just chapter one of how I learned to speak with courage."',
        '"Under a 13.8-billion-year sky, trying something brave with a trembling voice is pure stardust in motion."'
      ],
      targetZoomMin: 0.62,
      resonantZoom: 0.72,
      reframes: [
        {
          id: "fof-curiosity",
          tone: "curiosity",
          label: "Curiosity Lens",
          reframedMemory: "Every shaky attempt is an experiment\u2014I gathered live data on courage today.",
          calmBonus: 18
        },
        {
          id: "fof-kindness",
          tone: "kindness",
          label: "Kindness Lens",
          reframedMemory: "A trembling voice means I cared deeply; I can offer myself the grace I would give a friend.",
          calmBonus: 18
        }
      ]
    },
    {
      id: "perfectionism",
      category: "Perfectionism",
      title: "The Unfinished Canvas",
      thoughts: [
        `"If this work isn't spotless, I shouldn't share it at all. Every small flaw feels blinding."`,
        `"Next year, I won't notice the tiny uneven seam\u2014I'll be grateful I finished and kept creating."`,
        '"A decade from now, the imperfect pieces I dared to release will tell the truest story of my growth."',
        '"Even galaxies spiral asymmetrically; the universe never waited for perfection to shine."'
      ],
      targetZoomMin: 0.78,
      resonantZoom: 0.92,
      reframes: [
        {
          id: "perf-curiosity",
          tone: "curiosity",
          label: "Curiosity Lens",
          reframedMemory: "Sharing unfinished beauty invites discovery; perfection is a wall, curiosity is a door.",
          calmBonus: 18
        },
        {
          id: "perf-kindness",
          tone: "kindness",
          label: "Kindness Lens",
          reframedMemory: "Human fingerprints are what make art warm\u2014I am allowed to be a work in progress.",
          calmBonus: 18
        }
      ]
    },
    {
      id: "comparing-timelines",
      category: "Comparing Timelines",
      title: "The Scrolling Mirror",
      thoughts: [
        `"Everyone my age seems three chapters ahead. I'm falling permanently behind my own life."`,
        '"A year later, those highlight reels blur together while my quiet daily steps quietly compound."',
        '"Ten years out, no one measures a meaningful life by who sprinted fastest in their twenties."',
        '"In cosmic time, our lives are brief firefly sparks\u2014each glowing on its own unrepeatable rhythm."'
      ],
      targetZoomMin: 0.62,
      resonantZoom: 0.74,
      reframes: [
        {
          id: "comp-curiosity",
          tone: "curiosity",
          label: "Curiosity Lens",
          reframedMemory: "Other people's paths aren't a scoreboard; they're proof of how many ways a life can bloom.",
          calmBonus: 18
        },
        {
          id: "comp-kindness",
          tone: "kindness",
          label: "Kindness Lens",
          reframedMemory: "My timeline is not late\u2014it is simply mine, unfolding at the pace of real roots.",
          calmBonus: 18
        }
      ]
    },
    {
      id: "awkward-moment",
      category: "Awkward Social Moment",
      title: "The 2 A.M. Replay",
      thoughts: [
        `"Why did I tell that clunky joke at dinner? I can't stop replaying the two seconds of silence."`,
        '"A year from now, nobody remembers the punchline\u2014only the warmth of sharing a table together."',
        '"In ten years, my harmless awkwardness is just endearing proof that I reached out for connection."',
        '"Out of infinite empty space, two clusters of atoms laughed clumsily over warm food. What a miracle."'
      ],
      targetZoomMin: 0.56,
      resonantZoom: 0.68,
      reframes: [
        {
          id: "awk-curiosity",
          tone: "curiosity",
          label: "Curiosity Lens",
          reframedMemory: "Awkwardness is just the harmless static of being genuinely human in real time.",
          calmBonus: 18
        },
        {
          id: "awk-kindness",
          tone: "kindness",
          label: "Kindness Lens",
          reframedMemory: "I forgive my 2 A.M. self\u2014reaching for laughter and warmth is always worth a clumsy beat.",
          calmBonus: 18
        }
      ]
    },
    {
      id: "creative-block",
      category: "Creative Block",
      title: "The Blank Horizon",
      thoughts: [
        '"The page is empty and nothing feels original. Maybe my spark has finally run dry."',
        '"A year from now, this quiet winter will look like the rest period right before a new season."',
        `"Ten years on, every fallow week was simply compost for ideas I hadn't lived enough to write yet."`,
        '"The cosmos spent billions of years in quiet dark before igniting a single star\u2014rest is part of creation."'
      ],
      targetZoomMin: 0.8,
      resonantZoom: 0.94,
      reframes: [
        {
          id: "blk-curiosity",
          tone: "curiosity",
          label: "Curiosity Lens",
          reframedMemory: "I don't need a masterpiece today\u2014just one tiny playful question to follow.",
          calmBonus: 20
        },
        {
          id: "blk-kindness",
          tone: "kindness",
          label: "Kindness Lens",
          reframedMemory: "Even when I make nothing, I am still worthy of music, rest, and wonder.",
          calmBonus: 20
        }
      ]
    }
  ];
  var STARLIGHT_PROMPTS = [
    {
      id: "smallness-freedom",
      question: "What if smallness is freedom?",
      insight: "When the universe is vast, you are free to explore without the pressure of perfection."
    },
    {
      id: "one-song",
      question: "What song feels like sunrise?",
      insight: "Out of all cosmic possibilities, you get to hear melodies and feel them resonate."
    },
    {
      id: "gentle-friend",
      question: "How would you comfort a friend right now?",
      insight: "Kindness turns inward just as easily as it reaches outward."
    },
    {
      id: "failure-data",
      question: "What if mistakes are just stardust?",
      insight: "Every misstep simply reshapes the orbit\u2014never erasing your worth."
    },
    {
      id: "quiet-wonder",
      question: "Notice one improbable beauty today.",
      insight: "Warm tea, a friend's laugh, evening light\u2014small wonders are the whole point."
    },
    {
      id: "curious-step",
      question: "What would curiosity try next?",
      insight: 'Curiosity asks "what happens if?" instead of "what if I fail?"'
    }
  ];

  // src/engine/cosmosCanvas.ts
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var CosmosCanvas = class {
    canvas;
    ctx;
    callbacks;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    stars = [];
    motes = [];
    ripples = [];
    drifts = [];
    sparkles = [];
    nextDriftId = 1;
    driftSpawnTimer = 4.2;
    promptCursor = 0;
    // Pointer drag state for smooth direct canvas zoom calibration
    activePointerId = null;
    dragStartY = 0;
    dragStartX = 0;
    lastDragY = 0;
    isDraggingZoom = false;
    hoveredDriftId = null;
    // Cached stage geometry
    centerX = 640;
    centerY = 300;
    maxRingRadius = 180;
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.callbacks = callbacks;
      this.initStars();
      this.initTurbulenceMotes();
      this.bindEvents();
      this.resize();
    }
    initStars() {
      this.stars = [];
      let seed = 1380042;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < 150; i++) {
        const r = rand();
        const hue = r < 0.55 ? "cool" : r < 0.85 ? "warm" : "gold";
        this.stars.push({
          x: rand(),
          y: rand(),
          size: 0.7 + rand() * 2.1,
          baseAlpha: 0.28 + rand() * 0.65,
          twinklePhase: rand() * Math.PI * 2,
          twinkleSpeed: 0.7 + rand() * 1.9,
          depth: 0.25 + rand() * 0.75,
          hue
        });
      }
    }
    initTurbulenceMotes() {
      this.motes = [];
      for (let i = 0; i < 28; i++) {
        const angle = i / 28 * Math.PI * 2 + i % 3 * 0.2;
        this.motes.push({
          id: i + 1,
          angle,
          radiusNorm: 0.26 + i * 37 % 100 / 145,
          angularVel: (i % 2 === 0 ? 1 : -1) * (0.25 + i * 19 % 10 * 0.045),
          jitterPhase: i * 1.3,
          size: 2.2 + i % 4 * 0.9,
          calmness: 0.1,
          driftX: 0,
          driftY: 0
        });
      }
    }
    exciteTurbulenceForNewDilemma() {
      this.motes.forEach((m, i) => {
        m.calmness = Math.max(0.06, m.calmness * 0.35);
        m.radiusNorm = 0.24 + i * 41 % 100 / 160;
      });
    }
    emitSoothingRipple(fromCenter = true, x, y) {
      const rx = fromCenter ? this.centerX : x ?? this.centerX;
      const ry = fromCenter ? this.centerY : y ?? this.centerY;
      const maxR = Math.hypot(this.width, this.height) * 0.72;
      this.ripples.push(
        {
          x: rx,
          y: ry,
          radius: 18,
          maxRadius: maxR,
          alpha: 0.85,
          color: "#fde68a",
          lineWidth: 3.5,
          calmsTurbulence: true
        },
        {
          x: rx,
          y: ry,
          radius: 6,
          maxRadius: maxR * 0.85,
          alpha: 0.65,
          color: "#f59e0b",
          lineWidth: 2,
          calmsTurbulence: true
        },
        {
          x: rx,
          y: ry,
          radius: 2,
          maxRadius: maxR * 0.65,
          alpha: 0.5,
          color: "#fb7185",
          lineWidth: 1.5,
          calmsTurbulence: false
        }
      );
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2 + Math.random() * 0.25;
        const spd = 45 + Math.random() * 110;
        this.sparkles.push({
          x: rx,
          y: ry,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.7,
          size: 1.8 + Math.random() * 2.6,
          color: i % 3 === 0 ? "#fde68a" : i % 3 === 1 ? "#f59e0b" : "#fb7185"
        });
      }
    }
    spawnStarlightDrift(force = false) {
      if (!force && this.drifts.filter((d) => !d.collected).length >= 2) return;
      const prompt = STARLIGHT_PROMPTS[this.promptCursor % STARLIGHT_PROMPTS.length];
      this.promptCursor++;
      const fromLeft = this.nextDriftId % 2 === 1;
      const minY = Math.max(76, this.height * 0.15);
      const maxY = Math.max(minY + 40, this.height * 0.44);
      const startY = minY + Math.random() * (maxY - minY);
      const startX = fromLeft ? -40 : this.width + 40;
      const speedX = (fromLeft ? 1 : -1) * (34 + Math.random() * 20);
      const speedY = 6 + Math.random() * 8;
      this.drifts.push({
        id: this.nextDriftId++,
        prompt,
        x: startX,
        y: startY,
        vx: speedX,
        vy: speedY,
        age: 0,
        maxAge: 22,
        pulsePhase: Math.random() * Math.PI * 2,
        collected: false,
        collectAnim: 0
      });
    }
    collectNearestActiveDrift() {
      const active = this.drifts.find((d) => !d.collected && d.x > 20 && d.x < this.width - 20);
      if (!active) return false;
      this.triggerDriftCollect(active);
      return true;
    }
    triggerDriftCollect(drift) {
      drift.collected = true;
      drift.collectAnim = 0;
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2 + Math.random() * 0.3;
        const spd = 30 + Math.random() * 80;
        this.sparkles.push({
          x: drift.x,
          y: drift.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.5,
          size: 1.6 + Math.random() * 2.4,
          color: i % 2 === 0 ? "#fde68a" : "#f59e0b"
        });
      }
      this.ripples.push({
        x: drift.x,
        y: drift.y,
        radius: 10,
        maxRadius: 210,
        alpha: 0.72,
        color: "#fde68a",
        lineWidth: 2.2,
        calmsTurbulence: true
      });
      this.callbacks.onStarlightCollected(drift.prompt, drift.x, drift.y);
    }
    resize() {
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
      const h = Math.max(320, Math.floor(rect?.height ?? window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = Math.floor(w * this.dpr);
      this.canvas.height = Math.floor(h * this.dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
    }
    getStageCenter() {
      return { x: this.centerX, y: this.centerY };
    }
    resetForNewSession() {
      this.ripples = [];
      this.sparkles = [];
      this.drifts = [];
      this.driftSpawnTimer = 3.5;
      this.initTurbulenceMotes();
    }
    update(dt, state) {
      this.elapsed += dt;
      const usableTop = state.topSafePx;
      const usableBottom = this.height - state.bottomSafePx;
      const usableHeight = Math.max(120, usableBottom - usableTop);
      this.centerX = this.width * 0.5;
      this.centerY = usableTop + usableHeight * 0.48;
      const minDim = Math.min(this.width * 0.86, usableHeight * 0.92);
      this.maxRingRadius = clamp(minDim * 0.46, 76, 225);
      const anxietyFactor = clamp(1 - state.zoom * 0.82 - state.clarity / 100 * 0.25, 0.05, 1);
      for (const mote of this.motes) {
        const calmTarget = state.dilemmaResolved ? 1 : clamp(state.zoom * 0.72 + state.clarity / 100 * 0.35, 0.05, 0.96);
        mote.calmness = lerp(mote.calmness, Math.max(mote.calmness, calmTarget * 0.88), dt * 0.65);
        const speedScale = lerp(1.65, 0.28, mote.calmness);
        mote.angle += mote.angularVel * speedScale * dt;
        mote.jitterPhase += dt * lerp(7.5, 1.4, mote.calmness);
        const targetRadiusNorm = lerp(0.32, 0.96, mote.calmness) * (0.65 + mote.id % 5 * 0.11);
        mote.radiusNorm = lerp(mote.radiusNorm, targetRadiusNorm, dt * 0.7);
        mote.driftX = Math.sin(mote.jitterPhase) * lerp(5.5, 1, mote.calmness) * anxietyFactor;
        mote.driftY = Math.cos(mote.jitterPhase * 1.13) * lerp(5.5, 1, mote.calmness) * anxietyFactor;
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        const expandSpeed = Math.max(160, r.maxRadius * 0.72);
        r.radius += expandSpeed * dt;
        const progress = r.radius / r.maxRadius;
        r.alpha = Math.max(0, (1 - progress) * 0.8);
        if (r.calmsTurbulence) {
          for (const mote of this.motes) {
            const mr = mote.radiusNorm * this.maxRingRadius;
            const mx = this.centerX + Math.cos(mote.angle) * mr;
            const my = this.centerY + Math.sin(mote.angle) * mr;
            const dist = Math.hypot(mx - r.x, my - r.y);
            if (Math.abs(dist - r.radius) < 34) {
              mote.calmness = Math.min(1, mote.calmness + dt * 3.8);
            }
          }
        }
        if (r.radius >= r.maxRadius || r.alpha <= 0.01) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= Math.pow(0.28, dt);
        s.vy *= Math.pow(0.28, dt);
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
      if (state.screen === "playing") {
        this.driftSpawnTimer -= dt;
        if (this.driftSpawnTimer <= 0) {
          this.spawnStarlightDrift(false);
          this.driftSpawnTimer = 8.5 + Math.random() * 4.5;
        }
      }
      for (let i = this.drifts.length - 1; i >= 0; i--) {
        const d = this.drifts[i];
        d.age += dt;
        d.pulsePhase += dt * 3.2;
        if (d.collected) {
          d.collectAnim += dt * 2.4;
          if (d.collectAnim >= 1) {
            this.drifts.splice(i, 1);
          }
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt + Math.sin(d.age * 1.4 + d.pulsePhase) * 6 * dt;
        if (d.age > d.maxAge || d.x < -140 || d.x > this.width + 140 || d.y > this.height - 60) {
          this.drifts.splice(i, 1);
        }
      }
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawSkyAndNebula(ctx, state);
      this.drawStars(ctx, state);
      this.drawConcentricRings(ctx, state);
      this.drawBalanceFulcrum(ctx, state);
      this.drawTurbulenceMotes(ctx);
      this.drawRipples(ctx);
      this.drawStarlightDrifts(ctx);
      this.drawSparkles(ctx);
      ctx.restore();
    }
    drawSkyAndNebula(ctx, state) {
      const warmth = clamp(state.zoom * 0.65 + state.clarity / 100 * 0.45, 0, 1);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, this.height);
      bgGrad.addColorStop(0, "#090e1f");
      bgGrad.addColorStop(0.48, "#0f172a");
      bgGrad.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      const glowR = Math.max(this.width, this.height) * (0.48 + state.zoom * 0.24);
      const sunriseGrad = ctx.createRadialGradient(
        this.centerX,
        this.centerY + this.maxRingRadius * 0.18,
        12,
        this.centerX,
        this.centerY,
        glowR
      );
      const amberAlpha = 0.06 + warmth * 0.16;
      const roseAlpha = 0.05 + warmth * 0.11;
      sunriseGrad.addColorStop(0, `rgba(253, 230, 138, ${amberAlpha.toFixed(3)})`);
      sunriseGrad.addColorStop(0.32, `rgba(245, 158, 11, ${(amberAlpha * 0.72).toFixed(3)})`);
      sunriseGrad.addColorStop(0.62, `rgba(251, 113, 133, ${roseAlpha.toFixed(3)})`);
      sunriseGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = sunriseGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      const driftX = Math.sin(this.elapsed * 0.08) * 60;
      const driftY = Math.cos(this.elapsed * 0.06) * 35;
      const neb2 = ctx.createRadialGradient(
        this.width * 0.22 + driftX,
        this.height * 0.24 + driftY,
        10,
        this.width * 0.22 + driftX,
        this.height * 0.24 + driftY,
        this.width * 0.42
      );
      neb2.addColorStop(0, "rgba(99, 102, 241, 0.13)");
      neb2.addColorStop(1, "rgba(30, 27, 75, 0)");
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawStars(ctx, state) {
      const zoomScale = 1 - state.zoom * 0.28;
      for (const star of this.stars) {
        const dx = (star.x - 0.5) * this.width;
        const dy = (star.y - 0.5) * this.height;
        const depthScale = lerp(1, zoomScale, star.depth);
        const sx = this.centerX + dx * depthScale;
        const sy = this.centerY + dy * depthScale;
        if (sx < -4 || sx > this.width + 4 || sy < -4 || sy > this.height + 4) continue;
        const twinkle = 0.62 + 0.38 * Math.sin(this.elapsed * star.twinkleSpeed + star.twinklePhase);
        const alpha = star.baseAlpha * twinkle * lerp(0.65, 1, state.zoom);
        ctx.fillStyle = star.hue === "gold" ? `rgba(253, 230, 138, ${alpha.toFixed(3)})` : star.hue === "warm" ? `rgba(254, 215, 170, ${alpha.toFixed(3)})` : `rgba(224, 231, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, star.size * (0.85 + state.zoom * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawConcentricRings(ctx, state) {
      const cx = this.centerX;
      const cy = this.centerY;
      const maxR = this.maxRingRadius;
      const ringFractions = [0.27, 0.51, 0.75, 0.99];
      const activeLensR = lerp(maxR * 0.22, maxR * 0.99, state.zoom);
      const resonantR = lerp(maxR * 0.22, maxR * 0.99, state.resonantZoom);
      ctx.save();
      ctx.strokeStyle = "rgba(226, 232, 240, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - maxR * 1.12, cy);
      ctx.lineTo(cx + maxR * 1.12, cy);
      ctx.moveTo(cx, cy - maxR * 1.12);
      ctx.lineTo(cx, cy + maxR * 1.12);
      ctx.stroke();
      ringFractions.forEach((frac, idx) => {
        const r = maxR * frac;
        const lens = HORIZON_LENSES[idx];
        const isPassed = state.zoom >= lens.zoomValue - 0.08;
        ctx.save();
        ctx.beginPath();
        if (idx === 1 || idx === 3) {
          ctx.setLineDash([4, 7]);
        }
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = isPassed ? "rgba(253, 230, 138, 0.26)" : "rgba(148, 163, 184, 0.16)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
        const orbitAngle = this.elapsed * (0.14 - idx * 0.025) * (idx % 2 === 0 ? 1 : -1) + idx * 1.4;
        const ox = cx + Math.cos(orbitAngle) * r;
        const oy = cy + Math.sin(orbitAngle) * r;
        ctx.fillStyle = isPassed ? "rgba(253, 230, 138, 0.75)" : "rgba(148, 163, 184, 0.35)";
        ctx.beginPath();
        ctx.arc(ox, oy, 2.4, 0, Math.PI * 2);
        ctx.fill();
        if (maxR >= 118) {
          ctx.font = '11px "Varela Round", sans-serif';
          ctx.fillStyle = isPassed ? "rgba(253, 230, 138, 0.65)" : "rgba(148, 163, 184, 0.42)";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          const labelAngle = -Math.PI * 0.26;
          const lx = cx + Math.cos(labelAngle) * (r + 6);
          const ly = cy + Math.sin(labelAngle) * (r + 6);
          ctx.fillText(lens.shortLabel, lx, ly);
        }
      });
      if (state.screen === "playing" && !state.dilemmaResolved) {
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, resonantR, 0, Math.PI * 2);
        ctx.strokeStyle = state.inResonantZone ? `rgba(253, 230, 138, ${(0.55 + pulse * 0.35).toFixed(3)})` : `rgba(245, 158, 11, ${(0.24 + pulse * 0.16).toFixed(3)})`;
        ctx.lineWidth = state.inResonantZone ? 3.2 : 2;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -this.elapsed * 16;
        ctx.stroke();
        ctx.restore();
      }
      const ringColor = state.inResonantZone ? "#fde68a" : state.zoom < 0.32 ? "#fb7185" : "#f59e0b";
      ctx.save();
      ctx.shadowColor = ringColor;
      ctx.shadowBlur = state.inResonantZone ? 22 : 12;
      ctx.beginPath();
      ctx.arc(cx, cy, activeLensR, 0, Math.PI * 2);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = state.inResonantZone ? 3.2 : 2.4;
      ctx.stroke();
      const lensWash = ctx.createRadialGradient(cx, cy, activeLensR * 0.55, cx, cy, activeLensR);
      lensWash.addColorStop(0, "rgba(253, 230, 138, 0)");
      lensWash.addColorStop(
        1,
        state.zoom < 0.32 ? "rgba(251, 113, 133, 0.12)" : "rgba(245, 158, 11, 0.11)"
      );
      ctx.fillStyle = lensWash;
      ctx.fill();
      ctx.restore();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + state.zoom * Math.PI * 0.5;
        const tx = cx + Math.cos(a) * activeLensR;
        const ty = cy + Math.sin(a) * activeLensR;
        ctx.fillStyle = ringColor;
        ctx.beginPath();
        ctx.arc(tx, ty, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawBalanceFulcrum(ctx, state) {
      const cx = this.centerX;
      const cy = this.centerY;
      const scale = clamp(this.maxRingRadius / 170, 0.56, 1.12);
      const beamHalf = 76 * scale;
      const pivotY = cy + 6 * scale;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, pivotY - 2 * scale);
      ctx.lineTo(cx - 11 * scale, pivotY + 20 * scale);
      ctx.lineTo(cx + 11 * scale, pivotY + 20 * scale);
      ctx.closePath();
      ctx.fillStyle = "rgba(253, 230, 138, 0.22)";
      ctx.strokeStyle = "rgba(253, 230, 138, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.fill();
      ctx.stroke();
      const angle = state.fulcrumAngle;
      const lx = cx - Math.cos(angle) * beamHalf;
      const ly = pivotY - Math.sin(angle) * beamHalf;
      const rx = cx + Math.cos(angle) * beamHalf;
      const ry = pivotY + Math.sin(angle) * beamHalf;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.strokeStyle = state.inResonantZone ? "#fde68a" : "rgba(248, 250, 252, 0.78)";
      ctx.lineWidth = 2.4 * scale;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, pivotY, 5.5 * scale, 0, Math.PI * 2);
      ctx.fillStyle = state.inResonantZone ? "#fde68a" : "#f59e0b";
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
      const anxiousSize = lerp(13, 6.5, state.zoom) * scale;
      const panDrop = 16 * scale;
      ctx.strokeStyle = "rgba(251, 113, 133, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx, ly + panDrop);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lx, ly + panDrop, anxiousSize, 0, Math.PI * 2);
      const leftGrad = ctx.createRadialGradient(
        lx - 2,
        ly + panDrop - 2,
        1,
        lx,
        ly + panDrop,
        anxiousSize
      );
      leftGrad.addColorStop(0, "#fda4af");
      leftGrad.addColorStop(1, "rgba(225, 29, 72, 0.75)");
      ctx.fillStyle = leftGrad;
      ctx.fill();
      const wonderSize = lerp(7, 14, state.zoom) * scale;
      ctx.strokeStyle = "rgba(253, 230, 138, 0.65)";
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx, ry + panDrop);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, ry + panDrop, wonderSize, 0, Math.PI * 2);
      const rightGrad = ctx.createRadialGradient(
        rx - 2,
        ry + panDrop - 2,
        1,
        rx,
        ry + panDrop,
        wonderSize
      );
      rightGrad.addColorStop(0, "#fef9c3");
      rightGrad.addColorStop(0.6, "#f59e0b");
      rightGrad.addColorStop(1, "rgba(217, 119, 6, 0.75)");
      ctx.fillStyle = rightGrad;
      ctx.shadowColor = "#fde68a";
      ctx.shadowBlur = state.inResonantZone ? 16 : 6;
      ctx.fill();
      ctx.shadowBlur = 0;
      const compact = this.width < 600 || this.height < 460;
      ctx.font = `${compact ? 10 : 11}px "Varela Round", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(9, 14, 31, 0.92)";
      ctx.shadowBlur = 6;
      ctx.fillStyle = "rgba(253, 164, 175, 0.92)";
      ctx.fillText(compact ? "Weight" : "Anxious Weight", lx - 6 * scale, ly + panDrop + anxiousSize + 8);
      ctx.fillStyle = "rgba(253, 230, 138, 0.95)";
      ctx.fillText(compact ? "Wonder" : "Curiosity & Kindness", rx + 8 * scale, ry + panDrop + wonderSize + 8);
      ctx.restore();
    }
    drawTurbulenceMotes(ctx) {
      for (const m of this.motes) {
        const r = m.radiusNorm * this.maxRingRadius;
        const x = this.centerX + Math.cos(m.angle) * r + m.driftX;
        const y = this.centerY + Math.sin(m.angle) * r + m.driftY;
        const red = Math.round(lerp(251, 253, m.calmness));
        const green = Math.round(lerp(113, 230, m.calmness));
        const blue = Math.round(lerp(133, 138, m.calmness));
        const alpha = lerp(0.68, 0.85, m.calmness);
        ctx.save();
        ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
        ctx.shadowColor = `rgba(${red}, ${green}, ${blue}, 0.7)`;
        ctx.shadowBlur = lerp(4, 10, m.calmness);
        ctx.beginPath();
        ctx.arc(x, y, m.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawRipples(ctx) {
      for (const r of this.ripples) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.alpha;
        ctx.lineWidth = r.lineWidth;
        ctx.stroke();
        ctx.restore();
      }
    }
    drawStarlightDrifts(ctx) {
      for (const d of this.drifts) {
        if (d.collected) continue;
        const pulse = 0.5 + 0.5 * Math.sin(d.pulsePhase);
        const isHovered = this.hoveredDriftId === d.id;
        ctx.save();
        const tailLen = 54;
        const speed = Math.hypot(d.vx, d.vy) || 1;
        const tx = d.x - d.vx / speed * tailLen;
        const ty = d.y - d.vy / speed * tailLen;
        const tailGrad = ctx.createLinearGradient(d.x, d.y, tx, ty);
        tailGrad.addColorStop(0, "rgba(253, 230, 138, 0.8)");
        tailGrad.addColorStop(1, "rgba(253, 230, 138, 0)");
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = isHovered ? 3.5 : 2.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(d.x, d.y, (isHovered ? 22 : 16) + pulse * 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(253, 230, 138, ${(isHovered ? 0.25 : 0.14).toFixed(3)})`;
        ctx.fill();
        ctx.shadowColor = "#fde68a";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#fef9c3";
        ctx.beginPath();
        ctx.arc(d.x, d.y, isHovered ? 6.2 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        const label = `\u2726 ${d.prompt.question}`;
        ctx.font = '12px "Varela Round", sans-serif';
        const textW = ctx.measureText(label).width;
        const padX = 10;
        const pillW = textW + padX * 2;
        const pillH = 24;
        const pillX = clamp(d.x - pillW * 0.5, 12, this.width - pillW - 12);
        const pillY = d.y - 34;
        ctx.fillStyle = isHovered ? "rgba(30, 27, 75, 0.94)" : "rgba(15, 23, 42, 0.82)";
        ctx.strokeStyle = isHovered ? "rgba(253, 230, 138, 0.9)" : "rgba(253, 230, 138, 0.48)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef3c7";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, pillX + pillW * 0.5, pillY + pillH * 0.5 + 0.5);
        ctx.restore();
      }
    }
    drawSparkles(ctx) {
      for (const s of this.sparkles) {
        const t = s.life / s.maxLife;
        const alpha = Math.max(0, 1 - t);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    hitTestDrift(x, y) {
      for (const d of this.drifts) {
        if (d.collected) continue;
        const distOrb = Math.hypot(x - d.x, y - d.y);
        const inPill = Math.abs(x - d.x) <= 115 && y >= d.y - 46 && y <= d.y + 24;
        if (distOrb <= 46 || inPill) {
          return d;
        }
      }
      return null;
    }
    getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
    handlePointerDown = (e) => {
      const pt = this.getCanvasPoint(e);
      const hit = this.hitTestDrift(pt.x, pt.y);
      if (hit) {
        this.triggerDriftCollect(hit);
        return;
      }
      this.activePointerId = e.pointerId;
      this.dragStartX = pt.x;
      this.dragStartY = pt.y;
      this.lastDragY = pt.y;
      this.isDraggingZoom = true;
      this.canvas.setPointerCapture?.(e.pointerId);
    };
    handlePointerMove = (e) => {
      const pt = this.getCanvasPoint(e);
      const hit = this.hitTestDrift(pt.x, pt.y);
      this.hoveredDriftId = hit ? hit.id : null;
      this.canvas.style.cursor = hit ? "pointer" : this.isDraggingZoom ? "grabbing" : "grab";
      if (!this.isDraggingZoom || this.activePointerId !== e.pointerId) return;
      const dy = this.lastDragY - pt.y;
      const dx = pt.x - this.dragStartX;
      this.lastDragY = pt.y;
      this.dragStartX = pt.x;
      const combined = dy * 42e-4 + dx * 28e-4;
      if (Math.abs(combined) > 5e-4) {
        this.callbacks.onZoomDragDelta(combined);
      }
    };
    handlePointerUp = (e) => {
      if (this.activePointerId === e.pointerId) {
        this.activePointerId = null;
        this.isDraggingZoom = false;
        this.canvas.style.cursor = "grab";
      }
    };
    handleWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY * 75e-5;
      this.callbacks.onZoomDragDelta(delta);
    };
    bindEvents() {
      this.canvas.addEventListener("pointerdown", this.handlePointerDown);
      this.canvas.addEventListener("pointermove", this.handlePointerMove);
      this.canvas.addEventListener("pointerup", this.handlePointerUp);
      this.canvas.addEventListener("pointercancel", this.handlePointerUp);
      this.canvas.addEventListener("wheel", this.handleWheel, { passive: false });
    }
    dispose() {
      this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
      this.canvas.removeEventListener("pointermove", this.handlePointerMove);
      this.canvas.removeEventListener("pointerup", this.handlePointerUp);
      this.canvas.removeEventListener("pointercancel", this.handlePointerUp);
      this.canvas.removeEventListener("wheel", this.handleWheel);
    }
  };

  // src/main.ts
  var SAVE_KEY = "cosmic_meaning_compass_lifetime_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    sessionsCompleted: 0,
    bestSerenityScore: 0,
    totalReflections: 0,
    totalStarlightCaught: 0
  };
  function clamp2(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function getStageForZoom(zoom) {
    if (zoom < 0.24) return 0;
    if (zoom < 0.54) return 1;
    if (zoom < 0.82) return 2;
    return 3;
  }
  var CosmicMeaningCompassApp = class {
    sound;
    cosmos;
    lifetimeSave = { ...DEFAULT_SAVE };
    resolvedRecords = [];
    activeReframeText = null;
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    toastTimeout = 0;
    wasInResonantZone = false;
    keysHeld = /* @__PURE__ */ new Set();
    lastGamepadStep = 0;
    state = {
      screen: "title",
      score: 0,
      lives: 1,
      clarity: 12,
      zoom: 0.08,
      targetZoom: 0.08,
      fulcrumAngle: -0.28,
      dilemmaIndex: 0,
      totalDilemmas: DILEMMAS.length,
      resolvedCount: 0,
      starlightCaught: 0,
      inResonantZone: false,
      dilemmaResolvedAwaitingNext: false,
      player: {
        x: 640,
        y: 300,
        zoom: 0.08,
        stage: 0
      }
    };
    // DOM elements
    elTitleOverlay;
    elTitleMeta;
    elStartBtn;
    elHud;
    elDilemmaCounter;
    elScoreValue;
    elClarityFill;
    elClarityPct;
    elMuteBtn;
    elStarlightToast;
    elStarlightTitle;
    elStarlightBody;
    elBottomDock;
    elDilemmaCategory;
    elDilemmaTitle;
    elHorizonBadge;
    elThoughtText;
    elZoomSlider;
    elResonantMarker;
    elLensButtons;
    elReframeArea;
    elCuriosityBtn;
    elKindnessBtn;
    elCuriosityPreview;
    elKindnessPreview;
    elResolvedArea;
    elResolvedMemoryText;
    elNextDilemmaBtn;
    elZoomHint;
    elCompleteOverlay;
    elCompleteArchetype;
    elCompleteStats;
    elCompleteList;
    elReplayBtn;
    constructor() {
      this.cacheDom();
      this.sound = new SoundEngine();
      const canvas = document.getElementById("cosmos-canvas");
      this.cosmos = new CosmosCanvas(canvas, {
        onZoomDragDelta: (delta) => this.nudgeZoom(delta),
        onStarlightCollected: (prompt) => this.handleStarlightCollected(prompt)
      });
      this.bindUiEvents();
      this.registerWindowHandle();
      this.hydrateSave();
      this.sound.preload();
      this.updateMuteButton();
      this.syncUi();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    cacheDom() {
      this.elTitleOverlay = document.getElementById("title-overlay");
      this.elTitleMeta = document.getElementById("title-meta");
      this.elStartBtn = document.getElementById("start-btn");
      this.elHud = document.getElementById("hud-top");
      this.elDilemmaCounter = document.getElementById("hud-dilemma-counter");
      this.elScoreValue = document.getElementById("hud-score-value");
      this.elClarityFill = document.getElementById("hud-clarity-fill");
      this.elClarityPct = document.getElementById("hud-clarity-pct");
      this.elMuteBtn = document.getElementById("mute-btn");
      this.elStarlightToast = document.getElementById("starlight-toast");
      this.elStarlightTitle = document.getElementById("starlight-toast-title");
      this.elStarlightBody = document.getElementById("starlight-toast-body");
      this.elBottomDock = document.getElementById("bottom-dock");
      this.elDilemmaCategory = document.getElementById("dilemma-category");
      this.elDilemmaTitle = document.getElementById("dilemma-title");
      this.elHorizonBadge = document.getElementById("horizon-badge");
      this.elThoughtText = document.getElementById("thought-text");
      this.elZoomSlider = document.getElementById("zoom-slider");
      this.elResonantMarker = document.getElementById("resonant-marker");
      this.elLensButtons = document.querySelectorAll(".lens-pill");
      this.elReframeArea = document.getElementById("reframe-area");
      this.elCuriosityBtn = document.getElementById("reframe-curiosity-btn");
      this.elKindnessBtn = document.getElementById("reframe-kindness-btn");
      this.elCuriosityPreview = document.getElementById("reframe-curiosity-preview");
      this.elKindnessPreview = document.getElementById("reframe-kindness-preview");
      this.elResolvedArea = document.getElementById("resolved-area");
      this.elResolvedMemoryText = document.getElementById("resolved-memory-text");
      this.elNextDilemmaBtn = document.getElementById("next-dilemma-btn");
      this.elZoomHint = document.getElementById("zoom-hint");
      this.elCompleteOverlay = document.getElementById("complete-overlay");
      this.elCompleteArchetype = document.getElementById("complete-archetype");
      this.elCompleteStats = document.getElementById("complete-stats");
      this.elCompleteList = document.getElementById("complete-list");
      this.elReplayBtn = document.getElementById("replay-btn");
    }
    async hydrateSave() {
      try {
        const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
        this.lifetimeSave = {
          schemaVersion: 1,
          sessionsCompleted: Number.isFinite(loaded.sessionsCompleted) ? Number(loaded.sessionsCompleted) : 0,
          bestSerenityScore: Number.isFinite(loaded.bestSerenityScore) ? Number(loaded.bestSerenityScore) : 0,
          totalReflections: Number.isFinite(loaded.totalReflections) ? Number(loaded.totalReflections) : 0,
          totalStarlightCaught: Number.isFinite(loaded.totalStarlightCaught) ? Number(loaded.totalStarlightCaught) : 0
        };
        if (this.lifetimeSave.sessionsCompleted > 0) {
          this.elTitleMeta.textContent = `Journeys Completed: ${this.lifetimeSave.sessionsCompleted}  \xB7  Best Serenity: ${this.lifetimeSave.bestSerenityScore}`;
          this.elTitleMeta.classList.remove("hidden");
        }
      } catch {
        this.lifetimeSave = { ...DEFAULT_SAVE };
      }
    }
    persistLifetimeSave() {
      void saveState(SAVE_KEY, this.lifetimeSave);
    }
    getCurrentDilemma() {
      return DILEMMAS[clamp2(this.state.dilemmaIndex, 0, DILEMMAS.length - 1)];
    }
    startGame = () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.resolvedRecords = [];
      this.activeReframeText = null;
      this.wasInResonantZone = false;
      this.state.screen = "playing";
      this.state.score = 0;
      this.state.clarity = 12;
      this.state.dilemmaIndex = 0;
      this.state.resolvedCount = 0;
      this.state.starlightCaught = 0;
      this.state.zoom = 0.06;
      this.state.targetZoom = 0.06;
      this.state.fulcrumAngle = -0.3;
      this.state.inResonantZone = false;
      this.state.dilemmaResolvedAwaitingNext = false;
      this.cosmos.resetForNewSession();
      this.syncUi();
    };
    setZoom = (value) => {
      const clamped = clamp2(value, 0, 1);
      this.state.targetZoom = clamped;
      if (this.state.screen === "playing") {
        this.sound.playZoomChime(clamped);
      }
    };
    nudgeZoom(delta) {
      if (this.state.screen !== "playing" || this.state.dilemmaResolvedAwaitingNext) return;
      this.sound.unlockAndStartBgm();
      this.setZoom(this.state.targetZoom + delta);
    }
    handleChooseReframe(choice) {
      if (this.state.screen !== "playing" || this.state.dilemmaResolvedAwaitingNext) return;
      this.sound.unlockAndStartBgm();
      this.sound.playResolutionChord();
      navigator.vibrate?.(18);
      const dilemma = this.getCurrentDilemma();
      this.activeReframeText = choice.reframedMemory;
      this.state.dilemmaResolvedAwaitingNext = true;
      this.state.resolvedCount++;
      this.state.clarity = clamp2(this.state.clarity + choice.calmBonus, 0, 100);
      this.state.score += 100 + Math.round(this.state.zoom * 50);
      this.resolvedRecords.push({
        dilemmaId: dilemma.id,
        category: dilemma.category,
        title: dilemma.title,
        tone: choice.tone,
        reframedMemory: choice.reframedMemory
      });
      this.cosmos.emitSoothingRipple(true);
      this.syncUi();
    }
    handleNextDilemma() {
      if (!this.state.dilemmaResolvedAwaitingNext) return;
      this.sound.playUiClick();
      if (this.state.dilemmaIndex + 1 >= DILEMMAS.length) {
        this.completeSession();
        return;
      }
      this.state.dilemmaIndex++;
      this.state.dilemmaResolvedAwaitingNext = false;
      this.activeReframeText = null;
      this.wasInResonantZone = false;
      this.state.targetZoom = 0.06;
      this.cosmos.exciteTurbulenceForNewDilemma();
      this.syncUi();
    }
    completeSession() {
      this.state.screen = "gameover";
      this.state.dilemmaResolvedAwaitingNext = false;
      this.state.targetZoom = 0.96;
      this.state.clarity = Math.min(100, Math.max(this.state.clarity, 96));
      this.lifetimeSave.sessionsCompleted += 1;
      this.lifetimeSave.bestSerenityScore = Math.max(
        this.lifetimeSave.bestSerenityScore,
        this.state.score
      );
      this.lifetimeSave.totalReflections += this.resolvedRecords.length;
      this.lifetimeSave.totalStarlightCaught += this.state.starlightCaught;
      this.persistLifetimeSave();
      this.cosmos.emitSoothingRipple(true);
      this.renderCompleteScreen();
      this.syncUi();
    }
    renderCompleteScreen() {
      const curiosityCount = this.resolvedRecords.filter((r) => r.tone === "curiosity").length;
      const kindnessCount = this.resolvedRecords.filter((r) => r.tone === "kindness").length;
      let archetype = "Balanced Stargazer";
      if (curiosityCount >= kindnessCount + 2) {
        archetype = "Curiosity Voyager";
      } else if (kindnessCount >= curiosityCount + 2) {
        archetype = "Kindness Weaver";
      }
      this.elCompleteArchetype.textContent = `Compass Bearing: ${archetype}`;
      this.elCompleteStats.innerHTML = `
      <div class="stat-chip"><span class="stat-label">Cosmic Clarity</span><strong>${Math.round(this.state.clarity)}%</strong></div>
      <div class="stat-chip"><span class="stat-label">Serenity Score</span><strong>${this.state.score}</strong></div>
      <div class="stat-chip"><span class="stat-label">Starlight Insights</span><strong>${this.state.starlightCaught}</strong></div>
    `;
      this.elCompleteList.innerHTML = this.resolvedRecords.map(
        (rec) => `
        <div class="memory-item">
          <div class="memory-item-head">
            <span class="memory-cat">${rec.category}</span>
            <span class="memory-tone tone-${rec.tone}">${rec.tone === "curiosity" ? "Curiosity" : "Kindness"}</span>
          </div>
          <p class="memory-quote">\u201C${rec.reframedMemory}\u201D</p>
        </div>
      `
      ).join("");
    }
    handleStarlightCollected(prompt) {
      this.sound.unlockAndStartBgm();
      this.sound.playStarlightSparkle();
      navigator.vibrate?.(12);
      this.state.starlightCaught++;
      this.state.clarity = clamp2(this.state.clarity + 6, 0, 100);
      this.state.score += 35;
      this.elStarlightTitle.textContent = `\u2726 ${prompt.question}`;
      this.elStarlightBody.textContent = prompt.insight;
      this.elStarlightToast.classList.add("visible");
      window.clearTimeout(this.toastTimeout);
      this.toastTimeout = window.setTimeout(() => {
        this.elStarlightToast.classList.remove("visible");
      }, 4800);
      this.syncHudOnly();
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.elMuteBtn.setAttribute("aria-pressed", String(muted));
      this.elMuteBtn.title = muted ? "Unmute Sound" : "Mute Sound";
      this.elMuteBtn.innerHTML = muted ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>` : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    }
    bindUiEvents() {
      this.elStartBtn.addEventListener("click", () => this.startGame());
      this.elReplayBtn.addEventListener("click", () => this.startGame());
      this.elMuteBtn.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      this.elZoomSlider.addEventListener("input", () => {
        this.sound.unlockAndStartBgm();
        const val = Number(this.elZoomSlider.value) / 100;
        this.setZoom(val);
      });
      this.elLensButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.state.dilemmaResolvedAwaitingNext) return;
          this.sound.unlockAndStartBgm();
          const idx = Number(btn.dataset.lensIndex ?? 0);
          const lens = HORIZON_LENSES[idx];
          if (lens) {
            this.setZoom(lens.zoomValue);
          }
        });
      });
      this.elCuriosityBtn.addEventListener("click", () => {
        const dilemma = this.getCurrentDilemma();
        this.handleChooseReframe(dilemma.reframes[0]);
      });
      this.elKindnessBtn.addEventListener("click", () => {
        const dilemma = this.getCurrentDilemma();
        this.handleChooseReframe(dilemma.reframes[1]);
      });
      this.elNextDilemmaBtn.addEventListener("click", () => {
        this.handleNextDilemma();
      });
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("keyup", this.handleKeyUp);
      window.addEventListener("resize", this.handleResize);
    }
    handleKeyDown = (e) => {
      this.keysHeld.add(e.code);
      if (this.state.screen === "title" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.state.screen === "gameover" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.state.screen !== "playing") return;
      if (e.code === "Digit1") this.setZoom(HORIZON_LENSES[0].zoomValue);
      else if (e.code === "Digit2") this.setZoom(HORIZON_LENSES[1].zoomValue);
      else if (e.code === "Digit3") this.setZoom(HORIZON_LENSES[2].zoomValue);
      else if (e.code === "Digit4") this.setZoom(HORIZON_LENSES[3].zoomValue);
      else if (e.code === "Space") {
        e.preventDefault();
        if (this.state.dilemmaResolvedAwaitingNext) {
          this.handleNextDilemma();
        } else {
          this.cosmos.collectNearestActiveDrift();
        }
      } else if (e.code === "Enter" && this.state.dilemmaResolvedAwaitingNext) {
        e.preventDefault();
        this.handleNextDilemma();
      } else if (e.code === "KeyM") {
        this.sound.toggleMute();
        this.updateMuteButton();
      }
    };
    handleKeyUp = (e) => {
      this.keysHeld.delete(e.code);
    };
    handleResize = () => {
      this.cosmos.resize();
    };
    pollInputs(dt) {
      if (this.state.screen !== "playing" || this.state.dilemmaResolvedAwaitingNext) return;
      let zoomDelta = 0;
      if (this.keysHeld.has("ArrowRight") || this.keysHeld.has("KeyD") || this.keysHeld.has("ArrowUp") || this.keysHeld.has("KeyW")) {
        zoomDelta += 0.42 * dt;
      }
      if (this.keysHeld.has("ArrowLeft") || this.keysHeld.has("KeyA") || this.keysHeld.has("ArrowDown") || this.keysHeld.has("KeyS")) {
        zoomDelta -= 0.42 * dt;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const ax = pad.axes[0] ?? 0;
        const ay = -(pad.axes[1] ?? 0);
        if (Math.abs(ax) > 0.2) zoomDelta += ax * 0.48 * dt;
        if (Math.abs(ay) > 0.2) zoomDelta += ay * 0.48 * dt;
        const now = performance.now();
        if (pad.buttons[0]?.pressed && now - this.lastGamepadStep > 350) {
          this.lastGamepadStep = now;
          if (this.state.inResonantZone) {
            this.handleChooseReframe(this.getCurrentDilemma().reframes[0]);
          } else {
            this.cosmos.collectNearestActiveDrift();
          }
        }
        if (pad.buttons[1]?.pressed && now - this.lastGamepadStep > 350) {
          this.lastGamepadStep = now;
          if (this.state.inResonantZone) {
            this.handleChooseReframe(this.getCurrentDilemma().reframes[1]);
          }
        }
      }
      if (Math.abs(zoomDelta) > 1e-4) {
        this.setZoom(this.state.targetZoom + zoomDelta);
      }
    }
    stepSimulation(dt) {
      const safeDt = Math.min(0.1, Math.max(0, dt));
      this.pollInputs(safeDt);
      if (this.state.screen === "title") {
        const t = performance.now() * 4e-4;
        this.state.targetZoom = 0.52 + Math.sin(t) * 0.22;
      }
      this.state.zoom += (this.state.targetZoom - this.state.zoom) * Math.min(1, safeDt * 6.5);
      const targetFulcrum = this.state.dilemmaResolvedAwaitingNext ? 0.14 : -0.32 + this.state.zoom * 0.46;
      this.state.fulcrumAngle += (targetFulcrum - this.state.fulcrumAngle) * Math.min(1, safeDt * 5.2);
      const dilemma = this.getCurrentDilemma();
      const inResonant = this.state.screen === "playing" && !this.state.dilemmaResolvedAwaitingNext && this.state.zoom >= dilemma.targetZoomMin;
      if (inResonant && !this.wasInResonantZone) {
        this.sound.playResonantLock();
      }
      this.wasInResonantZone = inResonant;
      this.state.inResonantZone = inResonant;
      const stage = getStageForZoom(this.state.zoom);
      const center = this.cosmos.getStageCenter();
      this.state.player = {
        x: Math.round(center.x),
        y: Math.round(center.y),
        zoom: Number(this.state.zoom.toFixed(3)),
        stage
      };
      const topSafePx = this.state.screen === "playing" ? 68 : 24;
      const dockRect = this.state.screen === "playing" ? this.elBottomDock.getBoundingClientRect() : null;
      const bottomSafePx = dockRect && dockRect.height > 0 ? dockRect.height + 16 : 24;
      const renderState = {
        screen: this.state.screen,
        zoom: this.state.zoom,
        clarity: this.state.clarity,
        fulcrumAngle: this.state.fulcrumAngle,
        resonantZoom: dilemma.resonantZoom,
        inResonantZone: this.state.inResonantZone,
        dilemmaResolved: this.state.dilemmaResolvedAwaitingNext,
        topSafePx,
        bottomSafePx
      };
      this.cosmos.update(safeDt, renderState);
      this.cosmos.render(renderState);
      if (this.state.screen === "playing") {
        this.syncDynamicPlayingElements(dilemma, stage);
      }
    }
    syncDynamicPlayingElements(dilemma, stage) {
      const sliderPct = Math.round(this.state.zoom * 100);
      if (document.activeElement !== this.elZoomSlider) {
        this.elZoomSlider.value = String(sliderPct);
      }
      const lens = HORIZON_LENSES[stage];
      this.elHorizonBadge.textContent = lens.fullLabel;
      this.elHorizonBadge.classList.toggle("is-resonant", this.state.inResonantZone);
      if (!this.state.dilemmaResolvedAwaitingNext) {
        this.elThoughtText.textContent = dilemma.thoughts[stage];
      }
      this.elLensButtons.forEach((btn) => {
        const idx = Number(btn.dataset.lensIndex ?? 0);
        btn.classList.toggle("active", idx === stage);
      });
      this.elReframeArea.classList.toggle(
        "hidden",
        !this.state.inResonantZone || this.state.dilemmaResolvedAwaitingNext
      );
      this.elZoomHint.classList.toggle(
        "hidden",
        this.state.inResonantZone || this.state.dilemmaResolvedAwaitingNext
      );
    }
    syncHudOnly() {
      this.elDilemmaCounter.textContent = `Dilemma ${Math.min(
        this.state.dilemmaIndex + 1,
        DILEMMAS.length
      )} / ${DILEMMAS.length}`;
      this.elScoreValue.textContent = String(this.state.score);
      const pct = Math.round(this.state.clarity);
      this.elClarityFill.style.width = `${pct}%`;
      this.elClarityPct.textContent = `${pct}%`;
    }
    syncUi() {
      const isTitle = this.state.screen === "title";
      const isPlaying = this.state.screen === "playing";
      const isComplete = this.state.screen === "gameover";
      this.elTitleOverlay.classList.toggle("hidden", !isTitle);
      this.elHud.classList.toggle("hidden", !isPlaying);
      this.elBottomDock.classList.toggle("hidden", !isPlaying);
      this.elCompleteOverlay.classList.toggle("hidden", !isComplete);
      if (!isPlaying) return;
      const dilemma = this.getCurrentDilemma();
      const stage = getStageForZoom(this.state.zoom);
      this.syncHudOnly();
      this.elDilemmaCategory.textContent = dilemma.category;
      this.elDilemmaTitle.textContent = dilemma.title;
      this.elResonantMarker.style.left = `${Math.round(dilemma.resonantZoom * 100)}%`;
      this.elCuriosityPreview.textContent = dilemma.reframes[0].reframedMemory;
      this.elKindnessPreview.textContent = dilemma.reframes[1].reframedMemory;
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      this.elZoomHint.textContent = isTouch ? "Slide or drag upward to zoom out toward the golden horizon" : "Zoom out with the slider, scroll wheel, or arrow keys to unlock clarity";
      this.elResolvedArea.classList.toggle("hidden", !this.state.dilemmaResolvedAwaitingNext);
      if (this.state.dilemmaResolvedAwaitingNext && this.activeReframeText) {
        this.elResolvedMemoryText.textContent = `\u201C${this.activeReframeText}\u201D`;
        this.elNextDilemmaBtn.textContent = this.state.dilemmaIndex + 1 >= DILEMMAS.length ? "View Meaning Compass" : "Next Dilemma \u2192";
      }
      this.syncDynamicPlayingElements(dilemma, stage);
    }
    loop = (timestamp) => {
      const dt = (timestamp - this.lastTimestamp) / 1e3;
      this.lastTimestamp = timestamp;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    registerWindowHandle() {
      window.game = {
        state: this.state,
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(stepDt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTimestamp = performance.now();
        },
        setZoom: (value) => {
          this.setZoom(value);
          this.stepSimulation(0.016);
        },
        startGame: () => {
          this.startGame();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("keydown", this.handleKeyDown);
      window.removeEventListener("keyup", this.handleKeyUp);
      window.removeEventListener("resize", this.handleResize);
      this.cosmos.dispose();
      this.sound.dispose();
    }
  };
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    new CosmicMeaningCompassApp();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void boot());
  } else {
    void boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZEVuZ2luZS50cyIsICIuLi9zcmMvZGF0YS9kaWxlbW1hcy50cyIsICIuLi9zcmMvZW5naW5lL2Nvc21vc0NhbnZhcy50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBCR01fS0VZID0gJ2Nvc21pY19hbWJpZW50JztcbmNvbnN0IEJHTV9VUkwgPSAnYXNzZXRzL2F1ZGlvL2Nvc21pY19hbWJpZW50Lm1wMyc7XG5cbi8vIFdhcm0gRC1tYWpvcjkgLyBwZW50YXRvbmljIG5vdGVzIChIeilcbmNvbnN0IFpPT01fU0NBTEUgPSBbMjIwLjAsIDI0Ni45NCwgMjkzLjY2LCAzMjkuNjMsIDM2OS45OSwgNDQwLjAsIDQ5My44OCwgNTg3LjMzXTtcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0Wm9vbUNoaW1lVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdFpvb21CdWNrZXQgPSAtMTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjb3NtaWNfbWVhbmluZ19jb21wYXNzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHsgW0JHTV9LRVldOiBCR01fVVJMIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKEJHTV9LRVkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbShCR01fS0VZLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC44NSwgZmFkZU1zOiAxNDAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oQkdNX0tFWSwgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuODUsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICAvKiogU29mdCBoYXJtb25pYyBjaGltZSBhcyBwZXJzcGVjdGl2ZSB6b29tIGNyb3NzZXMgc21vb3RoIGludGVydmFscyAqL1xuICBwdWJsaWMgcGxheVpvb21DaGltZSh6b29tOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IGJ1Y2tldCA9IE1hdGgubWluKFpPT01fU0NBTEUubGVuZ3RoIC0gMSwgTWF0aC5tYXgoMCwgTWF0aC5mbG9vcih6b29tICogWk9PTV9TQ0FMRS5sZW5ndGgpKSk7XG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAoYnVja2V0ID09PSB0aGlzLmxhc3Rab29tQnVja2V0ICYmIG5vd01zIC0gdGhpcy5sYXN0Wm9vbUNoaW1lVGltZSA8IDIyMCkgcmV0dXJuO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdFpvb21DaGltZVRpbWUgPCA5MCkgcmV0dXJuO1xuXG4gICAgdGhpcy5sYXN0Wm9vbUJ1Y2tldCA9IGJ1Y2tldDtcbiAgICB0aGlzLmxhc3Rab29tQ2hpbWVUaW1lID0gbm93TXM7XG5cbiAgICBjb25zdCBmcmVxID0gWk9PTV9TQ0FMRVtidWNrZXRdO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgaGFybW9uaWMgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuXG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIGhhcm1vbmljLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGhhcm1vbmljLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxICogMiwgbm93KTtcblxuICAgIGNvbnN0IGhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBoR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDggKyB6b29tICogMC4wOCwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSwgbm93ICsgMC4wMjUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC42NSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBoYXJtb25pYy5jb25uZWN0KGhHYWluKTtcbiAgICBoR2Fpbi5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuXG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgaGFybW9uaWMuc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjcpO1xuICAgIGhhcm1vbmljLnN0b3Aobm93ICsgMC43KTtcbiAgfVxuXG4gIC8qKiBMdXNoIHdhcm0gc3VucmlzZSBjaG9yZCB3aGVuIGEgZGlsZW1tYSBpcyByZXdyaXR0ZW4gYW5kIHJlc29sdmVkICovXG4gIHB1YmxpYyBwbGF5UmVzb2x1dGlvbkNob3JkKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIC8vIERtYWo5IGFycGVnZ2lvOiBENCwgRiM0LCBBNCwgQyM1LCBFNSwgQTVcbiAgICBjb25zdCBub3RlcyA9IFsyOTMuNjYsIDM2OS45OSwgNDQwLjAsIDU1NC4zNywgNjU5LjI1LCA4ODAuMF07XG5cbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gbm93ICsgaWR4ICogMC4wNzU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICAgIG9zYy50eXBlID0gaWR4ICUgMiA9PT0gMCA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcblxuICAgICAgY29uc3QgcGVhayA9IGlkeCA9PT0gMCA/IDAuMTQgOiAwLjA5NTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKHBlYWssIHN0YXJ0ICsgMC4wNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0ICsgMS44NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG5cbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDEuOSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogRGVsaWNhdGUgZ2xvY2tlbnNwaWVsIHNwYXJrbGUgd2hlbiBjYXRjaGluZyBhIFN0YXJsaWdodCBEcmlmdCAqL1xuICBwdWJsaWMgcGxheVN0YXJsaWdodFNwYXJrbGUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgZnJlcXMgPSBbNzgzLjk5LCAxMDQ2LjUsIDEzMTguNTEsIDE1NjcuOThdO1xuXG4gICAgZnJlcXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNTU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCB0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMC41NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG5cbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjYpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIFN1YnRsZSByZXNvbmFudCBjaGltZSB3aGVuIGVudGVyaW5nIHRoZSBnb2xkZW4gYWxpZ25tZW50IHpvbmUgKi9cbiAgcHVibGljIHBsYXlSZXNvbmFudExvY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgWzQ0MC4wLCA2NTkuMjVdLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cgKyBpICogMC4wNCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBpICogMC4wNCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA4LCBub3cgKyBpICogMC4wNCArIDAuMDMpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBpICogMC4wNCArIDAuNyk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGkgKiAwLjA0KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGkgKiAwLjA0ICsgMC43NSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogU29mdCB0YWN0aWxlIGdsYXNzIGNsaWNrIGZvciBVSSBidXR0b25zICovXG4gIHB1YmxpYyBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzNDAsIG5vdyArIDAuMDYpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA4LCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjA3KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IERpbGVtbWFTY2VuYXJpbywgSG9yaXpvbkxlbnMsIFN0YXJsaWdodFByb21wdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEhPUklaT05fTEVOU0VTOiByZWFkb25seSBIb3Jpem9uTGVuc1tdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgc2hvcnRMYWJlbDogJ1RvZGF5JyxcbiAgICBmdWxsTGFiZWw6IFwiVG9kYXkncyBFbWJhcnJhc3NtZW50XCIsXG4gICAgem9vbVZhbHVlOiAwLjA2LFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgc2hvcnRMYWJlbDogJzEgWWVhcicsXG4gICAgZnVsbExhYmVsOiAnMSBZZWFyIExhdGVyJyxcbiAgICB6b29tVmFsdWU6IDAuMzYsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICBzaG9ydExhYmVsOiAnMTAgWWVhcnMnLFxuICAgIGZ1bGxMYWJlbDogJzEwIFllYXJzIExhdGVyJyxcbiAgICB6b29tVmFsdWU6IDAuNjgsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBzaG9ydExhYmVsOiAnMTAwIFllYXJzJyxcbiAgICBmdWxsTGFiZWw6ICcxMDAtWWVhciBDb3NtaWMgSG9yaXpvbicsXG4gICAgem9vbVZhbHVlOiAwLjk2LFxuICB9LFxuXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IERJTEVNTUFTOiByZWFkb25seSBEaWxlbW1hU2NlbmFyaW9bXSA9IFtcbiAge1xuICAgIGlkOiAnZmVhci1vZi1mYWlsdXJlJyxcbiAgICBjYXRlZ29yeTogJ0ZlYXIgb2YgRmFpbHVyZScsXG4gICAgdGl0bGU6ICdUaGUgU3R1bWJsZWQgUGl0Y2gnLFxuICAgIHRob3VnaHRzOiBbXG4gICAgICAnXCJNeSB2b2ljZSBzaG9vayBpbiBmcm9udCBvZiB0aGUgd2hvbGUgcm9vbS4gRXZlcnlvbmUgc2F3IG1lIGZhbHRlclx1MjAxNEkgYmxldyBteSBvbmUgc2hvdC5cIicsXG4gICAgICAnXCJBIHllYXIgZnJvbSBub3csIG1vc3QgcGVvcGxlIHdpbGwgYmFyZWx5IHJlY2FsbCB0aGUgc2xpZGVzXHUyMDE0b25seSB0aGF0IEkgY2FyZWQgZW5vdWdoIHRvIHNob3cgdXAuXCInLFxuICAgICAgJ1wiSW4gdGVuIHllYXJzLCB0aGlzIHNoYWt5IG1vcm5pbmcgaXMganVzdCBjaGFwdGVyIG9uZSBvZiBob3cgSSBsZWFybmVkIHRvIHNwZWFrIHdpdGggY291cmFnZS5cIicsXG4gICAgICAnXCJVbmRlciBhIDEzLjgtYmlsbGlvbi15ZWFyIHNreSwgdHJ5aW5nIHNvbWV0aGluZyBicmF2ZSB3aXRoIGEgdHJlbWJsaW5nIHZvaWNlIGlzIHB1cmUgc3RhcmR1c3QgaW4gbW90aW9uLlwiJyxcbiAgICBdLFxuICAgIHRhcmdldFpvb21NaW46IDAuNjIsXG4gICAgcmVzb25hbnRab29tOiAwLjcyLFxuICAgIHJlZnJhbWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZm9mLWN1cmlvc2l0eScsXG4gICAgICAgIHRvbmU6ICdjdXJpb3NpdHknLFxuICAgICAgICBsYWJlbDogJ0N1cmlvc2l0eSBMZW5zJyxcbiAgICAgICAgcmVmcmFtZWRNZW1vcnk6ICdFdmVyeSBzaGFreSBhdHRlbXB0IGlzIGFuIGV4cGVyaW1lbnRcdTIwMTRJIGdhdGhlcmVkIGxpdmUgZGF0YSBvbiBjb3VyYWdlIHRvZGF5LicsXG4gICAgICAgIGNhbG1Cb251czogMTgsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZvZi1raW5kbmVzcycsXG4gICAgICAgIHRvbmU6ICdraW5kbmVzcycsXG4gICAgICAgIGxhYmVsOiAnS2luZG5lc3MgTGVucycsXG4gICAgICAgIHJlZnJhbWVkTWVtb3J5OiAnQSB0cmVtYmxpbmcgdm9pY2UgbWVhbnMgSSBjYXJlZCBkZWVwbHk7IEkgY2FuIG9mZmVyIG15c2VsZiB0aGUgZ3JhY2UgSSB3b3VsZCBnaXZlIGEgZnJpZW5kLicsXG4gICAgICAgIGNhbG1Cb251czogMTgsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BlcmZlY3Rpb25pc20nLFxuICAgIGNhdGVnb3J5OiAnUGVyZmVjdGlvbmlzbScsXG4gICAgdGl0bGU6ICdUaGUgVW5maW5pc2hlZCBDYW52YXMnLFxuICAgIHRob3VnaHRzOiBbXG4gICAgICAnXCJJZiB0aGlzIHdvcmsgaXNuXFwndCBzcG90bGVzcywgSSBzaG91bGRuXFwndCBzaGFyZSBpdCBhdCBhbGwuIEV2ZXJ5IHNtYWxsIGZsYXcgZmVlbHMgYmxpbmRpbmcuXCInLFxuICAgICAgJ1wiTmV4dCB5ZWFyLCBJIHdvblxcJ3Qgbm90aWNlIHRoZSB0aW55IHVuZXZlbiBzZWFtXHUyMDE0SVxcJ2xsIGJlIGdyYXRlZnVsIEkgZmluaXNoZWQgYW5kIGtlcHQgY3JlYXRpbmcuXCInLFxuICAgICAgJ1wiQSBkZWNhZGUgZnJvbSBub3csIHRoZSBpbXBlcmZlY3QgcGllY2VzIEkgZGFyZWQgdG8gcmVsZWFzZSB3aWxsIHRlbGwgdGhlIHRydWVzdCBzdG9yeSBvZiBteSBncm93dGguXCInLFxuICAgICAgJ1wiRXZlbiBnYWxheGllcyBzcGlyYWwgYXN5bW1ldHJpY2FsbHk7IHRoZSB1bml2ZXJzZSBuZXZlciB3YWl0ZWQgZm9yIHBlcmZlY3Rpb24gdG8gc2hpbmUuXCInLFxuICAgIF0sXG4gICAgdGFyZ2V0Wm9vbU1pbjogMC43OCxcbiAgICByZXNvbmFudFpvb206IDAuOTIsXG4gICAgcmVmcmFtZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwZXJmLWN1cmlvc2l0eScsXG4gICAgICAgIHRvbmU6ICdjdXJpb3NpdHknLFxuICAgICAgICBsYWJlbDogJ0N1cmlvc2l0eSBMZW5zJyxcbiAgICAgICAgcmVmcmFtZWRNZW1vcnk6ICdTaGFyaW5nIHVuZmluaXNoZWQgYmVhdXR5IGludml0ZXMgZGlzY292ZXJ5OyBwZXJmZWN0aW9uIGlzIGEgd2FsbCwgY3VyaW9zaXR5IGlzIGEgZG9vci4nLFxuICAgICAgICBjYWxtQm9udXM6IDE4LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwZXJmLWtpbmRuZXNzJyxcbiAgICAgICAgdG9uZTogJ2tpbmRuZXNzJyxcbiAgICAgICAgbGFiZWw6ICdLaW5kbmVzcyBMZW5zJyxcbiAgICAgICAgcmVmcmFtZWRNZW1vcnk6ICdIdW1hbiBmaW5nZXJwcmludHMgYXJlIHdoYXQgbWFrZSBhcnQgd2FybVx1MjAxNEkgYW0gYWxsb3dlZCB0byBiZSBhIHdvcmsgaW4gcHJvZ3Jlc3MuJyxcbiAgICAgICAgY2FsbUJvbnVzOiAxOCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29tcGFyaW5nLXRpbWVsaW5lcycsXG4gICAgY2F0ZWdvcnk6ICdDb21wYXJpbmcgVGltZWxpbmVzJyxcbiAgICB0aXRsZTogJ1RoZSBTY3JvbGxpbmcgTWlycm9yJyxcbiAgICB0aG91Z2h0czogW1xuICAgICAgJ1wiRXZlcnlvbmUgbXkgYWdlIHNlZW1zIHRocmVlIGNoYXB0ZXJzIGFoZWFkLiBJXFwnbSBmYWxsaW5nIHBlcm1hbmVudGx5IGJlaGluZCBteSBvd24gbGlmZS5cIicsXG4gICAgICAnXCJBIHllYXIgbGF0ZXIsIHRob3NlIGhpZ2hsaWdodCByZWVscyBibHVyIHRvZ2V0aGVyIHdoaWxlIG15IHF1aWV0IGRhaWx5IHN0ZXBzIHF1aWV0bHkgY29tcG91bmQuXCInLFxuICAgICAgJ1wiVGVuIHllYXJzIG91dCwgbm8gb25lIG1lYXN1cmVzIGEgbWVhbmluZ2Z1bCBsaWZlIGJ5IHdobyBzcHJpbnRlZCBmYXN0ZXN0IGluIHRoZWlyIHR3ZW50aWVzLlwiJyxcbiAgICAgICdcIkluIGNvc21pYyB0aW1lLCBvdXIgbGl2ZXMgYXJlIGJyaWVmIGZpcmVmbHkgc3BhcmtzXHUyMDE0ZWFjaCBnbG93aW5nIG9uIGl0cyBvd24gdW5yZXBlYXRhYmxlIHJoeXRobS5cIicsXG4gICAgXSxcbiAgICB0YXJnZXRab29tTWluOiAwLjYyLFxuICAgIHJlc29uYW50Wm9vbTogMC43NCxcbiAgICByZWZyYW1lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NvbXAtY3VyaW9zaXR5JyxcbiAgICAgICAgdG9uZTogJ2N1cmlvc2l0eScsXG4gICAgICAgIGxhYmVsOiAnQ3VyaW9zaXR5IExlbnMnLFxuICAgICAgICByZWZyYW1lZE1lbW9yeTogJ090aGVyIHBlb3BsZVxcJ3MgcGF0aHMgYXJlblxcJ3QgYSBzY29yZWJvYXJkOyB0aGV5XFwncmUgcHJvb2Ygb2YgaG93IG1hbnkgd2F5cyBhIGxpZmUgY2FuIGJsb29tLicsXG4gICAgICAgIGNhbG1Cb251czogMTgsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NvbXAta2luZG5lc3MnLFxuICAgICAgICB0b25lOiAna2luZG5lc3MnLFxuICAgICAgICBsYWJlbDogJ0tpbmRuZXNzIExlbnMnLFxuICAgICAgICByZWZyYW1lZE1lbW9yeTogJ015IHRpbWVsaW5lIGlzIG5vdCBsYXRlXHUyMDE0aXQgaXMgc2ltcGx5IG1pbmUsIHVuZm9sZGluZyBhdCB0aGUgcGFjZSBvZiByZWFsIHJvb3RzLicsXG4gICAgICAgIGNhbG1Cb251czogMTgsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2F3a3dhcmQtbW9tZW50JyxcbiAgICBjYXRlZ29yeTogJ0F3a3dhcmQgU29jaWFsIE1vbWVudCcsXG4gICAgdGl0bGU6ICdUaGUgMiBBLk0uIFJlcGxheScsXG4gICAgdGhvdWdodHM6IFtcbiAgICAgICdcIldoeSBkaWQgSSB0ZWxsIHRoYXQgY2x1bmt5IGpva2UgYXQgZGlubmVyPyBJIGNhblxcJ3Qgc3RvcCByZXBsYXlpbmcgdGhlIHR3byBzZWNvbmRzIG9mIHNpbGVuY2UuXCInLFxuICAgICAgJ1wiQSB5ZWFyIGZyb20gbm93LCBub2JvZHkgcmVtZW1iZXJzIHRoZSBwdW5jaGxpbmVcdTIwMTRvbmx5IHRoZSB3YXJtdGggb2Ygc2hhcmluZyBhIHRhYmxlIHRvZ2V0aGVyLlwiJyxcbiAgICAgICdcIkluIHRlbiB5ZWFycywgbXkgaGFybWxlc3MgYXdrd2FyZG5lc3MgaXMganVzdCBlbmRlYXJpbmcgcHJvb2YgdGhhdCBJIHJlYWNoZWQgb3V0IGZvciBjb25uZWN0aW9uLlwiJyxcbiAgICAgICdcIk91dCBvZiBpbmZpbml0ZSBlbXB0eSBzcGFjZSwgdHdvIGNsdXN0ZXJzIG9mIGF0b21zIGxhdWdoZWQgY2x1bXNpbHkgb3ZlciB3YXJtIGZvb2QuIFdoYXQgYSBtaXJhY2xlLlwiJyxcbiAgICBdLFxuICAgIHRhcmdldFpvb21NaW46IDAuNTYsXG4gICAgcmVzb25hbnRab29tOiAwLjY4LFxuICAgIHJlZnJhbWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYXdrLWN1cmlvc2l0eScsXG4gICAgICAgIHRvbmU6ICdjdXJpb3NpdHknLFxuICAgICAgICBsYWJlbDogJ0N1cmlvc2l0eSBMZW5zJyxcbiAgICAgICAgcmVmcmFtZWRNZW1vcnk6ICdBd2t3YXJkbmVzcyBpcyBqdXN0IHRoZSBoYXJtbGVzcyBzdGF0aWMgb2YgYmVpbmcgZ2VudWluZWx5IGh1bWFuIGluIHJlYWwgdGltZS4nLFxuICAgICAgICBjYWxtQm9udXM6IDE4LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhd2sta2luZG5lc3MnLFxuICAgICAgICB0b25lOiAna2luZG5lc3MnLFxuICAgICAgICBsYWJlbDogJ0tpbmRuZXNzIExlbnMnLFxuICAgICAgICByZWZyYW1lZE1lbW9yeTogJ0kgZm9yZ2l2ZSBteSAyIEEuTS4gc2VsZlx1MjAxNHJlYWNoaW5nIGZvciBsYXVnaHRlciBhbmQgd2FybXRoIGlzIGFsd2F5cyB3b3J0aCBhIGNsdW1zeSBiZWF0LicsXG4gICAgICAgIGNhbG1Cb251czogMTgsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyZWF0aXZlLWJsb2NrJyxcbiAgICBjYXRlZ29yeTogJ0NyZWF0aXZlIEJsb2NrJyxcbiAgICB0aXRsZTogJ1RoZSBCbGFuayBIb3Jpem9uJyxcbiAgICB0aG91Z2h0czogW1xuICAgICAgJ1wiVGhlIHBhZ2UgaXMgZW1wdHkgYW5kIG5vdGhpbmcgZmVlbHMgb3JpZ2luYWwuIE1heWJlIG15IHNwYXJrIGhhcyBmaW5hbGx5IHJ1biBkcnkuXCInLFxuICAgICAgJ1wiQSB5ZWFyIGZyb20gbm93LCB0aGlzIHF1aWV0IHdpbnRlciB3aWxsIGxvb2sgbGlrZSB0aGUgcmVzdCBwZXJpb2QgcmlnaHQgYmVmb3JlIGEgbmV3IHNlYXNvbi5cIicsXG4gICAgICAnXCJUZW4geWVhcnMgb24sIGV2ZXJ5IGZhbGxvdyB3ZWVrIHdhcyBzaW1wbHkgY29tcG9zdCBmb3IgaWRlYXMgSSBoYWRuXFwndCBsaXZlZCBlbm91Z2ggdG8gd3JpdGUgeWV0LlwiJyxcbiAgICAgICdcIlRoZSBjb3Ntb3Mgc3BlbnQgYmlsbGlvbnMgb2YgeWVhcnMgaW4gcXVpZXQgZGFyayBiZWZvcmUgaWduaXRpbmcgYSBzaW5nbGUgc3Rhclx1MjAxNHJlc3QgaXMgcGFydCBvZiBjcmVhdGlvbi5cIicsXG4gICAgXSxcbiAgICB0YXJnZXRab29tTWluOiAwLjgwLFxuICAgIHJlc29uYW50Wm9vbTogMC45NCxcbiAgICByZWZyYW1lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Jsay1jdXJpb3NpdHknLFxuICAgICAgICB0b25lOiAnY3VyaW9zaXR5JyxcbiAgICAgICAgbGFiZWw6ICdDdXJpb3NpdHkgTGVucycsXG4gICAgICAgIHJlZnJhbWVkTWVtb3J5OiAnSSBkb25cXCd0IG5lZWQgYSBtYXN0ZXJwaWVjZSB0b2RheVx1MjAxNGp1c3Qgb25lIHRpbnkgcGxheWZ1bCBxdWVzdGlvbiB0byBmb2xsb3cuJyxcbiAgICAgICAgY2FsbUJvbnVzOiAyMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmxrLWtpbmRuZXNzJyxcbiAgICAgICAgdG9uZTogJ2tpbmRuZXNzJyxcbiAgICAgICAgbGFiZWw6ICdLaW5kbmVzcyBMZW5zJyxcbiAgICAgICAgcmVmcmFtZWRNZW1vcnk6ICdFdmVuIHdoZW4gSSBtYWtlIG5vdGhpbmcsIEkgYW0gc3RpbGwgd29ydGh5IG9mIG11c2ljLCByZXN0LCBhbmQgd29uZGVyLicsXG4gICAgICAgIGNhbG1Cb251czogMjAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1RBUkxJR0hUX1BST01QVFM6IHJlYWRvbmx5IFN0YXJsaWdodFByb21wdFtdID0gW1xuICB7XG4gICAgaWQ6ICdzbWFsbG5lc3MtZnJlZWRvbScsXG4gICAgcXVlc3Rpb246ICdXaGF0IGlmIHNtYWxsbmVzcyBpcyBmcmVlZG9tPycsXG4gICAgaW5zaWdodDogJ1doZW4gdGhlIHVuaXZlcnNlIGlzIHZhc3QsIHlvdSBhcmUgZnJlZSB0byBleHBsb3JlIHdpdGhvdXQgdGhlIHByZXNzdXJlIG9mIHBlcmZlY3Rpb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb25lLXNvbmcnLFxuICAgIHF1ZXN0aW9uOiAnV2hhdCBzb25nIGZlZWxzIGxpa2Ugc3VucmlzZT8nLFxuICAgIGluc2lnaHQ6ICdPdXQgb2YgYWxsIGNvc21pYyBwb3NzaWJpbGl0aWVzLCB5b3UgZ2V0IHRvIGhlYXIgbWVsb2RpZXMgYW5kIGZlZWwgdGhlbSByZXNvbmF0ZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnZW50bGUtZnJpZW5kJyxcbiAgICBxdWVzdGlvbjogJ0hvdyB3b3VsZCB5b3UgY29tZm9ydCBhIGZyaWVuZCByaWdodCBub3c/JyxcbiAgICBpbnNpZ2h0OiAnS2luZG5lc3MgdHVybnMgaW53YXJkIGp1c3QgYXMgZWFzaWx5IGFzIGl0IHJlYWNoZXMgb3V0d2FyZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmYWlsdXJlLWRhdGEnLFxuICAgIHF1ZXN0aW9uOiAnV2hhdCBpZiBtaXN0YWtlcyBhcmUganVzdCBzdGFyZHVzdD8nLFxuICAgIGluc2lnaHQ6ICdFdmVyeSBtaXNzdGVwIHNpbXBseSByZXNoYXBlcyB0aGUgb3JiaXRcdTIwMTRuZXZlciBlcmFzaW5nIHlvdXIgd29ydGguJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncXVpZXQtd29uZGVyJyxcbiAgICBxdWVzdGlvbjogJ05vdGljZSBvbmUgaW1wcm9iYWJsZSBiZWF1dHkgdG9kYXkuJyxcbiAgICBpbnNpZ2h0OiAnV2FybSB0ZWEsIGEgZnJpZW5kXFwncyBsYXVnaCwgZXZlbmluZyBsaWdodFx1MjAxNHNtYWxsIHdvbmRlcnMgYXJlIHRoZSB3aG9sZSBwb2ludC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjdXJpb3VzLXN0ZXAnLFxuICAgIHF1ZXN0aW9uOiAnV2hhdCB3b3VsZCBjdXJpb3NpdHkgdHJ5IG5leHQ/JyxcbiAgICBpbnNpZ2h0OiAnQ3VyaW9zaXR5IGFza3MgXCJ3aGF0IGhhcHBlbnMgaWY/XCIgaW5zdGVhZCBvZiBcIndoYXQgaWYgSSBmYWlsP1wiJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgSE9SSVpPTl9MRU5TRVMsIFNUQVJMSUdIVF9QUk9NUFRTIH0gZnJvbSAnLi4vZGF0YS9kaWxlbW1hcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEFjdGl2ZVN0YXJsaWdodERyaWZ0LFxuICBSaXBwbGVXYXZlLFxuICBTcGFya2xlQnVyc3QsXG4gIFN0YXJQYXJ0aWNsZSxcbiAgU3RhcmxpZ2h0UHJvbXB0LFxuICBUdXJidWxlbmNlTW90ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvc21vc0NhbGxiYWNrcyB7XG4gIG9uWm9vbURyYWdEZWx0YTogKGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU3RhcmxpZ2h0Q29sbGVjdGVkOiAocHJvbXB0OiBTdGFybGlnaHRQcm9tcHQsIHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENvc21vc1JlbmRlclN0YXRlIHtcbiAgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJztcbiAgem9vbTogbnVtYmVyOyAvLyAwLi4xXG4gIGNsYXJpdHk6IG51bWJlcjsgLy8gMC4uMTAwXG4gIGZ1bGNydW1BbmdsZTogbnVtYmVyOyAvLyByYWRpYW5zXG4gIHJlc29uYW50Wm9vbTogbnVtYmVyOyAvLyAwLi4xXG4gIGluUmVzb25hbnRab25lOiBib29sZWFuO1xuICBkaWxlbW1hUmVzb2x2ZWQ6IGJvb2xlYW47XG4gIHRvcFNhZmVQeDogbnVtYmVyO1xuICBib3R0b21TYWZlUHg6IG51bWJlcjtcbn1cblxuZnVuY3Rpb24gbGVycChhOiBudW1iZXIsIGI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIGEgKyAoYiAtIGEpICogdDtcbn1cblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZXhwb3J0IGNsYXNzIENvc21vc0NhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IENvc21vc0NhbGxiYWNrcztcblxuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBwcml2YXRlIHN0YXJzOiBTdGFyUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBUdXJidWxlbmNlTW90ZVtdID0gW107XG4gIHByaXZhdGUgcmlwcGxlczogUmlwcGxlV2F2ZVtdID0gW107XG4gIHByaXZhdGUgZHJpZnRzOiBBY3RpdmVTdGFybGlnaHREcmlmdFtdID0gW107XG4gIHByaXZhdGUgc3BhcmtsZXM6IFNwYXJrbGVCdXJzdFtdID0gW107XG5cbiAgcHJpdmF0ZSBuZXh0RHJpZnRJZCA9IDE7XG4gIHByaXZhdGUgZHJpZnRTcGF3blRpbWVyID0gNC4yO1xuICBwcml2YXRlIHByb21wdEN1cnNvciA9IDA7XG5cbiAgLy8gUG9pbnRlciBkcmFnIHN0YXRlIGZvciBzbW9vdGggZGlyZWN0IGNhbnZhcyB6b29tIGNhbGlicmF0aW9uXG4gIHByaXZhdGUgYWN0aXZlUG9pbnRlcklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBsYXN0RHJhZ1kgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdab29tID0gZmFsc2U7XG4gIHByaXZhdGUgaG92ZXJlZERyaWZ0SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENhY2hlZCBzdGFnZSBnZW9tZXRyeVxuICBwcml2YXRlIGNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgY2VudGVyWSA9IDMwMDtcbiAgcHJpdmF0ZSBtYXhSaW5nUmFkaXVzID0gMTgwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIGNhbGxiYWNrczogQ29zbW9zQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLmluaXRTdGFycygpO1xuICAgIHRoaXMuaW5pdFR1cmJ1bGVuY2VNb3RlcygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRTdGFycygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgbGV0IHNlZWQgPSAxMzgwMDQyO1xuICAgIGNvbnN0IHJhbmQgPSAoKTogbnVtYmVyID0+IHtcbiAgICAgIHNlZWQgPSAoc2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICAgIHJldHVybiBzZWVkIC8gNDI5NDk2NzI5NjtcbiAgICB9O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNTA7IGkrKykge1xuICAgICAgY29uc3QgciA9IHJhbmQoKTtcbiAgICAgIGNvbnN0IGh1ZTogU3RhclBhcnRpY2xlWydodWUnXSA9IHIgPCAwLjU1ID8gJ2Nvb2wnIDogciA8IDAuODUgPyAnd2FybScgOiAnZ29sZCc7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiByYW5kKCksXG4gICAgICAgIHk6IHJhbmQoKSxcbiAgICAgICAgc2l6ZTogMC43ICsgcmFuZCgpICogMi4xLFxuICAgICAgICBiYXNlQWxwaGE6IDAuMjggKyByYW5kKCkgKiAwLjY1LFxuICAgICAgICB0d2lua2xlUGhhc2U6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB0d2lua2xlU3BlZWQ6IDAuNyArIHJhbmQoKSAqIDEuOSxcbiAgICAgICAgZGVwdGg6IDAuMjUgKyByYW5kKCkgKiAwLjc1LFxuICAgICAgICBodWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaW5pdFR1cmJ1bGVuY2VNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChpIC8gMjgpICogTWF0aC5QSSAqIDIgKyAoaSAlIDMpICogMC4yO1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgaWQ6IGkgKyAxLFxuICAgICAgICBhbmdsZSxcbiAgICAgICAgcmFkaXVzTm9ybTogMC4yNiArICgoaSAqIDM3KSAlIDEwMCkgLyAxNDUsXG4gICAgICAgIGFuZ3VsYXJWZWw6IChpICUgMiA9PT0gMCA/IDEgOiAtMSkgKiAoMC4yNSArICgoaSAqIDE5KSAlIDEwKSAqIDAuMDQ1KSxcbiAgICAgICAgaml0dGVyUGhhc2U6IGkgKiAxLjMsXG4gICAgICAgIHNpemU6IDIuMiArIChpICUgNCkgKiAwLjksXG4gICAgICAgIGNhbG1uZXNzOiAwLjEsXG4gICAgICAgIGRyaWZ0WDogMCxcbiAgICAgICAgZHJpZnRZOiAwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGV4Y2l0ZVR1cmJ1bGVuY2VGb3JOZXdEaWxlbW1hKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMuZm9yRWFjaCgobSwgaSkgPT4ge1xuICAgICAgbS5jYWxtbmVzcyA9IE1hdGgubWF4KDAuMDYsIG0uY2FsbW5lc3MgKiAwLjM1KTtcbiAgICAgIG0ucmFkaXVzTm9ybSA9IDAuMjQgKyAoKGkgKiA0MSkgJSAxMDApIC8gMTYwO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGVtaXRTb290aGluZ1JpcHBsZShmcm9tQ2VudGVyID0gdHJ1ZSwgeD86IG51bWJlciwgeT86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJ4ID0gZnJvbUNlbnRlciA/IHRoaXMuY2VudGVyWCA6ICh4ID8/IHRoaXMuY2VudGVyWCk7XG4gICAgY29uc3QgcnkgPSBmcm9tQ2VudGVyID8gdGhpcy5jZW50ZXJZIDogKHkgPz8gdGhpcy5jZW50ZXJZKTtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5oeXBvdCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjcyO1xuXG4gICAgdGhpcy5yaXBwbGVzLnB1c2goXG4gICAgICB7XG4gICAgICAgIHg6IHJ4LFxuICAgICAgICB5OiByeSxcbiAgICAgICAgcmFkaXVzOiAxOCxcbiAgICAgICAgbWF4UmFkaXVzOiBtYXhSLFxuICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgbGluZVdpZHRoOiAzLjUsXG4gICAgICAgIGNhbG1zVHVyYnVsZW5jZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHg6IHJ4LFxuICAgICAgICB5OiByeSxcbiAgICAgICAgcmFkaXVzOiA2LFxuICAgICAgICBtYXhSYWRpdXM6IG1heFIgKiAwLjg1LFxuICAgICAgICBhbHBoYTogMC42NSxcbiAgICAgICAgY29sb3I6ICcjZjU5ZTBiJyxcbiAgICAgICAgbGluZVdpZHRoOiAyLFxuICAgICAgICBjYWxtc1R1cmJ1bGVuY2U6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB4OiByeCxcbiAgICAgICAgeTogcnksXG4gICAgICAgIHJhZGl1czogMixcbiAgICAgICAgbWF4UmFkaXVzOiBtYXhSICogMC42NSxcbiAgICAgICAgYWxwaGE6IDAuNSxcbiAgICAgICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICAgICAgbGluZVdpZHRoOiAxLjUsXG4gICAgICAgIGNhbG1zVHVyYnVsZW5jZTogZmFsc2UsXG4gICAgICB9XG4gICAgKTtcblxuICAgIC8vIEdvbGRlbiBzdW5yaXNlIGJ1cnN0IHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gMjQpICogTWF0aC5QSSAqIDIgKyBNYXRoLnJhbmRvbSgpICogMC4yNTtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDExMDtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHg6IHJ4LFxuICAgICAgICB5OiByeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjcsXG4gICAgICAgIHNpemU6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjYsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjZmRlNjhhJyA6IGkgJSAzID09PSAxID8gJyNmNTllMGInIDogJyNmYjcxODUnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduU3RhcmxpZ2h0RHJpZnQoZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5kcmlmdHMuZmlsdGVyKChkKSA9PiAhZC5jb2xsZWN0ZWQpLmxlbmd0aCA+PSAyKSByZXR1cm47XG5cbiAgICBjb25zdCBwcm9tcHQgPSBTVEFSTElHSFRfUFJPTVBUU1t0aGlzLnByb21wdEN1cnNvciAlIFNUQVJMSUdIVF9QUk9NUFRTLmxlbmd0aF07XG4gICAgdGhpcy5wcm9tcHRDdXJzb3IrKztcblxuICAgIGNvbnN0IGZyb21MZWZ0ID0gdGhpcy5uZXh0RHJpZnRJZCAlIDIgPT09IDE7XG4gICAgY29uc3QgbWluWSA9IE1hdGgubWF4KDc2LCB0aGlzLmhlaWdodCAqIDAuMTUpO1xuICAgIGNvbnN0IG1heFkgPSBNYXRoLm1heChtaW5ZICsgNDAsIHRoaXMuaGVpZ2h0ICogMC40NCk7XG4gICAgY29uc3Qgc3RhcnRZID0gbWluWSArIE1hdGgucmFuZG9tKCkgKiAobWF4WSAtIG1pblkpO1xuXG4gICAgY29uc3Qgc3RhcnRYID0gZnJvbUxlZnQgPyAtNDAgOiB0aGlzLndpZHRoICsgNDA7XG4gICAgY29uc3Qgc3BlZWRYID0gKGZyb21MZWZ0ID8gMSA6IC0xKSAqICgzNCArIE1hdGgucmFuZG9tKCkgKiAyMCk7XG4gICAgY29uc3Qgc3BlZWRZID0gNiArIE1hdGgucmFuZG9tKCkgKiA4O1xuXG4gICAgdGhpcy5kcmlmdHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0RHJpZnRJZCsrLFxuICAgICAgcHJvbXB0LFxuICAgICAgeDogc3RhcnRYLFxuICAgICAgeTogc3RhcnRZLFxuICAgICAgdng6IHNwZWVkWCxcbiAgICAgIHZ5OiBzcGVlZFksXG4gICAgICBhZ2U6IDAsXG4gICAgICBtYXhBZ2U6IDIyLFxuICAgICAgcHVsc2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgY29sbGVjdGVkOiBmYWxzZSxcbiAgICAgIGNvbGxlY3RBbmltOiAwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbGxlY3ROZWFyZXN0QWN0aXZlRHJpZnQoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5kcmlmdHMuZmluZCgoZCkgPT4gIWQuY29sbGVjdGVkICYmIGQueCA+IDIwICYmIGQueCA8IHRoaXMud2lkdGggLSAyMCk7XG4gICAgaWYgKCFhY3RpdmUpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnRyaWdnZXJEcmlmdENvbGxlY3QoYWN0aXZlKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckRyaWZ0Q29sbGVjdChkcmlmdDogQWN0aXZlU3RhcmxpZ2h0RHJpZnQpOiB2b2lkIHtcbiAgICBkcmlmdC5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgIGRyaWZ0LmNvbGxlY3RBbmltID0gMDtcblxuICAgIC8vIFNwYXJrbGUgYnVyc3QgYXQgZHJpZnQgbG9jYXRpb25cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIDE4KSAqIE1hdGguUEkgKiAyICsgTWF0aC5yYW5kb20oKSAqIDAuMztcbiAgICAgIGNvbnN0IHNwZCA9IDMwICsgTWF0aC5yYW5kb20oKSAqIDgwO1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeDogZHJpZnQueCxcbiAgICAgICAgeTogZHJpZnQueSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgIHNpemU6IDEuNiArIE1hdGgucmFuZG9tKCkgKiAyLjQsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/ICcjZmRlNjhhJyA6ICcjZjU5ZTBiJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNtYWxsIHNvb3RoaW5nIHJpcHBsZSBmcm9tIHRoZSBkcmlmdFxuICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgIHg6IGRyaWZ0LngsXG4gICAgICB5OiBkcmlmdC55LFxuICAgICAgcmFkaXVzOiAxMCxcbiAgICAgIG1heFJhZGl1czogMjEwLFxuICAgICAgYWxwaGE6IDAuNzIsXG4gICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgbGluZVdpZHRoOiAyLjIsXG4gICAgICBjYWxtc1R1cmJ1bGVuY2U6IHRydWUsXG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJsaWdodENvbGxlY3RlZChkcmlmdC5wcm9tcHQsIGRyaWZ0LngsIGRyaWZ0LnkpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMucGFyZW50RWxlbWVudD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgTWF0aC5mbG9vcihyZWN0Py53aWR0aCA/PyB3aW5kb3cuaW5uZXJXaWR0aCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgzMjAsIE1hdGguZmxvb3IocmVjdD8uaGVpZ2h0ID8/IHdpbmRvdy5pbm5lckhlaWdodCkpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHc7XG4gICAgdGhpcy5oZWlnaHQgPSBoO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih3ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IoaCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3d9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke2h9cHhgO1xuICB9XG5cbiAgcHVibGljIGdldFN0YWdlQ2VudGVyKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHsgeDogdGhpcy5jZW50ZXJYLCB5OiB0aGlzLmNlbnRlclkgfTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEZvck5ld1Nlc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG4gICAgdGhpcy5zcGFya2xlcyA9IFtdO1xuICAgIHRoaXMuZHJpZnRzID0gW107XG4gICAgdGhpcy5kcmlmdFNwYXduVGltZXIgPSAzLjU7XG4gICAgdGhpcy5pbml0VHVyYnVsZW5jZU1vdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIsIHN0YXRlOiBDb3Ntb3NSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIENvbXB1dGUgcmVzcG9uc2l2ZSBvYnNlcnZhdG9yeSBjZW50ZXIgYXZvaWRpbmcgdG9wIEhVRCBhbmQgYm90dG9tIGRvY2tcbiAgICBjb25zdCB1c2FibGVUb3AgPSBzdGF0ZS50b3BTYWZlUHg7XG4gICAgY29uc3QgdXNhYmxlQm90dG9tID0gdGhpcy5oZWlnaHQgLSBzdGF0ZS5ib3R0b21TYWZlUHg7XG4gICAgY29uc3QgdXNhYmxlSGVpZ2h0ID0gTWF0aC5tYXgoMTIwLCB1c2FibGVCb3R0b20gLSB1c2FibGVUb3ApO1xuXG4gICAgdGhpcy5jZW50ZXJYID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICB0aGlzLmNlbnRlclkgPSB1c2FibGVUb3AgKyB1c2FibGVIZWlnaHQgKiAwLjQ4O1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjg2LCB1c2FibGVIZWlnaHQgKiAwLjkyKTtcbiAgICB0aGlzLm1heFJpbmdSYWRpdXMgPSBjbGFtcChtaW5EaW0gKiAwLjQ2LCA3NiwgMjI1KTtcblxuICAgIC8vIFVwZGF0ZSB0dXJidWxlbmNlIG1vdGVzXG4gICAgY29uc3QgYW54aWV0eUZhY3RvciA9IGNsYW1wKDEgLSBzdGF0ZS56b29tICogMC44MiAtIChzdGF0ZS5jbGFyaXR5IC8gMTAwKSAqIDAuMjUsIDAuMDUsIDEpO1xuICAgIGZvciAoY29uc3QgbW90ZSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCBjYWxtVGFyZ2V0ID0gc3RhdGUuZGlsZW1tYVJlc29sdmVkXG4gICAgICAgID8gMVxuICAgICAgICA6IGNsYW1wKHN0YXRlLnpvb20gKiAwLjcyICsgKHN0YXRlLmNsYXJpdHkgLyAxMDApICogMC4zNSwgMC4wNSwgMC45Nik7XG4gICAgICBtb3RlLmNhbG1uZXNzID0gbGVycChtb3RlLmNhbG1uZXNzLCBNYXRoLm1heChtb3RlLmNhbG1uZXNzLCBjYWxtVGFyZ2V0ICogMC44OCksIGR0ICogMC42NSk7XG5cbiAgICAgIGNvbnN0IHNwZWVkU2NhbGUgPSBsZXJwKDEuNjUsIDAuMjgsIG1vdGUuY2FsbW5lc3MpO1xuICAgICAgbW90ZS5hbmdsZSArPSBtb3RlLmFuZ3VsYXJWZWwgKiBzcGVlZFNjYWxlICogZHQ7XG4gICAgICBtb3RlLmppdHRlclBoYXNlICs9IGR0ICogbGVycCg3LjUsIDEuNCwgbW90ZS5jYWxtbmVzcyk7XG5cbiAgICAgIC8vIFB1bGwgb3V0d2FyZCBnZW50bHkgYXMgdXNlciB6b29tcyBvdXQgYW5kIGNhbG1zIGRvd25cbiAgICAgIGNvbnN0IHRhcmdldFJhZGl1c05vcm0gPSBsZXJwKDAuMzIsIDAuOTYsIG1vdGUuY2FsbW5lc3MpICogKDAuNjUgKyAobW90ZS5pZCAlIDUpICogMC4xMSk7XG4gICAgICBtb3RlLnJhZGl1c05vcm0gPSBsZXJwKG1vdGUucmFkaXVzTm9ybSwgdGFyZ2V0UmFkaXVzTm9ybSwgZHQgKiAwLjcpO1xuICAgICAgbW90ZS5kcmlmdFggPSBNYXRoLnNpbihtb3RlLmppdHRlclBoYXNlKSAqIGxlcnAoNS41LCAxLjAsIG1vdGUuY2FsbW5lc3MpICogYW54aWV0eUZhY3RvcjtcbiAgICAgIG1vdGUuZHJpZnRZID0gTWF0aC5jb3MobW90ZS5qaXR0ZXJQaGFzZSAqIDEuMTMpICogbGVycCg1LjUsIDEuMCwgbW90ZS5jYWxtbmVzcykgKiBhbnhpZXR5RmFjdG9yO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzb290aGluZyByaXBwbGVzICYgY2FsbSBuZWFyYnkgdHVyYnVsZW5jZSBtb3Rlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICBjb25zdCBleHBhbmRTcGVlZCA9IE1hdGgubWF4KDE2MCwgci5tYXhSYWRpdXMgKiAwLjcyKTtcbiAgICAgIHIucmFkaXVzICs9IGV4cGFuZFNwZWVkICogZHQ7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IHIucmFkaXVzIC8gci5tYXhSYWRpdXM7XG4gICAgICByLmFscGhhID0gTWF0aC5tYXgoMCwgKDEgLSBwcm9ncmVzcykgKiAwLjgpO1xuXG4gICAgICBpZiAoci5jYWxtc1R1cmJ1bGVuY2UpIHtcbiAgICAgICAgZm9yIChjb25zdCBtb3RlIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgICAgICBjb25zdCBtciA9IG1vdGUucmFkaXVzTm9ybSAqIHRoaXMubWF4UmluZ1JhZGl1cztcbiAgICAgICAgICBjb25zdCBteCA9IHRoaXMuY2VudGVyWCArIE1hdGguY29zKG1vdGUuYW5nbGUpICogbXI7XG4gICAgICAgICAgY29uc3QgbXkgPSB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihtb3RlLmFuZ2xlKSAqIG1yO1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KG14IC0gci54LCBteSAtIHIueSk7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKGRpc3QgLSByLnJhZGl1cykgPCAzNCkge1xuICAgICAgICAgICAgbW90ZS5jYWxtbmVzcyA9IE1hdGgubWluKDEsIG1vdGUuY2FsbW5lc3MgKyBkdCAqIDMuOCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChyLnJhZGl1cyA+PSByLm1heFJhZGl1cyB8fCByLmFscGhhIDw9IDAuMDEpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmtsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnggKj0gTWF0aC5wb3coMC4yOCwgZHQpO1xuICAgICAgcy52eSAqPSBNYXRoLnBvdygwLjI4LCBkdCk7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBhbmQgdXBkYXRlIFN0YXJsaWdodCBEcmlmdHMgZHVyaW5nIGdhbWVwbGF5XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmRyaWZ0U3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmRyaWZ0U3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25TdGFybGlnaHREcmlmdChmYWxzZSk7XG4gICAgICAgIHRoaXMuZHJpZnRTcGF3blRpbWVyID0gOC41ICsgTWF0aC5yYW5kb20oKSAqIDQuNTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5kcmlmdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLmRyaWZ0c1tpXTtcbiAgICAgIGQuYWdlICs9IGR0O1xuICAgICAgZC5wdWxzZVBoYXNlICs9IGR0ICogMy4yO1xuICAgICAgaWYgKGQuY29sbGVjdGVkKSB7XG4gICAgICAgIGQuY29sbGVjdEFuaW0gKz0gZHQgKiAyLjQ7XG4gICAgICAgIGlmIChkLmNvbGxlY3RBbmltID49IDEpIHtcbiAgICAgICAgICB0aGlzLmRyaWZ0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGQueCArPSBkLnZ4ICogZHQ7XG4gICAgICBkLnkgKz0gZC52eSAqIGR0ICsgTWF0aC5zaW4oZC5hZ2UgKiAxLjQgKyBkLnB1bHNlUGhhc2UpICogNiAqIGR0O1xuXG4gICAgICBpZiAoZC5hZ2UgPiBkLm1heEFnZSB8fCBkLnggPCAtMTQwIHx8IGQueCA+IHRoaXMud2lkdGggKyAxNDAgfHwgZC55ID4gdGhpcy5oZWlnaHQgLSA2MCkge1xuICAgICAgICB0aGlzLmRyaWZ0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogQ29zbW9zUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3U2t5QW5kTmVidWxhKGN0eCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd1N0YXJzKGN0eCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd0NvbmNlbnRyaWNSaW5ncyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdCYWxhbmNlRnVsY3J1bShjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdUdXJidWxlbmNlTW90ZXMoY3R4KTtcbiAgICB0aGlzLmRyYXdSaXBwbGVzKGN0eCk7XG4gICAgdGhpcy5kcmF3U3RhcmxpZ2h0RHJpZnRzKGN0eCk7XG4gICAgdGhpcy5kcmF3U3BhcmtsZXMoY3R4KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTa3lBbmROZWJ1bGEoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBDb3Ntb3NSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHdhcm10aCA9IGNsYW1wKHN0YXRlLnpvb20gKiAwLjY1ICsgKHN0YXRlLmNsYXJpdHkgLyAxMDApICogMC40NSwgMCwgMSk7XG5cbiAgICAvLyBCYXNlIGNvc21pYyBpbmRpZ28gZ3JhZGllbnRcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgdGhpcy5oZWlnaHQpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwOTBlMWYnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNDgsICcjMGYxNzJhJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzFlMWI0YicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFdhcm0gc3VucmlzZSBuZWJ1bGEgZ2xvdyBiZWhpbmQgdGhlIG9ic2VydmF0b3J5IHJpbmdzXG4gICAgY29uc3QgZ2xvd1IgPSBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAoMC40OCArIHN0YXRlLnpvb20gKiAwLjI0KTtcbiAgICBjb25zdCBzdW5yaXNlR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMuY2VudGVyWCxcbiAgICAgIHRoaXMuY2VudGVyWSArIHRoaXMubWF4UmluZ1JhZGl1cyAqIDAuMTgsXG4gICAgICAxMixcbiAgICAgIHRoaXMuY2VudGVyWCxcbiAgICAgIHRoaXMuY2VudGVyWSxcbiAgICAgIGdsb3dSXG4gICAgKTtcblxuICAgIGNvbnN0IGFtYmVyQWxwaGEgPSAwLjA2ICsgd2FybXRoICogMC4xNjtcbiAgICBjb25zdCByb3NlQWxwaGEgPSAwLjA1ICsgd2FybXRoICogMC4xMTtcbiAgICBzdW5yaXNlR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjUzLCAyMzAsIDEzOCwgJHthbWJlckFscGhhLnRvRml4ZWQoMyl9KWApO1xuICAgIHN1bnJpc2VHcmFkLmFkZENvbG9yU3RvcCgwLjMyLCBgcmdiYSgyNDUsIDE1OCwgMTEsICR7KGFtYmVyQWxwaGEgKiAwLjcyKS50b0ZpeGVkKDMpfSlgKTtcbiAgICBzdW5yaXNlR3JhZC5hZGRDb2xvclN0b3AoMC42MiwgYHJnYmEoMjUxLCAxMTMsIDEzMywgJHtyb3NlQWxwaGEudG9GaXhlZCgzKX0pYCk7XG4gICAgc3VucmlzZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE1LCAyMywgNDIsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN1bnJpc2VHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgc2Vjb25kYXJ5IGluZGlnbyBuZWJ1bGEgY2xvdWQgZHJpZnRpbmcgc2xvd2x5XG4gICAgY29uc3QgZHJpZnRYID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC4wOCkgKiA2MDtcbiAgICBjb25zdCBkcmlmdFkgPSBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAwLjA2KSAqIDM1O1xuICAgIGNvbnN0IG5lYjIgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC4yMiArIGRyaWZ0WCxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC4yNCArIGRyaWZ0WSxcbiAgICAgIDEwLFxuICAgICAgdGhpcy53aWR0aCAqIDAuMjIgKyBkcmlmdFgsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuMjQgKyBkcmlmdFksXG4gICAgICB0aGlzLndpZHRoICogMC40MlxuICAgICk7XG4gICAgbmViMi5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoOTksIDEwMiwgMjQxLCAwLjEzKScpO1xuICAgIG5lYjIuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDMwLCAyNywgNzUsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IG5lYjI7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogQ29zbW9zUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB6b29tU2NhbGUgPSAxIC0gc3RhdGUuem9vbSAqIDAuMjg7IC8vIFB1bGxzIHN0YXJmaWVsZCBzbGlnaHRseSBpbndhcmQgYXMgY2FtZXJhIHpvb21zIG91dCB0byByZXZlYWwgY29zbWljIGRlcHRoXG5cbiAgICBmb3IgKGNvbnN0IHN0YXIgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgZHggPSAoc3Rhci54IC0gMC41KSAqIHRoaXMud2lkdGg7XG4gICAgICBjb25zdCBkeSA9IChzdGFyLnkgLSAwLjUpICogdGhpcy5oZWlnaHQ7XG4gICAgICBjb25zdCBkZXB0aFNjYWxlID0gbGVycCgxLCB6b29tU2NhbGUsIHN0YXIuZGVwdGgpO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmNlbnRlclggKyBkeCAqIGRlcHRoU2NhbGU7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuY2VudGVyWSArIGR5ICogZGVwdGhTY2FsZTtcblxuICAgICAgaWYgKHN4IDwgLTQgfHwgc3ggPiB0aGlzLndpZHRoICsgNCB8fCBzeSA8IC00IHx8IHN5ID4gdGhpcy5oZWlnaHQgKyA0KSBjb250aW51ZTtcblxuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNjIgKyAwLjM4ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogc3Rhci50d2lua2xlU3BlZWQgKyBzdGFyLnR3aW5rbGVQaGFzZSk7XG4gICAgICBjb25zdCBhbHBoYSA9IHN0YXIuYmFzZUFscGhhICogdHdpbmtsZSAqIGxlcnAoMC42NSwgMS4wLCBzdGF0ZS56b29tKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICAgIHN0YXIuaHVlID09PSAnZ29sZCdcbiAgICAgICAgICA/IGByZ2JhKDI1MywgMjMwLCAxMzgsICR7YWxwaGEudG9GaXhlZCgzKX0pYFxuICAgICAgICAgIDogc3Rhci5odWUgPT09ICd3YXJtJ1xuICAgICAgICAgICAgPyBgcmdiYSgyNTQsIDIxNSwgMTcwLCAke2FscGhhLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgICAgIDogYHJnYmEoMjI0LCAyMzEsIDI1NSwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgc3Rhci5zaXplICogKDAuODUgKyBzdGF0ZS56b29tICogMC4yKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb25jZW50cmljUmluZ3MoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBDb3Ntb3NSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5jZW50ZXJYO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5jZW50ZXJZO1xuICAgIGNvbnN0IG1heFIgPSB0aGlzLm1heFJpbmdSYWRpdXM7XG5cbiAgICAvLyA0IHBlcnNwZWN0aXZlIGhvcml6b24gcmluZ3NcbiAgICBjb25zdCByaW5nRnJhY3Rpb25zID0gWzAuMjcsIDAuNTEsIDAuNzUsIDAuOTldO1xuICAgIGNvbnN0IGFjdGl2ZUxlbnNSID0gbGVycChtYXhSICogMC4yMiwgbWF4UiAqIDAuOTksIHN0YXRlLnpvb20pO1xuICAgIGNvbnN0IHJlc29uYW50UiA9IGxlcnAobWF4UiAqIDAuMjIsIG1heFIgKiAwLjk5LCBzdGF0ZS5yZXNvbmFudFpvb20pO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIFN1YnRsZSBjYXJkaW5hbCBjb21wYXNzIGNyb3NzaGFpcnNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjYsIDIzMiwgMjQwLCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3ggLSBtYXhSICogMS4xMiwgY3kpO1xuICAgIGN0eC5saW5lVG8oY3ggKyBtYXhSICogMS4xMiwgY3kpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gbWF4UiAqIDEuMTIpO1xuICAgIGN0eC5saW5lVG8oY3gsIGN5ICsgbWF4UiAqIDEuMTIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIERyYXcgdGhlIDQgc3RhdGljIGhvcml6b24gZ3VpZGUgcmluZ3NcbiAgICByaW5nRnJhY3Rpb25zLmZvckVhY2goKGZyYWMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgciA9IG1heFIgKiBmcmFjO1xuICAgICAgY29uc3QgbGVucyA9IEhPUklaT05fTEVOU0VTW2lkeF07XG4gICAgICBjb25zdCBpc1Bhc3NlZCA9IHN0YXRlLnpvb20gPj0gbGVucy56b29tVmFsdWUgLSAwLjA4O1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgaWYgKGlkeCA9PT0gMSB8fCBpZHggPT09IDMpIHtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA3XSk7XG4gICAgICB9XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNQYXNzZWRcbiAgICAgICAgPyAncmdiYSgyNTMsIDIzMCwgMTM4LCAwLjI2KSdcbiAgICAgICAgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjE2KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gU21hbGwgb3JiaXRhbCBtYXJrZXIgZG90IG9uIGVhY2ggcmluZ1xuICAgICAgY29uc3Qgb3JiaXRBbmdsZSA9IHRoaXMuZWxhcHNlZCAqICgwLjE0IC0gaWR4ICogMC4wMjUpICogKGlkeCAlIDIgPT09IDAgPyAxIDogLTEpICsgaWR4ICogMS40O1xuICAgICAgY29uc3Qgb3ggPSBjeCArIE1hdGguY29zKG9yYml0QW5nbGUpICogcjtcbiAgICAgIGNvbnN0IG95ID0gY3kgKyBNYXRoLnNpbihvcmJpdEFuZ2xlKSAqIHI7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNQYXNzZWQgPyAncmdiYSgyNTMsIDIzMCwgMTM4LCAwLjc1KScgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjM1KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG94LCBveSwgMi40LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBTdWJ0bGUgaG9yaXpvbiBsYWJlbCBhdCB0b3AtcmlnaHQgb2YgcmluZyBvbiBtZWRpdW0vbGFyZ2Ugc2NyZWVuc1xuICAgICAgaWYgKG1heFIgPj0gMTE4KSB7XG4gICAgICAgIGN0eC5mb250ID0gJzExcHggXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1Bhc3NlZCA/ICdyZ2JhKDI1MywgMjMwLCAxMzgsIDAuNjUpJyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNDIpJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICBjb25zdCBsYWJlbEFuZ2xlID0gLU1hdGguUEkgKiAwLjI2O1xuICAgICAgICBjb25zdCBseCA9IGN4ICsgTWF0aC5jb3MobGFiZWxBbmdsZSkgKiAociArIDYpO1xuICAgICAgICBjb25zdCBseSA9IGN5ICsgTWF0aC5zaW4obGFiZWxBbmdsZSkgKiAociArIDYpO1xuICAgICAgICBjdHguZmlsbFRleHQobGVucy5zaG9ydExhYmVsLCBseCwgbHkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRHJhdyBSZXNvbmFudCBIb3Jpem9uIHRhcmdldCBoYWxvIGR1cmluZyBhY3RpdmUgZGlsZW1tYVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhc3RhdGUuZGlsZW1tYVJlc29sdmVkKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMCk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHJlc29uYW50UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuaW5SZXNvbmFudFpvbmVcbiAgICAgICAgPyBgcmdiYSgyNTMsIDIzMCwgMTM4LCAkeygwLjU1ICsgcHVsc2UgKiAwLjM1KS50b0ZpeGVkKDMpfSlgXG4gICAgICAgIDogYHJnYmEoMjQ1LCAxNTgsIDExLCAkeygwLjI0ICsgcHVsc2UgKiAwLjE2KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHN0YXRlLmluUmVzb25hbnRab25lID8gMy4yIDogMi4wO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFsxMCwgOF0pO1xuICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRoaXMuZWxhcHNlZCAqIDE2O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgUGVyc3BlY3RpdmUtWm9vbSBDbGFyaXR5IExlbnMgUmluZ1xuICAgIGNvbnN0IHJpbmdDb2xvciA9IHN0YXRlLmluUmVzb25hbnRab25lXG4gICAgICA/ICcjZmRlNjhhJ1xuICAgICAgOiBzdGF0ZS56b29tIDwgMC4zMlxuICAgICAgICA/ICcjZmI3MTg1J1xuICAgICAgICA6ICcjZjU5ZTBiJztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gcmluZ0NvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gc3RhdGUuaW5SZXNvbmFudFpvbmUgPyAyMiA6IDEyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgYWN0aXZlTGVuc1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSByaW5nQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHN0YXRlLmluUmVzb25hbnRab25lID8gMy4yIDogMi40O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIElubmVyIGx1bWlub3VzIGZpbGwgd2FzaCBpbnNpZGUgYWN0aXZlIGxlbnNcbiAgICBjb25zdCBsZW5zV2FzaCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIGFjdGl2ZUxlbnNSICogMC41NSwgY3gsIGN5LCBhY3RpdmVMZW5zUik7XG4gICAgbGVuc1dhc2guYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1MywgMjMwLCAxMzgsIDApJyk7XG4gICAgbGVuc1dhc2guYWRkQ29sb3JTdG9wKFxuICAgICAgMSxcbiAgICAgIHN0YXRlLnpvb20gPCAwLjMyID8gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC4xMiknIDogJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjExKSdcbiAgICApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsZW5zV2FzaDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDb21wYXNzIGRpYW1vbmQgdGlja3Mgb24gdGhlIGFjdGl2ZSBsZW5zIHJpbmdcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyAyICsgc3RhdGUuem9vbSAqIE1hdGguUEkgKiAwLjU7XG4gICAgICBjb25zdCB0eCA9IGN4ICsgTWF0aC5jb3MoYSkgKiBhY3RpdmVMZW5zUjtcbiAgICAgIGNvbnN0IHR5ID0gY3kgKyBNYXRoLnNpbihhKSAqIGFjdGl2ZUxlbnNSO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHJpbmdDb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModHgsIHR5LCAzLjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhbGFuY2VGdWxjcnVtKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogQ29zbW9zUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuY2VudGVyWDtcbiAgICBjb25zdCBjeSA9IHRoaXMuY2VudGVyWTtcbiAgICBjb25zdCBzY2FsZSA9IGNsYW1wKHRoaXMubWF4UmluZ1JhZGl1cyAvIDE3MCwgMC41NiwgMS4xMik7XG4gICAgY29uc3QgYmVhbUhhbGYgPSA3NiAqIHNjYWxlO1xuICAgIGNvbnN0IHBpdm90WSA9IGN5ICsgNiAqIHNjYWxlO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIFN1YnRsZSBmdWxjcnVtIHBlZGVzdGFsIHRyaWFuZ2xlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIHBpdm90WSAtIDIgKiBzY2FsZSk7XG4gICAgY3R4LmxpbmVUbyhjeCAtIDExICogc2NhbGUsIHBpdm90WSArIDIwICogc2NhbGUpO1xuICAgIGN0eC5saW5lVG8oY3ggKyAxMSAqIHNjYWxlLCBwaXZvdFkgKyAyMCAqIHNjYWxlKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1MywgMjMwLCAxMzgsIDAuMjIpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTMsIDIzMCwgMTM4LCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFJvdGF0ZWQgYmFsYW5jZSBiZWFtXG4gICAgY29uc3QgYW5nbGUgPSBzdGF0ZS5mdWxjcnVtQW5nbGU7XG4gICAgY29uc3QgbHggPSBjeCAtIE1hdGguY29zKGFuZ2xlKSAqIGJlYW1IYWxmO1xuICAgIGNvbnN0IGx5ID0gcGl2b3RZIC0gTWF0aC5zaW4oYW5nbGUpICogYmVhbUhhbGY7XG4gICAgY29uc3QgcnggPSBjeCArIE1hdGguY29zKGFuZ2xlKSAqIGJlYW1IYWxmO1xuICAgIGNvbnN0IHJ5ID0gcGl2b3RZICsgTWF0aC5zaW4oYW5nbGUpICogYmVhbUhhbGY7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhseCwgbHkpO1xuICAgIGN0eC5saW5lVG8ocngsIHJ5KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdGF0ZS5pblJlc29uYW50Wm9uZSA/ICcjZmRlNjhhJyA6ICdyZ2JhKDI0OCwgMjUwLCAyNTIsIDAuNzgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMi40ICogc2NhbGU7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENlbnRlciBjb21wYXNzIGpld2VsIGF0IHBpdm90XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIHBpdm90WSwgNS41ICogc2NhbGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUuaW5SZXNvbmFudFpvbmUgPyAnI2ZkZTY4YScgOiAnI2Y1OWUwYic7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmNTllMGInO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBMZWZ0IFBhbjogQW54aW91cyBXZWlnaHQgKHNocmlua3MgYXMgeW91IHpvb20gb3V0KVxuICAgIGNvbnN0IGFueGlvdXNTaXplID0gbGVycCgxMywgNi41LCBzdGF0ZS56b29tKSAqIHNjYWxlO1xuICAgIGNvbnN0IHBhbkRyb3AgPSAxNiAqIHNjYWxlO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obHgsIGx5KTtcbiAgICBjdHgubGluZVRvKGx4LCBseSArIHBhbkRyb3ApO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGx4LCBseSArIHBhbkRyb3AsIGFueGlvdXNTaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgY29uc3QgbGVmdEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBseCAtIDIsXG4gICAgICBseSArIHBhbkRyb3AgLSAyLFxuICAgICAgMSxcbiAgICAgIGx4LFxuICAgICAgbHkgKyBwYW5Ecm9wLFxuICAgICAgYW54aW91c1NpemVcbiAgICApO1xuICAgIGxlZnRHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZkYTRhZicpO1xuICAgIGxlZnRHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMjUsIDI5LCA3MiwgMC43NSknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGVmdEdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFJpZ2h0IFBhbjogQ3VyaW9zaXR5ICYgS2luZG5lc3MgKGdyb3dzIGFzIHlvdSB6b29tIG91dClcbiAgICBjb25zdCB3b25kZXJTaXplID0gbGVycCg3LCAxNCwgc3RhdGUuem9vbSkgKiBzY2FsZTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTMsIDIzMCwgMTM4LCAwLjY1KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocngsIHJ5KTtcbiAgICBjdHgubGluZVRvKHJ4LCByeSArIHBhbkRyb3ApO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHJ4LCByeSArIHBhbkRyb3AsIHdvbmRlclNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjb25zdCByaWdodEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICByeCAtIDIsXG4gICAgICByeSArIHBhbkRyb3AgLSAyLFxuICAgICAgMSxcbiAgICAgIHJ4LFxuICAgICAgcnkgKyBwYW5Ecm9wLFxuICAgICAgd29uZGVyU2l6ZVxuICAgICk7XG4gICAgcmlnaHRHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZlZjljMycpO1xuICAgIHJpZ2h0R3JhZC5hZGRDb2xvclN0b3AoMC42LCAnI2Y1OWUwYicpO1xuICAgIHJpZ2h0R3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjE3LCAxMTksIDYsIDAuNzUpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHJpZ2h0R3JhZDtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnI2ZkZTY4YSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSBzdGF0ZS5pblJlc29uYW50Wm9uZSA/IDE2IDogNjtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIFN1YnRsZSBwYW4gY2FwdGlvbnMgd2l0aCBjbGVhbiBvdXR3YXJkIG9mZnNldCBhbmQgc2hhZG93IGZvciBjcmlzcCBsZWdpYmlsaXR5XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMud2lkdGggPCA2MDAgfHwgdGhpcy5oZWlnaHQgPCA0NjA7XG4gICAgY3R4LmZvbnQgPSBgJHtjb21wYWN0ID8gMTAgOiAxMX1weCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDksIDE0LCAzMSwgMC45MiknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gNjtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTMsIDE2NCwgMTc1LCAwLjkyKSc7XG4gICAgY3R4LmZpbGxUZXh0KGNvbXBhY3QgPyAnV2VpZ2h0JyA6ICdBbnhpb3VzIFdlaWdodCcsIGx4IC0gNiAqIHNjYWxlLCBseSArIHBhbkRyb3AgKyBhbnhpb3VzU2l6ZSArIDgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1MywgMjMwLCAxMzgsIDAuOTUpJztcbiAgICBjdHguZmlsbFRleHQoY29tcGFjdCA/ICdXb25kZXInIDogJ0N1cmlvc2l0eSAmIEtpbmRuZXNzJywgcnggKyA4ICogc2NhbGUsIHJ5ICsgcGFuRHJvcCArIHdvbmRlclNpemUgKyA4KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUdXJidWxlbmNlTW90ZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY29uc3QgciA9IG0ucmFkaXVzTm9ybSAqIHRoaXMubWF4UmluZ1JhZGl1cztcbiAgICAgIGNvbnN0IHggPSB0aGlzLmNlbnRlclggKyBNYXRoLmNvcyhtLmFuZ2xlKSAqIHIgKyBtLmRyaWZ0WDtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihtLmFuZ2xlKSAqIHIgKyBtLmRyaWZ0WTtcblxuICAgICAgLy8gSW50ZXJwb2xhdGUgY29sb3IgZnJvbSBhbnhpb3VzIHJvc2UtdmlvbGV0ICgjZmI3MTg1KSB0byBzZXJlbmUgd2FybSBnb2xkICgjZmRlNjhhKVxuICAgICAgY29uc3QgcmVkID0gTWF0aC5yb3VuZChsZXJwKDI1MSwgMjUzLCBtLmNhbG1uZXNzKSk7XG4gICAgICBjb25zdCBncmVlbiA9IE1hdGgucm91bmQobGVycCgxMTMsIDIzMCwgbS5jYWxtbmVzcykpO1xuICAgICAgY29uc3QgYmx1ZSA9IE1hdGgucm91bmQobGVycCgxMzMsIDEzOCwgbS5jYWxtbmVzcykpO1xuICAgICAgY29uc3QgYWxwaGEgPSBsZXJwKDAuNjgsIDAuODUsIG0uY2FsbW5lc3MpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKCR7cmVkfSwgJHtncmVlbn0sICR7Ymx1ZX0sICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGByZ2JhKCR7cmVkfSwgJHtncmVlbn0sICR7Ymx1ZX0sIDAuNylgO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSBsZXJwKDQsIDEwLCBtLmNhbG1uZXNzKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgbS5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaXBwbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmlwcGxlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoci54LCByLnksIHIucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gci5hbHBoYTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSByLmxpbmVXaWR0aDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcmxpZ2h0RHJpZnRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHJpZnRzKSB7XG4gICAgICBpZiAoZC5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihkLnB1bHNlUGhhc2UpO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkRHJpZnRJZCA9PT0gZC5pZDtcblxuICAgICAgY3R4LnNhdmUoKTtcblxuICAgICAgLy8gR2VudGxlIGdsb3dpbmcgY29tZXQgdGFpbCBiZWhpbmQgbW90aW9uIHZlY3RvclxuICAgICAgY29uc3QgdGFpbExlbiA9IDU0O1xuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KGQudngsIGQudnkpIHx8IDE7XG4gICAgICBjb25zdCB0eCA9IGQueCAtIChkLnZ4IC8gc3BlZWQpICogdGFpbExlbjtcbiAgICAgIGNvbnN0IHR5ID0gZC55IC0gKGQudnkgLyBzcGVlZCkgKiB0YWlsTGVuO1xuICAgICAgY29uc3QgdGFpbEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoZC54LCBkLnksIHR4LCB0eSk7XG4gICAgICB0YWlsR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjUzLCAyMzAsIDEzOCwgMC44KScpO1xuICAgICAgdGFpbEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1MywgMjMwLCAxMzgsIDApJyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0YWlsR3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyAzLjUgOiAyLjU7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGQueCwgZC55KTtcbiAgICAgIGN0eC5saW5lVG8odHgsIHR5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gT3V0ZXIgY2xpY2thYmxlIGhhbG9cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZC54LCBkLnksIChpc0hvdmVyZWQgPyAyMiA6IDE2KSArIHB1bHNlICogNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1MywgMjMwLCAxMzgsICR7KGlzSG92ZXJlZCA/IDAuMjUgOiAwLjE0KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gNC1wb2ludCBzdGFybGlnaHQgY29yZVxuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmZGU2OGEnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlZjljMyc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGQueCwgZC55LCBpc0hvdmVyZWQgPyA2LjIgOiA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgICAvLyBGbG9hdGluZyBxdWVzdGlvbiBwaWxsIGJlc2lkZSB0aGUgc3RhcmxpZ2h0XG4gICAgICBjb25zdCBsYWJlbCA9IGBcdTI3MjYgJHtkLnByb21wdC5xdWVzdGlvbn1gO1xuICAgICAgY3R4LmZvbnQgPSAnMTJweCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IHRleHRXID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aDtcbiAgICAgIGNvbnN0IHBhZFggPSAxMDtcbiAgICAgIGNvbnN0IHBpbGxXID0gdGV4dFcgKyBwYWRYICogMjtcbiAgICAgIGNvbnN0IHBpbGxIID0gMjQ7XG4gICAgICBjb25zdCBwaWxsWCA9IGNsYW1wKGQueCAtIHBpbGxXICogMC41LCAxMiwgdGhpcy53aWR0aCAtIHBpbGxXIC0gMTIpO1xuICAgICAgY29uc3QgcGlsbFkgPSBkLnkgLSAzNDtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzSG92ZXJlZCA/ICdyZ2JhKDMwLCAyNywgNzUsIDAuOTQpJyA6ICdyZ2JhKDE1LCAyMywgNDIsIDAuODIpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzSG92ZXJlZCA/ICdyZ2JhKDI1MywgMjMwLCAxMzgsIDAuOSknIDogJ3JnYmEoMjUzLCAyMzAsIDEzOCwgMC40OCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QocGlsbFgsIHBpbGxZLCBwaWxsVywgcGlsbEgsIDEyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlZjNjNyc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIHBpbGxYICsgcGlsbFcgKiAwLjUsIHBpbGxZICsgcGlsbEggKiAwLjUgKyAwLjUpO1xuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwYXJrbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtsZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBzLmxpZmUgLyBzLm1heExpZmU7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSB0KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLngsIHMueSwgcy5zaXplICogKDEgLSB0ICogMC40KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoaXRUZXN0RHJpZnQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBBY3RpdmVTdGFybGlnaHREcmlmdCB8IG51bGwge1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRyaWZ0cykge1xuICAgICAgaWYgKGQuY29sbGVjdGVkKSBjb250aW51ZTtcbiAgICAgIC8vIEdlbmVyb3VzIGhpdCBhcmVhIGNvdmVyaW5nIGJvdGggdGhlIG9yYiBhbmQgaXRzIHF1ZXN0aW9uIHBpbGxcbiAgICAgIGNvbnN0IGRpc3RPcmIgPSBNYXRoLmh5cG90KHggLSBkLngsIHkgLSBkLnkpO1xuICAgICAgY29uc3QgaW5QaWxsID0gTWF0aC5hYnMoeCAtIGQueCkgPD0gMTE1ICYmIHkgPj0gZC55IC0gNDYgJiYgeSA8PSBkLnkgKyAyNDtcbiAgICAgIGlmIChkaXN0T3JiIDw9IDQ2IHx8IGluUGlsbCkge1xuICAgICAgICByZXR1cm4gZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGdldENhbnZhc1BvaW50KGU6IFBvaW50ZXJFdmVudCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICB5OiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyRG93biA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBjb25zdCBwdCA9IHRoaXMuZ2V0Q2FudmFzUG9pbnQoZSk7XG4gICAgY29uc3QgaGl0ID0gdGhpcy5oaXRUZXN0RHJpZnQocHQueCwgcHQueSk7XG4gICAgaWYgKGhpdCkge1xuICAgICAgdGhpcy50cmlnZ2VyRHJpZnRDb2xsZWN0KGhpdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hY3RpdmVQb2ludGVySWQgPSBlLnBvaW50ZXJJZDtcbiAgICB0aGlzLmRyYWdTdGFydFggPSBwdC54O1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHB0Lnk7XG4gICAgdGhpcy5sYXN0RHJhZ1kgPSBwdC55O1xuICAgIHRoaXMuaXNEcmFnZ2luZ1pvb20gPSB0cnVlO1xuICAgIHRoaXMuY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlPy4oZS5wb2ludGVySWQpO1xuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUgPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgY29uc3QgcHQgPSB0aGlzLmdldENhbnZhc1BvaW50KGUpO1xuICAgIGNvbnN0IGhpdCA9IHRoaXMuaGl0VGVzdERyaWZ0KHB0LngsIHB0LnkpO1xuICAgIHRoaXMuaG92ZXJlZERyaWZ0SWQgPSBoaXQgPyBoaXQuaWQgOiBudWxsO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9IGhpdCA/ICdwb2ludGVyJyA6IHRoaXMuaXNEcmFnZ2luZ1pvb20gPyAnZ3JhYmJpbmcnIDogJ2dyYWInO1xuXG4gICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdab29tIHx8IHRoaXMuYWN0aXZlUG9pbnRlcklkICE9PSBlLnBvaW50ZXJJZCkgcmV0dXJuO1xuXG4gICAgLy8gRHJhZ2dpbmcgdXB3YXJkIG9yIHJpZ2h0d2FyZCB6b29tcyBvdXQgdG93YXJkIHRoZSBjb3NtaWMgaG9yaXpvblxuICAgIGNvbnN0IGR5ID0gdGhpcy5sYXN0RHJhZ1kgLSBwdC55O1xuICAgIGNvbnN0IGR4ID0gcHQueCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICB0aGlzLmxhc3REcmFnWSA9IHB0Lnk7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gcHQueDtcblxuICAgIGNvbnN0IGNvbWJpbmVkID0gZHkgKiAwLjAwNDIgKyBkeCAqIDAuMDAyODtcbiAgICBpZiAoTWF0aC5hYnMoY29tYmluZWQpID4gMC4wMDA1KSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblpvb21EcmFnRGVsdGEoY29tYmluZWQpO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcCA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAodGhpcy5hY3RpdmVQb2ludGVySWQgPT09IGUucG9pbnRlcklkKSB7XG4gICAgICB0aGlzLmFjdGl2ZVBvaW50ZXJJZCA9IG51bGw7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdab29tID0gZmFsc2U7XG4gICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZ3JhYic7XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlV2hlZWwgPSAoZTogV2hlZWxFdmVudCk6IHZvaWQgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAvLyBTY3JvbGwgZG93bi91cCBzbW9vdGhseSB6b29tcyBvdXQvaW5cbiAgICBjb25zdCBkZWx0YSA9IGUuZGVsdGFZICogMC4wMDA3NTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblpvb21EcmFnRGVsdGEoZGVsdGEpO1xuICB9O1xuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlUG9pbnRlckRvd24pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXApO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCB0aGlzLmhhbmRsZVBvaW50ZXJVcCk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2hlZWwnLCB0aGlzLmhhbmRsZVdoZWVsLCB7IHBhc3NpdmU6IGZhbHNlIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLmhhbmRsZVBvaW50ZXJEb3duKTtcbiAgICB0aGlzLmNhbnZhcy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUpO1xuICAgIHRoaXMuY2FudmFzLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwKTtcbiAgICB0aGlzLmNhbnZhcy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgdGhpcy5oYW5kbGVQb2ludGVyVXApO1xuICAgIHRoaXMuY2FudmFzLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3doZWVsJywgdGhpcy5oYW5kbGVXaGVlbCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuL2F1ZGlvL3NvdW5kRW5naW5lJztcbmltcG9ydCB7IERJTEVNTUFTLCBIT1JJWk9OX0xFTlNFUyB9IGZyb20gJy4vZGF0YS9kaWxlbW1hcyc7XG5pbXBvcnQgeyBDb3Ntb3NDYW52YXMgfSBmcm9tICcuL2VuZ2luZS9jb3Ntb3NDYW52YXMnO1xuaW1wb3J0IHR5cGUge1xuICBEaWxlbW1hU2NlbmFyaW8sXG4gIEdhbWVSdW50aW1lU3RhdGUsXG4gIEhvcml6b25TdGFnZUluZGV4LFxuICBMaWZldGltZVNhdmUsXG4gIFJlZnJhbWVDaG9pY2UsXG4gIFJlc29sdmVkUmVjb3JkLFxuICBTdGFybGlnaHRQcm9tcHQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdjb3NtaWNfbWVhbmluZ19jb21wYXNzX2xpZmV0aW1lX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBMaWZldGltZVNhdmUgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHNlc3Npb25zQ29tcGxldGVkOiAwLFxuICBiZXN0U2VyZW5pdHlTY29yZTogMCxcbiAgdG90YWxSZWZsZWN0aW9uczogMCxcbiAgdG90YWxTdGFybGlnaHRDYXVnaHQ6IDAsXG59O1xuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5mdW5jdGlvbiBnZXRTdGFnZUZvclpvb20oem9vbTogbnVtYmVyKTogSG9yaXpvblN0YWdlSW5kZXgge1xuICBpZiAoem9vbSA8IDAuMjQpIHJldHVybiAwO1xuICBpZiAoem9vbSA8IDAuNTQpIHJldHVybiAxO1xuICBpZiAoem9vbSA8IDAuODIpIHJldHVybiAyO1xuICByZXR1cm4gMztcbn1cblxuY2xhc3MgQ29zbWljTWVhbmluZ0NvbXBhc3NBcHAge1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZEVuZ2luZTtcbiAgcHJpdmF0ZSBjb3Ntb3M6IENvc21vc0NhbnZhcztcblxuICBwcml2YXRlIGxpZmV0aW1lU2F2ZTogTGlmZXRpbWVTYXZlID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSByZXNvbHZlZFJlY29yZHM6IFJlc29sdmVkUmVjb3JkW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVSZWZyYW1lVGV4dDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUaW1lc3RhbXAgPSAwO1xuICBwcml2YXRlIHRvYXN0VGltZW91dCA9IDA7XG4gIHByaXZhdGUgd2FzSW5SZXNvbmFudFpvbmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBrZXlzSGVsZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkU3RlcCA9IDA7XG5cbiAgcHVibGljIHN0YXRlOiBHYW1lUnVudGltZVN0YXRlID0ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMSxcbiAgICBjbGFyaXR5OiAxMixcbiAgICB6b29tOiAwLjA4LFxuICAgIHRhcmdldFpvb206IDAuMDgsXG4gICAgZnVsY3J1bUFuZ2xlOiAtMC4yOCxcbiAgICBkaWxlbW1hSW5kZXg6IDAsXG4gICAgdG90YWxEaWxlbW1hczogRElMRU1NQVMubGVuZ3RoLFxuICAgIHJlc29sdmVkQ291bnQ6IDAsXG4gICAgc3RhcmxpZ2h0Q2F1Z2h0OiAwLFxuICAgIGluUmVzb25hbnRab25lOiBmYWxzZSxcbiAgICBkaWxlbW1hUmVzb2x2ZWRBd2FpdGluZ05leHQ6IGZhbHNlLFxuICAgIHBsYXllcjoge1xuICAgICAgeDogNjQwLFxuICAgICAgeTogMzAwLFxuICAgICAgem9vbTogMC4wOCxcbiAgICAgIHN0YWdlOiAwLFxuICAgIH0sXG4gIH07XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpdGxlTWV0YSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RhcnRCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRGlsZW1tYUNvdW50ZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNjb3JlVmFsdWUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENsYXJpdHlGaWxsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDbGFyaXR5UGN0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNdXRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGFybGlnaHRUb2FzdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RhcmxpZ2h0VGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YXJsaWdodEJvZHkhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsQm90dG9tRG9jayE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRGlsZW1tYUNhdGVnb3J5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxEaWxlbW1hVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEhvcml6b25CYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGhvdWdodFRleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFpvb21TbGlkZXIhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGVsUmVzb25hbnRNYXJrZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbExlbnNCdXR0b25zITogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG4gIHByaXZhdGUgZWxSZWZyYW1lQXJlYSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ3VyaW9zaXR5QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxLaW5kbmVzc0J0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQ3VyaW9zaXR5UHJldmlldyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsS2luZG5lc3NQcmV2aWV3ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXNvbHZlZEFyZWEhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlc29sdmVkTWVtb3J5VGV4dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTmV4dERpbGVtbWFCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFpvb21IaW50ITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbENvbXBsZXRlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29tcGxldGVBcmNoZXR5cGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbXBsZXRlU3RhdHMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbXBsZXRlTGlzdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmVwbGF5QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYWNoZURvbSgpO1xuICAgIHRoaXMuc291bmQgPSBuZXcgU291bmRFbmdpbmUoKTtcblxuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3Ntb3MtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5jb3Ntb3MgPSBuZXcgQ29zbW9zQ2FudmFzKGNhbnZhcywge1xuICAgICAgb25ab29tRHJhZ0RlbHRhOiAoZGVsdGEpID0+IHRoaXMubnVkZ2Vab29tKGRlbHRhKSxcbiAgICAgIG9uU3RhcmxpZ2h0Q29sbGVjdGVkOiAocHJvbXB0KSA9PiB0aGlzLmhhbmRsZVN0YXJsaWdodENvbGxlY3RlZChwcm9tcHQpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kVWlFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuICAgIHRoaXMuc291bmQucHJlbG9hZCgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIHRoaXMuc3luY1VpKCk7XG5cbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGNhY2hlRG9tKCk6IHZvaWQge1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmVsVGl0bGVNZXRhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW1ldGEnKSE7XG4gICAgdGhpcy5lbFN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5lbEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICAgIHRoaXMuZWxEaWxlbW1hQ291bnRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGlsZW1tYS1jb3VudGVyJykhO1xuICAgIHRoaXMuZWxTY29yZVZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWx1ZScpITtcbiAgICB0aGlzLmVsQ2xhcml0eUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNsYXJpdHktZmlsbCcpITtcbiAgICB0aGlzLmVsQ2xhcml0eVBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2xhcml0eS1wY3QnKSE7XG4gICAgdGhpcy5lbE11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZWxTdGFybGlnaHRUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFybGlnaHQtdG9hc3QnKSE7XG4gICAgdGhpcy5lbFN0YXJsaWdodFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJsaWdodC10b2FzdC10aXRsZScpITtcbiAgICB0aGlzLmVsU3RhcmxpZ2h0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFybGlnaHQtdG9hc3QtYm9keScpITtcblxuICAgIHRoaXMuZWxCb3R0b21Eb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1kb2NrJykhO1xuICAgIHRoaXMuZWxEaWxlbW1hQ2F0ZWdvcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlsZW1tYS1jYXRlZ29yeScpITtcbiAgICB0aGlzLmVsRGlsZW1tYVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpbGVtbWEtdGl0bGUnKSE7XG4gICAgdGhpcy5lbEhvcml6b25CYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdob3Jpem9uLWJhZGdlJykhO1xuICAgIHRoaXMuZWxUaG91Z2h0VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aG91Z2h0LXRleHQnKSE7XG4gICAgdGhpcy5lbFpvb21TbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnem9vbS1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuZWxSZXNvbmFudE1hcmtlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNvbmFudC1tYXJrZXInKSE7XG4gICAgdGhpcy5lbExlbnNCdXR0b25zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5sZW5zLXBpbGwnKTtcblxuICAgIHRoaXMuZWxSZWZyYW1lQXJlYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWZyYW1lLWFyZWEnKSE7XG4gICAgdGhpcy5lbEN1cmlvc2l0eUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWZyYW1lLWN1cmlvc2l0eS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsS2luZG5lc3NCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVmcmFtZS1raW5kbmVzcy1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQ3VyaW9zaXR5UHJldmlldyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWZyYW1lLWN1cmlvc2l0eS1wcmV2aWV3JykhO1xuICAgIHRoaXMuZWxLaW5kbmVzc1ByZXZpZXcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVmcmFtZS1raW5kbmVzcy1wcmV2aWV3JykhO1xuXG4gICAgdGhpcy5lbFJlc29sdmVkQXJlYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNvbHZlZC1hcmVhJykhO1xuICAgIHRoaXMuZWxSZXNvbHZlZE1lbW9yeVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzb2x2ZWQtbWVtb3J5LXRleHQnKSE7XG4gICAgdGhpcy5lbE5leHREaWxlbW1hQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25leHQtZGlsZW1tYS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsWm9vbUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnem9vbS1oaW50JykhO1xuXG4gICAgdGhpcy5lbENvbXBsZXRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1vdmVybGF5JykhO1xuICAgIHRoaXMuZWxDb21wbGV0ZUFyY2hldHlwZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1hcmNoZXR5cGUnKSE7XG4gICAgdGhpcy5lbENvbXBsZXRlU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtc3RhdHMnKSE7XG4gICAgdGhpcy5lbENvbXBsZXRlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1saXN0JykhO1xuICAgIHRoaXMuZWxSZXBsYXlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwbGF5LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8TGlmZXRpbWVTYXZlPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgICB0aGlzLmxpZmV0aW1lU2F2ZSA9IHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgc2Vzc2lvbnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuc2Vzc2lvbnNDb21wbGV0ZWQpXG4gICAgICAgICAgPyBOdW1iZXIobG9hZGVkLnNlc3Npb25zQ29tcGxldGVkKVxuICAgICAgICAgIDogMCxcbiAgICAgICAgYmVzdFNlcmVuaXR5U2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdFNlcmVuaXR5U2NvcmUpXG4gICAgICAgICAgPyBOdW1iZXIobG9hZGVkLmJlc3RTZXJlbml0eVNjb3JlKVxuICAgICAgICAgIDogMCxcbiAgICAgICAgdG90YWxSZWZsZWN0aW9uczogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC50b3RhbFJlZmxlY3Rpb25zKVxuICAgICAgICAgID8gTnVtYmVyKGxvYWRlZC50b3RhbFJlZmxlY3Rpb25zKVxuICAgICAgICAgIDogMCxcbiAgICAgICAgdG90YWxTdGFybGlnaHRDYXVnaHQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQudG90YWxTdGFybGlnaHRDYXVnaHQpXG4gICAgICAgICAgPyBOdW1iZXIobG9hZGVkLnRvdGFsU3RhcmxpZ2h0Q2F1Z2h0KVxuICAgICAgICAgIDogMCxcbiAgICAgIH07XG4gICAgICBpZiAodGhpcy5saWZldGltZVNhdmUuc2Vzc2lvbnNDb21wbGV0ZWQgPiAwKSB7XG4gICAgICAgIHRoaXMuZWxUaXRsZU1ldGEudGV4dENvbnRlbnQgPSBgSm91cm5leXMgQ29tcGxldGVkOiAke3RoaXMubGlmZXRpbWVTYXZlLnNlc3Npb25zQ29tcGxldGVkfSAgXHUwMEI3ICBCZXN0IFNlcmVuaXR5OiAke3RoaXMubGlmZXRpbWVTYXZlLmJlc3RTZXJlbml0eVNjb3JlfWA7XG4gICAgICAgIHRoaXMuZWxUaXRsZU1ldGEuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmxpZmV0aW1lU2F2ZSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0TGlmZXRpbWVTYXZlKCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLmxpZmV0aW1lU2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnREaWxlbW1hKCk6IERpbGVtbWFTY2VuYXJpbyB7XG4gICAgcmV0dXJuIERJTEVNTUFTW2NsYW1wKHRoaXMuc3RhdGUuZGlsZW1tYUluZGV4LCAwLCBESUxFTU1BUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG5cbiAgICB0aGlzLnJlc29sdmVkUmVjb3JkcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlUmVmcmFtZVRleHQgPSBudWxsO1xuICAgIHRoaXMud2FzSW5SZXNvbmFudFpvbmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0YXRlLmNsYXJpdHkgPSAxMjtcbiAgICB0aGlzLnN0YXRlLmRpbGVtbWFJbmRleCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5yZXNvbHZlZENvdW50ID0gMDtcbiAgICB0aGlzLnN0YXRlLnN0YXJsaWdodENhdWdodCA9IDA7XG4gICAgdGhpcy5zdGF0ZS56b29tID0gMC4wNjtcbiAgICB0aGlzLnN0YXRlLnRhcmdldFpvb20gPSAwLjA2O1xuICAgIHRoaXMuc3RhdGUuZnVsY3J1bUFuZ2xlID0gLTAuMztcbiAgICB0aGlzLnN0YXRlLmluUmVzb25hbnRab25lID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5kaWxlbW1hUmVzb2x2ZWRBd2FpdGluZ05leHQgPSBmYWxzZTtcblxuICAgIHRoaXMuY29zbW9zLnJlc2V0Rm9yTmV3U2Vzc2lvbigpO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gIH07XG5cbiAgcHVibGljIHNldFpvb20gPSAodmFsdWU6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBjbGFtcCh2YWx1ZSwgMCwgMSk7XG4gICAgdGhpcy5zdGF0ZS50YXJnZXRab29tID0gY2xhbXBlZDtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Wm9vbUNoaW1lKGNsYW1wZWQpO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIG51ZGdlWm9vbShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS5kaWxlbW1hUmVzb2x2ZWRBd2FpdGluZ05leHQpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zZXRab29tKHRoaXMuc3RhdGUudGFyZ2V0Wm9vbSArIGRlbHRhKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2hvb3NlUmVmcmFtZShjaG9pY2U6IFJlZnJhbWVDaG9pY2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLmRpbGVtbWFSZXNvbHZlZEF3YWl0aW5nTmV4dCkgcmV0dXJuO1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlSZXNvbHV0aW9uQ2hvcmQoKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcblxuICAgIGNvbnN0IGRpbGVtbWEgPSB0aGlzLmdldEN1cnJlbnREaWxlbW1hKCk7XG4gICAgdGhpcy5hY3RpdmVSZWZyYW1lVGV4dCA9IGNob2ljZS5yZWZyYW1lZE1lbW9yeTtcbiAgICB0aGlzLnN0YXRlLmRpbGVtbWFSZXNvbHZlZEF3YWl0aW5nTmV4dCA9IHRydWU7XG4gICAgdGhpcy5zdGF0ZS5yZXNvbHZlZENvdW50Kys7XG4gICAgdGhpcy5zdGF0ZS5jbGFyaXR5ID0gY2xhbXAodGhpcy5zdGF0ZS5jbGFyaXR5ICsgY2hvaWNlLmNhbG1Cb251cywgMCwgMTAwKTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDEwMCArIE1hdGgucm91bmQodGhpcy5zdGF0ZS56b29tICogNTApO1xuXG4gICAgdGhpcy5yZXNvbHZlZFJlY29yZHMucHVzaCh7XG4gICAgICBkaWxlbW1hSWQ6IGRpbGVtbWEuaWQsXG4gICAgICBjYXRlZ29yeTogZGlsZW1tYS5jYXRlZ29yeSxcbiAgICAgIHRpdGxlOiBkaWxlbW1hLnRpdGxlLFxuICAgICAgdG9uZTogY2hvaWNlLnRvbmUsXG4gICAgICByZWZyYW1lZE1lbW9yeTogY2hvaWNlLnJlZnJhbWVkTWVtb3J5LFxuICAgIH0pO1xuXG4gICAgdGhpcy5jb3Ntb3MuZW1pdFNvb3RoaW5nUmlwcGxlKHRydWUpO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU5leHREaWxlbW1hKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGF0ZS5kaWxlbW1hUmVzb2x2ZWRBd2FpdGluZ05leHQpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5kaWxlbW1hSW5kZXggKyAxID49IERJTEVNTUFTLmxlbmd0aCkge1xuICAgICAgdGhpcy5jb21wbGV0ZVNlc3Npb24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlLmRpbGVtbWFJbmRleCsrO1xuICAgIHRoaXMuc3RhdGUuZGlsZW1tYVJlc29sdmVkQXdhaXRpbmdOZXh0ID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVSZWZyYW1lVGV4dCA9IG51bGw7XG4gICAgdGhpcy53YXNJblJlc29uYW50Wm9uZSA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUudGFyZ2V0Wm9vbSA9IDAuMDY7XG4gICAgdGhpcy5jb3Ntb3MuZXhjaXRlVHVyYnVsZW5jZUZvck5ld0RpbGVtbWEoKTtcbiAgICB0aGlzLnN5bmNVaSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVNlc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc3RhdGUuZGlsZW1tYVJlc29sdmVkQXdhaXRpbmdOZXh0ID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS50YXJnZXRab29tID0gMC45NjtcbiAgICB0aGlzLnN0YXRlLmNsYXJpdHkgPSBNYXRoLm1pbigxMDAsIE1hdGgubWF4KHRoaXMuc3RhdGUuY2xhcml0eSwgOTYpKTtcblxuICAgIHRoaXMubGlmZXRpbWVTYXZlLnNlc3Npb25zQ29tcGxldGVkICs9IDE7XG4gICAgdGhpcy5saWZldGltZVNhdmUuYmVzdFNlcmVuaXR5U2NvcmUgPSBNYXRoLm1heChcbiAgICAgIHRoaXMubGlmZXRpbWVTYXZlLmJlc3RTZXJlbml0eVNjb3JlLFxuICAgICAgdGhpcy5zdGF0ZS5zY29yZVxuICAgICk7XG4gICAgdGhpcy5saWZldGltZVNhdmUudG90YWxSZWZsZWN0aW9ucyArPSB0aGlzLnJlc29sdmVkUmVjb3Jkcy5sZW5ndGg7XG4gICAgdGhpcy5saWZldGltZVNhdmUudG90YWxTdGFybGlnaHRDYXVnaHQgKz0gdGhpcy5zdGF0ZS5zdGFybGlnaHRDYXVnaHQ7XG4gICAgdGhpcy5wZXJzaXN0TGlmZXRpbWVTYXZlKCk7XG5cbiAgICB0aGlzLmNvc21vcy5lbWl0U29vdGhpbmdSaXBwbGUodHJ1ZSk7XG4gICAgdGhpcy5yZW5kZXJDb21wbGV0ZVNjcmVlbigpO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbXBsZXRlU2NyZWVuKCk6IHZvaWQge1xuICAgIGNvbnN0IGN1cmlvc2l0eUNvdW50ID0gdGhpcy5yZXNvbHZlZFJlY29yZHMuZmlsdGVyKChyKSA9PiByLnRvbmUgPT09ICdjdXJpb3NpdHknKS5sZW5ndGg7XG4gICAgY29uc3Qga2luZG5lc3NDb3VudCA9IHRoaXMucmVzb2x2ZWRSZWNvcmRzLmZpbHRlcigocikgPT4gci50b25lID09PSAna2luZG5lc3MnKS5sZW5ndGg7XG5cbiAgICBsZXQgYXJjaGV0eXBlID0gJ0JhbGFuY2VkIFN0YXJnYXplcic7XG4gICAgaWYgKGN1cmlvc2l0eUNvdW50ID49IGtpbmRuZXNzQ291bnQgKyAyKSB7XG4gICAgICBhcmNoZXR5cGUgPSAnQ3VyaW9zaXR5IFZveWFnZXInO1xuICAgIH0gZWxzZSBpZiAoa2luZG5lc3NDb3VudCA+PSBjdXJpb3NpdHlDb3VudCArIDIpIHtcbiAgICAgIGFyY2hldHlwZSA9ICdLaW5kbmVzcyBXZWF2ZXInO1xuICAgIH1cblxuICAgIHRoaXMuZWxDb21wbGV0ZUFyY2hldHlwZS50ZXh0Q29udGVudCA9IGBDb21wYXNzIEJlYXJpbmc6ICR7YXJjaGV0eXBlfWA7XG4gICAgdGhpcy5lbENvbXBsZXRlU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPkNvc21pYyBDbGFyaXR5PC9zcGFuPjxzdHJvbmc+JHtNYXRoLnJvdW5kKHRoaXMuc3RhdGUuY2xhcml0eSl9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPlNlcmVuaXR5IFNjb3JlPC9zcGFuPjxzdHJvbmc+JHt0aGlzLnN0YXRlLnNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPlN0YXJsaWdodCBJbnNpZ2h0czwvc3Bhbj48c3Ryb25nPiR7dGhpcy5zdGF0ZS5zdGFybGlnaHRDYXVnaHR9PC9zdHJvbmc+PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuZWxDb21wbGV0ZUxpc3QuaW5uZXJIVE1MID0gdGhpcy5yZXNvbHZlZFJlY29yZHNcbiAgICAgIC5tYXAoXG4gICAgICAgIChyZWMpID0+IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1lbW9yeS1pdGVtXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1lbW9yeS1pdGVtLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWVtb3J5LWNhdFwiPiR7cmVjLmNhdGVnb3J5fTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWVtb3J5LXRvbmUgdG9uZS0ke3JlYy50b25lfVwiPiR7cmVjLnRvbmUgPT09ICdjdXJpb3NpdHknID8gJ0N1cmlvc2l0eScgOiAnS2luZG5lc3MnfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cIm1lbW9yeS1xdW90ZVwiPlx1MjAxQyR7cmVjLnJlZnJhbWVkTWVtb3J5fVx1MjAxRDwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN0YXJsaWdodENvbGxlY3RlZChwcm9tcHQ6IFN0YXJsaWdodFByb21wdCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlTdGFybGlnaHRTcGFya2xlKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG5cbiAgICB0aGlzLnN0YXRlLnN0YXJsaWdodENhdWdodCsrO1xuICAgIHRoaXMuc3RhdGUuY2xhcml0eSA9IGNsYW1wKHRoaXMuc3RhdGUuY2xhcml0eSArIDYsIDAsIDEwMCk7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSArPSAzNTtcblxuICAgIHRoaXMuZWxTdGFybGlnaHRUaXRsZS50ZXh0Q29udGVudCA9IGBcdTI3MjYgJHtwcm9tcHQucXVlc3Rpb259YDtcbiAgICB0aGlzLmVsU3RhcmxpZ2h0Qm9keS50ZXh0Q29udGVudCA9IHByb21wdC5pbnNpZ2h0O1xuICAgIHRoaXMuZWxTdGFybGlnaHRUb2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG5cbiAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZWxTdGFybGlnaHRUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgNDgwMCk7XG5cbiAgICB0aGlzLnN5bmNIdWRPbmx5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmVsTXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICAgIHRoaXMuZWxNdXRlQnRuLnRpdGxlID0gbXV0ZWQgPyAnVW5tdXRlIFNvdW5kJyA6ICdNdXRlIFNvdW5kJztcbiAgICB0aGlzLmVsTXV0ZUJ0bi5pbm5lckhUTUwgPSBtdXRlZFxuICAgICAgPyBgPHN2ZyB3aWR0aD1cIjIwXCIgaGVpZ2h0PVwiMjBcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCIvPjxsaW5lIHgxPVwiMjNcIiB5MT1cIjlcIiB4Mj1cIjE3XCIgeTI9XCIxNVwiLz48bGluZSB4MT1cIjE3XCIgeTE9XCI5XCIgeDI9XCIyM1wiIHkyPVwiMTVcIi8+PC9zdmc+YFxuICAgICAgOiBgPHN2ZyB3aWR0aD1cIjIwXCIgaGVpZ2h0PVwiMjBcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCIvPjxwYXRoIGQ9XCJNMTUuNTQgOC40NmE1IDUgMCAwIDEgMCA3LjA3XCIvPjxwYXRoIGQ9XCJNMTkuMDcgNC45M2ExMCAxMCAwIDAgMSAwIDE0LjE0XCIvPjwvc3ZnPmA7XG4gIH1cblxuICBwcml2YXRlIGJpbmRVaUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmVsU3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmVsUmVwbGF5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG5cbiAgICB0aGlzLmVsTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsWm9vbVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLmVsWm9vbVNsaWRlci52YWx1ZSkgLyAxMDA7XG4gICAgICB0aGlzLnNldFpvb20odmFsKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxMZW5zQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuZGlsZW1tYVJlc29sdmVkQXdhaXRpbmdOZXh0KSByZXR1cm47XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmxlbnNJbmRleCA/PyAwKTtcbiAgICAgICAgY29uc3QgbGVucyA9IEhPUklaT05fTEVOU0VTW2lkeF07XG4gICAgICAgIGlmIChsZW5zKSB7XG4gICAgICAgICAgdGhpcy5zZXRab29tKGxlbnMuem9vbVZhbHVlKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQ3VyaW9zaXR5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgZGlsZW1tYSA9IHRoaXMuZ2V0Q3VycmVudERpbGVtbWEoKTtcbiAgICAgIHRoaXMuaGFuZGxlQ2hvb3NlUmVmcmFtZShkaWxlbW1hLnJlZnJhbWVzWzBdKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxLaW5kbmVzc0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGRpbGVtbWEgPSB0aGlzLmdldEN1cnJlbnREaWxlbW1hKCk7XG4gICAgICB0aGlzLmhhbmRsZUNob29zZVJlZnJhbWUoZGlsZW1tYS5yZWZyYW1lc1sxXSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsTmV4dERpbGVtbWFCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZU5leHREaWxlbW1hKCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMuaGFuZGxlS2V5RG93bik7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgdGhpcy5oYW5kbGVLZXlVcCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93biA9IChlOiBLZXlib2FyZEV2ZW50KTogdm9pZCA9PiB7XG4gICAgdGhpcy5rZXlzSGVsZC5hZGQoZS5jb2RlKTtcblxuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MScpIHRoaXMuc2V0Wm9vbShIT1JJWk9OX0xFTlNFU1swXS56b29tVmFsdWUpO1xuICAgIGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MicpIHRoaXMuc2V0Wm9vbShIT1JJWk9OX0xFTlNFU1sxXS56b29tVmFsdWUpO1xuICAgIGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MycpIHRoaXMuc2V0Wm9vbShIT1JJWk9OX0xFTlNFU1syXS56b29tVmFsdWUpO1xuICAgIGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0NCcpIHRoaXMuc2V0Wm9vbShIT1JJWk9OX0xFTlNFU1szXS56b29tVmFsdWUpO1xuICAgIGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuZGlsZW1tYVJlc29sdmVkQXdhaXRpbmdOZXh0KSB7XG4gICAgICAgIHRoaXMuaGFuZGxlTmV4dERpbGVtbWEoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY29zbW9zLmNvbGxlY3ROZWFyZXN0QWN0aXZlRHJpZnQoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0VudGVyJyAmJiB0aGlzLnN0YXRlLmRpbGVtbWFSZXNvbHZlZEF3YWl0aW5nTmV4dCkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5oYW5kbGVOZXh0RGlsZW1tYSgpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlS2V5VXAgPSAoZTogS2V5Ym9hcmRFdmVudCk6IHZvaWQgPT4ge1xuICAgIHRoaXMua2V5c0hlbGQuZGVsZXRlKGUuY29kZSk7XG4gIH07XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5jb3Ntb3MucmVzaXplKCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBwb2xsSW5wdXRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLmRpbGVtbWFSZXNvbHZlZEF3YWl0aW5nTmV4dCkgcmV0dXJuO1xuXG4gICAgbGV0IHpvb21EZWx0YSA9IDA7XG4gICAgaWYgKHRoaXMua2V5c0hlbGQuaGFzKCdBcnJvd1JpZ2h0JykgfHwgdGhpcy5rZXlzSGVsZC5oYXMoJ0tleUQnKSB8fCB0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dVcCcpIHx8IHRoaXMua2V5c0hlbGQuaGFzKCdLZXlXJykpIHtcbiAgICAgIHpvb21EZWx0YSArPSAwLjQyICogZHQ7XG4gICAgfVxuICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dMZWZ0JykgfHwgdGhpcy5rZXlzSGVsZC5oYXMoJ0tleUEnKSB8fCB0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dEb3duJykgfHwgdGhpcy5rZXlzSGVsZC5oYXMoJ0tleVMnKSkge1xuICAgICAgem9vbURlbHRhIC09IDAuNDIgKiBkdDtcbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGNvbnN0IGF4ID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgIGNvbnN0IGF5ID0gLShwYWQuYXhlc1sxXSA/PyAwKTtcbiAgICAgIGlmIChNYXRoLmFicyhheCkgPiAwLjIpIHpvb21EZWx0YSArPSBheCAqIDAuNDggKiBkdDtcbiAgICAgIGlmIChNYXRoLmFicyhheSkgPiAwLjIpIHpvb21EZWx0YSArPSBheSAqIDAuNDggKiBkdDtcblxuICAgICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgJiYgbm93IC0gdGhpcy5sYXN0R2FtZXBhZFN0ZXAgPiAzNTApIHtcbiAgICAgICAgdGhpcy5sYXN0R2FtZXBhZFN0ZXAgPSBub3c7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLmluUmVzb25hbnRab25lKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVDaG9vc2VSZWZyYW1lKHRoaXMuZ2V0Q3VycmVudERpbGVtbWEoKS5yZWZyYW1lc1swXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5jb3Ntb3MuY29sbGVjdE5lYXJlc3RBY3RpdmVEcmlmdCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgJiYgbm93IC0gdGhpcy5sYXN0R2FtZXBhZFN0ZXAgPiAzNTApIHtcbiAgICAgICAgdGhpcy5sYXN0R2FtZXBhZFN0ZXAgPSBub3c7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLmluUmVzb25hbnRab25lKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVDaG9vc2VSZWZyYW1lKHRoaXMuZ2V0Q3VycmVudERpbGVtbWEoKS5yZWZyYW1lc1sxXSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoTWF0aC5hYnMoem9vbURlbHRhKSA+IDAuMDAwMSkge1xuICAgICAgdGhpcy5zZXRab29tKHRoaXMuc3RhdGUudGFyZ2V0Wm9vbSArIHpvb21EZWx0YSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMucG9sbElucHV0cyhzYWZlRHQpO1xuXG4gICAgLy8gVGl0bGUgc2NyZWVuIGdlbnRsZSBicmVhdGhpbmcgbW90aW9uXG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCB0ID0gcGVyZm9ybWFuY2Uubm93KCkgKiAwLjAwMDQ7XG4gICAgICB0aGlzLnN0YXRlLnRhcmdldFpvb20gPSAwLjUyICsgTWF0aC5zaW4odCkgKiAwLjIyO1xuICAgIH1cblxuICAgIC8vIFNtb290aGx5IGludGVycG9sYXRlIHBlcnNwZWN0aXZlIHpvb21cbiAgICB0aGlzLnN0YXRlLnpvb20gKz0gKHRoaXMuc3RhdGUudGFyZ2V0Wm9vbSAtIHRoaXMuc3RhdGUuem9vbSkgKiBNYXRoLm1pbigxLCBzYWZlRHQgKiA2LjUpO1xuXG4gICAgLy8gRnVsY3J1bSBiYWxhbmNlIGFuZ2xlOiBuZWdhdGl2ZSA9IGhlYXZ5IGFueGlvdXMgbGVmdCwgMCA9IGJhbGFuY2VkLCBwb3NpdGl2ZSA9IHNlcmVuZSB3b25kZXIgcmlnaHRcbiAgICBjb25zdCB0YXJnZXRGdWxjcnVtID0gdGhpcy5zdGF0ZS5kaWxlbW1hUmVzb2x2ZWRBd2FpdGluZ05leHRcbiAgICAgID8gMC4xNFxuICAgICAgOiAtMC4zMiArIHRoaXMuc3RhdGUuem9vbSAqIDAuNDY7XG4gICAgdGhpcy5zdGF0ZS5mdWxjcnVtQW5nbGUgKz1cbiAgICAgICh0YXJnZXRGdWxjcnVtIC0gdGhpcy5zdGF0ZS5mdWxjcnVtQW5nbGUpICogTWF0aC5taW4oMSwgc2FmZUR0ICogNS4yKTtcblxuICAgIGNvbnN0IGRpbGVtbWEgPSB0aGlzLmdldEN1cnJlbnREaWxlbW1hKCk7XG4gICAgY29uc3QgaW5SZXNvbmFudCA9XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAhdGhpcy5zdGF0ZS5kaWxlbW1hUmVzb2x2ZWRBd2FpdGluZ05leHQgJiZcbiAgICAgIHRoaXMuc3RhdGUuem9vbSA+PSBkaWxlbW1hLnRhcmdldFpvb21NaW47XG5cbiAgICBpZiAoaW5SZXNvbmFudCAmJiAhdGhpcy53YXNJblJlc29uYW50Wm9uZSkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UmVzb25hbnRMb2NrKCk7XG4gICAgfVxuICAgIHRoaXMud2FzSW5SZXNvbmFudFpvbmUgPSBpblJlc29uYW50O1xuICAgIHRoaXMuc3RhdGUuaW5SZXNvbmFudFpvbmUgPSBpblJlc29uYW50O1xuXG4gICAgY29uc3Qgc3RhZ2UgPSBnZXRTdGFnZUZvclpvb20odGhpcy5zdGF0ZS56b29tKTtcbiAgICBjb25zdCBjZW50ZXIgPSB0aGlzLmNvc21vcy5nZXRTdGFnZUNlbnRlcigpO1xuICAgIHRoaXMuc3RhdGUucGxheWVyID0ge1xuICAgICAgeDogTWF0aC5yb3VuZChjZW50ZXIueCksXG4gICAgICB5OiBNYXRoLnJvdW5kKGNlbnRlci55KSxcbiAgICAgIHpvb206IE51bWJlcih0aGlzLnN0YXRlLnpvb20udG9GaXhlZCgzKSksXG4gICAgICBzdGFnZSxcbiAgICB9O1xuXG4gICAgY29uc3QgdG9wU2FmZVB4ID0gdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IDY4IDogMjQ7XG4gICAgY29uc3QgZG9ja1JlY3QgPVxuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IHRoaXMuZWxCb3R0b21Eb2NrLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpIDogbnVsbDtcbiAgICBjb25zdCBib3R0b21TYWZlUHggPSBkb2NrUmVjdCAmJiBkb2NrUmVjdC5oZWlnaHQgPiAwID8gZG9ja1JlY3QuaGVpZ2h0ICsgMTYgOiAyNDtcblxuICAgIGNvbnN0IHJlbmRlclN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnN0YXRlLnNjcmVlbixcbiAgICAgIHpvb206IHRoaXMuc3RhdGUuem9vbSxcbiAgICAgIGNsYXJpdHk6IHRoaXMuc3RhdGUuY2xhcml0eSxcbiAgICAgIGZ1bGNydW1BbmdsZTogdGhpcy5zdGF0ZS5mdWxjcnVtQW5nbGUsXG4gICAgICByZXNvbmFudFpvb206IGRpbGVtbWEucmVzb25hbnRab29tLFxuICAgICAgaW5SZXNvbmFudFpvbmU6IHRoaXMuc3RhdGUuaW5SZXNvbmFudFpvbmUsXG4gICAgICBkaWxlbW1hUmVzb2x2ZWQ6IHRoaXMuc3RhdGUuZGlsZW1tYVJlc29sdmVkQXdhaXRpbmdOZXh0LFxuICAgICAgdG9wU2FmZVB4LFxuICAgICAgYm90dG9tU2FmZVB4LFxuICAgIH07XG5cbiAgICB0aGlzLmNvc21vcy51cGRhdGUoc2FmZUR0LCByZW5kZXJTdGF0ZSk7XG4gICAgdGhpcy5jb3Ntb3MucmVuZGVyKHJlbmRlclN0YXRlKTtcblxuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnN5bmNEeW5hbWljUGxheWluZ0VsZW1lbnRzKGRpbGVtbWEsIHN0YWdlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNEeW5hbWljUGxheWluZ0VsZW1lbnRzKGRpbGVtbWE6IERpbGVtbWFTY2VuYXJpbywgc3RhZ2U6IEhvcml6b25TdGFnZUluZGV4KTogdm9pZCB7XG4gICAgY29uc3Qgc2xpZGVyUGN0ID0gTWF0aC5yb3VuZCh0aGlzLnN0YXRlLnpvb20gKiAxMDApO1xuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLmVsWm9vbVNsaWRlcikge1xuICAgICAgdGhpcy5lbFpvb21TbGlkZXIudmFsdWUgPSBTdHJpbmcoc2xpZGVyUGN0KTtcbiAgICB9XG5cbiAgICBjb25zdCBsZW5zID0gSE9SSVpPTl9MRU5TRVNbc3RhZ2VdO1xuICAgIHRoaXMuZWxIb3Jpem9uQmFkZ2UudGV4dENvbnRlbnQgPSBsZW5zLmZ1bGxMYWJlbDtcbiAgICB0aGlzLmVsSG9yaXpvbkJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2lzLXJlc29uYW50JywgdGhpcy5zdGF0ZS5pblJlc29uYW50Wm9uZSk7XG5cbiAgICBpZiAoIXRoaXMuc3RhdGUuZGlsZW1tYVJlc29sdmVkQXdhaXRpbmdOZXh0KSB7XG4gICAgICB0aGlzLmVsVGhvdWdodFRleHQudGV4dENvbnRlbnQgPSBkaWxlbW1hLnRob3VnaHRzW3N0YWdlXTtcbiAgICB9XG5cbiAgICB0aGlzLmVsTGVuc0J1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoYnRuLmRhdGFzZXQubGVuc0luZGV4ID8/IDApO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlkeCA9PT0gc3RhZ2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbFJlZnJhbWVBcmVhLmNsYXNzTGlzdC50b2dnbGUoXG4gICAgICAnaGlkZGVuJyxcbiAgICAgICF0aGlzLnN0YXRlLmluUmVzb25hbnRab25lIHx8IHRoaXMuc3RhdGUuZGlsZW1tYVJlc29sdmVkQXdhaXRpbmdOZXh0XG4gICAgKTtcbiAgICB0aGlzLmVsWm9vbUhpbnQuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdoaWRkZW4nLFxuICAgICAgdGhpcy5zdGF0ZS5pblJlc29uYW50Wm9uZSB8fCB0aGlzLnN0YXRlLmRpbGVtbWFSZXNvbHZlZEF3YWl0aW5nTmV4dFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWRPbmx5KCk6IHZvaWQge1xuICAgIHRoaXMuZWxEaWxlbW1hQ291bnRlci50ZXh0Q29udGVudCA9IGBEaWxlbW1hICR7TWF0aC5taW4oXG4gICAgICB0aGlzLnN0YXRlLmRpbGVtbWFJbmRleCArIDEsXG4gICAgICBESUxFTU1BUy5sZW5ndGhcbiAgICApfSAvICR7RElMRU1NQVMubGVuZ3RofWA7XG4gICAgdGhpcy5lbFNjb3JlVmFsdWUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0ZS5zY29yZSk7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZCh0aGlzLnN0YXRlLmNsYXJpdHkpO1xuICAgIHRoaXMuZWxDbGFyaXR5RmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmVsQ2xhcml0eVBjdC50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VpKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1BsYXlpbmcgPSB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzQ29tcGxldGUgPSB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuZWxIdWQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgdGhpcy5lbEJvdHRvbURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgdGhpcy5lbENvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNDb21wbGV0ZSk7XG5cbiAgICBpZiAoIWlzUGxheWluZykgcmV0dXJuO1xuXG4gICAgY29uc3QgZGlsZW1tYSA9IHRoaXMuZ2V0Q3VycmVudERpbGVtbWEoKTtcbiAgICBjb25zdCBzdGFnZSA9IGdldFN0YWdlRm9yWm9vbSh0aGlzLnN0YXRlLnpvb20pO1xuXG4gICAgdGhpcy5zeW5jSHVkT25seSgpO1xuICAgIHRoaXMuZWxEaWxlbW1hQ2F0ZWdvcnkudGV4dENvbnRlbnQgPSBkaWxlbW1hLmNhdGVnb3J5O1xuICAgIHRoaXMuZWxEaWxlbW1hVGl0bGUudGV4dENvbnRlbnQgPSBkaWxlbW1hLnRpdGxlO1xuICAgIHRoaXMuZWxSZXNvbmFudE1hcmtlci5zdHlsZS5sZWZ0ID0gYCR7TWF0aC5yb3VuZChkaWxlbW1hLnJlc29uYW50Wm9vbSAqIDEwMCl9JWA7XG5cbiAgICB0aGlzLmVsQ3VyaW9zaXR5UHJldmlldy50ZXh0Q29udGVudCA9IGRpbGVtbWEucmVmcmFtZXNbMF0ucmVmcmFtZWRNZW1vcnk7XG4gICAgdGhpcy5lbEtpbmRuZXNzUHJldmlldy50ZXh0Q29udGVudCA9IGRpbGVtbWEucmVmcmFtZXNbMV0ucmVmcmFtZWRNZW1vcnk7XG5cbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuZWxab29tSGludC50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgID8gJ1NsaWRlIG9yIGRyYWcgdXB3YXJkIHRvIHpvb20gb3V0IHRvd2FyZCB0aGUgZ29sZGVuIGhvcml6b24nXG4gICAgICA6ICdab29tIG91dCB3aXRoIHRoZSBzbGlkZXIsIHNjcm9sbCB3aGVlbCwgb3IgYXJyb3cga2V5cyB0byB1bmxvY2sgY2xhcml0eSc7XG5cbiAgICB0aGlzLmVsUmVzb2x2ZWRBcmVhLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLnN0YXRlLmRpbGVtbWFSZXNvbHZlZEF3YWl0aW5nTmV4dCk7XG4gICAgaWYgKHRoaXMuc3RhdGUuZGlsZW1tYVJlc29sdmVkQXdhaXRpbmdOZXh0ICYmIHRoaXMuYWN0aXZlUmVmcmFtZVRleHQpIHtcbiAgICAgIHRoaXMuZWxSZXNvbHZlZE1lbW9yeVRleHQudGV4dENvbnRlbnQgPSBgXHUyMDFDJHt0aGlzLmFjdGl2ZVJlZnJhbWVUZXh0fVx1MjAxRGA7XG4gICAgICB0aGlzLmVsTmV4dERpbGVtbWFCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnN0YXRlLmRpbGVtbWFJbmRleCArIDEgPj0gRElMRU1NQVMubGVuZ3RoXG4gICAgICAgICAgPyAnVmlldyBNZWFuaW5nIENvbXBhc3MnXG4gICAgICAgICAgOiAnTmV4dCBEaWxlbW1hIFx1MjE5Mic7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jRHluYW1pY1BsYXlpbmdFbGVtZW50cyhkaWxlbW1hLCBzdGFnZSk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAodGltZXN0YW1wOiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9ICh0aW1lc3RhbXAgLSB0aGlzLmxhc3RUaW1lc3RhbXApIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0aW1lc3RhbXA7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLnN0YXRlLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sYXN0VGltZXN0YW1wID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgc2V0Wm9vbTogKHZhbHVlOiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5zZXRab29tKHZhbHVlKTtcbiAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbigwLjAxNik7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMuaGFuZGxlS2V5RG93bik7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleXVwJywgdGhpcy5oYW5kbGVLZXlVcCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplKTtcbiAgICB0aGlzLmNvc21vcy5kaXNwb3NlKCk7XG4gICAgdGhpcy5zb3VuZC5kaXNwb3NlKCk7XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBldmVuIGlmIEZvbnRGYWNlU2V0IHJlamVjdHNcbiAgfVxuICBuZXcgQ29zbWljTWVhbmluZ0NvbXBhc3NBcHAoKTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4gdm9pZCBib290KCkpO1xufSBlbHNlIHtcbiAgdm9pZCBib290KCk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVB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
