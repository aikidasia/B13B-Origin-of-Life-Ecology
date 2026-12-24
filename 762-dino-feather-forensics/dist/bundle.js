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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/studio_bgm.mp3",
    uv_toggle: "assets/audio/sfx_uv_toggle.wav",
    microscope: "assets/audio/sfx_microscope.wav",
    spectroscope: "assets/audio/sfx_spectroscope.wav",
    quill_check: "assets/audio/sfx_quill_check.wav",
    brush_paint: "assets/audio/sfx_brush_paint.wav",
    mixup_buzz: "assets/audio/sfx_mixup_buzz.wav",
    case_complete: "assets/audio/sfx_case_complete.wav",
    ui_click: "assets/audio/sfx_ui_click.wav"
  };
  var StudioAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "dino_forensics_mute_v1",
        defaultSfxMinGapMs: 45
      });
    }
    async initOnGesture() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(AUDIO_TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(name, opts) {
      if (!this.loaded) return;
      this.mgr.playSfx(name, {
        volume: opts?.volume ?? 0.75,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/cases.ts
  var CASES = [
    {
      id: "sinosauropteryx",
      caseNumber: 1,
      shortName: "Sinosauropteryx",
      scientificName: "Sinosauropteryx prima",
      nickname: "The Bandit-Tailed Hunter",
      era: "Early Cretaceous \xB7 Jehol Biota (125 Ma)",
      spritePath: "assets/sprites/dino_sinosauropteryx.png",
      spriteCrop: { x: 184, y: 208, w: 656, h: 304 },
      skeletonPose: "sinosauropteryx",
      options: [
        {
          id: "ginger_striped",
          label: "Ginger-Striped",
          sublabel: "Spherical + Banded",
          swatch: "linear-gradient(135deg, #d95d24 45%, #f6e7c8 55%)",
          mixupStyle: "zebra_clown",
          mixupNote: "Whoa\u2014circus-striped scales?! That zone does not show alternating ginger-and-cream bands!"
        },
        {
          id: "dark_bandit",
          label: "Dark Espresso",
          sublabel: "Sausage Eumelanosomes",
          swatch: "#2a1c15",
          mixupStyle: "neon_polka",
          mixupNote: "Creative mixup! Painting dark bandit spots here turned it into a punk-rock lizard\u2014re-check the microscope!"
        },
        {
          id: "rust_ginger",
          label: "Rust-Ginger Coat",
          sublabel: "Spherical Phaeo",
          swatch: "#cf5a22",
          mixupStyle: "disco_stripes",
          mixupNote: "Hmm, neon-ginger disco stripes on this region? Look closer at the melanosome shapes!"
        },
        {
          id: "iridescent_crow",
          label: "Iridescent Blue",
          sublabel: "Flat Platelets",
          swatch: "linear-gradient(135deg, #1b2848, #38bdf8)",
          mixupStyle: "acid_argyle",
          mixupNote: "Disco-teal argyle?! The spectroscope shows no structural iridescence on Sinosauropteryx\u2014re-scan!"
        }
      ],
      zones: [
        {
          id: "tail",
          index: 1,
          name: "Tail Plumes",
          slabX: 0.25,
          slabY: 0.5,
          uvRevealHint: "UV fluorescence reveals rhythmic bright-and-dark rings along the fluffy tail!",
          melanosome: "banded_mix",
          microscopeNote: "Dense clusters of spherical phaeomelanosomes alternating with pale unpigmented bands.",
          peakNm: 0,
          spectroLabel: "MATTE MELANIN",
          spectroNote: "Broad pigment absorption \u2014 no structural iridescence. Alternating ginger & cream bands.",
          hasQuillKnobs: false,
          quillNote: "No bony quill knobs \u2014 soft filamentous protofeathers arranged in ringed tufts.",
          correctOptionId: "ginger_striped",
          verifiedNote: "Verified! Alternating spherical phaeomelanosomes prove a bold ginger-and-cream ringed tail.",
          portraitMasks: [
            { cx: 0.23, cy: 0.34, rx: 0.25, ry: 0.16, rot: -0.06 }
          ]
        },
        {
          id: "head",
          index: 2,
          name: "Facial Mask",
          slabX: 0.72,
          slabY: 0.37,
          uvRevealHint: "UV light outlines a crisp dark contour sweeping across the eye socket!",
          melanosome: "eumelanosome",
          microscopeNote: "Tightly packed sausage-shaped eumelanosomes \u2014 classic signature of dark espresso-black pigment.",
          peakNm: 0,
          spectroLabel: "MATTE MELANIN",
          spectroNote: "Strong light absorption across the eye mask \u2014 reduces hunting glare in bright sun.",
          hasQuillKnobs: false,
          quillNote: "Fine bristle-like facial filaments around the snout and orbital ridge.",
          correctOptionId: "dark_bandit",
          verifiedNote: "Verified! Sausage-shaped eumelanosomes reconstruct a raccoon-like dark bandit eye mask.",
          portraitMasks: [
            { cx: 0.88, cy: 0.19, rx: 0.16, ry: 0.22, rot: -0.1 }
          ]
        },
        {
          id: "torso",
          index: 3,
          name: "Back & Flank",
          slabX: 0.57,
          slabY: 0.54,
          uvRevealHint: "UV highlights a countershaded transition from dense dorsal fuzz to a pale belly.",
          melanosome: "phaeomelanosome",
          microscopeNote: "Abundant spherical phaeomelanosomes \u2014 rich rust-ginger pigment across the back.",
          peakNm: 0,
          spectroLabel: "MATTE MELANIN",
          spectroNote: "Warm reddish-orange melanin curve \u2014 textbook sunlit countershading.",
          hasQuillKnobs: false,
          quillNote: "Insulating filamentous down coat along the spine and flanks.",
          correctOptionId: "rust_ginger",
          verifiedNote: "Verified! Spherical phaeomelanosomes reveal a rich rust-ginger dorsal coat with pale countershading.",
          portraitMasks: [
            { cx: 0.61, cy: 0.56, rx: 0.21, ry: 0.42, rot: 0.05 }
          ]
        },
        {
          id: "wing",
          index: 4,
          name: "Forelimb Fuzz",
          slabX: 0.72,
          slabY: 0.62,
          uvRevealHint: "UV reveals delicate filamentous protofeather impressions fringing the short forelimb.",
          melanosome: "phaeomelanosome",
          microscopeNote: "Spherical ginger phaeomelanosomes along short, feathery forelimb bristles.",
          peakNm: 0,
          spectroLabel: "MATTE MELANIN",
          spectroNote: "Matches the warm rust-ginger body coat with zero structural sheen.",
          hasQuillKnobs: false,
          quillNote: "No flight quill knobs \u2014 early stage-1 downy protofeathers for warmth and display.",
          correctOptionId: "rust_ginger",
          verifiedNote: "Verified! Sinosauropteryx sported warm rust-ginger downy filaments on its agile forelimbs.",
          portraitMasks: [
            { cx: 0.78, cy: 0.62, rx: 0.12, ry: 0.24, rot: -0.15 }
          ]
        }
      ],
      completionFact: "Sinosauropteryx prima was the very first dinosaur to have its true colors scientifically mapped\u2014proving it had a ginger-striped tail and bandit eye mask!"
    },
    {
      id: "microraptor",
      caseNumber: 2,
      shortName: "Microraptor",
      scientificName: "Microraptor gui",
      nickname: "The Four-Winged Crow",
      era: "Early Cretaceous \xB7 Jiufotang Formation (120 Ma)",
      spritePath: "assets/sprites/dino_microraptor.png",
      spriteCrop: { x: 184, y: 188, w: 656, h: 324 },
      skeletonPose: "microraptor",
      options: [
        {
          id: "iridescent_crow",
          label: "Iridescent Black",
          sublabel: "Flat Stacked Platelets",
          swatch: "linear-gradient(135deg, #10172a 30%, #2563eb 70%, #2dd4bf 100%)",
          mixupStyle: "acid_argyle",
          mixupNote: "Neon-teal argyle?! Check the spectroscope and melanosome shape\u2014not every zone has iridescent platelets!"
        },
        {
          id: "jet_black",
          label: "Jet-Black Plumes",
          sublabel: "Sausage Eumelanosomes",
          swatch: "#181b24",
          mixupStyle: "neon_polka",
          mixupNote: "Polka-dot crow?! Look closely\u2014those long flight plumes have flat stacked platelets with a 462 nm sheen!"
        },
        {
          id: "rust_ginger",
          label: "Ginger-Orange",
          sublabel: "Spherical Phaeo",
          swatch: "#d96226",
          mixupStyle: "disco_stripes",
          mixupNote: "A tangerine-striped Microraptor?! No spherical phaeomelanosomes here\u2014re-scan with the Microscope!"
        },
        {
          id: "spangled_bw",
          label: "Barred Magpie",
          sublabel: "Black & White Stripes",
          swatch: "linear-gradient(135deg, #1f242d 50%, #f8fafc 50%)",
          mixupStyle: "zebra_clown",
          mixupNote: "Zebra-clown wings?! Microraptor was sleek and dark, not barred\u2014check the Spectroscope!"
        }
      ],
      zones: [
        {
          id: "wing",
          index: 1,
          name: "Forelimb Wings",
          slabX: 0.73,
          slabY: 0.62,
          uvRevealHint: "UV fluorescence lights up long asymmetrical flight feathers anchored to the forearm!",
          melanosome: "iridescent",
          microscopeNote: "Flat, narrow stacked melanosome platelets arranged in glossy light-refracting layers!",
          peakNm: 462,
          spectroLabel: "462 nm IRIDESCENT",
          spectroNote: "Sharp cobalt-blue structural reflection peak at 462 nm \u2014 glossy crow-black sheen!",
          hasQuillKnobs: true,
          quillNote: "Pronounced ulnar quill knobs confirmed \u2014 anchored stiff, aerodynamic flight feathers!",
          correctOptionId: "iridescent_crow",
          verifiedNote: "Verified! Flat stacked platelets + 462 nm peak confirm glossy iridescent crow-black wings.",
          portraitMasks: [
            { cx: 0.77, cy: 0.62, rx: 0.17, ry: 0.34, rot: -0.15 }
          ],
          isIridescent: true
        },
        {
          id: "head",
          index: 2,
          name: "Head & Neck",
          slabX: 0.72,
          slabY: 0.36,
          uvRevealHint: "UV traces sleek, tightly layered crown feathers framing the slender skull.",
          melanosome: "eumelanosome",
          microscopeNote: "Dense, elongated sausage-shaped eumelanosomes \u2014 deep glossy raven-black plumage.",
          peakNm: 0,
          spectroLabel: "DEEP BLACK MELANIN",
          spectroNote: "High melanin density with soft dark luster around the face and neck.",
          hasQuillKnobs: false,
          quillNote: "Smooth cranial contours coated in sleek contour feathers.",
          correctOptionId: "jet_black",
          verifiedNote: "Verified! Dense sausage-shaped eumelanosomes give Microraptor a sleek raven-black head.",
          portraitMasks: [
            { cx: 0.86, cy: 0.21, rx: 0.17, ry: 0.24, rot: 0 }
          ]
        },
        {
          id: "torso",
          index: 3,
          name: "Hind-Limb Wings",
          slabX: 0.54,
          slabY: 0.64,
          uvRevealHint: "UV reveals a dramatic second pair of long flight feathers fanning off the hind legs!",
          melanosome: "iridescent",
          microscopeNote: "Aligned flat iridescent melanosome sheets across the feathered hind-limb airfoils.",
          peakNm: 478,
          spectroLabel: "478 nm IRIDESCENT",
          spectroNote: "Structural teal-indigo reflection peak at 478 nm \u2014 shimmering four-winged glider!",
          hasQuillKnobs: true,
          quillNote: "Strong feather attachment scars along the lower leg \u2014 true four-winged plumage!",
          correctOptionId: "iridescent_crow",
          verifiedNote: "Verified! Microraptor glided on iridescent blue-teal hind-limb wings as well as forewings!",
          portraitMasks: [
            { cx: 0.53, cy: 0.65, rx: 0.19, ry: 0.38, rot: 0.1 }
          ],
          isIridescent: true
        },
        {
          id: "tail",
          index: 4,
          name: "Diamond Tail Fan",
          slabX: 0.24,
          slabY: 0.43,
          uvRevealHint: "UV illuminates a broad, diamond-shaped display fan blooming at the tip of the tail!",
          melanosome: "iridescent",
          microscopeNote: "Stacked flat platelets packed along the ornamental tail fan for shimmering courtship display.",
          peakNm: 452,
          spectroLabel: "452 nm IRIDESCENT",
          spectroNote: "Brilliant blue-violet interference peak at 452 nm \u2014 built to catch filtered forest sunlight!",
          hasQuillKnobs: true,
          quillNote: "Anchored pennaceous tail-fan rachises forming a sleek aerodynamic rudder.",
          correctOptionId: "iridescent_crow",
          verifiedNote: "Verified! The shimmering blue-black tail fan flashed like a crow in sunlit Cretaceous canopies.",
          portraitMasks: [
            { cx: 0.24, cy: 0.33, rx: 0.26, ry: 0.18, rot: 0.12 }
          ],
          isIridescent: true
        }
      ],
      completionFact: "Microraptor gui was a four-winged feathered dinosaur whose glossy iridescent black-and-blue plumage shimmered like a modern crow or grackle!"
    },
    {
      id: "anchiornis",
      caseNumber: 3,
      shortName: "Anchiornis",
      scientificName: "Anchiornis huxleyi",
      nickname: "The Crowned Feather-Dancer",
      era: "Late Jurassic \xB7 Tiaojishan Formation (160 Ma)",
      spritePath: "assets/sprites/dino_anchiornis.png",
      spriteCrop: { x: 184, y: 66, w: 656, h: 444 },
      skeletonPose: "anchiornis",
      options: [
        {
          id: "rufous_crest",
          label: "Rufous-Red Crest",
          sublabel: "Spherical Phaeo",
          swatch: "#c8421e",
          mixupStyle: "neon_polka",
          mixupNote: "Fiery red polka-dots here?! Only the head crest shows dense spherical phaeomelanosomes!"
        },
        {
          id: "spangled_bw",
          label: "Spangled B & W",
          sublabel: "Quill Knobs + Barred",
          swatch: "linear-gradient(135deg, #1c222b 48%, #f4f1ea 52%)",
          mixupStyle: "zebra_clown",
          mixupNote: "Checkered clown feathers?! Save the spangled black-and-white pattern for the barred wings!"
        },
        {
          id: "charcoal_slate",
          label: "Charcoal-Slate",
          sublabel: "Sausage Eumelanosomes",
          swatch: "#303742",
          mixupStyle: "disco_stripes",
          mixupNote: "Muted slate stripes don\u2019t match the clues here\u2014check the Microscope and Quill Knobs!"
        },
        {
          id: "iridescent_crow",
          label: "Iridescent Sheen",
          sublabel: "Flat Platelets",
          swatch: "linear-gradient(135deg, #1b2848, #38bdf8)",
          mixupStyle: "acid_argyle",
          mixupNote: "Electric argyle?! Anchiornis was matte patterned rather than iridescent\u2014verify with the Spectroscope!"
        }
      ],
      zones: [
        {
          id: "head",
          index: 1,
          name: "Crown Crest",
          slabX: 0.71,
          slabY: 0.34,
          uvRevealHint: "UV fluorescence reveals a tall, spiky crest of elongated display feathers atop the skull!",
          melanosome: "phaeomelanosome",
          microscopeNote: "Packed spherical phaeomelanosomes \u2014 vibrant rufous-ginger red crest like a woodpecker!",
          peakNm: 0,
          spectroLabel: "MATTE MELANIN",
          spectroNote: "Warm crimson-rust pigment absorption \u2014 bold visual display crest.",
          hasQuillKnobs: false,
          quillNote: "Elongated ornamental crown plumes rising from the skull.",
          correctOptionId: "rufous_crest",
          verifiedNote: "Verified! Spherical phaeomelanosomes reconstruct Anchiornis\u2019s iconic fiery rufous-red crest.",
          portraitMasks: [
            { cx: 0.83, cy: 0.19, rx: 0.15, ry: 0.18, rot: 0 }
          ]
        },
        {
          id: "wing",
          index: 2,
          name: "Wing Coverts",
          slabX: 0.69,
          slabY: 0.56,
          uvRevealHint: "UV exposes dramatic black-tipped, snow-white banded wing feathers with crisp quill rows!",
          melanosome: "spangled_quill",
          microscopeNote: "Alternating dense black eumelanosome tips and unpigmented white feather bands.",
          peakNm: 0,
          spectroLabel: "HIGH-CONTRAST MATTE",
          spectroNote: "Stark alternating white-and-black reflectance \u2014 classic spangled magpie wing bars.",
          hasQuillKnobs: true,
          quillNote: "Distinct row of ulnar quill knobs detected \u2014 confirms full layered wing coverts!",
          correctOptionId: "spangled_bw",
          verifiedNote: "Verified! Quill knobs and alternating eumelanosomes prove striking black-and-white spangled wings.",
          portraitMasks: [
            { cx: 0.45, cy: 0.34, rx: 0.2, ry: 0.19, rot: 0.4 },
            { cx: 0.8, cy: 0.63, rx: 0.22, ry: 0.24, rot: 0.45 }
          ]
        },
        {
          id: "torso",
          index: 3,
          name: "Torso Mantle",
          slabX: 0.55,
          slabY: 0.56,
          uvRevealHint: "UV outlines a plush, insulated coat of charcoal body feathers wrapping the ribcage.",
          melanosome: "eumelanosome",
          microscopeNote: "Medium-density sausage-shaped eumelanosomes \u2014 rich charcoal-slate gray-black plumage.",
          peakNm: 0,
          spectroLabel: "MATTE MELANIN",
          spectroNote: "Even matte charcoal absorption \u2014 contrasts sharply with the bright red crest.",
          hasQuillKnobs: false,
          quillNote: "Dense downy and contour feathers insulating the warm-blooded torso.",
          correctOptionId: "charcoal_slate",
          verifiedNote: "Verified! Sausage-shaped eumelanosomes paint a sleek charcoal-slate feathered mantle.",
          portraitMasks: [
            { cx: 0.58, cy: 0.64, rx: 0.16, ry: 0.34, rot: -0.1 }
          ]
        },
        {
          id: "tail",
          index: 4,
          name: "Tail Plumes",
          slabX: 0.25,
          slabY: 0.66,
          uvRevealHint: "UV reveals sleek, symmetrical dark tail plumes trailing smoothly from the caudal bones.",
          melanosome: "eumelanosome",
          microscopeNote: "Elongated sausage-shaped eumelanosomes along dark charcoal-gray tail feathers.",
          peakNm: 0,
          spectroLabel: "MATTE MELANIN",
          spectroNote: "Uniform dark slate melanin signature along the tail plume rachis.",
          hasQuillKnobs: true,
          quillNote: "Well-preserved feather quill sockets anchored along the tail vertebrae.",
          correctOptionId: "charcoal_slate",
          verifiedNote: "Verified! Dark charcoal-slate tail plumes complete this Late Jurassic bird-like dinosaur.",
          portraitMasks: [
            { cx: 0.23, cy: 0.72, rx: 0.25, ry: 0.15, rot: -0.22 }
          ]
        }
      ],
      completionFact: "Anchiornis huxleyi was the first dinosaur to have its full-body plumage mapped\u2014sporting a woodpecker-red crest and spangled black-and-white wings 160 million years ago!"
    }
  ];

  // src/renderer.ts
  var SLAB_CROP = { x: 184, y: 16, w: 656, h: 480 };
  var StudioRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    deskImg = null;
    slabImg = null;
    dinoImgs = {};
    grayDinos = {};
    scratchCanvas;
    scratchCtx;
    mixupCanvas;
    mixupCtx;
    slabRect = { x: 40, y: 80, w: 540, h: 400 };
    easelRect = { x: 620, y: 80, w: 580, h: 400 };
    pinCoords = {};
    particles = [];
    assetsReady = false;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
      this.scratchCanvas = document.createElement("canvas");
      this.scratchCanvas.width = 700;
      this.scratchCanvas.height = 500;
      this.scratchCtx = this.scratchCanvas.getContext("2d");
      this.mixupCanvas = document.createElement("canvas");
      this.mixupCanvas.width = 700;
      this.mixupCanvas.height = 500;
      this.mixupCtx = this.mixupCanvas.getContext("2d");
      this.resize();
    }
    async loadAssets() {
      const loadImg = (src) => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load ${src}`));
        img.src = src;
      });
      const [desk, slab, ...dinos] = await Promise.all([
        loadImg("assets/backgrounds/studio_desk.png"),
        loadImg("assets/sprites/fossil_slab_base.png"),
        ...CASES.map((c) => loadImg(c.spritePath))
      ]);
      this.deskImg = desk;
      this.slabImg = slab;
      CASES.forEach((c, idx) => {
        this.dinoImgs[c.id] = dinos[idx];
        this.grayDinos[c.id] = this.buildGrayLizardPlate(dinos[idx], c);
      });
      this.assetsReady = true;
    }
    /** Pre-render a desaturated 1950s gray-lizard stereotype plate from the feathered sprite */
    buildGrayLizardPlate(img, caseDef) {
      const { x, y, w, h } = caseDef.spriteCrop;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      g.drawImage(img, x, y, w, h, 0, 0, w, h);
      const imgData = g.getImageData(0, 0, w, h);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const m = Math.min(220, Math.max(42, lum * 0.78 + 42));
        d[i] = Math.round(m * 0.92);
        d[i + 1] = Math.round(m * 0.96);
        d[i + 2] = Math.round(m * 0.89);
      }
      g.putImageData(imgData, 0, 0);
      g.globalCompositeOperation = "source-atop";
      g.strokeStyle = "rgba(42, 48, 42, 0.22)";
      g.lineWidth = 1.2;
      const step = 12;
      g.beginPath();
      for (let sx = -h; sx < w + h; sx += step) {
        g.moveTo(sx, 0);
        g.lineTo(sx + h * 0.65, h);
        g.moveTo(sx + h * 0.65, 0);
        g.lineTo(sx, h);
      }
      g.stroke();
      g.globalCompositeOperation = "source-over";
      return c;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.computeLayout();
    }
    computeLayout() {
      const compact = this.width < 920 || this.height < 500;
      const topSafe = compact ? 52 : 66;
      const bottomSafe = compact ? 124 : 158;
      const sidePad = compact ? 12 : 24;
      const gap = compact ? 12 : 22;
      const availW = Math.max(300, this.width - sidePad * 2 - gap);
      const availH = Math.max(180, this.height - topSafe - bottomSafe);
      const slabW = Math.floor(availW * 0.49);
      const easelW = availW - slabW;
      this.slabRect = {
        x: sidePad,
        y: topSafe,
        w: slabW,
        h: availH
      };
      this.easelRect = {
        x: sidePad + slabW + gap,
        y: topSafe,
        w: easelW,
        h: availH
      };
    }
    spawnZoneParticles(zone, kind, onEasel) {
      const baseRect = onEasel ? this.easelRect : this.slabRect;
      const cx = onEasel ? baseRect.x + baseRect.w * (zone.portraitMasks[0]?.cx ?? 0.5) : baseRect.x + baseRect.w * zone.slabX;
      const cy = onEasel ? baseRect.y + baseRect.h * (zone.portraitMasks[0]?.cy ?? 0.5) : baseRect.y + baseRect.h * zone.slabY;
      const palette = kind === "brush" ? ["#eab854", "#d95d24", "#38bdf8", "#2b7a4b", "#f6eed9"] : kind === "mixup" ? ["#ff3b8d", "#a3e635", "#facc15", "#fb7185"] : ["#22d3ee", "#a78bfa", "#f0abfc"];
      const count = kind === "sparkle" ? 14 : 24;
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const spd = 45 + Math.random() * 130;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 26,
          y: cy + (Math.random() - 0.5) * 26,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (kind === "brush" ? 20 : 10),
          size: kind === "brush" ? 4 + Math.random() * 6 : 3 + Math.random() * 4,
          color: palette[i % palette.length],
          alpha: 1,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          kind
        });
      }
    }
    updateParticles(dt, caseComplete) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind !== "mote") {
          p.vx *= 0.94;
          p.vy *= 0.94;
        }
        p.alpha = 1 - p.life / p.maxLife;
      }
      if (caseComplete && this.particles.length < 70 && Math.random() < dt * 16) {
        this.particles.push({
          x: this.easelRect.x + Math.random() * this.easelRect.w,
          y: this.easelRect.y + 30 + Math.random() * (this.easelRect.h - 40),
          vx: 10 + Math.random() * 18,
          vy: -8 - Math.random() * 14,
          size: 2 + Math.random() * 3,
          color: Math.random() > 0.4 ? "#fde68a" : "#bef264",
          alpha: 0.85,
          life: 0,
          maxLife: 1.8 + Math.random() * 1.4,
          kind: "mote"
        });
      }
    }
    hitTestZone(px, py) {
      let bestId = null;
      let bestDist = Infinity;
      for (const [id, pin] of Object.entries(this.pinCoords)) {
        const dx = px - pin.x;
        const dy = py - pin.y;
        const dist = Math.hypot(dx, dy);
        const hitR = Math.max(pin.r + 14, 28);
        if (dist <= hitR && dist < bestDist) {
          bestDist = dist;
          bestId = id;
        }
      }
      return bestId;
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawDeskBackdrop(ctx);
      this.drawFossilStage(ctx, state);
      this.drawPortraitEasel(ctx, state);
      this.drawParticles(ctx);
      ctx.restore();
    }
    drawDeskBackdrop(ctx) {
      if (this.deskImg) {
        const iw = this.deskImg.width;
        const ih = this.deskImg.height;
        const scale = Math.max(this.width / iw, this.height / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(this.deskImg, (this.width - dw) * 0.5, (this.height - dh) * 0.5, dw, dh);
      } else {
        ctx.fillStyle = "#3b2416";
        ctx.fillRect(0, 0, this.width, this.height);
      }
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.45,
        Math.min(this.width, this.height) * 0.2,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      grad.addColorStop(0, "rgba(255, 232, 185, 0.06)");
      grad.addColorStop(1, "rgba(18, 10, 5, 0.48)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawFossilStage(ctx, state) {
      const r = this.slabRect;
      const slabAspect = SLAB_CROP.w / SLAB_CROP.h;
      let sw = r.w;
      let sh = sw / slabAspect;
      if (sh > r.h) {
        sh = r.h;
        sw = sh * slabAspect;
      }
      const sx = r.x + (r.w - sw) * 0.5;
      const sy = r.y + (r.h - sh) * 0.5;
      const slabBox = { x: sx, y: sy, w: sw, h: sh };
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.58)";
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 10;
      if (this.slabImg) {
        ctx.drawImage(
          this.slabImg,
          SLAB_CROP.x,
          SLAB_CROP.y,
          SLAB_CROP.w,
          SLAB_CROP.h,
          sx,
          sy,
          sw,
          sh
        );
      } else {
        ctx.fillStyle = "#dec495";
        ctx.fillRect(sx, sy, sw, sh);
      }
      ctx.restore();
      ctx.save();
      const tagText = `SLAB #${state.caseDef.caseNumber} \xB7 ${state.caseDef.shortName.toUpperCase()}`;
      ctx.font = "700 11px SpaceMono, monospace";
      const tw = ctx.measureText(tagText).width + 18;
      const tx = sx + 14;
      const ty = sy + 12;
      ctx.fillStyle = "rgba(34, 21, 13, 0.86)";
      this.roundRect(ctx, tx, ty, tw, 22, 6);
      ctx.fill();
      ctx.strokeStyle = "#c9973b";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "#f6eed9";
      ctx.fillText(tagText, tx + 9, ty + 15);
      ctx.restore();
      this.drawFossilSkeleton(ctx, slabBox, state.caseDef.skeletonPose, false);
      if (state.uvOn) {
        this.drawUvOverlay(ctx, slabBox, state);
      }
      this.pinCoords = {};
      const pinR = this.width < 920 ? 14 : 16;
      for (const zone of state.caseDef.zones) {
        const px = sx + sw * zone.slabX;
        const py = sy + sh * zone.slabY;
        this.pinCoords[zone.id] = { x: px, y: py, r: pinR };
        const zState = state.zoneStates[zone.id];
        const isSelected = state.selectedZoneId === zone.id;
        const isHovered = state.hoveredZoneId === zone.id;
        this.drawZonePin(ctx, px, py, pinR, zone, zState, isSelected, isHovered, state.uvOn, state.time);
      }
      if (state.selectedZoneId) {
        const zone = state.caseDef.zones.find((z) => z.id === state.selectedZoneId);
        const pin = this.pinCoords[state.selectedZoneId];
        if (zone && pin) {
          if (state.activeTool === "microscope") {
            this.drawMicroscopeInset(ctx, slabBox, pin, zone, state.time);
          } else if (state.activeTool === "spectroscope") {
            this.drawSpectroscopeOverlay(ctx, slabBox, pin, zone, state.time, state.spectroAnim);
          } else if (state.activeTool === "quill") {
            this.drawQuillCaliperOverlay(ctx, slabBox, pin, zone, state.time);
          }
        }
      }
    }
    drawFossilSkeleton(ctx, box, pose, isUvGlow) {
      const px = (nx) => box.x + box.w * nx;
      const py = (ny) => box.y + box.h * ny;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (isUvGlow) {
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 16;
        if (pose === "sinosauropteryx") {
          for (let i = 0; i < 9; i++) {
            const t = i / 8;
            const tx = px(0.14 + t * 0.3);
            const ty = py(0.49 + Math.sin(t * 2.5) * 0.03);
            ctx.fillStyle = i % 2 === 0 ? "rgba(251, 146, 60, 0.55)" : "rgba(56, 189, 248, 0.45)";
            ctx.beginPath();
            ctx.ellipse(tx, ty, box.w * 0.022, box.h * 0.055, -0.1, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = "rgba(34, 211, 238, 0.9)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(px(0.72), py(0.37), box.w * 0.055, box.h * 0.038, -0.15, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "rgba(167, 139, 250, 0.85)";
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(px(0.42), py(0.47));
          ctx.quadraticCurveTo(px(0.58), py(0.42), px(0.74), py(0.43));
          ctx.stroke();
          ctx.strokeStyle = "rgba(56, 189, 248, 0.78)";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(px(0.69), py(0.56));
          ctx.lineTo(px(0.75), py(0.67));
          ctx.stroke();
        } else if (pose === "microraptor") {
          ctx.fillStyle = "rgba(56, 189, 248, 0.42)";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(px(0.11), py(0.42));
          ctx.quadraticCurveTo(px(0.22), py(0.32), px(0.36), py(0.44));
          ctx.quadraticCurveTo(px(0.23), py(0.54), px(0.11), py(0.42));
          ctx.fill();
          ctx.stroke();
          const drawFan = (ox, oy, ang, rad) => {
            ctx.strokeStyle = "rgba(129, 140, 248, 0.85)";
            ctx.lineWidth = 2.4;
            for (let f = -3; f <= 3; f++) {
              const a = ang + f * 0.16;
              ctx.beginPath();
              ctx.moveTo(ox, oy);
              ctx.lineTo(ox + Math.cos(a) * rad, oy + Math.sin(a) * rad);
              ctx.stroke();
            }
          };
          drawFan(px(0.7), py(0.55), 1.05, box.w * 0.12);
          drawFan(px(0.53), py(0.58), 1.95, box.w * 0.12);
          ctx.fillStyle = "#34d399";
          for (let k = 0; k < 5; k++) {
            ctx.beginPath();
            ctx.arc(px(0.68 + k * 0.015), py(0.55 + k * 0.022), 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.strokeStyle = "#f472b6";
          ctx.lineWidth = 3;
          for (let c = 0; c < 6; c++) {
            const a = -2.2 + c * 0.22;
            ctx.beginPath();
            ctx.moveTo(px(0.77), py(0.3));
            ctx.lineTo(px(0.77) + Math.cos(a) * box.w * 0.06, py(0.3) + Math.sin(a) * box.h * 0.1);
            ctx.stroke();
          }
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          for (let f = 0; f < 7; f++) {
            const a = 0.45 + f * 0.14;
            ctx.beginPath();
            ctx.moveTo(px(0.64), py(0.51));
            ctx.lineTo(px(0.64) + Math.cos(a) * box.w * 0.15, py(0.51) + Math.sin(a) * box.h * 0.19);
            ctx.stroke();
          }
          ctx.fillStyle = "#34d399";
          for (let k = 0; k < 5; k++) {
            ctx.beginPath();
            ctx.arc(px(0.64 + k * 0.022), py(0.51 + k * 0.015), 3.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(px(0.45), py(0.57));
          ctx.lineTo(px(0.14), py(0.72));
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      const boneStroke = "#6d4c30";
      const boneHighlight = "#a47e56";
      const drawBone = (x1, y1, x2, y2, w) => {
        ctx.strokeStyle = boneStroke;
        ctx.lineWidth = w + 2.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.strokeStyle = boneHighlight;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      const tailY = pose === "anchiornis" ? 0.69 : pose === "microraptor" ? 0.43 : 0.5;
      const hipX = 0.49;
      const hipY = pose === "anchiornis" ? 0.56 : 0.53;
      const shoulderX = 0.66;
      const shoulderY = pose === "anchiornis" ? 0.49 : 0.49;
      const headX = 0.72;
      const headY = pose === "anchiornis" ? 0.35 : 0.37;
      ctx.strokeStyle = boneStroke;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px(0.14), py(tailY));
      ctx.quadraticCurveTo(px(0.32), py((tailY + hipY) * 0.5 + 0.02), px(hipX), py(hipY));
      ctx.quadraticCurveTo(px(0.58), py(hipY - 0.04), px(shoulderX), py(shoulderY));
      ctx.quadraticCurveTo(px(0.73), py(0.42), px(headX - 0.02), py(headY + 0.01));
      ctx.stroke();
      ctx.fillStyle = boneHighlight;
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const vx = px(0.15 + t * (shoulderX - 0.15));
        const vy = py(tailY + (shoulderY - tailY) * t + Math.sin(t * Math.PI) * 0.02);
        ctx.beginPath();
        ctx.arc(vx, vy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let r = 0; r < 6; r++) {
        const rx = px(0.52 + r * 0.024);
        const ry = py(0.51 - r * 4e-3);
        drawBone(rx, ry, rx - 4, ry + box.h * 0.095, 2.2);
      }
      drawBone(px(hipX - 0.03), py(hipY), px(hipX + 0.03), py(hipY + 0.03), 4.5);
      drawBone(px(hipX), py(hipY + 0.01), px(hipX + 0.04), py(hipY + 0.14), 4);
      drawBone(px(hipX + 0.04), py(hipY + 0.14), px(hipX + 0.01), py(hipY + 0.24), 3);
      drawBone(px(hipX + 0.01), py(hipY + 0.24), px(hipX + 0.06), py(hipY + 0.26), 2.2);
      drawBone(px(hipX + 0.03), py(hipY + 0.02), px(hipX + 0.08), py(hipY + 0.13), 3.6);
      drawBone(px(hipX + 0.08), py(hipY + 0.13), px(hipX + 0.06), py(hipY + 0.23), 2.8);
      const armLen = pose === "sinosauropteryx" ? 0.08 : 0.14;
      drawBone(px(shoulderX), py(shoulderY + 0.02), px(shoulderX + 0.05), py(shoulderY + 0.09), 3.2);
      drawBone(
        px(shoulderX + 0.05),
        py(shoulderY + 0.09),
        px(shoulderX + 0.05 + armLen * 0.55),
        py(shoulderY + 0.09 + armLen * 0.65),
        2.6
      );
      ctx.fillStyle = boneHighlight;
      ctx.strokeStyle = boneStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(px(headX), py(headY), box.w * 0.048, box.h * 0.032, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5a3d24";
      ctx.beginPath();
      ctx.arc(px(headX + 8e-3), py(headY - 4e-3), box.w * 0.012, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawUvOverlay(ctx, slabBox, state) {
      ctx.save();
      this.roundRect(ctx, slabBox.x + 6, slabBox.y + 6, slabBox.w - 12, slabBox.h - 12, 14);
      ctx.clip();
      ctx.fillStyle = "rgba(20, 10, 48, 0.66)";
      ctx.fillRect(slabBox.x, slabBox.y, slabBox.w, slabBox.h);
      let spotX = slabBox.x + slabBox.w * 0.5;
      let spotY = slabBox.y + slabBox.h * 0.5;
      const pointerInSlab = state.pointerX >= slabBox.x && state.pointerX <= slabBox.x + slabBox.w && state.pointerY >= slabBox.y && state.pointerY <= slabBox.y + slabBox.h;
      if (pointerInSlab) {
        spotX = state.pointerX;
        spotY = state.pointerY;
      } else if (state.selectedZoneId && this.pinCoords[state.selectedZoneId]) {
        spotX = this.pinCoords[state.selectedZoneId].x;
        spotY = this.pinCoords[state.selectedZoneId].y;
      }
      const spotR = Math.max(125, slabBox.w * 0.34);
      ctx.save();
      ctx.globalAlpha = 0.42;
      this.drawFossilSkeleton(ctx, slabBox, state.caseDef.skeletonPose, true);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(spotX, spotY, spotR, 0, Math.PI * 2);
      ctx.clip();
      const beamGrad = ctx.createRadialGradient(spotX, spotY, 10, spotX, spotY, spotR);
      beamGrad.addColorStop(0, "rgba(139, 92, 246, 0.28)");
      beamGrad.addColorStop(0.65, "rgba(56, 189, 248, 0.14)");
      beamGrad.addColorStop(1, "rgba(30, 14, 70, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(slabBox.x, slabBox.y, slabBox.w, slabBox.h);
      this.drawFossilSkeleton(ctx, slabBox, state.caseDef.skeletonPose, true);
      ctx.restore();
      ctx.strokeStyle = "rgba(167, 139, 250, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(spotX, spotY, spotR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawZonePin(ctx, x, y, r, zone, zState, isSelected, isHovered, uvOn, time) {
      ctx.save();
      const pulse = 1 + Math.sin(time * 4 + zone.index) * 0.08;
      if (isSelected || isHovered || zState.status === "mixup") {
        ctx.beginPath();
        ctx.arc(x, y, (r + 7) * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = zState.status === "mixup" ? "#ff5a36" : isSelected ? "#eab854" : uvOn ? "#38bdf8" : "rgba(255, 243, 199, 0.85)";
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (zState.status === "verified") {
        ctx.fillStyle = "#2b7a4b";
      } else if (zState.status === "mixup") {
        ctx.fillStyle = "#c84b31";
      } else if (isSelected) {
        ctx.fillStyle = "#eab854";
      } else {
        ctx.fillStyle = uvOn ? "#3b1e7a" : "#332013";
      }
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = zState.status === "verified" ? "#a7f3d0" : zState.status === "mixup" ? "#fde047" : uvOn ? "#38bdf8" : "#eab854";
      ctx.stroke();
      ctx.fillStyle = isSelected && zState.status === "unscanned" ? "#1c1209" : "#fff9eb";
      ctx.font = `700 ${Math.round(r * 0.9)}px SpaceMono, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const glyph = zState.status === "verified" ? "\u2713" : zState.status === "mixup" ? "!" : String(zone.index);
      ctx.fillText(glyph, x, y + 0.5);
      if (isSelected || isHovered) {
        ctx.font = "700 11px SpaceMono, monospace";
        const label = zState.status === "mixup" ? `${zone.name} \xB7 MIXUP` : zone.name;
        const lw = ctx.measureText(label).width + 14;
        const lx = x - lw * 0.5;
        const ly = y + r + 7;
        ctx.fillStyle = "rgba(28, 17, 10, 0.9)";
        this.roundRect(ctx, lx, ly, lw, 20, 6);
        ctx.fill();
        ctx.strokeStyle = zState.status === "mixup" ? "#fb7185" : "#eab854";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#f6eed9";
        ctx.fillText(label, x, ly + 10.5);
      }
      ctx.restore();
    }
    drawMicroscopeInset(ctx, slabBox, pin, zone, time) {
      const lensR = Math.min(54, Math.max(40, slabBox.w * 0.115));
      const pinInBottomLeft = pin.x < slabBox.x + slabBox.w * 0.45 && pin.y > slabBox.y + slabBox.h * 0.52;
      const lx = pinInBottomLeft ? slabBox.x + slabBox.w - lensR - 18 : slabBox.x + lensR + 18;
      const ly = slabBox.y + slabBox.h - lensR - 28;
      ctx.save();
      ctx.strokeStyle = "#eab854";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pin.x, pin.y);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(lx, ly, lensR + 6, 0, Math.PI * 2);
      ctx.fillStyle = "#5c3c14";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, lensR, 0, Math.PI * 2);
      ctx.clip();
      const bg = ctx.createRadialGradient(lx, ly, 4, lx, ly, lensR);
      if (zone.melanosome === "iridescent") {
        bg.addColorStop(0, "#18243d");
        bg.addColorStop(1, "#0c1222");
      } else {
        bg.addColorStop(0, "#f4e8ce");
        bg.addColorStop(1, "#d2bc92");
      }
      ctx.fillStyle = bg;
      ctx.fillRect(lx - lensR, ly - lensR, lensR * 2, lensR * 2);
      this.drawMelanosomes(ctx, lx, ly, lensR, zone.melanosome, time);
      ctx.strokeStyle = zone.melanosome === "iridescent" ? "rgba(148, 163, 184, 0.25)" : "rgba(60, 40, 20, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx - lensR, ly);
      ctx.lineTo(lx + lensR, ly);
      ctx.moveTo(lx, ly - lensR);
      ctx.lineTo(lx, ly + lensR);
      ctx.stroke();
      const glass = ctx.createLinearGradient(lx - lensR, ly - lensR, lx + lensR, ly + lensR);
      glass.addColorStop(0, "rgba(255,255,255,0.28)");
      glass.addColorStop(0.4, "rgba(255,255,255,0)");
      glass.addColorStop(1, "rgba(0,0,0,0.18)");
      ctx.fillStyle = glass;
      ctx.fillRect(lx - lensR, ly - lensR, lensR * 2, lensR * 2);
      ctx.restore();
      ctx.strokeStyle = "#eab854";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(lx, ly, lensR + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#7d571d";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(lx, ly, lensR + 5, 0, Math.PI * 2);
      ctx.stroke();
      const cap = zone.melanosome === "eumelanosome" ? "10,000\xD7 \xB7 SAUSAGE RODS" : zone.melanosome === "phaeomelanosome" ? "10,000\xD7 \xB7 SPHERICAL" : zone.melanosome === "banded_mix" ? "10,000\xD7 \xB7 BANDED SPHERES" : zone.melanosome === "iridescent" ? "10,000\xD7 \xB7 FLAT PLATELETS" : "10,000\xD7 \xB7 BARRED B&W";
      ctx.font = "700 9.5px SpaceMono, monospace";
      const cw = ctx.measureText(cap).width + 12;
      ctx.fillStyle = "rgba(28, 17, 10, 0.92)";
      this.roundRect(ctx, lx - cw * 0.5, ly + lensR + 6, cw, 18, 5);
      ctx.fill();
      ctx.strokeStyle = "#eab854";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#f6eed9";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cap, lx, ly + lensR + 15);
      ctx.restore();
    }
    drawMelanosomes(ctx, cx, cy, r, type, time) {
      const count = type === "iridescent" ? 20 : 26;
      for (let i = 0; i < count; i++) {
        const ang = i * 2.39996;
        const dist = Math.sqrt((i + 0.5) / count) * (r * 0.8);
        const driftX = Math.sin(time * 1.4 + i) * 1.4;
        const driftY = Math.cos(time * 1.2 + i * 1.3) * 1.4;
        const x = cx + Math.cos(ang) * dist + driftX;
        const y = cy + Math.sin(ang) * dist + driftY;
        if (type === "eumelanosome") {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang * 0.6);
          ctx.fillStyle = i % 3 === 0 ? "#1b1410" : "#362319";
          this.roundRect(ctx, -9, -3.2, 18, 6.4, 3.2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          ctx.fillRect(-5, -1.6, 10, 1.4);
          ctx.restore();
        } else if (type === "phaeomelanosome") {
          const rad = 5.5 + i % 3 * 1.1;
          const g = ctx.createRadialGradient(x - 1.5, y - 1.5, 1, x, y, rad);
          g.addColorStop(0, "#f59e0b");
          g.addColorStop(0.55, "#c8501c");
          g.addColorStop(1, "#7c2d12");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === "banded_mix") {
          const band = Math.floor((x - (cx - r)) / (r * 0.45)) % 2;
          if (band === 0) {
            const rad = 5.4;
            const g = ctx.createRadialGradient(x - 1.2, y - 1.2, 1, x, y, rad);
            g.addColorStop(0, "#fb923c");
            g.addColorStop(0.6, "#c84f1b");
            g.addColorStop(1, "#7c2d12");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, rad, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.strokeStyle = "rgba(130, 104, 70, 0.45)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(x, y, 4.2, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (type === "iridescent") {
          const row = Math.floor(i / 4);
          const col = i % 4;
          const px = cx - r * 0.52 + col * (r * 0.34) + row % 2 * 6 + driftX * 0.4;
          const py = cy - r * 0.52 + row * (r * 0.25) + driftY * 0.4;
          const hue = 205 + Math.sin(time * 2.5 + col + row) * 38;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-0.18);
          ctx.fillStyle = `hsl(${hue}, 82%, 52%)`;
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 1;
          this.roundRect(ctx, -12, -3.5, 24, 7, 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          const stripe = Math.floor((y - (cy - r)) / (r * 0.38)) % 2;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(0.25);
          if (stripe === 0) {
            ctx.fillStyle = "#181d26";
            this.roundRect(ctx, -9, -3, 18, 6, 3);
            ctx.fill();
          } else {
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 1;
            this.roundRect(ctx, -8, -2.8, 16, 5.6, 2.8);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
    drawSpectroscopeOverlay(ctx, slabBox, pin, zone, time, scanAnim) {
      const pw = Math.min(200, slabBox.w * 0.46);
      const ph = 98;
      const placeRight = pin.x < slabBox.x + slabBox.w * 0.5;
      const px = placeRight ? Math.min(slabBox.x + slabBox.w - pw - 12, pin.x + 36) : Math.max(slabBox.x + 12, pin.x - pw - 36);
      const py = Math.max(slabBox.y + 38, Math.min(slabBox.y + slabBox.h - ph - 12, pin.y - ph * 0.5));
      ctx.save();
      const ringR = pin.r + 6 + time * 32 % 24;
      ctx.strokeStyle = zone.peakNm > 0 ? "rgba(56, 189, 248, 0.7)" : "rgba(234, 184, 84, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pin.x, pin.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(18, 22, 32, 0.94)";
      this.roundRect(ctx, px, py, pw, ph, 9);
      ctx.fill();
      ctx.strokeStyle = "#eab854";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#eab854";
      ctx.font = "700 10px SpaceMono, monospace";
      ctx.fillText(`SPECTRO \xB7 ${zone.spectroLabel}`, px + 10, py + 17);
      const gx = px + 10;
      const gy = py + 24;
      const gw = pw - 20;
      const gh = 48;
      ctx.fillStyle = "#0d111a";
      ctx.fillRect(gx, gy, gw, gh);
      const barGrad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
      barGrad.addColorStop(0, "#7c3aed");
      barGrad.addColorStop(0.25, "#2563eb");
      barGrad.addColorStop(0.45, "#10b981");
      barGrad.addColorStop(0.68, "#eab308");
      barGrad.addColorStop(1, "#ef4444");
      ctx.fillStyle = barGrad;
      ctx.fillRect(gx, gy + gh - 5, gw, 5);
      ctx.beginPath();
      const steps = 40;
      const sweepRatio = Math.min(1, scanAnim * 1.4);
      const maxI = Math.max(2, Math.floor(steps * sweepRatio));
      for (let i = 0; i <= maxI; i++) {
        const t = i / steps;
        const nm = 380 + t * 320;
        let val = 0.18 + Math.sin(t * 7) * 0.03;
        if (zone.peakNm > 0) {
          const d = (nm - zone.peakNm) / 26;
          val += Math.exp(-d * d) * 0.72;
        } else if (zone.melanosome === "phaeomelanosome" || zone.melanosome === "banded_mix") {
          val += t * 0.34;
        } else if (zone.melanosome === "spangled_quill") {
          val += 0.28 + Math.sin(t * 14) * 0.1;
        } else {
          val = 0.14 + t * 0.08;
        }
        const x = gx + t * gw;
        const y = gy + gh - 8 - Math.min(0.95, val) * (gh - 12);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = zone.peakNm > 0 ? "#38bdf8" : "#f59e0b";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 9px SpaceMono, monospace";
      ctx.fillText("380nm", gx, py + ph - 7);
      ctx.textAlign = "right";
      ctx.fillText(zone.peakNm > 0 ? `PEAK ${zone.peakNm}nm` : "NO SHEEN PEAK", gx + gw, py + ph - 7);
      ctx.textAlign = "left";
      ctx.restore();
    }
    drawQuillCaliperOverlay(ctx, slabBox, pin, zone, time) {
      const pw = Math.min(188, slabBox.w * 0.44);
      const ph = 84;
      const pinInBottomLeft = pin.x < slabBox.x + slabBox.w * 0.45 && pin.y > slabBox.y + slabBox.h * 0.52;
      const px = pinInBottomLeft ? slabBox.x + slabBox.w - pw - 14 : slabBox.x + 14;
      const py = slabBox.y + slabBox.h - ph - 14;
      ctx.save();
      ctx.strokeStyle = zone.hasQuillKnobs ? "#34d399" : "#eab854";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pin.x, pin.y);
      ctx.lineTo(px + pw * 0.5, py);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(31, 20, 12, 0.94)";
      this.roundRect(ctx, px, py, pw, ph, 9);
      ctx.fill();
      ctx.strokeStyle = zone.hasQuillKnobs ? "#34d399" : "#eab854";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = zone.hasQuillKnobs ? "#6ee7b7" : "#f6eed9";
      ctx.font = "700 10px SpaceMono, monospace";
      ctx.fillText(
        zone.hasQuillKnobs ? "QUILL KNOBS: DETECTED" : "QUILL KNOBS: NONE",
        px + 10,
        py + 17
      );
      const bx = px + 14;
      const by = py + 47;
      const bw = pw - 28;
      ctx.strokeStyle = "#c8a97e";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + bw, by);
      ctx.stroke();
      if (zone.hasQuillKnobs) {
        const knobs = 6;
        for (let i = 0; i < knobs; i++) {
          const kx = bx + 12 + i / (knobs - 1) * (bw - 24);
          const pulse = 3.5 + Math.sin(time * 5 + i) * 0.6;
          ctx.fillStyle = "#34d399";
          ctx.beginPath();
          ctx.arc(kx, by - 7, pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(110, 231, 183, 0.65)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(kx, by - 8);
          ctx.lineTo(kx - 7, by - 22);
          ctx.stroke();
        }
        ctx.fillStyle = "#a7f3d0";
        ctx.font = "700 9px SpaceMono, monospace";
        ctx.fillText("ANCHORED FLIGHT FEATHERS", px + 10, py + ph - 9);
      } else {
        ctx.strokeStyle = "rgba(234, 184, 84, 0.6)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 10; i++) {
          const kx = bx + 8 + i / 9 * (bw - 16);
          ctx.beginPath();
          ctx.moveTo(kx, by - 5);
          ctx.quadraticCurveTo(kx - 4, by - 14, kx + 3, by - 19);
          ctx.stroke();
        }
        ctx.fillStyle = "#d6c3a1";
        ctx.font = "700 9px SpaceMono, monospace";
        ctx.fillText("SMOOTH BONE \xB7 DOWNY FUZZ", px + 10, py + ph - 9);
      }
      ctx.restore();
    }
    drawPortraitEasel(ctx, state) {
      const r = this.easelRect;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.52)";
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 10;
      const plateGrad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      plateGrad.addColorStop(0, "#fbf5e6");
      plateGrad.addColorStop(1, "#ede0c2");
      ctx.fillStyle = plateGrad;
      this.roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = "#7d571d";
      ctx.lineWidth = 2.5;
      this.roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.stroke();
      ctx.strokeStyle = "rgba(125, 87, 29, 0.42)";
      ctx.lineWidth = 1;
      this.roundRect(ctx, r.x + 7, r.y + 7, r.w - 14, r.h - 14, 8);
      ctx.stroke();
      const compact = this.width < 920 || this.height < 500;
      const padX = compact ? 14 : 20;
      const titleY = r.y + (compact ? 24 : 30);
      ctx.fillStyle = "#241910";
      ctx.font = `700 ${compact ? 17 : 22}px Spectral, Georgia, serif`;
      ctx.fillText(state.caseDef.scientificName, r.x + padX, titleY);
      ctx.fillStyle = "#6c5238";
      ctx.font = `400 ${compact ? 11.5 : 13}px Spectral, Georgia, serif`;
      ctx.fillText(
        `${state.caseDef.nickname} \xB7 ${state.caseDef.era}`,
        r.x + padX,
        titleY + (compact ? 15 : 18)
      );
      const verifiedCount = state.caseDef.zones.filter(
        (z) => state.zoneStates[z.id]?.status === "verified"
      ).length;
      const mixupCount = state.caseDef.zones.filter(
        (z) => state.zoneStates[z.id]?.status === "mixup"
      ).length;
      const badgeText = state.caseComplete ? "VERIFIED PLATE" : mixupCount > 0 ? `MIXUP DETECTED!` : verifiedCount === 0 ? "1950s GRAY LIZARD" : `RECONSTRUCTING ${verifiedCount}/4`;
      ctx.font = "700 10px SpaceMono, monospace";
      const bw = ctx.measureText(badgeText).width + 16;
      const bx = r.x + r.w - padX - bw;
      const by = r.y + (compact ? 12 : 16);
      ctx.fillStyle = state.caseComplete ? "#2b7a4b" : mixupCount > 0 ? "#c84b31" : verifiedCount === 0 ? "#6b7280" : "#b47b24";
      this.roundRect(ctx, bx, by, bw, 20, 6);
      ctx.fill();
      ctx.fillStyle = "#fff9eb";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, bx + bw * 0.5, by + 10.5);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      const imgTop = titleY + (compact ? 22 : 28);
      const imgBox = {
        x: r.x + 16,
        y: imgTop,
        w: r.w - 32,
        h: Math.max(90, r.y + r.h - imgTop - 16)
      };
      this.drawLayeredDinoPortrait(ctx, imgBox, state);
      if (state.caseComplete) {
        this.drawJungleLightFinale(ctx, r, state.time, state.completeAnim);
      }
      ctx.restore();
    }
    drawLayeredDinoPortrait(ctx, box, state) {
      const colorImg = this.dinoImgs[state.caseDef.id];
      const grayCanvas = this.grayDinos[state.caseDef.id];
      if (!colorImg || !grayCanvas) return;
      const crop = state.caseDef.spriteCrop;
      const aspect = crop.w / crop.h;
      let dw = box.w;
      let dh = dw / aspect;
      if (dh > box.h) {
        dh = box.h;
        dw = dh * aspect;
      }
      const dx = box.x + (box.w - dw) * 0.5;
      const dy = box.y + (box.h - dh) * 0.5;
      ctx.save();
      ctx.fillStyle = "rgba(72, 54, 34, 0.14)";
      ctx.beginPath();
      ctx.ellipse(dx + dw * 0.56, dy + dh * 0.96, dw * 0.28, dh * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const sw = crop.w;
      const sh = crop.h;
      if (this.scratchCanvas.width !== sw || this.scratchCanvas.height !== sh) {
        this.scratchCanvas.width = sw;
        this.scratchCanvas.height = sh;
        this.mixupCanvas.width = sw;
        this.mixupCanvas.height = sh;
      }
      const sctx = this.scratchCtx;
      sctx.clearRect(0, 0, sw, sh);
      sctx.drawImage(grayCanvas, 0, 0);
      if (state.caseComplete) {
        sctx.drawImage(colorImg, crop.x, crop.y, crop.w, crop.h, 0, 0, sw, sh);
      } else {
        for (const zone of state.caseDef.zones) {
          const zState = state.zoneStates[zone.id];
          if (!zState || zState.status !== "verified") continue;
          const rev = Math.max(0.15, zState.revealProgress);
          sctx.save();
          sctx.beginPath();
          for (const m of zone.portraitMasks) {
            sctx.ellipse(
              m.cx * sw,
              m.cy * sh,
              m.rx * sw * rev,
              m.ry * sh * rev,
              m.rot ?? 0,
              0,
              Math.PI * 2
            );
          }
          sctx.clip();
          sctx.drawImage(colorImg, crop.x, crop.y, crop.w, crop.h, 0, 0, sw, sh);
          sctx.restore();
        }
      }
      const hasMixup = state.caseDef.zones.some((z) => state.zoneStates[z.id]?.status === "mixup");
      if (hasMixup) {
        const mctx = this.mixupCtx;
        mctx.clearRect(0, 0, sw, sh);
        mctx.drawImage(colorImg, crop.x, crop.y, crop.w, crop.h, 0, 0, sw, sh);
        mctx.globalCompositeOperation = "source-atop";
        for (const zone of state.caseDef.zones) {
          const zState = state.zoneStates[zone.id];
          if (!zState || zState.status !== "mixup" || !zState.mixupStyle) continue;
          mctx.save();
          mctx.beginPath();
          for (const m of zone.portraitMasks) {
            mctx.ellipse(m.cx * sw, m.cy * sh, m.rx * sw, m.ry * sh, m.rot ?? 0, 0, Math.PI * 2);
          }
          mctx.clip();
          this.paintMixupPattern(mctx, sw, sh, zState.mixupStyle, state.time);
          mctx.restore();
        }
        mctx.globalCompositeOperation = "source-over";
        for (const zone of state.caseDef.zones) {
          const zState = state.zoneStates[zone.id];
          if (!zState || zState.status !== "mixup") continue;
          sctx.save();
          sctx.beginPath();
          for (const m of zone.portraitMasks) {
            sctx.ellipse(m.cx * sw, m.cy * sh, m.rx * sw, m.ry * sh, m.rot ?? 0, 0, Math.PI * 2);
          }
          sctx.clip();
          sctx.drawImage(this.mixupCanvas, 0, 0);
          sctx.restore();
        }
      }
      const hasIridescent = state.caseDef.zones.some(
        (z) => z.isIridescent && state.zoneStates[z.id]?.status === "verified"
      );
      if (hasIridescent) {
        sctx.save();
        sctx.globalCompositeOperation = "source-atop";
        const sweepX = state.time * 160 % (sw + 260) - 130;
        const sheen = sctx.createLinearGradient(sweepX - 70, 0, sweepX + 70, sh * 0.6);
        sheen.addColorStop(0, "rgba(56, 189, 248, 0)");
        sheen.addColorStop(0.5, state.caseComplete ? "rgba(103, 232, 249, 0.38)" : "rgba(96, 165, 250, 0.28)");
        sheen.addColorStop(1, "rgba(167, 139, 250, 0)");
        sctx.fillStyle = sheen;
        sctx.fillRect(0, 0, sw, sh);
        sctx.restore();
      }
      ctx.drawImage(this.scratchCanvas, dx, dy, dw, dh);
      if (state.selectedZoneId && !state.caseComplete) {
        const zone = state.caseDef.zones.find((z) => z.id === state.selectedZoneId);
        const zState = zone ? state.zoneStates[zone.id] : null;
        if (zone && zState && zone.portraitMasks[0]) {
          const m = zone.portraitMasks[0];
          ctx.save();
          ctx.strokeStyle = zState.status === "mixup" ? "#e11d48" : zState.status === "verified" ? "rgba(43, 122, 75, 0.7)" : "rgba(193, 135, 37, 0.85)";
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.ellipse(
            dx + m.cx * dw,
            dy + m.cy * dh,
            m.rx * dw * 0.85,
            m.ry * dh * 0.85,
            m.rot ?? 0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    paintMixupPattern(ctx, w, h, style, time) {
      const shift = time * 18 % 36;
      if (style === "neon_polka") {
        ctx.fillStyle = "rgba(255, 65, 160, 0.72)";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#fde047";
        for (let y = 0; y < h + 28; y += 26) {
          for (let x = 0; x < w + 28; x += 26) {
            ctx.beginPath();
            ctx.arc(x + y / 26 % 2 * 13, y, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (style === "zebra_clown") {
        ctx.fillStyle = "rgba(255, 250, 220, 0.78)";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#ff3b5c";
        ctx.lineWidth = 10;
        for (let x = -h; x < w + h; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x + shift, 0);
          ctx.lineTo(x + shift + h * 0.45, h);
          ctx.stroke();
        }
      } else if (style === "disco_stripes") {
        const colors = ["rgba(251, 146, 60, 0.78)", "rgba(163, 230, 53, 0.78)", "rgba(56, 189, 248, 0.78)"];
        for (let y = 0; y < h; y += 18) {
          ctx.fillStyle = colors[Math.floor(y / 18) % colors.length];
          ctx.fillRect(0, y, w, 18);
        }
      } else {
        ctx.fillStyle = "rgba(34, 211, 238, 0.72)";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(217, 70, 239, 0.75)";
        const s = 26;
        for (let y = 0; y < h + s; y += s) {
          for (let x = 0; x < w + s; x += s) {
            ctx.beginPath();
            ctx.moveTo(x, y - s * 0.45);
            ctx.lineTo(x + s * 0.45, y);
            ctx.lineTo(x, y + s * 0.45);
            ctx.lineTo(x - s * 0.45, y);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    }
    drawJungleLightFinale(ctx, r, time, anim) {
      ctx.save();
      this.roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
      ctx.clip();
      for (let i = 0; i < 3; i++) {
        const sway = Math.sin(time * 0.9 + i * 1.7) * 18;
        const bx = r.x + r.w * (0.2 + i * 0.3) + sway;
        const beamGrad = ctx.createLinearGradient(bx, r.y, bx + 95, r.y + r.h);
        beamGrad.addColorStop(0, `rgba(253, 224, 71, ${0.22 * anim})`);
        beamGrad.addColorStop(0.55, `rgba(190, 242, 100, ${0.12 * anim})`);
        beamGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(bx - 24, r.y);
        ctx.lineTo(bx + 36, r.y);
        ctx.lineTo(bx + 145, r.y + r.h);
        ctx.lineTo(bx + 55, r.y + r.h);
        ctx.closePath();
        ctx.fill();
      }
      const stampScale = 1 + Math.max(0, 1 - anim * 2.5) * 0.6;
      const sx = r.x + r.w - 102;
      const sy = r.y + r.h - 42;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.14);
      ctx.scale(stampScale, stampScale);
      ctx.globalAlpha = Math.min(1, anim * 2);
      ctx.strokeStyle = "#991b1b";
      ctx.fillStyle = "rgba(254, 242, 242, 0.88)";
      ctx.lineWidth = 2.6;
      this.roundRect(ctx, -82, -20, 164, 40, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(153, 27, 27, 0.55)";
      ctx.lineWidth = 1;
      this.roundRect(ctx, -77, -15, 154, 30, 4);
      ctx.stroke();
      ctx.fillStyle = "#991b1b";
      ctx.font = "700 10.5px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("SCIENTIFICALLY", 0, -5);
      ctx.fillText("VERIFIED PLATE", 0, 8);
      ctx.restore();
      ctx.restore();
    }
    drawParticles(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    roundRect(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    solvedCases: [],
    highScore: 0,
    currentCaseIndex: 0
  };
  var DinoForensicsGame = class {
    canvas;
    renderer;
    audio;
    screen = "title";
    paused = false;
    time = 0;
    lastRaf = 0;
    caseIndex = 0;
    solvedCases = /* @__PURE__ */ new Set();
    score = 0;
    highScore = 0;
    uvOn = false;
    activeTool = "microscope";
    selectedZoneId = null;
    hoveredZoneId = null;
    pointerX = 0;
    pointerY = 0;
    zoneStates = {};
    caseComplete = false;
    completeAnim = 0;
    spectroAnim = 1;
    // DOM elements
    titleOverlay;
    startBtn;
    caseTabsEl;
    zonesValEl;
    scoreValEl;
    muteBtn;
    guideBtn;
    guideModal;
    closeGuideBtn;
    uvBtn;
    microBtn;
    spectroBtn;
    quillBtn;
    drawerTitleEl;
    scanPillsEl;
    clueNoteEl;
    diagGridEl;
    completeBarEl;
    completeCopyEl;
    nextCaseBtn;
    constructor() {
      this.canvas = document.getElementById("studio-canvas");
      this.renderer = new StudioRenderer(this.canvas);
      this.audio = new StudioAudio();
      this.titleOverlay = document.getElementById("title-overlay");
      this.startBtn = document.getElementById("start-btn");
      this.caseTabsEl = document.getElementById("case-tabs");
      this.zonesValEl = document.getElementById("zones-val");
      this.scoreValEl = document.getElementById("score-val");
      this.muteBtn = document.getElementById("mute-btn");
      this.guideBtn = document.getElementById("guide-btn");
      this.guideModal = document.getElementById("guide-modal");
      this.closeGuideBtn = document.getElementById("close-guide-btn");
      this.uvBtn = document.getElementById("tool-uv");
      this.microBtn = document.getElementById("tool-microscope");
      this.spectroBtn = document.getElementById("tool-spectroscope");
      this.quillBtn = document.getElementById("tool-quill");
      this.drawerTitleEl = document.getElementById("drawer-title");
      this.scanPillsEl = document.getElementById("scan-pills");
      this.clueNoteEl = document.getElementById("clue-note");
      this.diagGridEl = document.getElementById("diagnosis-grid");
      this.completeBarEl = document.getElementById("case-complete-bar");
      this.completeCopyEl = document.getElementById("case-complete-copy");
      this.nextCaseBtn = document.getElementById("next-case-btn");
      this.initCaseState(0);
      this.bindEvents();
      this.exposeWindowHandle();
    }
    async boot() {
      await Promise.all([
        document.fonts.ready.catch(() => void 0),
        this.renderer.loadAssets(),
        this.hydrateSave()
      ]);
      this.renderCaseTabs();
      this.syncHud();
      this.syncWindowHandle();
      this.lastRaf = performance.now();
      requestAnimationFrame((now) => this.loop(now));
    }
    async hydrateSave() {
      try {
        const raw = await loadState("dino_forensics_save_v1", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          if (Array.isArray(raw.solvedCases)) {
            raw.solvedCases.forEach((id) => this.solvedCases.add(id));
          }
          if (Number.isFinite(raw.highScore)) {
            this.highScore = Math.max(0, raw.highScore);
          }
          if (Number.isFinite(raw.currentCaseIndex) && raw.currentCaseIndex >= 0 && raw.currentCaseIndex < CASES.length) {
            this.initCaseState(raw.currentCaseIndex);
          }
        }
        registerAutoSave(
          () => ({
            schemaVersion: 1,
            solvedCases: Array.from(this.solvedCases),
            highScore: Math.max(this.highScore, this.score),
            currentCaseIndex: this.caseIndex
          }),
          { intervalMs: 12e3, key: "dino_forensics_save_v1" }
        );
      } catch {
      }
    }
    get currentCase() {
      return CASES[this.caseIndex];
    }
    initCaseState(index) {
      this.caseIndex = Math.max(0, Math.min(CASES.length - 1, index));
      this.zoneStates = {};
      for (const z of this.currentCase.zones) {
        this.zoneStates[z.id] = {
          status: "unscanned",
          uvScanned: false,
          microScanned: false,
          spectroScanned: false,
          quillScanned: false,
          chosenOptionId: null,
          mixupStyle: null,
          mixupNote: null,
          revealProgress: 0,
          lastScanTime: 0
        };
      }
      this.caseComplete = false;
      this.completeAnim = 0;
      this.uvOn = false;
      this.activeTool = "microscope";
      const firstZone = this.currentCase.zones[0];
      this.selectedZoneId = firstZone.id;
      this.zoneStates[firstZone.id].microScanned = true;
      this.spectroAnim = 1;
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      this.startBtn.addEventListener("click", () => this.startPlaying());
      this.canvas.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointerX = e.clientX - rect.left;
        this.pointerY = e.clientY - rect.top;
        this.hoveredZoneId = this.renderer.hitTestZone(this.pointerX, this.pointerY);
        this.canvas.style.cursor = this.hoveredZoneId ? "pointer" : this.uvOn ? "crosshair" : "default";
        if (this.screen === "playing" && this.uvOn && this.hoveredZoneId) {
          const zs = this.zoneStates[this.hoveredZoneId];
          if (zs && !zs.uvScanned) {
            zs.uvScanned = true;
            this.score += 25;
            const zDef = this.currentCase.zones.find((z) => z.id === this.hoveredZoneId);
            if (zDef) this.renderer.spawnZoneParticles(zDef, "sparkle", false);
            this.audio.playSfx("microscope", { volume: 0.45, rate: 1.25 });
            this.syncHud();
          }
        }
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.initOnGesture();
        if (this.screen === "title") return;
        const rect = this.canvas.getBoundingClientRect();
        this.pointerX = e.clientX - rect.left;
        this.pointerY = e.clientY - rect.top;
        const hitZoneId = this.renderer.hitTestZone(this.pointerX, this.pointerY);
        if (hitZoneId) {
          this.selectZone(hitZoneId);
        }
      });
      this.uvBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        this.toggleUv();
      });
      this.microBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        this.setTool("microscope");
      });
      this.spectroBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        this.setTool("spectroscope");
      });
      this.quillBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        this.setTool("quill");
      });
      this.nextCaseBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        this.audio.playSfx("ui_click");
        const nextIdx = (this.caseIndex + 1) % CASES.length;
        this.selectCase(nextIdx);
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.guideBtn.addEventListener("click", () => {
        this.audio.initOnGesture();
        this.audio.playSfx("ui_click");
        this.guideModal.classList.remove("hidden");
      });
      this.closeGuideBtn.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.guideModal.classList.add("hidden");
      });
      this.guideModal.addEventListener("click", (e) => {
        if (e.target === this.guideModal) this.guideModal.classList.add("hidden");
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          this.startPlaying();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.code === "Escape") {
          this.guideModal.classList.add("hidden");
          return;
        }
        if (e.key === "u" || e.key === "U") this.toggleUv();
        else if (e.key === "m" || e.key === "M") this.setTool("microscope");
        else if (e.key === "s" || e.key === "S") this.setTool("spectroscope");
        else if (e.key === "q" || e.key === "Q") this.setTool("quill");
        else if (e.key >= "1" && e.key <= "4") {
          const idx = Number(e.key) - 1;
          const z = this.currentCase.zones[idx];
          if (z) this.selectZone(z.id);
        }
      });
    }
    startPlaying() {
      if (this.screen === "playing") return;
      this.audio.initOnGesture();
      this.audio.playSfx("ui_click");
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      document.getElementById("hud-layer")?.classList.remove("hidden");
      this.syncHud();
      this.syncWindowHandle();
    }
    selectCase(index) {
      this.initCaseState(index);
      this.renderCaseTabs();
      this.syncHud();
      this.syncWindowHandle();
    }
    toggleUv() {
      this.uvOn = !this.uvOn;
      this.audio.playSfx("uv_toggle");
      if (this.uvOn && this.selectedZoneId) {
        const zs = this.zoneStates[this.selectedZoneId];
        if (zs && !zs.uvScanned) {
          zs.uvScanned = true;
          this.score += 25;
          const zDef = this.currentCase.zones.find((z) => z.id === this.selectedZoneId);
          if (zDef) this.renderer.spawnZoneParticles(zDef, "sparkle", false);
        }
      }
      this.syncHud();
      this.syncWindowHandle();
    }
    setTool(tool) {
      this.activeTool = tool;
      if (this.selectedZoneId) {
        this.applyActiveToolToZone(this.selectedZoneId);
      } else {
        this.audio.playSfx("ui_click");
      }
      this.syncHud();
      this.syncWindowHandle();
    }
    selectZone(zoneId) {
      const zDef = this.currentCase.zones.find((z) => z.id === zoneId);
      if (!zDef) return;
      this.selectedZoneId = zoneId;
      this.applyActiveToolToZone(zoneId);
      this.syncHud();
      this.syncWindowHandle();
    }
    applyActiveToolToZone(zoneId) {
      const zs = this.zoneStates[zoneId];
      const zDef = this.currentCase.zones.find((z) => z.id === zoneId);
      if (!zs || !zDef) return;
      zs.lastScanTime = this.time;
      if (this.uvOn && !zs.uvScanned) {
        zs.uvScanned = true;
        this.score += 25;
        this.renderer.spawnZoneParticles(zDef, "sparkle", false);
      }
      if (this.activeTool === "microscope") {
        if (!zs.microScanned) {
          zs.microScanned = true;
          this.score += 20;
        }
        this.audio.playSfx("microscope");
      } else if (this.activeTool === "spectroscope") {
        if (!zs.spectroScanned) {
          zs.spectroScanned = true;
          this.score += 25;
        }
        this.spectroAnim = 0;
        this.audio.playSfx("spectroscope");
      } else if (this.activeTool === "quill") {
        if (!zs.quillScanned) {
          zs.quillScanned = true;
          this.score += 20;
        }
        this.audio.playSfx("quill_check");
      }
    }
    submitDiagnosis(optionId) {
      if (!this.selectedZoneId || this.caseComplete) return;
      const zDef = this.currentCase.zones.find((z) => z.id === this.selectedZoneId);
      const zs = this.zoneStates[this.selectedZoneId];
      const opt = this.currentCase.options.find((o) => o.id === optionId);
      if (!zDef || !zs || !opt) return;
      this.audio.initOnGesture();
      zs.chosenOptionId = optionId;
      if (optionId === zDef.correctOptionId) {
        const wasVerified = zs.status === "verified";
        zs.status = "verified";
        zs.mixupStyle = null;
        zs.mixupNote = null;
        zs.revealProgress = 0.2;
        if (!wasVerified) {
          this.score += 150;
        }
        this.audio.playSfx("brush_paint");
        this.renderer.spawnZoneParticles(zDef, "brush", true);
        const allDone = this.currentCase.zones.every(
          (z) => this.zoneStates[z.id]?.status === "verified"
        );
        if (allDone) {
          this.caseComplete = true;
          this.completeAnim = 0.01;
          this.solvedCases.add(this.currentCase.id);
          this.score += 300;
          this.highScore = Math.max(this.highScore, this.score);
          this.audio.playSfx("case_complete");
          this.renderCaseTabs();
          saveState("dino_forensics_save_v1", {
            schemaVersion: 1,
            solvedCases: Array.from(this.solvedCases),
            highScore: this.highScore,
            currentCaseIndex: this.caseIndex
          }).catch(() => void 0);
        } else {
        }
      } else {
        zs.status = "mixup";
        zs.mixupStyle = opt.mixupStyle;
        zs.mixupNote = opt.mixupNote;
        this.score = Math.max(0, this.score - 15);
        this.audio.playSfx("mixup_buzz");
        this.renderer.spawnZoneParticles(zDef, "mixup", true);
      }
      this.syncHud();
      this.syncWindowHandle();
    }
    renderCaseTabs() {
      this.caseTabsEl.innerHTML = "";
      CASES.forEach((c, idx) => {
        const btn = document.createElement("button");
        btn.className = `case-tab${idx === this.caseIndex ? " active" : ""}`;
        btn.type = "button";
        const solved = this.solvedCases.has(c.id);
        btn.innerHTML = `<span>${c.caseNumber}. ${c.shortName}</span>${solved ? '<span class="badge-done">\u2713</span>' : ""}`;
        btn.addEventListener("click", () => {
          this.audio.initOnGesture();
          this.audio.playSfx("ui_click");
          this.selectCase(idx);
        });
        this.caseTabsEl.appendChild(btn);
      });
    }
    syncHud() {
      const verifiedCount = this.currentCase.zones.filter(
        (z) => this.zoneStates[z.id]?.status === "verified"
      ).length;
      this.zonesValEl.textContent = `${verifiedCount}/${this.currentCase.zones.length}`;
      this.scoreValEl.textContent = String(this.score);
      this.uvBtn.classList.toggle("uv-on", this.uvOn);
      this.microBtn.classList.toggle("active", this.activeTool === "microscope");
      this.spectroBtn.classList.toggle("active", this.activeTool === "spectroscope");
      this.quillBtn.classList.toggle("active", this.activeTool === "quill");
      const zDef = this.currentCase.zones.find((z) => z.id === this.selectedZoneId) ?? null;
      const zs = zDef ? this.zoneStates[zDef.id] : null;
      if (this.caseComplete) {
        this.drawerTitleEl.textContent = `Plate Complete: ${this.currentCase.scientificName}`;
        this.scanPillsEl.innerHTML = '<span class="scan-pill done">ALL 4 ZONES VERIFIED \u2713</span>';
        this.clueNoteEl.className = "clue-note verified-note";
        this.clueNoteEl.textContent = this.currentCase.completionFact;
        this.diagGridEl.style.display = "none";
        this.completeBarEl.style.display = "flex";
        const allSolved = this.solvedCases.size >= CASES.length;
        this.completeCopyEl.textContent = allSolved ? "All 3 museum dinosaur plates verified! Explore any specimen or replay." : "Filtered jungle light reveals the true feathered plumage!";
        this.nextCaseBtn.textContent = this.caseIndex < CASES.length - 1 ? "NEXT SPECIMEN \u2192" : "BACK TO CASE 1 \u2192";
        return;
      }
      this.completeBarEl.style.display = "none";
      this.diagGridEl.style.display = "grid";
      if (!zDef || !zs) {
        this.drawerTitleEl.textContent = "Select a Fossil Sample Zone";
        this.scanPillsEl.innerHTML = "";
        this.clueNoteEl.className = "clue-note";
        this.clueNoteEl.textContent = "Tap any numbered pin on the fossil slab to scan melanosomes, run spectroscope tests, or toggle the UV Lamp.";
        this.diagGridEl.innerHTML = "";
        return;
      }
      this.drawerTitleEl.textContent = `Zone ${zDef.index}: ${zDef.name}`;
      this.scanPillsEl.innerHTML = `
      <span class="scan-pill ${zs.uvScanned ? "uv-done" : ""}">UV ${zs.uvScanned ? "\u2713" : "\xB7"}</span>
      <span class="scan-pill ${zs.microScanned ? "done" : ""}">SEM ${zs.microScanned ? "\u2713" : "\xB7"}</span>
      <span class="scan-pill ${zs.spectroScanned ? "done" : ""}">SPEC ${zs.spectroScanned ? "\u2713" : "\xB7"}</span>
      <span class="scan-pill ${zs.quillScanned ? "done" : ""}">QUILL ${zs.quillScanned ? "\u2713" : "\xB7"}</span>
    `;
      if (zs.status === "mixup" && zs.mixupNote) {
        this.clueNoteEl.className = "clue-note mixup-alert";
        this.clueNoteEl.textContent = zs.mixupNote;
      } else if (zs.status === "verified") {
        this.clueNoteEl.className = "clue-note verified-note";
        this.clueNoteEl.textContent = zDef.verifiedNote;
      } else {
        this.clueNoteEl.className = "clue-note";
        if (this.uvOn) {
          this.clueNoteEl.textContent = `UV Lamp: ${zDef.uvRevealHint}`;
        } else if (this.activeTool === "spectroscope") {
          this.clueNoteEl.textContent = `Spectroscope: ${zDef.spectroNote}`;
        } else if (this.activeTool === "quill") {
          this.clueNoteEl.textContent = `Quill Caliper: ${zDef.quillNote}`;
        } else {
          this.clueNoteEl.textContent = `Microscope: ${zDef.microscopeNote}`;
        }
      }
      this.diagGridEl.innerHTML = "";
      for (const opt of this.currentCase.options) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "diag-card";
        if (zs.chosenOptionId === opt.id) {
          btn.classList.add(zs.status === "verified" ? "selected-correct" : "selected-mixup");
        }
        btn.innerHTML = `
        <div class="diag-card-top">
          <span class="diag-swatch" style="background:${opt.swatch};"></span>
          <span>${opt.label}</span>
        </div>
        <div class="diag-sub">${opt.sublabel}</div>
      `;
        btn.addEventListener("click", () => this.submitDiagnosis(opt.id));
        this.diagGridEl.appendChild(btn);
      }
    }
    step(dt) {
      this.time += dt;
      if (this.spectroAnim < 1) {
        this.spectroAnim = Math.min(1, this.spectroAnim + dt * 2.2);
      }
      if (this.caseComplete && this.completeAnim < 1) {
        this.completeAnim = Math.min(1, this.completeAnim + dt * 1.4);
      }
      for (const zs of Object.values(this.zoneStates)) {
        if (zs.status === "verified" && zs.revealProgress < 1) {
          zs.revealProgress = Math.min(1, zs.revealProgress + dt * 2.4);
        }
      }
      this.renderer.updateParticles(dt, this.caseComplete);
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastRaf) / 1e3));
      this.lastRaf = now;
      if (!this.paused) {
        this.step(dt);
      }
      this.renderer.render({
        caseDef: this.currentCase,
        zoneStates: this.zoneStates,
        selectedZoneId: this.selectedZoneId,
        hoveredZoneId: this.hoveredZoneId,
        uvOn: this.uvOn,
        activeTool: this.activeTool,
        pointerX: this.pointerX,
        pointerY: this.pointerY,
        time: this.time,
        caseComplete: this.caseComplete,
        completeAnim: this.completeAnim,
        spectroAnim: this.spectroAnim,
        screen: this.screen
      });
      requestAnimationFrame((t) => this.loop(t));
    }
    exposeWindowHandle() {
      const handle = {
        state: {
          screen: this.screen,
          score: this.score,
          lives: 3,
          caseId: this.currentCase.id,
          caseIndex: this.caseIndex,
          uvOn: this.uvOn,
          activeTool: this.activeTool,
          selectedZoneId: this.selectedZoneId,
          verifiedCount: 0,
          totalZones: this.currentCase.zones.length,
          mixupCount: 0,
          caseComplete: this.caseComplete,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) this.step(dt);
          this.renderer.render({
            caseDef: this.currentCase,
            zoneStates: this.zoneStates,
            selectedZoneId: this.selectedZoneId,
            hoveredZoneId: this.hoveredZoneId,
            uvOn: this.uvOn,
            activeTool: this.activeTool,
            pointerX: this.pointerX,
            pointerY: this.pointerY,
            time: this.time,
            caseComplete: this.caseComplete,
            completeAnim: this.completeAnim,
            spectroAnim: this.spectroAnim,
            screen: this.screen
          });
          this.syncWindowHandle();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        selectZone: (id) => this.selectZone(id),
        submitDiagnosis: (optId) => this.submitDiagnosis(optId),
        toggleUv: () => this.toggleUv(),
        setTool: (tool) => this.setTool(tool),
        selectCase: (idx) => this.selectCase(idx)
      };
      window.game = handle;
    }
    syncWindowHandle() {
      if (!window.game) return;
      const verifiedCount = this.currentCase.zones.filter(
        (z) => this.zoneStates[z.id]?.status === "verified"
      ).length;
      const mixupCount = this.currentCase.zones.filter(
        (z) => this.zoneStates[z.id]?.status === "mixup"
      ).length;
      window.game.state = {
        screen: this.screen,
        score: this.score,
        lives: 3,
        caseId: this.currentCase.id,
        caseIndex: this.caseIndex,
        uvOn: this.uvOn,
        activeTool: this.activeTool,
        selectedZoneId: this.selectedZoneId,
        verifiedCount,
        totalZones: this.currentCase.zones.length,
        mixupCount,
        caseComplete: this.caseComplete,
        player: { x: Math.round(this.pointerX), y: Math.round(this.pointerY) }
      };
    }
  };
  var app = new DinoForensicsGame();
  app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICd1dl90b2dnbGUnXG4gIHwgJ21pY3Jvc2NvcGUnXG4gIHwgJ3NwZWN0cm9zY29wZSdcbiAgfCAncXVpbGxfY2hlY2snXG4gIHwgJ2JydXNoX3BhaW50J1xuICB8ICdtaXh1cF9idXp6J1xuICB8ICdjYXNlX2NvbXBsZXRlJ1xuICB8ICd1aV9jbGljayc7XG5cbmNvbnN0IEFVRElPX1RSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWRpb19iZ20ubXAzJyxcbiAgdXZfdG9nZ2xlOiAnYXNzZXRzL2F1ZGlvL3NmeF91dl90b2dnbGUud2F2JyxcbiAgbWljcm9zY29wZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWljcm9zY29wZS53YXYnLFxuICBzcGVjdHJvc2NvcGU6ICdhc3NldHMvYXVkaW8vc2Z4X3NwZWN0cm9zY29wZS53YXYnLFxuICBxdWlsbF9jaGVjazogJ2Fzc2V0cy9hdWRpby9zZnhfcXVpbGxfY2hlY2sud2F2JyxcbiAgYnJ1c2hfcGFpbnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2JydXNoX3BhaW50LndhdicsXG4gIG1peHVwX2J1eno6ICdhc3NldHMvYXVkaW8vc2Z4X21peHVwX2J1enoud2F2JyxcbiAgY2FzZV9jb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2FzZV9jb21wbGV0ZS53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTdHVkaW9BdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkaW5vX2ZvcmVuc2ljc19tdXRlX3YxJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0T25HZXN0dXJlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoQVVESU9fVFJBQ0tTKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNmeChuYW1lOiBTZnhOYW1lLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngobmFtZSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43NSxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDQsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ2FzZURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0FTRVM6IENhc2VEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnc2lub3NhdXJvcHRlcnl4JyxcbiAgICBjYXNlTnVtYmVyOiAxLFxuICAgIHNob3J0TmFtZTogJ1Npbm9zYXVyb3B0ZXJ5eCcsXG4gICAgc2NpZW50aWZpY05hbWU6ICdTaW5vc2F1cm9wdGVyeXggcHJpbWEnLFxuICAgIG5pY2tuYW1lOiAnVGhlIEJhbmRpdC1UYWlsZWQgSHVudGVyJyxcbiAgICBlcmE6ICdFYXJseSBDcmV0YWNlb3VzIFx1MDBCNyBKZWhvbCBCaW90YSAoMTI1IE1hKScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2Rpbm9fc2lub3NhdXJvcHRlcnl4LnBuZycsXG4gICAgc3ByaXRlQ3JvcDogeyB4OiAxODQsIHk6IDIwOCwgdzogNjU2LCBoOiAzMDQgfSxcbiAgICBza2VsZXRvblBvc2U6ICdzaW5vc2F1cm9wdGVyeXgnLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnaW5nZXJfc3RyaXBlZCcsXG4gICAgICAgIGxhYmVsOiAnR2luZ2VyLVN0cmlwZWQnLFxuICAgICAgICBzdWJsYWJlbDogJ1NwaGVyaWNhbCArIEJhbmRlZCcsXG4gICAgICAgIHN3YXRjaDogJ2xpbmVhci1ncmFkaWVudCgxMzVkZWcsICNkOTVkMjQgNDUlLCAjZjZlN2M4IDU1JSknLFxuICAgICAgICBtaXh1cFN0eWxlOiAnemVicmFfY2xvd24nLFxuICAgICAgICBtaXh1cE5vdGU6ICdXaG9hXHUyMDE0Y2lyY3VzLXN0cmlwZWQgc2NhbGVzPyEgVGhhdCB6b25lIGRvZXMgbm90IHNob3cgYWx0ZXJuYXRpbmcgZ2luZ2VyLWFuZC1jcmVhbSBiYW5kcyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkYXJrX2JhbmRpdCcsXG4gICAgICAgIGxhYmVsOiAnRGFyayBFc3ByZXNzbycsXG4gICAgICAgIHN1YmxhYmVsOiAnU2F1c2FnZSBFdW1lbGFub3NvbWVzJyxcbiAgICAgICAgc3dhdGNoOiAnIzJhMWMxNScsXG4gICAgICAgIG1peHVwU3R5bGU6ICduZW9uX3BvbGthJyxcbiAgICAgICAgbWl4dXBOb3RlOiAnQ3JlYXRpdmUgbWl4dXAhIFBhaW50aW5nIGRhcmsgYmFuZGl0IHNwb3RzIGhlcmUgdHVybmVkIGl0IGludG8gYSBwdW5rLXJvY2sgbGl6YXJkXHUyMDE0cmUtY2hlY2sgdGhlIG1pY3Jvc2NvcGUhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncnVzdF9naW5nZXInLFxuICAgICAgICBsYWJlbDogJ1J1c3QtR2luZ2VyIENvYXQnLFxuICAgICAgICBzdWJsYWJlbDogJ1NwaGVyaWNhbCBQaGFlbycsXG4gICAgICAgIHN3YXRjaDogJyNjZjVhMjInLFxuICAgICAgICBtaXh1cFN0eWxlOiAnZGlzY29fc3RyaXBlcycsXG4gICAgICAgIG1peHVwTm90ZTogJ0htbSwgbmVvbi1naW5nZXIgZGlzY28gc3RyaXBlcyBvbiB0aGlzIHJlZ2lvbj8gTG9vayBjbG9zZXIgYXQgdGhlIG1lbGFub3NvbWUgc2hhcGVzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2lyaWRlc2NlbnRfY3JvdycsXG4gICAgICAgIGxhYmVsOiAnSXJpZGVzY2VudCBCbHVlJyxcbiAgICAgICAgc3VibGFiZWw6ICdGbGF0IFBsYXRlbGV0cycsXG4gICAgICAgIHN3YXRjaDogJ2xpbmVhci1ncmFkaWVudCgxMzVkZWcsICMxYjI4NDgsICMzOGJkZjgpJyxcbiAgICAgICAgbWl4dXBTdHlsZTogJ2FjaWRfYXJneWxlJyxcbiAgICAgICAgbWl4dXBOb3RlOiAnRGlzY28tdGVhbCBhcmd5bGU/ISBUaGUgc3BlY3Ryb3Njb3BlIHNob3dzIG5vIHN0cnVjdHVyYWwgaXJpZGVzY2VuY2Ugb24gU2lub3NhdXJvcHRlcnl4XHUyMDE0cmUtc2NhbiEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHpvbmVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndGFpbCcsXG4gICAgICAgIGluZGV4OiAxLFxuICAgICAgICBuYW1lOiAnVGFpbCBQbHVtZXMnLFxuICAgICAgICBzbGFiWDogMC4yNSxcbiAgICAgICAgc2xhYlk6IDAuNTAsXG4gICAgICAgIHV2UmV2ZWFsSGludDogJ1VWIGZsdW9yZXNjZW5jZSByZXZlYWxzIHJoeXRobWljIGJyaWdodC1hbmQtZGFyayByaW5ncyBhbG9uZyB0aGUgZmx1ZmZ5IHRhaWwhJyxcbiAgICAgICAgbWVsYW5vc29tZTogJ2JhbmRlZF9taXgnLFxuICAgICAgICBtaWNyb3Njb3BlTm90ZTogJ0RlbnNlIGNsdXN0ZXJzIG9mIHNwaGVyaWNhbCBwaGFlb21lbGFub3NvbWVzIGFsdGVybmF0aW5nIHdpdGggcGFsZSB1bnBpZ21lbnRlZCBiYW5kcy4nLFxuICAgICAgICBwZWFrTm06IDAsXG4gICAgICAgIHNwZWN0cm9MYWJlbDogJ01BVFRFIE1FTEFOSU4nLFxuICAgICAgICBzcGVjdHJvTm90ZTogJ0Jyb2FkIHBpZ21lbnQgYWJzb3JwdGlvbiBcdTIwMTQgbm8gc3RydWN0dXJhbCBpcmlkZXNjZW5jZS4gQWx0ZXJuYXRpbmcgZ2luZ2VyICYgY3JlYW0gYmFuZHMuJyxcbiAgICAgICAgaGFzUXVpbGxLbm9iczogZmFsc2UsXG4gICAgICAgIHF1aWxsTm90ZTogJ05vIGJvbnkgcXVpbGwga25vYnMgXHUyMDE0IHNvZnQgZmlsYW1lbnRvdXMgcHJvdG9mZWF0aGVycyBhcnJhbmdlZCBpbiByaW5nZWQgdHVmdHMuJyxcbiAgICAgICAgY29ycmVjdE9wdGlvbklkOiAnZ2luZ2VyX3N0cmlwZWQnLFxuICAgICAgICB2ZXJpZmllZE5vdGU6ICdWZXJpZmllZCEgQWx0ZXJuYXRpbmcgc3BoZXJpY2FsIHBoYWVvbWVsYW5vc29tZXMgcHJvdmUgYSBib2xkIGdpbmdlci1hbmQtY3JlYW0gcmluZ2VkIHRhaWwuJyxcbiAgICAgICAgcG9ydHJhaXRNYXNrczogW1xuICAgICAgICAgIHsgY3g6IDAuMjMsIGN5OiAwLjM0LCByeDogMC4yNSwgcnk6IDAuMTYsIHJvdDogLTAuMDYgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaGVhZCcsXG4gICAgICAgIGluZGV4OiAyLFxuICAgICAgICBuYW1lOiAnRmFjaWFsIE1hc2snLFxuICAgICAgICBzbGFiWDogMC43MixcbiAgICAgICAgc2xhYlk6IDAuMzcsXG4gICAgICAgIHV2UmV2ZWFsSGludDogJ1VWIGxpZ2h0IG91dGxpbmVzIGEgY3Jpc3AgZGFyayBjb250b3VyIHN3ZWVwaW5nIGFjcm9zcyB0aGUgZXllIHNvY2tldCEnLFxuICAgICAgICBtZWxhbm9zb21lOiAnZXVtZWxhbm9zb21lJyxcbiAgICAgICAgbWljcm9zY29wZU5vdGU6ICdUaWdodGx5IHBhY2tlZCBzYXVzYWdlLXNoYXBlZCBldW1lbGFub3NvbWVzIFx1MjAxNCBjbGFzc2ljIHNpZ25hdHVyZSBvZiBkYXJrIGVzcHJlc3NvLWJsYWNrIHBpZ21lbnQuJyxcbiAgICAgICAgcGVha05tOiAwLFxuICAgICAgICBzcGVjdHJvTGFiZWw6ICdNQVRURSBNRUxBTklOJyxcbiAgICAgICAgc3BlY3Ryb05vdGU6ICdTdHJvbmcgbGlnaHQgYWJzb3JwdGlvbiBhY3Jvc3MgdGhlIGV5ZSBtYXNrIFx1MjAxNCByZWR1Y2VzIGh1bnRpbmcgZ2xhcmUgaW4gYnJpZ2h0IHN1bi4nLFxuICAgICAgICBoYXNRdWlsbEtub2JzOiBmYWxzZSxcbiAgICAgICAgcXVpbGxOb3RlOiAnRmluZSBicmlzdGxlLWxpa2UgZmFjaWFsIGZpbGFtZW50cyBhcm91bmQgdGhlIHNub3V0IGFuZCBvcmJpdGFsIHJpZGdlLicsXG4gICAgICAgIGNvcnJlY3RPcHRpb25JZDogJ2RhcmtfYmFuZGl0JyxcbiAgICAgICAgdmVyaWZpZWROb3RlOiAnVmVyaWZpZWQhIFNhdXNhZ2Utc2hhcGVkIGV1bWVsYW5vc29tZXMgcmVjb25zdHJ1Y3QgYSByYWNjb29uLWxpa2UgZGFyayBiYW5kaXQgZXllIG1hc2suJyxcbiAgICAgICAgcG9ydHJhaXRNYXNrczogW1xuICAgICAgICAgIHsgY3g6IDAuODgsIGN5OiAwLjE5LCByeDogMC4xNiwgcnk6IDAuMjIsIHJvdDogLTAuMSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0b3JzbycsXG4gICAgICAgIGluZGV4OiAzLFxuICAgICAgICBuYW1lOiAnQmFjayAmIEZsYW5rJyxcbiAgICAgICAgc2xhYlg6IDAuNTcsXG4gICAgICAgIHNsYWJZOiAwLjU0LFxuICAgICAgICB1dlJldmVhbEhpbnQ6ICdVViBoaWdobGlnaHRzIGEgY291bnRlcnNoYWRlZCB0cmFuc2l0aW9uIGZyb20gZGVuc2UgZG9yc2FsIGZ1enogdG8gYSBwYWxlIGJlbGx5LicsXG4gICAgICAgIG1lbGFub3NvbWU6ICdwaGFlb21lbGFub3NvbWUnLFxuICAgICAgICBtaWNyb3Njb3BlTm90ZTogJ0FidW5kYW50IHNwaGVyaWNhbCBwaGFlb21lbGFub3NvbWVzIFx1MjAxNCByaWNoIHJ1c3QtZ2luZ2VyIHBpZ21lbnQgYWNyb3NzIHRoZSBiYWNrLicsXG4gICAgICAgIHBlYWtObTogMCxcbiAgICAgICAgc3BlY3Ryb0xhYmVsOiAnTUFUVEUgTUVMQU5JTicsXG4gICAgICAgIHNwZWN0cm9Ob3RlOiAnV2FybSByZWRkaXNoLW9yYW5nZSBtZWxhbmluIGN1cnZlIFx1MjAxNCB0ZXh0Ym9vayBzdW5saXQgY291bnRlcnNoYWRpbmcuJyxcbiAgICAgICAgaGFzUXVpbGxLbm9iczogZmFsc2UsXG4gICAgICAgIHF1aWxsTm90ZTogJ0luc3VsYXRpbmcgZmlsYW1lbnRvdXMgZG93biBjb2F0IGFsb25nIHRoZSBzcGluZSBhbmQgZmxhbmtzLicsXG4gICAgICAgIGNvcnJlY3RPcHRpb25JZDogJ3J1c3RfZ2luZ2VyJyxcbiAgICAgICAgdmVyaWZpZWROb3RlOiAnVmVyaWZpZWQhIFNwaGVyaWNhbCBwaGFlb21lbGFub3NvbWVzIHJldmVhbCBhIHJpY2ggcnVzdC1naW5nZXIgZG9yc2FsIGNvYXQgd2l0aCBwYWxlIGNvdW50ZXJzaGFkaW5nLicsXG4gICAgICAgIHBvcnRyYWl0TWFza3M6IFtcbiAgICAgICAgICB7IGN4OiAwLjYxLCBjeTogMC41Niwgcng6IDAuMjEsIHJ5OiAwLjQyLCByb3Q6IDAuMDUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnd2luZycsXG4gICAgICAgIGluZGV4OiA0LFxuICAgICAgICBuYW1lOiAnRm9yZWxpbWIgRnV6eicsXG4gICAgICAgIHNsYWJYOiAwLjcyLFxuICAgICAgICBzbGFiWTogMC42MixcbiAgICAgICAgdXZSZXZlYWxIaW50OiAnVVYgcmV2ZWFscyBkZWxpY2F0ZSBmaWxhbWVudG91cyBwcm90b2ZlYXRoZXIgaW1wcmVzc2lvbnMgZnJpbmdpbmcgdGhlIHNob3J0IGZvcmVsaW1iLicsXG4gICAgICAgIG1lbGFub3NvbWU6ICdwaGFlb21lbGFub3NvbWUnLFxuICAgICAgICBtaWNyb3Njb3BlTm90ZTogJ1NwaGVyaWNhbCBnaW5nZXIgcGhhZW9tZWxhbm9zb21lcyBhbG9uZyBzaG9ydCwgZmVhdGhlcnkgZm9yZWxpbWIgYnJpc3RsZXMuJyxcbiAgICAgICAgcGVha05tOiAwLFxuICAgICAgICBzcGVjdHJvTGFiZWw6ICdNQVRURSBNRUxBTklOJyxcbiAgICAgICAgc3BlY3Ryb05vdGU6ICdNYXRjaGVzIHRoZSB3YXJtIHJ1c3QtZ2luZ2VyIGJvZHkgY29hdCB3aXRoIHplcm8gc3RydWN0dXJhbCBzaGVlbi4nLFxuICAgICAgICBoYXNRdWlsbEtub2JzOiBmYWxzZSxcbiAgICAgICAgcXVpbGxOb3RlOiAnTm8gZmxpZ2h0IHF1aWxsIGtub2JzIFx1MjAxNCBlYXJseSBzdGFnZS0xIGRvd255IHByb3RvZmVhdGhlcnMgZm9yIHdhcm10aCBhbmQgZGlzcGxheS4nLFxuICAgICAgICBjb3JyZWN0T3B0aW9uSWQ6ICdydXN0X2dpbmdlcicsXG4gICAgICAgIHZlcmlmaWVkTm90ZTogJ1ZlcmlmaWVkISBTaW5vc2F1cm9wdGVyeXggc3BvcnRlZCB3YXJtIHJ1c3QtZ2luZ2VyIGRvd255IGZpbGFtZW50cyBvbiBpdHMgYWdpbGUgZm9yZWxpbWJzLicsXG4gICAgICAgIHBvcnRyYWl0TWFza3M6IFtcbiAgICAgICAgICB7IGN4OiAwLjc4LCBjeTogMC42Miwgcng6IDAuMTIsIHJ5OiAwLjI0LCByb3Q6IC0wLjE1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tcGxldGlvbkZhY3Q6XG4gICAgICAnU2lub3NhdXJvcHRlcnl4IHByaW1hIHdhcyB0aGUgdmVyeSBmaXJzdCBkaW5vc2F1ciB0byBoYXZlIGl0cyB0cnVlIGNvbG9ycyBzY2llbnRpZmljYWxseSBtYXBwZWRcdTIwMTRwcm92aW5nIGl0IGhhZCBhIGdpbmdlci1zdHJpcGVkIHRhaWwgYW5kIGJhbmRpdCBleWUgbWFzayEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtaWNyb3JhcHRvcicsXG4gICAgY2FzZU51bWJlcjogMixcbiAgICBzaG9ydE5hbWU6ICdNaWNyb3JhcHRvcicsXG4gICAgc2NpZW50aWZpY05hbWU6ICdNaWNyb3JhcHRvciBndWknLFxuICAgIG5pY2tuYW1lOiAnVGhlIEZvdXItV2luZ2VkIENyb3cnLFxuICAgIGVyYTogJ0Vhcmx5IENyZXRhY2VvdXMgXHUwMEI3IEppdWZvdGFuZyBGb3JtYXRpb24gKDEyMCBNYSknLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9kaW5vX21pY3JvcmFwdG9yLnBuZycsXG4gICAgc3ByaXRlQ3JvcDogeyB4OiAxODQsIHk6IDE4OCwgdzogNjU2LCBoOiAzMjQgfSxcbiAgICBza2VsZXRvblBvc2U6ICdtaWNyb3JhcHRvcicsXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2lyaWRlc2NlbnRfY3JvdycsXG4gICAgICAgIGxhYmVsOiAnSXJpZGVzY2VudCBCbGFjaycsXG4gICAgICAgIHN1YmxhYmVsOiAnRmxhdCBTdGFja2VkIFBsYXRlbGV0cycsXG4gICAgICAgIHN3YXRjaDogJ2xpbmVhci1ncmFkaWVudCgxMzVkZWcsICMxMDE3MmEgMzAlLCAjMjU2M2ViIDcwJSwgIzJkZDRiZiAxMDAlKScsXG4gICAgICAgIG1peHVwU3R5bGU6ICdhY2lkX2FyZ3lsZScsXG4gICAgICAgIG1peHVwTm90ZTogJ05lb24tdGVhbCBhcmd5bGU/ISBDaGVjayB0aGUgc3BlY3Ryb3Njb3BlIGFuZCBtZWxhbm9zb21lIHNoYXBlXHUyMDE0bm90IGV2ZXJ5IHpvbmUgaGFzIGlyaWRlc2NlbnQgcGxhdGVsZXRzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2pldF9ibGFjaycsXG4gICAgICAgIGxhYmVsOiAnSmV0LUJsYWNrIFBsdW1lcycsXG4gICAgICAgIHN1YmxhYmVsOiAnU2F1c2FnZSBFdW1lbGFub3NvbWVzJyxcbiAgICAgICAgc3dhdGNoOiAnIzE4MWIyNCcsXG4gICAgICAgIG1peHVwU3R5bGU6ICduZW9uX3BvbGthJyxcbiAgICAgICAgbWl4dXBOb3RlOiAnUG9sa2EtZG90IGNyb3c/ISBMb29rIGNsb3NlbHlcdTIwMTR0aG9zZSBsb25nIGZsaWdodCBwbHVtZXMgaGF2ZSBmbGF0IHN0YWNrZWQgcGxhdGVsZXRzIHdpdGggYSA0NjIgbm0gc2hlZW4hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncnVzdF9naW5nZXInLFxuICAgICAgICBsYWJlbDogJ0dpbmdlci1PcmFuZ2UnLFxuICAgICAgICBzdWJsYWJlbDogJ1NwaGVyaWNhbCBQaGFlbycsXG4gICAgICAgIHN3YXRjaDogJyNkOTYyMjYnLFxuICAgICAgICBtaXh1cFN0eWxlOiAnZGlzY29fc3RyaXBlcycsXG4gICAgICAgIG1peHVwTm90ZTogJ0EgdGFuZ2VyaW5lLXN0cmlwZWQgTWljcm9yYXB0b3I/ISBObyBzcGhlcmljYWwgcGhhZW9tZWxhbm9zb21lcyBoZXJlXHUyMDE0cmUtc2NhbiB3aXRoIHRoZSBNaWNyb3Njb3BlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NwYW5nbGVkX2J3JyxcbiAgICAgICAgbGFiZWw6ICdCYXJyZWQgTWFncGllJyxcbiAgICAgICAgc3VibGFiZWw6ICdCbGFjayAmIFdoaXRlIFN0cmlwZXMnLFxuICAgICAgICBzd2F0Y2g6ICdsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCAjMWYyNDJkIDUwJSwgI2Y4ZmFmYyA1MCUpJyxcbiAgICAgICAgbWl4dXBTdHlsZTogJ3plYnJhX2Nsb3duJyxcbiAgICAgICAgbWl4dXBOb3RlOiAnWmVicmEtY2xvd24gd2luZ3M/ISBNaWNyb3JhcHRvciB3YXMgc2xlZWsgYW5kIGRhcmssIG5vdCBiYXJyZWRcdTIwMTRjaGVjayB0aGUgU3BlY3Ryb3Njb3BlIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgem9uZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3aW5nJyxcbiAgICAgICAgaW5kZXg6IDEsXG4gICAgICAgIG5hbWU6ICdGb3JlbGltYiBXaW5ncycsXG4gICAgICAgIHNsYWJYOiAwLjczLFxuICAgICAgICBzbGFiWTogMC42MixcbiAgICAgICAgdXZSZXZlYWxIaW50OiAnVVYgZmx1b3Jlc2NlbmNlIGxpZ2h0cyB1cCBsb25nIGFzeW1tZXRyaWNhbCBmbGlnaHQgZmVhdGhlcnMgYW5jaG9yZWQgdG8gdGhlIGZvcmVhcm0hJyxcbiAgICAgICAgbWVsYW5vc29tZTogJ2lyaWRlc2NlbnQnLFxuICAgICAgICBtaWNyb3Njb3BlTm90ZTogJ0ZsYXQsIG5hcnJvdyBzdGFja2VkIG1lbGFub3NvbWUgcGxhdGVsZXRzIGFycmFuZ2VkIGluIGdsb3NzeSBsaWdodC1yZWZyYWN0aW5nIGxheWVycyEnLFxuICAgICAgICBwZWFrTm06IDQ2MixcbiAgICAgICAgc3BlY3Ryb0xhYmVsOiAnNDYyIG5tIElSSURFU0NFTlQnLFxuICAgICAgICBzcGVjdHJvTm90ZTogJ1NoYXJwIGNvYmFsdC1ibHVlIHN0cnVjdHVyYWwgcmVmbGVjdGlvbiBwZWFrIGF0IDQ2MiBubSBcdTIwMTQgZ2xvc3N5IGNyb3ctYmxhY2sgc2hlZW4hJyxcbiAgICAgICAgaGFzUXVpbGxLbm9iczogdHJ1ZSxcbiAgICAgICAgcXVpbGxOb3RlOiAnUHJvbm91bmNlZCB1bG5hciBxdWlsbCBrbm9icyBjb25maXJtZWQgXHUyMDE0IGFuY2hvcmVkIHN0aWZmLCBhZXJvZHluYW1pYyBmbGlnaHQgZmVhdGhlcnMhJyxcbiAgICAgICAgY29ycmVjdE9wdGlvbklkOiAnaXJpZGVzY2VudF9jcm93JyxcbiAgICAgICAgdmVyaWZpZWROb3RlOiAnVmVyaWZpZWQhIEZsYXQgc3RhY2tlZCBwbGF0ZWxldHMgKyA0NjIgbm0gcGVhayBjb25maXJtIGdsb3NzeSBpcmlkZXNjZW50IGNyb3ctYmxhY2sgd2luZ3MuJyxcbiAgICAgICAgcG9ydHJhaXRNYXNrczogW1xuICAgICAgICAgIHsgY3g6IDAuNzcsIGN5OiAwLjYyLCByeDogMC4xNywgcnk6IDAuMzQsIHJvdDogLTAuMTUgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaXNJcmlkZXNjZW50OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoZWFkJyxcbiAgICAgICAgaW5kZXg6IDIsXG4gICAgICAgIG5hbWU6ICdIZWFkICYgTmVjaycsXG4gICAgICAgIHNsYWJYOiAwLjcyLFxuICAgICAgICBzbGFiWTogMC4zNixcbiAgICAgICAgdXZSZXZlYWxIaW50OiAnVVYgdHJhY2VzIHNsZWVrLCB0aWdodGx5IGxheWVyZWQgY3Jvd24gZmVhdGhlcnMgZnJhbWluZyB0aGUgc2xlbmRlciBza3VsbC4nLFxuICAgICAgICBtZWxhbm9zb21lOiAnZXVtZWxhbm9zb21lJyxcbiAgICAgICAgbWljcm9zY29wZU5vdGU6ICdEZW5zZSwgZWxvbmdhdGVkIHNhdXNhZ2Utc2hhcGVkIGV1bWVsYW5vc29tZXMgXHUyMDE0IGRlZXAgZ2xvc3N5IHJhdmVuLWJsYWNrIHBsdW1hZ2UuJyxcbiAgICAgICAgcGVha05tOiAwLFxuICAgICAgICBzcGVjdHJvTGFiZWw6ICdERUVQIEJMQUNLIE1FTEFOSU4nLFxuICAgICAgICBzcGVjdHJvTm90ZTogJ0hpZ2ggbWVsYW5pbiBkZW5zaXR5IHdpdGggc29mdCBkYXJrIGx1c3RlciBhcm91bmQgdGhlIGZhY2UgYW5kIG5lY2suJyxcbiAgICAgICAgaGFzUXVpbGxLbm9iczogZmFsc2UsXG4gICAgICAgIHF1aWxsTm90ZTogJ1Ntb290aCBjcmFuaWFsIGNvbnRvdXJzIGNvYXRlZCBpbiBzbGVlayBjb250b3VyIGZlYXRoZXJzLicsXG4gICAgICAgIGNvcnJlY3RPcHRpb25JZDogJ2pldF9ibGFjaycsXG4gICAgICAgIHZlcmlmaWVkTm90ZTogJ1ZlcmlmaWVkISBEZW5zZSBzYXVzYWdlLXNoYXBlZCBldW1lbGFub3NvbWVzIGdpdmUgTWljcm9yYXB0b3IgYSBzbGVlayByYXZlbi1ibGFjayBoZWFkLicsXG4gICAgICAgIHBvcnRyYWl0TWFza3M6IFtcbiAgICAgICAgICB7IGN4OiAwLjg2LCBjeTogMC4yMSwgcng6IDAuMTcsIHJ5OiAwLjI0LCByb3Q6IDAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndG9yc28nLFxuICAgICAgICBpbmRleDogMyxcbiAgICAgICAgbmFtZTogJ0hpbmQtTGltYiBXaW5ncycsXG4gICAgICAgIHNsYWJYOiAwLjU0LFxuICAgICAgICBzbGFiWTogMC42NCxcbiAgICAgICAgdXZSZXZlYWxIaW50OiAnVVYgcmV2ZWFscyBhIGRyYW1hdGljIHNlY29uZCBwYWlyIG9mIGxvbmcgZmxpZ2h0IGZlYXRoZXJzIGZhbm5pbmcgb2ZmIHRoZSBoaW5kIGxlZ3MhJyxcbiAgICAgICAgbWVsYW5vc29tZTogJ2lyaWRlc2NlbnQnLFxuICAgICAgICBtaWNyb3Njb3BlTm90ZTogJ0FsaWduZWQgZmxhdCBpcmlkZXNjZW50IG1lbGFub3NvbWUgc2hlZXRzIGFjcm9zcyB0aGUgZmVhdGhlcmVkIGhpbmQtbGltYiBhaXJmb2lscy4nLFxuICAgICAgICBwZWFrTm06IDQ3OCxcbiAgICAgICAgc3BlY3Ryb0xhYmVsOiAnNDc4IG5tIElSSURFU0NFTlQnLFxuICAgICAgICBzcGVjdHJvTm90ZTogJ1N0cnVjdHVyYWwgdGVhbC1pbmRpZ28gcmVmbGVjdGlvbiBwZWFrIGF0IDQ3OCBubSBcdTIwMTQgc2hpbW1lcmluZyBmb3VyLXdpbmdlZCBnbGlkZXIhJyxcbiAgICAgICAgaGFzUXVpbGxLbm9iczogdHJ1ZSxcbiAgICAgICAgcXVpbGxOb3RlOiAnU3Ryb25nIGZlYXRoZXIgYXR0YWNobWVudCBzY2FycyBhbG9uZyB0aGUgbG93ZXIgbGVnIFx1MjAxNCB0cnVlIGZvdXItd2luZ2VkIHBsdW1hZ2UhJyxcbiAgICAgICAgY29ycmVjdE9wdGlvbklkOiAnaXJpZGVzY2VudF9jcm93JyxcbiAgICAgICAgdmVyaWZpZWROb3RlOiAnVmVyaWZpZWQhIE1pY3JvcmFwdG9yIGdsaWRlZCBvbiBpcmlkZXNjZW50IGJsdWUtdGVhbCBoaW5kLWxpbWIgd2luZ3MgYXMgd2VsbCBhcyBmb3Jld2luZ3MhJyxcbiAgICAgICAgcG9ydHJhaXRNYXNrczogW1xuICAgICAgICAgIHsgY3g6IDAuNTMsIGN5OiAwLjY1LCByeDogMC4xOSwgcnk6IDAuMzgsIHJvdDogMC4xIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGlzSXJpZGVzY2VudDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndGFpbCcsXG4gICAgICAgIGluZGV4OiA0LFxuICAgICAgICBuYW1lOiAnRGlhbW9uZCBUYWlsIEZhbicsXG4gICAgICAgIHNsYWJYOiAwLjI0LFxuICAgICAgICBzbGFiWTogMC40MyxcbiAgICAgICAgdXZSZXZlYWxIaW50OiAnVVYgaWxsdW1pbmF0ZXMgYSBicm9hZCwgZGlhbW9uZC1zaGFwZWQgZGlzcGxheSBmYW4gYmxvb21pbmcgYXQgdGhlIHRpcCBvZiB0aGUgdGFpbCEnLFxuICAgICAgICBtZWxhbm9zb21lOiAnaXJpZGVzY2VudCcsXG4gICAgICAgIG1pY3Jvc2NvcGVOb3RlOiAnU3RhY2tlZCBmbGF0IHBsYXRlbGV0cyBwYWNrZWQgYWxvbmcgdGhlIG9ybmFtZW50YWwgdGFpbCBmYW4gZm9yIHNoaW1tZXJpbmcgY291cnRzaGlwIGRpc3BsYXkuJyxcbiAgICAgICAgcGVha05tOiA0NTIsXG4gICAgICAgIHNwZWN0cm9MYWJlbDogJzQ1MiBubSBJUklERVNDRU5UJyxcbiAgICAgICAgc3BlY3Ryb05vdGU6ICdCcmlsbGlhbnQgYmx1ZS12aW9sZXQgaW50ZXJmZXJlbmNlIHBlYWsgYXQgNDUyIG5tIFx1MjAxNCBidWlsdCB0byBjYXRjaCBmaWx0ZXJlZCBmb3Jlc3Qgc3VubGlnaHQhJyxcbiAgICAgICAgaGFzUXVpbGxLbm9iczogdHJ1ZSxcbiAgICAgICAgcXVpbGxOb3RlOiAnQW5jaG9yZWQgcGVubmFjZW91cyB0YWlsLWZhbiByYWNoaXNlcyBmb3JtaW5nIGEgc2xlZWsgYWVyb2R5bmFtaWMgcnVkZGVyLicsXG4gICAgICAgIGNvcnJlY3RPcHRpb25JZDogJ2lyaWRlc2NlbnRfY3JvdycsXG4gICAgICAgIHZlcmlmaWVkTm90ZTogJ1ZlcmlmaWVkISBUaGUgc2hpbW1lcmluZyBibHVlLWJsYWNrIHRhaWwgZmFuIGZsYXNoZWQgbGlrZSBhIGNyb3cgaW4gc3VubGl0IENyZXRhY2VvdXMgY2Fub3BpZXMuJyxcbiAgICAgICAgcG9ydHJhaXRNYXNrczogW1xuICAgICAgICAgIHsgY3g6IDAuMjQsIGN5OiAwLjMzLCByeDogMC4yNiwgcnk6IDAuMTgsIHJvdDogMC4xMiB9LFxuICAgICAgICBdLFxuICAgICAgICBpc0lyaWRlc2NlbnQ6IHRydWUsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tcGxldGlvbkZhY3Q6XG4gICAgICAnTWljcm9yYXB0b3IgZ3VpIHdhcyBhIGZvdXItd2luZ2VkIGZlYXRoZXJlZCBkaW5vc2F1ciB3aG9zZSBnbG9zc3kgaXJpZGVzY2VudCBibGFjay1hbmQtYmx1ZSBwbHVtYWdlIHNoaW1tZXJlZCBsaWtlIGEgbW9kZXJuIGNyb3cgb3IgZ3JhY2tsZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbmNoaW9ybmlzJyxcbiAgICBjYXNlTnVtYmVyOiAzLFxuICAgIHNob3J0TmFtZTogJ0FuY2hpb3JuaXMnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQW5jaGlvcm5pcyBodXhsZXlpJyxcbiAgICBuaWNrbmFtZTogJ1RoZSBDcm93bmVkIEZlYXRoZXItRGFuY2VyJyxcbiAgICBlcmE6ICdMYXRlIEp1cmFzc2ljIFx1MDBCNyBUaWFvamlzaGFuIEZvcm1hdGlvbiAoMTYwIE1hKScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2Rpbm9fYW5jaGlvcm5pcy5wbmcnLFxuICAgIHNwcml0ZUNyb3A6IHsgeDogMTg0LCB5OiA2NiwgdzogNjU2LCBoOiA0NDQgfSxcbiAgICBza2VsZXRvblBvc2U6ICdhbmNoaW9ybmlzJyxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncnVmb3VzX2NyZXN0JyxcbiAgICAgICAgbGFiZWw6ICdSdWZvdXMtUmVkIENyZXN0JyxcbiAgICAgICAgc3VibGFiZWw6ICdTcGhlcmljYWwgUGhhZW8nLFxuICAgICAgICBzd2F0Y2g6ICcjYzg0MjFlJyxcbiAgICAgICAgbWl4dXBTdHlsZTogJ25lb25fcG9sa2EnLFxuICAgICAgICBtaXh1cE5vdGU6ICdGaWVyeSByZWQgcG9sa2EtZG90cyBoZXJlPyEgT25seSB0aGUgaGVhZCBjcmVzdCBzaG93cyBkZW5zZSBzcGhlcmljYWwgcGhhZW9tZWxhbm9zb21lcyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzcGFuZ2xlZF9idycsXG4gICAgICAgIGxhYmVsOiAnU3BhbmdsZWQgQiAmIFcnLFxuICAgICAgICBzdWJsYWJlbDogJ1F1aWxsIEtub2JzICsgQmFycmVkJyxcbiAgICAgICAgc3dhdGNoOiAnbGluZWFyLWdyYWRpZW50KDEzNWRlZywgIzFjMjIyYiA0OCUsICNmNGYxZWEgNTIlKScsXG4gICAgICAgIG1peHVwU3R5bGU6ICd6ZWJyYV9jbG93bicsXG4gICAgICAgIG1peHVwTm90ZTogJ0NoZWNrZXJlZCBjbG93biBmZWF0aGVycz8hIFNhdmUgdGhlIHNwYW5nbGVkIGJsYWNrLWFuZC13aGl0ZSBwYXR0ZXJuIGZvciB0aGUgYmFycmVkIHdpbmdzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoYXJjb2FsX3NsYXRlJyxcbiAgICAgICAgbGFiZWw6ICdDaGFyY29hbC1TbGF0ZScsXG4gICAgICAgIHN1YmxhYmVsOiAnU2F1c2FnZSBFdW1lbGFub3NvbWVzJyxcbiAgICAgICAgc3dhdGNoOiAnIzMwMzc0MicsXG4gICAgICAgIG1peHVwU3R5bGU6ICdkaXNjb19zdHJpcGVzJyxcbiAgICAgICAgbWl4dXBOb3RlOiAnTXV0ZWQgc2xhdGUgc3RyaXBlcyBkb25cdTIwMTl0IG1hdGNoIHRoZSBjbHVlcyBoZXJlXHUyMDE0Y2hlY2sgdGhlIE1pY3Jvc2NvcGUgYW5kIFF1aWxsIEtub2JzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2lyaWRlc2NlbnRfY3JvdycsXG4gICAgICAgIGxhYmVsOiAnSXJpZGVzY2VudCBTaGVlbicsXG4gICAgICAgIHN1YmxhYmVsOiAnRmxhdCBQbGF0ZWxldHMnLFxuICAgICAgICBzd2F0Y2g6ICdsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCAjMWIyODQ4LCAjMzhiZGY4KScsXG4gICAgICAgIG1peHVwU3R5bGU6ICdhY2lkX2FyZ3lsZScsXG4gICAgICAgIG1peHVwTm90ZTogJ0VsZWN0cmljIGFyZ3lsZT8hIEFuY2hpb3JuaXMgd2FzIG1hdHRlIHBhdHRlcm5lZCByYXRoZXIgdGhhbiBpcmlkZXNjZW50XHUyMDE0dmVyaWZ5IHdpdGggdGhlIFNwZWN0cm9zY29wZSEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHpvbmVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnaGVhZCcsXG4gICAgICAgIGluZGV4OiAxLFxuICAgICAgICBuYW1lOiAnQ3Jvd24gQ3Jlc3QnLFxuICAgICAgICBzbGFiWDogMC43MSxcbiAgICAgICAgc2xhYlk6IDAuMzQsXG4gICAgICAgIHV2UmV2ZWFsSGludDogJ1VWIGZsdW9yZXNjZW5jZSByZXZlYWxzIGEgdGFsbCwgc3Bpa3kgY3Jlc3Qgb2YgZWxvbmdhdGVkIGRpc3BsYXkgZmVhdGhlcnMgYXRvcCB0aGUgc2t1bGwhJyxcbiAgICAgICAgbWVsYW5vc29tZTogJ3BoYWVvbWVsYW5vc29tZScsXG4gICAgICAgIG1pY3Jvc2NvcGVOb3RlOiAnUGFja2VkIHNwaGVyaWNhbCBwaGFlb21lbGFub3NvbWVzIFx1MjAxNCB2aWJyYW50IHJ1Zm91cy1naW5nZXIgcmVkIGNyZXN0IGxpa2UgYSB3b29kcGVja2VyIScsXG4gICAgICAgIHBlYWtObTogMCxcbiAgICAgICAgc3BlY3Ryb0xhYmVsOiAnTUFUVEUgTUVMQU5JTicsXG4gICAgICAgIHNwZWN0cm9Ob3RlOiAnV2FybSBjcmltc29uLXJ1c3QgcGlnbWVudCBhYnNvcnB0aW9uIFx1MjAxNCBib2xkIHZpc3VhbCBkaXNwbGF5IGNyZXN0LicsXG4gICAgICAgIGhhc1F1aWxsS25vYnM6IGZhbHNlLFxuICAgICAgICBxdWlsbE5vdGU6ICdFbG9uZ2F0ZWQgb3JuYW1lbnRhbCBjcm93biBwbHVtZXMgcmlzaW5nIGZyb20gdGhlIHNrdWxsLicsXG4gICAgICAgIGNvcnJlY3RPcHRpb25JZDogJ3J1Zm91c19jcmVzdCcsXG4gICAgICAgIHZlcmlmaWVkTm90ZTogJ1ZlcmlmaWVkISBTcGhlcmljYWwgcGhhZW9tZWxhbm9zb21lcyByZWNvbnN0cnVjdCBBbmNoaW9ybmlzXHUyMDE5cyBpY29uaWMgZmllcnkgcnVmb3VzLXJlZCBjcmVzdC4nLFxuICAgICAgICBwb3J0cmFpdE1hc2tzOiBbXG4gICAgICAgICAgeyBjeDogMC44MywgY3k6IDAuMTksIHJ4OiAwLjE1LCByeTogMC4xOCwgcm90OiAwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3dpbmcnLFxuICAgICAgICBpbmRleDogMixcbiAgICAgICAgbmFtZTogJ1dpbmcgQ292ZXJ0cycsXG4gICAgICAgIHNsYWJYOiAwLjY5LFxuICAgICAgICBzbGFiWTogMC41NixcbiAgICAgICAgdXZSZXZlYWxIaW50OiAnVVYgZXhwb3NlcyBkcmFtYXRpYyBibGFjay10aXBwZWQsIHNub3ctd2hpdGUgYmFuZGVkIHdpbmcgZmVhdGhlcnMgd2l0aCBjcmlzcCBxdWlsbCByb3dzIScsXG4gICAgICAgIG1lbGFub3NvbWU6ICdzcGFuZ2xlZF9xdWlsbCcsXG4gICAgICAgIG1pY3Jvc2NvcGVOb3RlOiAnQWx0ZXJuYXRpbmcgZGVuc2UgYmxhY2sgZXVtZWxhbm9zb21lIHRpcHMgYW5kIHVucGlnbWVudGVkIHdoaXRlIGZlYXRoZXIgYmFuZHMuJyxcbiAgICAgICAgcGVha05tOiAwLFxuICAgICAgICBzcGVjdHJvTGFiZWw6ICdISUdILUNPTlRSQVNUIE1BVFRFJyxcbiAgICAgICAgc3BlY3Ryb05vdGU6ICdTdGFyayBhbHRlcm5hdGluZyB3aGl0ZS1hbmQtYmxhY2sgcmVmbGVjdGFuY2UgXHUyMDE0IGNsYXNzaWMgc3BhbmdsZWQgbWFncGllIHdpbmcgYmFycy4nLFxuICAgICAgICBoYXNRdWlsbEtub2JzOiB0cnVlLFxuICAgICAgICBxdWlsbE5vdGU6ICdEaXN0aW5jdCByb3cgb2YgdWxuYXIgcXVpbGwga25vYnMgZGV0ZWN0ZWQgXHUyMDE0IGNvbmZpcm1zIGZ1bGwgbGF5ZXJlZCB3aW5nIGNvdmVydHMhJyxcbiAgICAgICAgY29ycmVjdE9wdGlvbklkOiAnc3BhbmdsZWRfYncnLFxuICAgICAgICB2ZXJpZmllZE5vdGU6ICdWZXJpZmllZCEgUXVpbGwga25vYnMgYW5kIGFsdGVybmF0aW5nIGV1bWVsYW5vc29tZXMgcHJvdmUgc3RyaWtpbmcgYmxhY2stYW5kLXdoaXRlIHNwYW5nbGVkIHdpbmdzLicsXG4gICAgICAgIHBvcnRyYWl0TWFza3M6IFtcbiAgICAgICAgICB7IGN4OiAwLjQ1LCBjeTogMC4zNCwgcng6IDAuMjAsIHJ5OiAwLjE5LCByb3Q6IDAuNCB9LFxuICAgICAgICAgIHsgY3g6IDAuODAsIGN5OiAwLjYzLCByeDogMC4yMiwgcnk6IDAuMjQsIHJvdDogMC40NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0b3JzbycsXG4gICAgICAgIGluZGV4OiAzLFxuICAgICAgICBuYW1lOiAnVG9yc28gTWFudGxlJyxcbiAgICAgICAgc2xhYlg6IDAuNTUsXG4gICAgICAgIHNsYWJZOiAwLjU2LFxuICAgICAgICB1dlJldmVhbEhpbnQ6ICdVViBvdXRsaW5lcyBhIHBsdXNoLCBpbnN1bGF0ZWQgY29hdCBvZiBjaGFyY29hbCBib2R5IGZlYXRoZXJzIHdyYXBwaW5nIHRoZSByaWJjYWdlLicsXG4gICAgICAgIG1lbGFub3NvbWU6ICdldW1lbGFub3NvbWUnLFxuICAgICAgICBtaWNyb3Njb3BlTm90ZTogJ01lZGl1bS1kZW5zaXR5IHNhdXNhZ2Utc2hhcGVkIGV1bWVsYW5vc29tZXMgXHUyMDE0IHJpY2ggY2hhcmNvYWwtc2xhdGUgZ3JheS1ibGFjayBwbHVtYWdlLicsXG4gICAgICAgIHBlYWtObTogMCxcbiAgICAgICAgc3BlY3Ryb0xhYmVsOiAnTUFUVEUgTUVMQU5JTicsXG4gICAgICAgIHNwZWN0cm9Ob3RlOiAnRXZlbiBtYXR0ZSBjaGFyY29hbCBhYnNvcnB0aW9uIFx1MjAxNCBjb250cmFzdHMgc2hhcnBseSB3aXRoIHRoZSBicmlnaHQgcmVkIGNyZXN0LicsXG4gICAgICAgIGhhc1F1aWxsS25vYnM6IGZhbHNlLFxuICAgICAgICBxdWlsbE5vdGU6ICdEZW5zZSBkb3dueSBhbmQgY29udG91ciBmZWF0aGVycyBpbnN1bGF0aW5nIHRoZSB3YXJtLWJsb29kZWQgdG9yc28uJyxcbiAgICAgICAgY29ycmVjdE9wdGlvbklkOiAnY2hhcmNvYWxfc2xhdGUnLFxuICAgICAgICB2ZXJpZmllZE5vdGU6ICdWZXJpZmllZCEgU2F1c2FnZS1zaGFwZWQgZXVtZWxhbm9zb21lcyBwYWludCBhIHNsZWVrIGNoYXJjb2FsLXNsYXRlIGZlYXRoZXJlZCBtYW50bGUuJyxcbiAgICAgICAgcG9ydHJhaXRNYXNrczogW1xuICAgICAgICAgIHsgY3g6IDAuNTgsIGN5OiAwLjY0LCByeDogMC4xNiwgcnk6IDAuMzQsIHJvdDogLTAuMSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0YWlsJyxcbiAgICAgICAgaW5kZXg6IDQsXG4gICAgICAgIG5hbWU6ICdUYWlsIFBsdW1lcycsXG4gICAgICAgIHNsYWJYOiAwLjI1LFxuICAgICAgICBzbGFiWTogMC42NixcbiAgICAgICAgdXZSZXZlYWxIaW50OiAnVVYgcmV2ZWFscyBzbGVlaywgc3ltbWV0cmljYWwgZGFyayB0YWlsIHBsdW1lcyB0cmFpbGluZyBzbW9vdGhseSBmcm9tIHRoZSBjYXVkYWwgYm9uZXMuJyxcbiAgICAgICAgbWVsYW5vc29tZTogJ2V1bWVsYW5vc29tZScsXG4gICAgICAgIG1pY3Jvc2NvcGVOb3RlOiAnRWxvbmdhdGVkIHNhdXNhZ2Utc2hhcGVkIGV1bWVsYW5vc29tZXMgYWxvbmcgZGFyayBjaGFyY29hbC1ncmF5IHRhaWwgZmVhdGhlcnMuJyxcbiAgICAgICAgcGVha05tOiAwLFxuICAgICAgICBzcGVjdHJvTGFiZWw6ICdNQVRURSBNRUxBTklOJyxcbiAgICAgICAgc3BlY3Ryb05vdGU6ICdVbmlmb3JtIGRhcmsgc2xhdGUgbWVsYW5pbiBzaWduYXR1cmUgYWxvbmcgdGhlIHRhaWwgcGx1bWUgcmFjaGlzLicsXG4gICAgICAgIGhhc1F1aWxsS25vYnM6IHRydWUsXG4gICAgICAgIHF1aWxsTm90ZTogJ1dlbGwtcHJlc2VydmVkIGZlYXRoZXIgcXVpbGwgc29ja2V0cyBhbmNob3JlZCBhbG9uZyB0aGUgdGFpbCB2ZXJ0ZWJyYWUuJyxcbiAgICAgICAgY29ycmVjdE9wdGlvbklkOiAnY2hhcmNvYWxfc2xhdGUnLFxuICAgICAgICB2ZXJpZmllZE5vdGU6ICdWZXJpZmllZCEgRGFyayBjaGFyY29hbC1zbGF0ZSB0YWlsIHBsdW1lcyBjb21wbGV0ZSB0aGlzIExhdGUgSnVyYXNzaWMgYmlyZC1saWtlIGRpbm9zYXVyLicsXG4gICAgICAgIHBvcnRyYWl0TWFza3M6IFtcbiAgICAgICAgICB7IGN4OiAwLjIzLCBjeTogMC43Miwgcng6IDAuMjUsIHJ5OiAwLjE1LCByb3Q6IC0wLjIyIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tcGxldGlvbkZhY3Q6XG4gICAgICAnQW5jaGlvcm5pcyBodXhsZXlpIHdhcyB0aGUgZmlyc3QgZGlub3NhdXIgdG8gaGF2ZSBpdHMgZnVsbC1ib2R5IHBsdW1hZ2UgbWFwcGVkXHUyMDE0c3BvcnRpbmcgYSB3b29kcGVja2VyLXJlZCBjcmVzdCBhbmQgc3BhbmdsZWQgYmxhY2stYW5kLXdoaXRlIHdpbmdzIDE2MCBtaWxsaW9uIHllYXJzIGFnbyEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBDQVNFUyB9IGZyb20gJy4vY2FzZXMnO1xuaW1wb3J0IHR5cGUge1xuICBDYXNlRGVmLFxuICBNZWxhbm9zb21lVHlwZSxcbiAgTWl4dXBTdHlsZSxcbiAgVG9vbFR5cGUsXG4gIFpvbmVEZWYsXG4gIFpvbmVSdW50aW1lU3RhdGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAga2luZDogJ2JydXNoJyB8ICdzcGFya2xlJyB8ICdtaXh1cCcgfCAnbW90ZSc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVuZGVyQ29udGV4dFN0YXRlIHtcbiAgY2FzZURlZjogQ2FzZURlZjtcbiAgem9uZVN0YXRlczogUmVjb3JkPHN0cmluZywgWm9uZVJ1bnRpbWVTdGF0ZT47XG4gIHNlbGVjdGVkWm9uZUlkOiBzdHJpbmcgfCBudWxsO1xuICBob3ZlcmVkWm9uZUlkOiBzdHJpbmcgfCBudWxsO1xuICB1dk9uOiBib29sZWFuO1xuICBhY3RpdmVUb29sOiBUb29sVHlwZTtcbiAgcG9pbnRlclg6IG51bWJlcjtcbiAgcG9pbnRlclk6IG51bWJlcjtcbiAgdGltZTogbnVtYmVyO1xuICBjYXNlQ29tcGxldGU6IGJvb2xlYW47XG4gIGNvbXBsZXRlQW5pbTogbnVtYmVyOyAvLyAwLi4xXG4gIHNwZWN0cm9BbmltOiBudW1iZXI7ICAvLyAwLi4xXG4gIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG59XG5cbmNvbnN0IFNMQUJfQ1JPUCA9IHsgeDogMTg0LCB5OiAxNiwgdzogNjU2LCBoOiA0ODAgfTtcblxuZXhwb3J0IGNsYXNzIFN0dWRpb1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIGRlc2tJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzbGFiSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGlub0ltZ3M6IFJlY29yZDxzdHJpbmcsIEhUTUxJbWFnZUVsZW1lbnQ+ID0ge307XG4gIHByaXZhdGUgZ3JheURpbm9zOiBSZWNvcmQ8c3RyaW5nLCBIVE1MQ2FudmFzRWxlbWVudD4gPSB7fTtcblxuICBwcml2YXRlIHNjcmF0Y2hDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHNjcmF0Y2hDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBtaXh1cENhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgbWl4dXBDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcblxuICBwdWJsaWMgc2xhYlJlY3Q6IFJlY3QgPSB7IHg6IDQwLCB5OiA4MCwgdzogNTQwLCBoOiA0MDAgfTtcbiAgcHVibGljIGVhc2VsUmVjdDogUmVjdCA9IHsgeDogNjIwLCB5OiA4MCwgdzogNTgwLCBoOiA0MDAgfTtcbiAgcHVibGljIHBpbkNvb3JkczogUmVjb3JkPHN0cmluZywgeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyIH0+ID0ge307XG5cbiAgcHVibGljIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwdWJsaWMgYXNzZXRzUmVhZHkgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMuc2NyYXRjaENhbnZhcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIHRoaXMuc2NyYXRjaENhbnZhcy53aWR0aCA9IDcwMDtcbiAgICB0aGlzLnNjcmF0Y2hDYW52YXMuaGVpZ2h0ID0gNTAwO1xuICAgIHRoaXMuc2NyYXRjaEN0eCA9IHRoaXMuc2NyYXRjaENhbnZhcy5nZXRDb250ZXh0KCcyZCcpITtcblxuICAgIHRoaXMubWl4dXBDYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICB0aGlzLm1peHVwQ2FudmFzLndpZHRoID0gNzAwO1xuICAgIHRoaXMubWl4dXBDYW52YXMuaGVpZ2h0ID0gNTAwO1xuICAgIHRoaXMubWl4dXBDdHggPSB0aGlzLm1peHVwQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIGFzeW5jIGxvYWRBc3NldHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZEltZyA9IChzcmM6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudD4gPT5cbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiByZXNvbHZlKGltZyk7XG4gICAgICAgIGltZy5vbmVycm9yID0gKCkgPT4gcmVqZWN0KG5ldyBFcnJvcihgRmFpbGVkIHRvIGxvYWQgJHtzcmN9YCkpO1xuICAgICAgICBpbWcuc3JjID0gc3JjO1xuICAgICAgfSk7XG5cbiAgICBjb25zdCBbZGVzaywgc2xhYiwgLi4uZGlub3NdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZEltZygnYXNzZXRzL2JhY2tncm91bmRzL3N0dWRpb19kZXNrLnBuZycpLFxuICAgICAgbG9hZEltZygnYXNzZXRzL3Nwcml0ZXMvZm9zc2lsX3NsYWJfYmFzZS5wbmcnKSxcbiAgICAgIC4uLkNBU0VTLm1hcCgoYykgPT4gbG9hZEltZyhjLnNwcml0ZVBhdGgpKSxcbiAgICBdKTtcblxuICAgIHRoaXMuZGVza0ltZyA9IGRlc2s7XG4gICAgdGhpcy5zbGFiSW1nID0gc2xhYjtcbiAgICBDQVNFUy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgIHRoaXMuZGlub0ltZ3NbYy5pZF0gPSBkaW5vc1tpZHhdO1xuICAgICAgdGhpcy5ncmF5RGlub3NbYy5pZF0gPSB0aGlzLmJ1aWxkR3JheUxpemFyZFBsYXRlKGRpbm9zW2lkeF0sIGMpO1xuICAgIH0pO1xuICAgIHRoaXMuYXNzZXRzUmVhZHkgPSB0cnVlO1xuICB9XG5cbiAgLyoqIFByZS1yZW5kZXIgYSBkZXNhdHVyYXRlZCAxOTUwcyBncmF5LWxpemFyZCBzdGVyZW90eXBlIHBsYXRlIGZyb20gdGhlIGZlYXRoZXJlZCBzcHJpdGUgKi9cbiAgcHJpdmF0ZSBidWlsZEdyYXlMaXphcmRQbGF0ZShpbWc6IEhUTUxJbWFnZUVsZW1lbnQsIGNhc2VEZWY6IENhc2VEZWYpOiBIVE1MQ2FudmFzRWxlbWVudCB7XG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSBjYXNlRGVmLnNwcml0ZUNyb3A7XG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIGMud2lkdGggPSB3O1xuICAgIGMuaGVpZ2h0ID0gaDtcbiAgICBjb25zdCBnID0gYy5nZXRDb250ZXh0KCcyZCcpITtcbiAgICBnLmRyYXdJbWFnZShpbWcsIHgsIHksIHcsIGgsIDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRGVzYXR1cmF0ZSBhbmQgdGludCB0byBkcmFiIG9saXZlLXNsYXRlIGdyYXlcbiAgICBjb25zdCBpbWdEYXRhID0gZy5nZXRJbWFnZURhdGEoMCwgMCwgdywgaCk7XG4gICAgY29uc3QgZCA9IGltZ0RhdGEuZGF0YTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGQubGVuZ3RoOyBpICs9IDQpIHtcbiAgICAgIGlmIChkW2kgKyAzXSA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBsdW0gPSAwLjI5OSAqIGRbaV0gKyAwLjU4NyAqIGRbaSArIDFdICsgMC4xMTQgKiBkW2kgKyAyXTtcbiAgICAgIC8vIENvbXByZXNzIGNvbnRyYXN0IHNsaWdodGx5IGZvciBtYXR0ZSAxOTUwcyBtdXNldW0gcGxhc3Rlci9saXphcmQgbG9va1xuICAgICAgY29uc3QgbSA9IE1hdGgubWluKDIyMCwgTWF0aC5tYXgoNDIsIGx1bSAqIDAuNzggKyA0MikpO1xuICAgICAgZFtpXSA9IE1hdGgucm91bmQobSAqIDAuOTIpO1xuICAgICAgZFtpICsgMV0gPSBNYXRoLnJvdW5kKG0gKiAwLjk2KTtcbiAgICAgIGRbaSArIDJdID0gTWF0aC5yb3VuZChtICogMC44OSk7XG4gICAgfVxuICAgIGcucHV0SW1hZ2VEYXRhKGltZ0RhdGEsIDAsIDApO1xuXG4gICAgLy8gT3ZlcmxheSBzdWJ0bGUgc2NhbHkgY3Jvc3NoYXRjaCBjbGlwcGVkIHRvIHNpbGhvdWV0dGVcbiAgICBnLmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdzb3VyY2UtYXRvcCc7XG4gICAgZy5zdHJva2VTdHlsZSA9ICdyZ2JhKDQyLCA0OCwgNDIsIDAuMjIpJztcbiAgICBnLmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjb25zdCBzdGVwID0gMTI7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBzeCA9IC1oOyBzeCA8IHcgKyBoOyBzeCArPSBzdGVwKSB7XG4gICAgICBnLm1vdmVUbyhzeCwgMCk7XG4gICAgICBnLmxpbmVUbyhzeCArIGggKiAwLjY1LCBoKTtcbiAgICAgIGcubW92ZVRvKHN4ICsgaCAqIDAuNjUsIDApO1xuICAgICAgZy5saW5lVG8oc3gsIGgpO1xuICAgIH1cbiAgICBnLnN0cm9rZSgpO1xuICAgIGcuZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ3NvdXJjZS1vdmVyJztcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMud2lkdGggPCA5MjAgfHwgdGhpcy5oZWlnaHQgPCA1MDA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGNvbXBhY3QgPyA1MiA6IDY2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBjb21wYWN0ID8gMTI0IDogMTU4O1xuICAgIGNvbnN0IHNpZGVQYWQgPSBjb21wYWN0ID8gMTIgOiAyNDtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gMTIgOiAyMjtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDMwMCwgdGhpcy53aWR0aCAtIHNpZGVQYWQgKiAyIC0gZ2FwKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIHRoaXMuaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3Qgc2xhYlcgPSBNYXRoLmZsb29yKGF2YWlsVyAqIDAuNDkpO1xuICAgIGNvbnN0IGVhc2VsVyA9IGF2YWlsVyAtIHNsYWJXO1xuXG4gICAgdGhpcy5zbGFiUmVjdCA9IHtcbiAgICAgIHg6IHNpZGVQYWQsXG4gICAgICB5OiB0b3BTYWZlLFxuICAgICAgdzogc2xhYlcsXG4gICAgICBoOiBhdmFpbEgsXG4gICAgfTtcbiAgICB0aGlzLmVhc2VsUmVjdCA9IHtcbiAgICAgIHg6IHNpZGVQYWQgKyBzbGFiVyArIGdhcCxcbiAgICAgIHk6IHRvcFNhZmUsXG4gICAgICB3OiBlYXNlbFcsXG4gICAgICBoOiBhdmFpbEgsXG4gICAgfTtcbiAgfVxuXG4gIHNwYXduWm9uZVBhcnRpY2xlcyh6b25lOiBab25lRGVmLCBraW5kOiAnYnJ1c2gnIHwgJ21peHVwJyB8ICdzcGFya2xlJywgb25FYXNlbDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VSZWN0ID0gb25FYXNlbCA/IHRoaXMuZWFzZWxSZWN0IDogdGhpcy5zbGFiUmVjdDtcbiAgICBjb25zdCBjeCA9IG9uRWFzZWxcbiAgICAgID8gYmFzZVJlY3QueCArIGJhc2VSZWN0LncgKiAoem9uZS5wb3J0cmFpdE1hc2tzWzBdPy5jeCA/PyAwLjUpXG4gICAgICA6IGJhc2VSZWN0LnggKyBiYXNlUmVjdC53ICogem9uZS5zbGFiWDtcbiAgICBjb25zdCBjeSA9IG9uRWFzZWxcbiAgICAgID8gYmFzZVJlY3QueSArIGJhc2VSZWN0LmggKiAoem9uZS5wb3J0cmFpdE1hc2tzWzBdPy5jeSA/PyAwLjUpXG4gICAgICA6IGJhc2VSZWN0LnkgKyBiYXNlUmVjdC5oICogem9uZS5zbGFiWTtcblxuICAgIGNvbnN0IHBhbGV0dGUgPVxuICAgICAga2luZCA9PT0gJ2JydXNoJ1xuICAgICAgICA/IFsnI2VhYjg1NCcsICcjZDk1ZDI0JywgJyMzOGJkZjgnLCAnIzJiN2E0YicsICcjZjZlZWQ5J11cbiAgICAgICAgOiBraW5kID09PSAnbWl4dXAnXG4gICAgICAgICAgPyBbJyNmZjNiOGQnLCAnI2EzZTYzNScsICcjZmFjYzE1JywgJyNmYjcxODUnXVxuICAgICAgICAgIDogWycjMjJkM2VlJywgJyNhNzhiZmEnLCAnI2YwYWJmYyddO1xuXG4gICAgY29uc3QgY291bnQgPSBraW5kID09PSAnc3BhcmtsZScgPyAxNCA6IDI0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDEzMDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAoa2luZCA9PT0gJ2JydXNoJyA/IDIwIDogMTApLFxuICAgICAgICBzaXplOiBraW5kID09PSAnYnJ1c2gnID8gNCArIE1hdGgucmFuZG9tKCkgKiA2IDogMyArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBraW5kLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIsIGNhc2VDb21wbGV0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgaWYgKHAua2luZCAhPT0gJ21vdGUnKSB7XG4gICAgICAgIHAudnggKj0gMC45NDtcbiAgICAgICAgcC52eSAqPSAwLjk0O1xuICAgICAgfVxuICAgICAgcC5hbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgfVxuXG4gICAgLy8gRmxvYXRpbmcganVuZ2xlIHN1bmxpZ2h0IG1vdGVzIG9uIGNvbXBsZXRlZCBlYXNlbFxuICAgIGlmIChjYXNlQ29tcGxldGUgJiYgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgNzAgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMTYpIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmVhc2VsUmVjdC54ICsgTWF0aC5yYW5kb20oKSAqIHRoaXMuZWFzZWxSZWN0LncsXG4gICAgICAgIHk6IHRoaXMuZWFzZWxSZWN0LnkgKyAzMCArIE1hdGgucmFuZG9tKCkgKiAodGhpcy5lYXNlbFJlY3QuaCAtIDQwKSxcbiAgICAgICAgdng6IDEwICsgTWF0aC5yYW5kb20oKSAqIDE4LFxuICAgICAgICB2eTogLTggLSBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPiAwLjQgPyAnI2ZkZTY4YScgOiAnI2JlZjI2NCcsXG4gICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICBraW5kOiAnbW90ZScsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBoaXRUZXN0Wm9uZShweDogbnVtYmVyLCBweTogbnVtYmVyKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgbGV0IGJlc3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBbaWQsIHBpbl0gb2YgT2JqZWN0LmVudHJpZXModGhpcy5waW5Db29yZHMpKSB7XG4gICAgICBjb25zdCBkeCA9IHB4IC0gcGluLng7XG4gICAgICBjb25zdCBkeSA9IHB5IC0gcGluLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgaGl0UiA9IE1hdGgubWF4KHBpbi5yICsgMTQsIDI4KTtcbiAgICAgIGlmIChkaXN0IDw9IGhpdFIgJiYgZGlzdCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZGlzdDtcbiAgICAgICAgYmVzdElkID0gaWQ7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0SWQ7XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyAxLiBXYXJtIFdhbG51dCBTdHVkaW8gRGVzayBCYWNrZHJvcFxuICAgIHRoaXMuZHJhd0Rlc2tCYWNrZHJvcChjdHgpO1xuXG4gICAgLy8gMi4gTGVmdCBTdGFnZTogRm9zc2lsIFNsYWIsIEFydGljdWxhdGVkIFNrZWxldG9uLCBVViBGbHVvcmVzY2VuY2UsIFBpbnMsIEluc2V0IExlbnNcbiAgICB0aGlzLmRyYXdGb3NzaWxTdGFnZShjdHgsIHN0YXRlKTtcblxuICAgIC8vIDMuIFJpZ2h0IFN0YWdlOiBQYWxlby1BcnRpc3QgUG9ydHJhaXQgRWFzZWxcbiAgICB0aGlzLmRyYXdQb3J0cmFpdEVhc2VsKGN0eCwgc3RhdGUpO1xuXG4gICAgLy8gNC4gUGFydGljbGVzXG4gICAgdGhpcy5kcmF3UGFydGljbGVzKGN0eCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGVza0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZGVza0ltZykge1xuICAgICAgLy8gQ292ZXItZml0IGRlc2sgaW1hZ2VcbiAgICAgIGNvbnN0IGl3ID0gdGhpcy5kZXNrSW1nLndpZHRoO1xuICAgICAgY29uc3QgaWggPSB0aGlzLmRlc2tJbWcuaGVpZ2h0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh0aGlzLndpZHRoIC8gaXcsIHRoaXMuaGVpZ2h0IC8gaWgpO1xuICAgICAgY29uc3QgZHcgPSBpdyAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSBpaCAqIHNjYWxlO1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmRlc2tJbWcsICh0aGlzLndpZHRoIC0gZHcpICogMC41LCAodGhpcy5oZWlnaHQgLSBkaCkgKiAwLjUsIGR3LCBkaCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzNiMjQxNic7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSB3YXJtIHN0dWRpbyB2aWduZXR0ZVxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQ1LFxuICAgICAgTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC4yLFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43MixcbiAgICApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjMyLCAxODUsIDAuMDYpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTgsIDEwLCA1LCAwLjQ4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGb3NzaWxTdGFnZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLnNsYWJSZWN0O1xuICAgIC8vIENvbXB1dGUgZml0dGVkIGxpbWVzdG9uZSBzbGFiIHJlY3QgcHJlc2VydmluZyBhc3BlY3QgcmF0aW9cbiAgICBjb25zdCBzbGFiQXNwZWN0ID0gU0xBQl9DUk9QLncgLyBTTEFCX0NST1AuaDtcbiAgICBsZXQgc3cgPSByLnc7XG4gICAgbGV0IHNoID0gc3cgLyBzbGFiQXNwZWN0O1xuICAgIGlmIChzaCA+IHIuaCkge1xuICAgICAgc2ggPSByLmg7XG4gICAgICBzdyA9IHNoICogc2xhYkFzcGVjdDtcbiAgICB9XG4gICAgY29uc3Qgc3ggPSByLnggKyAoci53IC0gc3cpICogMC41O1xuICAgIGNvbnN0IHN5ID0gci55ICsgKHIuaCAtIHNoKSAqIDAuNTtcbiAgICBjb25zdCBzbGFiQm94OiBSZWN0ID0geyB4OiBzeCwgeTogc3ksIHc6IHN3LCBoOiBzaCB9O1xuXG4gICAgLy8gRHJvcCBzaGFkb3cgdW5kZXIgbGltZXN0b25lIHNsYWJcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuNTgpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDIyO1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMTA7XG4gICAgaWYgKHRoaXMuc2xhYkltZykge1xuICAgICAgY3R4LmRyYXdJbWFnZShcbiAgICAgICAgdGhpcy5zbGFiSW1nLFxuICAgICAgICBTTEFCX0NST1AueCxcbiAgICAgICAgU0xBQl9DUk9QLnksXG4gICAgICAgIFNMQUJfQ1JPUC53LFxuICAgICAgICBTTEFCX0NST1AuaCxcbiAgICAgICAgc3gsXG4gICAgICAgIHN5LFxuICAgICAgICBzdyxcbiAgICAgICAgc2gsXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNkZWM0OTUnO1xuICAgICAgY3R4LmZpbGxSZWN0KHN4LCBzeSwgc3csIHNoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFNtYWxsIGJyYXNzIHNwZWNpbWVuIHRhZyBhdCB0b3AtbGVmdCBvZiBzbGFiXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCB0YWdUZXh0ID0gYFNMQUIgIyR7c3RhdGUuY2FzZURlZi5jYXNlTnVtYmVyfSBcdTAwQjcgJHtzdGF0ZS5jYXNlRGVmLnNob3J0TmFtZS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHRhZ1RleHQpLndpZHRoICsgMTg7XG4gICAgY29uc3QgdHggPSBzeCArIDE0O1xuICAgIGNvbnN0IHR5ID0gc3kgKyAxMjtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMzQsIDIxLCAxMywgMC44NiknO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgdHgsIHR5LCB0dywgMjIsIDYpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNjOTk3M2InO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y2ZWVkOSc7XG4gICAgY3R4LmZpbGxUZXh0KHRhZ1RleHQsIHR4ICsgOSwgdHkgKyAxNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEFydGljdWxhdGVkIG1pbmVyYWxpemVkIGRpbm9zYXVyIGZvc3NpbCBza2VsZXRvbiBvbiB0aGUgbGltZXN0b25lXG4gICAgdGhpcy5kcmF3Rm9zc2lsU2tlbGV0b24oY3R4LCBzbGFiQm94LCBzdGF0ZS5jYXNlRGVmLnNrZWxldG9uUG9zZSwgZmFsc2UpO1xuXG4gICAgLy8gVVYgTGFtcCBGbHVvcmVzY2VuY2UgTGF5ZXJcbiAgICBpZiAoc3RhdGUudXZPbikge1xuICAgICAgdGhpcy5kcmF3VXZPdmVybGF5KGN0eCwgc2xhYkJveCwgc3RhdGUpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSAmIGRyYXcgbnVtYmVyZWQgc2FtcGxlIHpvbmUgcGluc1xuICAgIHRoaXMucGluQ29vcmRzID0ge307XG4gICAgY29uc3QgcGluUiA9IHRoaXMud2lkdGggPCA5MjAgPyAxNCA6IDE2O1xuICAgIGZvciAoY29uc3Qgem9uZSBvZiBzdGF0ZS5jYXNlRGVmLnpvbmVzKSB7XG4gICAgICBjb25zdCBweCA9IHN4ICsgc3cgKiB6b25lLnNsYWJYO1xuICAgICAgY29uc3QgcHkgPSBzeSArIHNoICogem9uZS5zbGFiWTtcbiAgICAgIHRoaXMucGluQ29vcmRzW3pvbmUuaWRdID0geyB4OiBweCwgeTogcHksIHI6IHBpblIgfTtcbiAgICAgIGNvbnN0IHpTdGF0ZSA9IHN0YXRlLnpvbmVTdGF0ZXNbem9uZS5pZF07XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc3RhdGUuc2VsZWN0ZWRab25lSWQgPT09IHpvbmUuaWQ7XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSBzdGF0ZS5ob3ZlcmVkWm9uZUlkID09PSB6b25lLmlkO1xuICAgICAgdGhpcy5kcmF3Wm9uZVBpbihjdHgsIHB4LCBweSwgcGluUiwgem9uZSwgelN0YXRlLCBpc1NlbGVjdGVkLCBpc0hvdmVyZWQsIHN0YXRlLnV2T24sIHN0YXRlLnRpbWUpO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBUb29sIEluc2V0IFZpc3VhbHMgKE1pY3Jvc2NvcGUgTGVucyAvIFNwZWN0cm9zY29wZSBSZWFkb3V0IC8gUXVpbGwgQ2FsaXBlcilcbiAgICBpZiAoc3RhdGUuc2VsZWN0ZWRab25lSWQpIHtcbiAgICAgIGNvbnN0IHpvbmUgPSBzdGF0ZS5jYXNlRGVmLnpvbmVzLmZpbmQoKHopID0+IHouaWQgPT09IHN0YXRlLnNlbGVjdGVkWm9uZUlkKTtcbiAgICAgIGNvbnN0IHBpbiA9IHRoaXMucGluQ29vcmRzW3N0YXRlLnNlbGVjdGVkWm9uZUlkXTtcbiAgICAgIGlmICh6b25lICYmIHBpbikge1xuICAgICAgICBpZiAoc3RhdGUuYWN0aXZlVG9vbCA9PT0gJ21pY3Jvc2NvcGUnKSB7XG4gICAgICAgICAgdGhpcy5kcmF3TWljcm9zY29wZUluc2V0KGN0eCwgc2xhYkJveCwgcGluLCB6b25lLCBzdGF0ZS50aW1lKTtcbiAgICAgICAgfSBlbHNlIGlmIChzdGF0ZS5hY3RpdmVUb29sID09PSAnc3BlY3Ryb3Njb3BlJykge1xuICAgICAgICAgIHRoaXMuZHJhd1NwZWN0cm9zY29wZU92ZXJsYXkoY3R4LCBzbGFiQm94LCBwaW4sIHpvbmUsIHN0YXRlLnRpbWUsIHN0YXRlLnNwZWN0cm9BbmltKTtcbiAgICAgICAgfSBlbHNlIGlmIChzdGF0ZS5hY3RpdmVUb29sID09PSAncXVpbGwnKSB7XG4gICAgICAgICAgdGhpcy5kcmF3UXVpbGxDYWxpcGVyT3ZlcmxheShjdHgsIHNsYWJCb3gsIHBpbiwgem9uZSwgc3RhdGUudGltZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGb3NzaWxTa2VsZXRvbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBib3g6IFJlY3QsXG4gICAgcG9zZTogQ2FzZURlZlsnc2tlbGV0b25Qb3NlJ10sXG4gICAgaXNVdkdsb3c6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB4ID0gKG54OiBudW1iZXIpID0+IGJveC54ICsgYm94LncgKiBueDtcbiAgICBjb25zdCBweSA9IChueTogbnVtYmVyKSA9PiBib3gueSArIGJveC5oICogbnk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gICAgaWYgKGlzVXZHbG93KSB7XG4gICAgICAvLyBHbG93aW5nIGZsdW9yZXNjZW50IGZlYXRoZXIgaW1wcmVzc2lvbnMgJiBzb2Z0LXRpc3N1ZSBoYWxvcyBpbnZpc2libGUgdW5kZXIgbm9ybWFsIGxpZ2h0IVxuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyMyMmQzZWUnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcblxuICAgICAgaWYgKHBvc2UgPT09ICdzaW5vc2F1cm9wdGVyeXgnKSB7XG4gICAgICAgIC8vIEZsdW9yZXNjZW50IHJpbmdlZCB0YWlsIGhhbG9cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5OyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gaSAvIDg7XG4gICAgICAgICAgY29uc3QgdHggPSBweCgwLjE0ICsgdCAqIDAuMzApO1xuICAgICAgICAgIGNvbnN0IHR5ID0gcHkoMC40OSArIE1hdGguc2luKHQgKiAyLjUpICogMC4wMyk7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgJSAyID09PSAwID8gJ3JnYmEoMjUxLCAxNDYsIDYwLCAwLjU1KScgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNDUpJztcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmVsbGlwc2UodHgsIHR5LCBib3gudyAqIDAuMDIyLCBib3guaCAqIDAuMDU1LCAtMC4xLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgfVxuICAgICAgICAvLyBGYWNpYWwgYmFuZGl0IG1hc2sgVVYgY29udG91clxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzNCwgMjExLCAyMzgsIDAuOSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZShweCgwLjcyKSwgcHkoMC4zNyksIGJveC53ICogMC4wNTUsIGJveC5oICogMC4wMzgsIC0wLjE1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgLy8gRG9yc2FsIGZ1enogaGFsb1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjcsIDEzOSwgMjUwLCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxMDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHB4KDAuNDIpLCBweSgwLjQ3KSk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHB4KDAuNTgpLCBweSgwLjQyKSwgcHgoMC43NCksIHB5KDAuNDMpKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAvLyBGb3JlbGltYiBmdXp6XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC43OCknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHB4KDAuNjkpLCBweSgwLjU2KSk7XG4gICAgICAgIGN0eC5saW5lVG8ocHgoMC43NSksIHB5KDAuNjcpKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIGlmIChwb3NlID09PSAnbWljcm9yYXB0b3InKSB7XG4gICAgICAgIC8vIERpYW1vbmQgdGFpbCBmYW4gVVYgaW1wcmVzc2lvblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQyKSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHB4KDAuMTEpLCBweSgwLjQyKSk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHB4KDAuMjIpLCBweSgwLjMyKSwgcHgoMC4zNiksIHB5KDAuNDQpKTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8ocHgoMC4yMyksIHB5KDAuNTQpLCBweCgwLjExKSwgcHkoMC40MikpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIC8vIEZvcmVsaW1iICYgaGluZC1saW1iIGZsaWdodCBmZWF0aGVyIGZhbnNcbiAgICAgICAgY29uc3QgZHJhd0ZhbiA9IChveDogbnVtYmVyLCBveTogbnVtYmVyLCBhbmc6IG51bWJlciwgcmFkOiBudW1iZXIpID0+IHtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjksIDE0MCwgMjQ4LCAwLjg1KSc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgICAgICBmb3IgKGxldCBmID0gLTM7IGYgPD0gMzsgZisrKSB7XG4gICAgICAgICAgICBjb25zdCBhID0gYW5nICsgZiAqIDAuMTY7XG4gICAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgICBjdHgubW92ZVRvKG94LCBveSk7XG4gICAgICAgICAgICBjdHgubGluZVRvKG94ICsgTWF0aC5jb3MoYSkgKiByYWQsIG95ICsgTWF0aC5zaW4oYSkgKiByYWQpO1xuICAgICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgICAgZHJhd0ZhbihweCgwLjcwKSwgcHkoMC41NSksIDEuMDUsIGJveC53ICogMC4xMik7XG4gICAgICAgIGRyYXdGYW4ocHgoMC41MyksIHB5KDAuNTgpLCAxLjk1LCBib3gudyAqIDAuMTIpO1xuICAgICAgICAvLyBHbG93aW5nIGVtZXJhbGQgcXVpbGwga25vYiBkb3RzIGFsb25nIHVsbmFcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzRkMzk5JztcbiAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA1OyBrKyspIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhweCgwLjY4ICsgayAqIDAuMDE1KSwgcHkoMC41NSArIGsgKiAwLjAyMiksIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEFuY2hpb3JuaXM6IHNwaWt5IGdsb3dpbmcgY3Jlc3QgKyBzcGFuZ2xlZCB3aW5nIGJhcnMgKyB0YWlsIHBsdW1lc1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y0NzJiNic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IDY7IGMrKykge1xuICAgICAgICAgIGNvbnN0IGEgPSAtMi4yICsgYyAqIDAuMjI7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8ocHgoMC43NyksIHB5KDAuMzApKTtcbiAgICAgICAgICBjdHgubGluZVRvKHB4KDAuNzcpICsgTWF0aC5jb3MoYSkgKiBib3gudyAqIDAuMDYsIHB5KDAuMzApICsgTWF0aC5zaW4oYSkgKiBib3guaCAqIDAuMSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICAgIC8vIFdpbmcgZmVhdGhlciBiYXJzICsgcXVpbGwga25vYiBkb3RzXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgICAgZm9yIChsZXQgZiA9IDA7IGYgPCA3OyBmKyspIHtcbiAgICAgICAgICBjb25zdCBhID0gMC40NSArIGYgKiAwLjE0O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgubW92ZVRvKHB4KDAuNjQpLCBweSgwLjUxKSk7XG4gICAgICAgICAgY3R4LmxpbmVUbyhweCgwLjY0KSArIE1hdGguY29zKGEpICogYm94LncgKiAwLjE1LCBweSgwLjUxKSArIE1hdGguc2luKGEpICogYm94LmggKiAwLjE5KTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzRkMzk5JztcbiAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA1OyBrKyspIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhweCgwLjY0ICsgayAqIDAuMDIyKSwgcHkoMC41MSArIGsgKiAwLjAxNSksIDMuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gVGFpbCBwbHVtZSBvdXRsaW5lXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC44KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA5O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHgoMC40NSksIHB5KDAuNTcpKTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCgwLjE0KSwgcHkoMC43MikpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE5vcm1hbCBzdHVkaW8gbGlnaHQ6IE1pbmVyYWxpemVkIGRhcmstb2NocmUgZm9zc2lsaXplZCBza2VsZXRvbiBlbWJlZGRlZCBpbiBzYW5kc3RvbmVcbiAgICBjb25zdCBib25lU3Ryb2tlID0gJyM2ZDRjMzAnO1xuICAgIGNvbnN0IGJvbmVIaWdobGlnaHQgPSAnI2E0N2U1Nic7XG5cbiAgICBjb25zdCBkcmF3Qm9uZSA9ICh4MTogbnVtYmVyLCB5MTogbnVtYmVyLCB4MjogbnVtYmVyLCB5MjogbnVtYmVyLCB3OiBudW1iZXIpID0+IHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGJvbmVTdHJva2U7XG4gICAgICBjdHgubGluZVdpZHRoID0gdyArIDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgIGN0eC5saW5lVG8oeDIsIHkyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGJvbmVIaWdobGlnaHQ7XG4gICAgICBjdHgubGluZVdpZHRoID0gdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgIGN0eC5saW5lVG8oeDIsIHkyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9O1xuXG4gICAgLy8gVGFpbCBzcGluZVxuICAgIGNvbnN0IHRhaWxZID0gcG9zZSA9PT0gJ2FuY2hpb3JuaXMnID8gMC42OSA6IHBvc2UgPT09ICdtaWNyb3JhcHRvcicgPyAwLjQzIDogMC41MDtcbiAgICBjb25zdCBoaXBYID0gMC40OTtcbiAgICBjb25zdCBoaXBZID0gcG9zZSA9PT0gJ2FuY2hpb3JuaXMnID8gMC41NiA6IDAuNTM7XG4gICAgY29uc3Qgc2hvdWxkZXJYID0gMC42NjtcbiAgICBjb25zdCBzaG91bGRlclkgPSBwb3NlID09PSAnYW5jaGlvcm5pcycgPyAwLjQ5IDogMC40OTtcbiAgICBjb25zdCBoZWFkWCA9IDAuNzI7XG4gICAgY29uc3QgaGVhZFkgPSBwb3NlID09PSAnYW5jaGlvcm5pcycgPyAwLjM1IDogMC4zNztcblxuICAgIC8vIFZlcnRlYnJhbCBjb2x1bW4gKHRhaWwgLT4gaGlwIC0+IHNob3VsZGVyIC0+IG5lY2sgLT4gc2t1bGwpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYm9uZVN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhweCgwLjE0KSwgcHkodGFpbFkpKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhweCgwLjMyKSwgcHkoKHRhaWxZICsgaGlwWSkgKiAwLjUgKyAwLjAyKSwgcHgoaGlwWCksIHB5KGhpcFkpKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhweCgwLjU4KSwgcHkoaGlwWSAtIDAuMDQpLCBweChzaG91bGRlclgpLCBweShzaG91bGRlclkpKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhweCgwLjczKSwgcHkoMC40MiksIHB4KGhlYWRYIC0gMC4wMiksIHB5KGhlYWRZICsgMC4wMSkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNtYWxsIHZlcnRlYnJhZSBub3RjaGVzXG4gICAgY3R4LmZpbGxTdHlsZSA9IGJvbmVIaWdobGlnaHQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyAxNDtcbiAgICAgIGNvbnN0IHZ4ID0gcHgoMC4xNSArIHQgKiAoc2hvdWxkZXJYIC0gMC4xNSkpO1xuICAgICAgY29uc3QgdnkgPSBweSh0YWlsWSArIChzaG91bGRlclkgLSB0YWlsWSkgKiB0ICsgTWF0aC5zaW4odCAqIE1hdGguUEkpICogMC4wMik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHZ4LCB2eSwgMi40LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFJpYmNhZ2VcbiAgICBmb3IgKGxldCByID0gMDsgciA8IDY7IHIrKykge1xuICAgICAgY29uc3QgcnggPSBweCgwLjUyICsgciAqIDAuMDI0KTtcbiAgICAgIGNvbnN0IHJ5ID0gcHkoMC41MSAtIHIgKiAwLjAwNCk7XG4gICAgICBkcmF3Qm9uZShyeCwgcnksIHJ4IC0gNCwgcnkgKyBib3guaCAqIDAuMDk1LCAyLjIpO1xuICAgIH1cblxuICAgIC8vIFBlbHZpc1xuICAgIGRyYXdCb25lKHB4KGhpcFggLSAwLjAzKSwgcHkoaGlwWSksIHB4KGhpcFggKyAwLjAzKSwgcHkoaGlwWSArIDAuMDMpLCA0LjUpO1xuXG4gICAgLy8gSGluZCBsZWdzXG4gICAgZHJhd0JvbmUocHgoaGlwWCksIHB5KGhpcFkgKyAwLjAxKSwgcHgoaGlwWCArIDAuMDQpLCBweShoaXBZICsgMC4xNCksIDQpO1xuICAgIGRyYXdCb25lKHB4KGhpcFggKyAwLjA0KSwgcHkoaGlwWSArIDAuMTQpLCBweChoaXBYICsgMC4wMSksIHB5KGhpcFkgKyAwLjI0KSwgMyk7XG4gICAgZHJhd0JvbmUocHgoaGlwWCArIDAuMDEpLCBweShoaXBZICsgMC4yNCksIHB4KGhpcFggKyAwLjA2KSwgcHkoaGlwWSArIDAuMjYpLCAyLjIpO1xuXG4gICAgZHJhd0JvbmUocHgoaGlwWCArIDAuMDMpLCBweShoaXBZICsgMC4wMiksIHB4KGhpcFggKyAwLjA4KSwgcHkoaGlwWSArIDAuMTMpLCAzLjYpO1xuICAgIGRyYXdCb25lKHB4KGhpcFggKyAwLjA4KSwgcHkoaGlwWSArIDAuMTMpLCBweChoaXBYICsgMC4wNiksIHB5KGhpcFkgKyAwLjIzKSwgMi44KTtcblxuICAgIC8vIEZvcmVsaW1icyAvIFdpbmcgYm9uZXNcbiAgICBjb25zdCBhcm1MZW4gPSBwb3NlID09PSAnc2lub3NhdXJvcHRlcnl4JyA/IDAuMDggOiAwLjE0O1xuICAgIGRyYXdCb25lKHB4KHNob3VsZGVyWCksIHB5KHNob3VsZGVyWSArIDAuMDIpLCBweChzaG91bGRlclggKyAwLjA1KSwgcHkoc2hvdWxkZXJZICsgMC4wOSksIDMuMik7XG4gICAgZHJhd0JvbmUoXG4gICAgICBweChzaG91bGRlclggKyAwLjA1KSxcbiAgICAgIHB5KHNob3VsZGVyWSArIDAuMDkpLFxuICAgICAgcHgoc2hvdWxkZXJYICsgMC4wNSArIGFybUxlbiAqIDAuNTUpLFxuICAgICAgcHkoc2hvdWxkZXJZICsgMC4wOSArIGFybUxlbiAqIDAuNjUpLFxuICAgICAgMi42LFxuICAgICk7XG5cbiAgICAvLyBTa3VsbCB3aXRoIG9yYml0ICYgamF3XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJvbmVIaWdobGlnaHQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYm9uZVN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShweChoZWFkWCksIHB5KGhlYWRZKSwgYm94LncgKiAwLjA0OCwgYm94LmggKiAwLjAzMiwgMC4wOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIEV5ZSBzb2NrZXRcbiAgICBjdHguZmlsbFN0eWxlID0gJyM1YTNkMjQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHB4KGhlYWRYICsgMC4wMDgpLCBweShoZWFkWSAtIDAuMDA0KSwgYm94LncgKiAwLjAxMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VXZPdmVybGF5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzbGFiQm94OiBSZWN0LCBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBDbGlwIHRvIHNsYWIgYm91bmRzXG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBzbGFiQm94LnggKyA2LCBzbGFiQm94LnkgKyA2LCBzbGFiQm94LncgLSAxMiwgc2xhYkJveC5oIC0gMTIsIDE0KTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gRGVlcCBpbmRpZ28gVVYgYW1iaWVudCBkYXJrZW5pbmdcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjAsIDEwLCA0OCwgMC42NiknO1xuICAgIGN0eC5maWxsUmVjdChzbGFiQm94LngsIHNsYWJCb3gueSwgc2xhYkJveC53LCBzbGFiQm94LmgpO1xuXG4gICAgLy8gRGV0ZXJtaW5lIHNwb3RsaWdodCBjZW50ZXIgKGZvbGxvd3MgcG9pbnRlciBpbnNpZGUgc2xhYiwgb3Igc2VsZWN0ZWQgcGluIC8gc2xhYiBjZW50ZXIpXG4gICAgbGV0IHNwb3RYID0gc2xhYkJveC54ICsgc2xhYkJveC53ICogMC41O1xuICAgIGxldCBzcG90WSA9IHNsYWJCb3gueSArIHNsYWJCb3guaCAqIDAuNTtcbiAgICBjb25zdCBwb2ludGVySW5TbGFiID1cbiAgICAgIHN0YXRlLnBvaW50ZXJYID49IHNsYWJCb3gueCAmJlxuICAgICAgc3RhdGUucG9pbnRlclggPD0gc2xhYkJveC54ICsgc2xhYkJveC53ICYmXG4gICAgICBzdGF0ZS5wb2ludGVyWSA+PSBzbGFiQm94LnkgJiZcbiAgICAgIHN0YXRlLnBvaW50ZXJZIDw9IHNsYWJCb3gueSArIHNsYWJCb3guaDtcbiAgICBpZiAocG9pbnRlckluU2xhYikge1xuICAgICAgc3BvdFggPSBzdGF0ZS5wb2ludGVyWDtcbiAgICAgIHNwb3RZID0gc3RhdGUucG9pbnRlclk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zZWxlY3RlZFpvbmVJZCAmJiB0aGlzLnBpbkNvb3Jkc1tzdGF0ZS5zZWxlY3RlZFpvbmVJZF0pIHtcbiAgICAgIHNwb3RYID0gdGhpcy5waW5Db29yZHNbc3RhdGUuc2VsZWN0ZWRab25lSWRdLng7XG4gICAgICBzcG90WSA9IHRoaXMucGluQ29vcmRzW3N0YXRlLnNlbGVjdGVkWm9uZUlkXS55O1xuICAgIH1cblxuICAgIGNvbnN0IHNwb3RSID0gTWF0aC5tYXgoMTI1LCBzbGFiQm94LncgKiAwLjM0KTtcblxuICAgIC8vIERyYXcgZ2xvd2luZyBmbHVvcmVzY2VudCBmZWF0aGVyIGNvbnRvdXJzIGFjcm9zcyB0aGUgc2xhYiAoYnJpZ2h0ZXIgaW5zaWRlIFVWIGJlYW0pXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQyO1xuICAgIHRoaXMuZHJhd0Zvc3NpbFNrZWxldG9uKGN0eCwgc2xhYkJveCwgc3RhdGUuY2FzZURlZi5za2VsZXRvblBvc2UsIHRydWUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBCcmlnaHRlciBmb2N1c2VkIFVWIGJlYW0gY2xpcFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3BvdFgsIHNwb3RZLCBzcG90UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBjb25zdCBiZWFtR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzcG90WCwgc3BvdFksIDEwLCBzcG90WCwgc3BvdFksIHNwb3RSKTtcbiAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTM5LCA5MiwgMjQ2LCAwLjI4KScpO1xuICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLjY1LCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTQpJyk7XG4gICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDMwLCAxNCwgNzAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJlYW1HcmFkO1xuICAgIGN0eC5maWxsUmVjdChzbGFiQm94LngsIHNsYWJCb3gueSwgc2xhYkJveC53LCBzbGFiQm94LmgpO1xuXG4gICAgdGhpcy5kcmF3Rm9zc2lsU2tlbGV0b24oY3R4LCBzbGFiQm94LCBzdGF0ZS5jYXNlRGVmLnNrZWxldG9uUG9zZSwgdHJ1ZSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFN1YnRsZSBVViBiZWFtIHJpbSByaW5nXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTY3LCAxMzksIDI1MCwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs2LCA2XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3BvdFgsIHNwb3RZLCBzcG90UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdab25lUGluKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHpvbmU6IFpvbmVEZWYsXG4gICAgelN0YXRlOiBab25lUnVudGltZVN0YXRlLFxuICAgIGlzU2VsZWN0ZWQ6IGJvb2xlYW4sXG4gICAgaXNIb3ZlcmVkOiBib29sZWFuLFxuICAgIHV2T246IGJvb2xlYW4sXG4gICAgdGltZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRpbWUgKiA0ICsgem9uZS5pbmRleCkgKiAwLjA4O1xuXG4gICAgLy8gT3V0ZXIgaGFsbyByaW5nXG4gICAgaWYgKGlzU2VsZWN0ZWQgfHwgaXNIb3ZlcmVkIHx8IHpTdGF0ZS5zdGF0dXMgPT09ICdtaXh1cCcpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgKHIgKyA3KSAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICB6U3RhdGUuc3RhdHVzID09PSAnbWl4dXAnXG4gICAgICAgICAgPyAnI2ZmNWEzNidcbiAgICAgICAgICA6IGlzU2VsZWN0ZWRcbiAgICAgICAgICAgID8gJyNlYWI4NTQnXG4gICAgICAgICAgICA6IHV2T25cbiAgICAgICAgICAgICAgPyAnIzM4YmRmOCdcbiAgICAgICAgICAgICAgOiAncmdiYSgyNTUsIDI0MywgMTk5LCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZCA/IDMgOiAyO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEJyYXNzIC8gc3RhdHVzIG1lZGFsbGlvblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBpZiAoelN0YXRlLnN0YXR1cyA9PT0gJ3ZlcmlmaWVkJykge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMmI3YTRiJztcbiAgICB9IGVsc2UgaWYgKHpTdGF0ZS5zdGF0dXMgPT09ICdtaXh1cCcpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2M4NGIzMSc7XG4gICAgfSBlbHNlIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlYWI4NTQnO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdXZPbiA/ICcjM2IxZTdhJyA6ICcjMzMyMDEzJztcbiAgICB9XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICB6U3RhdGUuc3RhdHVzID09PSAndmVyaWZpZWQnXG4gICAgICAgID8gJyNhN2YzZDAnXG4gICAgICAgIDogelN0YXRlLnN0YXR1cyA9PT0gJ21peHVwJ1xuICAgICAgICAgID8gJyNmZGUwNDcnXG4gICAgICAgICAgOiB1dk9uXG4gICAgICAgICAgICA/ICcjMzhiZGY4J1xuICAgICAgICAgICAgOiAnI2VhYjg1NCc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3ltYm9sIGluc2lkZSBwaW5cbiAgICBjdHguZmlsbFN0eWxlID0gaXNTZWxlY3RlZCAmJiB6U3RhdGUuc3RhdHVzID09PSAndW5zY2FubmVkJyA/ICcjMWMxMjA5JyA6ICcjZmZmOWViJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKHIgKiAwLjkpfXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGNvbnN0IGdseXBoID1cbiAgICAgIHpTdGF0ZS5zdGF0dXMgPT09ICd2ZXJpZmllZCcgPyAnXHUyNzEzJyA6IHpTdGF0ZS5zdGF0dXMgPT09ICdtaXh1cCcgPyAnIScgOiBTdHJpbmcoem9uZS5pbmRleCk7XG4gICAgY3R4LmZpbGxUZXh0KGdseXBoLCB4LCB5ICsgMC41KTtcblxuICAgIC8vIENvbXBhY3QgbGFiZWwgcGlsbCBiZWxvdyBwaW4gd2hlbiBzZWxlY3RlZCBvciBob3ZlcmVkXG4gICAgaWYgKGlzU2VsZWN0ZWQgfHwgaXNIb3ZlcmVkKSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCBsYWJlbCA9IHpTdGF0ZS5zdGF0dXMgPT09ICdtaXh1cCcgPyBgJHt6b25lLm5hbWV9IFx1MDBCNyBNSVhVUGAgOiB6b25lLm5hbWU7XG4gICAgICBjb25zdCBsdyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGggKyAxNDtcbiAgICAgIGNvbnN0IGx4ID0geCAtIGx3ICogMC41O1xuICAgICAgY29uc3QgbHkgPSB5ICsgciArIDc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjgsIDE3LCAxMCwgMC45KSc7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGx4LCBseSwgbHcsIDIwLCA2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB6U3RhdGUuc3RhdHVzID09PSAnbWl4dXAnID8gJyNmYjcxODUnIDogJyNlYWI4NTQnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNmVlZDknO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCB4LCBseSArIDEwLjUpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNaWNyb3Njb3BlSW5zZXQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2xhYkJveDogUmVjdCxcbiAgICBwaW46IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlciB9LFxuICAgIHpvbmU6IFpvbmVEZWYsXG4gICAgdGltZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsZW5zUiA9IE1hdGgubWluKDU0LCBNYXRoLm1heCg0MCwgc2xhYkJveC53ICogMC4xMTUpKTtcbiAgICAvLyBEb2NrIGNsZWFubHkgaW4gYm90dG9tLWxlZnQgZnJlZSBjb3JuZXIgKG9yIGJvdHRvbS1yaWdodCBpZiBwaW4gaXMgaW4gYm90dG9tLWxlZnQpXG4gICAgY29uc3QgcGluSW5Cb3R0b21MZWZ0ID1cbiAgICAgIHBpbi54IDwgc2xhYkJveC54ICsgc2xhYkJveC53ICogMC40NSAmJiBwaW4ueSA+IHNsYWJCb3gueSArIHNsYWJCb3guaCAqIDAuNTI7XG4gICAgY29uc3QgbHggPSBwaW5JbkJvdHRvbUxlZnRcbiAgICAgID8gc2xhYkJveC54ICsgc2xhYkJveC53IC0gbGVuc1IgLSAxOFxuICAgICAgOiBzbGFiQm94LnggKyBsZW5zUiArIDE4O1xuICAgIGNvbnN0IGx5ID0gc2xhYkJveC55ICsgc2xhYkJveC5oIC0gbGVuc1IgLSAyODtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gTGVhZGVyIGxpbmUgZnJvbSBwaW4gdG8gYnJhc3MgZXllcGllY2VcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2VhYjg1NCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGluLngsIHBpbi55KTtcbiAgICBjdHgubGluZVRvKGx4LCBseSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBEcm9wIHNoYWRvdyBiZWhpbmQgZXllcGllY2VcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLCAwLCAwLCAwLjU1KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhseCwgbHksIGxlbnNSICsgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVjM2MxNCc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBDaXJjdWxhciBtaWNyb3Njb3BlIGZpZWxkIGNsaXBcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGx4LCBseSwgbGVuc1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gTWljcm9zY29wZSBiYWNrbGl0IHBhcmNobWVudC1hbWJlciBvciBkYXJrIFNFTSBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQobHgsIGx5LCA0LCBseCwgbHksIGxlbnNSKTtcbiAgICBpZiAoem9uZS5tZWxhbm9zb21lID09PSAnaXJpZGVzY2VudCcpIHtcbiAgICAgIGJnLmFkZENvbG9yU3RvcCgwLCAnIzE4MjQzZCcpO1xuICAgICAgYmcuYWRkQ29sb3JTdG9wKDEsICcjMGMxMjIyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJnLmFkZENvbG9yU3RvcCgwLCAnI2Y0ZThjZScpO1xuICAgICAgYmcuYWRkQ29sb3JTdG9wKDEsICcjZDJiYzkyJyk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSBiZztcbiAgICBjdHguZmlsbFJlY3QobHggLSBsZW5zUiwgbHkgLSBsZW5zUiwgbGVuc1IgKiAyLCBsZW5zUiAqIDIpO1xuXG4gICAgLy8gRHJhdyBtZWxhbm9zb21lIHNoYXBlcyBkZXRlcm1pbmlzdGljYWxseVxuICAgIHRoaXMuZHJhd01lbGFub3NvbWVzKGN0eCwgbHgsIGx5LCBsZW5zUiwgem9uZS5tZWxhbm9zb21lLCB0aW1lKTtcblxuICAgIC8vIFN1YnRsZSBvcHRpY2FsIHJldGljbGUgY3Jvc3NoYWlyc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICB6b25lLm1lbGFub3NvbWUgPT09ICdpcmlkZXNjZW50JyA/ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjUpJyA6ICdyZ2JhKDYwLCA0MCwgMjAsIDAuMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGx4IC0gbGVuc1IsIGx5KTtcbiAgICBjdHgubGluZVRvKGx4ICsgbGVuc1IsIGx5KTtcbiAgICBjdHgubW92ZVRvKGx4LCBseSAtIGxlbnNSKTtcbiAgICBjdHgubGluZVRvKGx4LCBseSArIGxlbnNSKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBHbGFzcyBoaWdobGlnaHQgYXJjXG4gICAgY29uc3QgZ2xhc3MgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQobHggLSBsZW5zUiwgbHkgLSBsZW5zUiwgbHggKyBsZW5zUiwgbHkgKyBsZW5zUik7XG4gICAgZ2xhc3MuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDAuMjgpJyk7XG4gICAgZ2xhc3MuYWRkQ29sb3JTdG9wKDAuNCwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICBnbGFzcy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMC4xOCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xhc3M7XG4gICAgY3R4LmZpbGxSZWN0KGx4IC0gbGVuc1IsIGx5IC0gbGVuc1IsIGxlbnNSICogMiwgbGVuc1IgKiAyKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBPcm5hdGUgZG91YmxlIGJyYXNzIGJlemVsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlYWI4NTQnO1xuICAgIGN0eC5saW5lV2lkdGggPSA1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGx4LCBseSwgbGVuc1IgKyAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjN2Q1NzFkJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGx4LCBseSwgbGVuc1IgKyA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTWFnbmlmaWNhdGlvbiBjYXB0aW9uIHBsYXRlIGJlbG93IGxlbnNcbiAgICBjb25zdCBjYXAgPVxuICAgICAgem9uZS5tZWxhbm9zb21lID09PSAnZXVtZWxhbm9zb21lJ1xuICAgICAgICA/ICcxMCwwMDBcdTAwRDcgXHUwMEI3IFNBVVNBR0UgUk9EUydcbiAgICAgICAgOiB6b25lLm1lbGFub3NvbWUgPT09ICdwaGFlb21lbGFub3NvbWUnXG4gICAgICAgICAgPyAnMTAsMDAwXHUwMEQ3IFx1MDBCNyBTUEhFUklDQUwnXG4gICAgICAgICAgOiB6b25lLm1lbGFub3NvbWUgPT09ICdiYW5kZWRfbWl4J1xuICAgICAgICAgICAgPyAnMTAsMDAwXHUwMEQ3IFx1MDBCNyBCQU5ERUQgU1BIRVJFUydcbiAgICAgICAgICAgIDogem9uZS5tZWxhbm9zb21lID09PSAnaXJpZGVzY2VudCdcbiAgICAgICAgICAgICAgPyAnMTAsMDAwXHUwMEQ3IFx1MDBCNyBGTEFUIFBMQVRFTEVUUydcbiAgICAgICAgICAgICAgOiAnMTAsMDAwXHUwMEQ3IFx1MDBCNyBCQVJSRUQgQiZXJztcbiAgICBjdHguZm9udCA9ICc3MDAgOS41cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IGN3ID0gY3R4Lm1lYXN1cmVUZXh0KGNhcCkud2lkdGggKyAxMjtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjgsIDE3LCAxMCwgMC45MiknO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgbHggLSBjdyAqIDAuNSwgbHkgKyBsZW5zUiArIDYsIGN3LCAxOCwgNSk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2VhYjg1NCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y2ZWVkOSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoY2FwLCBseCwgbHkgKyBsZW5zUiArIDE1KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNZWxhbm9zb21lcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHR5cGU6IE1lbGFub3NvbWVUeXBlLFxuICAgIHRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSB0eXBlID09PSAnaXJpZGVzY2VudCcgPyAyMCA6IDI2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgLy8gRGV0ZXJtaW5pc3RpYyBwaHlsbG90YXhpcy1saWtlIHNwcmVhZFxuICAgICAgY29uc3QgYW5nID0gaSAqIDIuMzk5OTY7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KChpICsgMC41KSAvIGNvdW50KSAqIChyICogMC44KTtcbiAgICAgIGNvbnN0IGRyaWZ0WCA9IE1hdGguc2luKHRpbWUgKiAxLjQgKyBpKSAqIDEuNDtcbiAgICAgIGNvbnN0IGRyaWZ0WSA9IE1hdGguY29zKHRpbWUgKiAxLjIgKyBpICogMS4zKSAqIDEuNDtcbiAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKGFuZykgKiBkaXN0ICsgZHJpZnRYO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqIGRpc3QgKyBkcmlmdFk7XG5cbiAgICAgIGlmICh0eXBlID09PSAnZXVtZWxhbm9zb21lJykge1xuICAgICAgICAvLyBTYXVzYWdlLXNoYXBlZCBlbG9uZ2F0ZWQgZGFyayByb2RzXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gICAgICAgIGN0eC5yb3RhdGUoYW5nICogMC42KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgJSAzID09PSAwID8gJyMxYjE0MTAnIDogJyMzNjIzMTknO1xuICAgICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC05LCAtMy4yLCAxOCwgNi40LCAzLjIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LDI1NSwyNTUsMC4xNiknO1xuICAgICAgICBjdHguZmlsbFJlY3QoLTUsIC0xLjYsIDEwLCAxLjQpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlID09PSAncGhhZW9tZWxhbm9zb21lJykge1xuICAgICAgICAvLyBTcGhlcmljYWwgcnVzdC1naW5nZXIgZ2xvYnVsZXNcbiAgICAgICAgY29uc3QgcmFkID0gNS41ICsgKGkgJSAzKSAqIDEuMTtcbiAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh4IC0gMS41LCB5IC0gMS41LCAxLCB4LCB5LCByYWQpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgwLCAnI2Y1OWUwYicpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgwLjU1LCAnI2M4NTAxYycpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgxLCAnIzdjMmQxMicpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHgsIHksIHJhZCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlID09PSAnYmFuZGVkX21peCcpIHtcbiAgICAgICAgLy8gQWx0ZXJuYXRpbmcgdmVydGljYWwgYmFuZHMgb2YgZ2luZ2VyIHNwaGVyZXMgYW5kIHBhbGUgdW5waWdtZW50ZWQgY3JlYW0gem9uZXNcbiAgICAgICAgY29uc3QgYmFuZCA9IE1hdGguZmxvb3IoKHggLSAoY3ggLSByKSkgLyAociAqIDAuNDUpKSAlIDI7XG4gICAgICAgIGlmIChiYW5kID09PSAwKSB7XG4gICAgICAgICAgY29uc3QgcmFkID0gNS40O1xuICAgICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoeCAtIDEuMiwgeSAtIDEuMiwgMSwgeCwgeSwgcmFkKTtcbiAgICAgICAgICBnLmFkZENvbG9yU3RvcCgwLCAnI2ZiOTIzYycpO1xuICAgICAgICAgIGcuYWRkQ29sb3JTdG9wKDAuNiwgJyNjODRmMWInKTtcbiAgICAgICAgICBnLmFkZENvbG9yU3RvcCgxLCAnIzdjMmQxMicpO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKHgsIHksIHJhZCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAxMDQsIDcwLCAwLjQ1KSc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyh4LCB5LCA0LjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ2lyaWRlc2NlbnQnKSB7XG4gICAgICAgIC8vIE5lYXRseSBzdGFja2VkIGZsYXQgaXJpZGVzY2VudCBwbGF0ZWxldHMgd2l0aCBzaGlmdGluZyBibHVlLXRlYWwtdmlvbGV0IHNoZWVuXG4gICAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaSAvIDQpO1xuICAgICAgICBjb25zdCBjb2wgPSBpICUgNDtcbiAgICAgICAgY29uc3QgcHggPSBjeCAtIHIgKiAwLjUyICsgY29sICogKHIgKiAwLjM0KSArIChyb3cgJSAyKSAqIDYgKyBkcmlmdFggKiAwLjQ7XG4gICAgICAgIGNvbnN0IHB5ID0gY3kgLSByICogMC41MiArIHJvdyAqIChyICogMC4yNSkgKyBkcmlmdFkgKiAwLjQ7XG4gICAgICAgIGNvbnN0IGh1ZSA9IDIwNSArIE1hdGguc2luKHRpbWUgKiAyLjUgKyBjb2wgKyByb3cpICogMzg7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC50cmFuc2xhdGUocHgsIHB5KTtcbiAgICAgICAgY3R4LnJvdGF0ZSgtMC4xOCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgaHNsKCR7aHVlfSwgODIlLCA1MiUpYDtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlMGYyZmUnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtMTIsIC0zLjUsIDI0LCA3LCAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU3BhbmdsZWQgYmxhY2sgJiB3aGl0ZSBiYXJyZWQgZmVhdGhlcnNcbiAgICAgICAgY29uc3Qgc3RyaXBlID0gTWF0aC5mbG9vcigoeSAtIChjeSAtIHIpKSAvIChyICogMC4zOCkpICUgMjtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZSh4LCB5KTtcbiAgICAgICAgY3R4LnJvdGF0ZSgwLjI1KTtcbiAgICAgICAgaWYgKHN0cmlwZSA9PT0gMCkge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzE4MWQyNic7XG4gICAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtOSwgLTMsIDE4LCA2LCAzKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM5NGEzYjgnO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgLTgsIC0yLjgsIDE2LCA1LjYsIDIuOCk7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcGVjdHJvc2NvcGVPdmVybGF5KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNsYWJCb3g6IFJlY3QsXG4gICAgcGluOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXIgfSxcbiAgICB6b25lOiBab25lRGVmLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBzY2FuQW5pbTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwdyA9IE1hdGgubWluKDIwMCwgc2xhYkJveC53ICogMC40Nik7XG4gICAgY29uc3QgcGggPSA5ODtcbiAgICBjb25zdCBwbGFjZVJpZ2h0ID0gcGluLnggPCBzbGFiQm94LnggKyBzbGFiQm94LncgKiAwLjU7XG4gICAgY29uc3QgcHggPSBwbGFjZVJpZ2h0XG4gICAgICA/IE1hdGgubWluKHNsYWJCb3gueCArIHNsYWJCb3gudyAtIHB3IC0gMTIsIHBpbi54ICsgMzYpXG4gICAgICA6IE1hdGgubWF4KHNsYWJCb3gueCArIDEyLCBwaW4ueCAtIHB3IC0gMzYpO1xuICAgIGNvbnN0IHB5ID0gTWF0aC5tYXgoc2xhYkJveC55ICsgMzgsIE1hdGgubWluKHNsYWJCb3gueSArIHNsYWJCb3guaCAtIHBoIC0gMTIsIHBpbi55IC0gcGggKiAwLjUpKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gTGFzZXIgc2NhbiBwdWxzZSByaW5nIG9uIHRoZSB6b25lIHBpblxuICAgIGNvbnN0IHJpbmdSID0gcGluLnIgKyA2ICsgKCh0aW1lICogMzIpICUgMjQpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHpvbmUucGVha05tID4gMCA/ICdyZ2JhKDU2LCAxODksIDI0OCwgMC43KScgOiAncmdiYSgyMzQsIDE4NCwgODQsIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwaW4ueCwgcGluLnksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQnJhc3MtZnJhbWVkIFNwZWN0cm9zY29wZSBNb25pdG9yXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4LCAyMiwgMzIsIDAuOTQpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHB4LCBweSwgcHcsIHBoLCA5KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZWFiODU0JztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNlYWI4NTQnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoYFNQRUNUUk8gXHUwMEI3ICR7em9uZS5zcGVjdHJvTGFiZWx9YCwgcHggKyAxMCwgcHkgKyAxNyk7XG5cbiAgICAvLyBTcGVjdHJ1bSBwbG90IGFyZWFcbiAgICBjb25zdCBneCA9IHB4ICsgMTA7XG4gICAgY29uc3QgZ3kgPSBweSArIDI0O1xuICAgIGNvbnN0IGd3ID0gcHcgLSAyMDtcbiAgICBjb25zdCBnaCA9IDQ4O1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBkMTExYSc7XG4gICAgY3R4LmZpbGxSZWN0KGd4LCBneSwgZ3csIGdoKTtcblxuICAgIC8vIFJhaW5ib3cgd2F2ZWxlbmd0aCBiYXIgYXQgYm90dG9tIG9mIGdyYXBoXG4gICAgY29uc3QgYmFyR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChneCwgMCwgZ3ggKyBndywgMCk7XG4gICAgYmFyR3JhZC5hZGRDb2xvclN0b3AoMCwgJyM3YzNhZWQnKTtcbiAgICBiYXJHcmFkLmFkZENvbG9yU3RvcCgwLjI1LCAnIzI1NjNlYicpO1xuICAgIGJhckdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsICcjMTBiOTgxJyk7XG4gICAgYmFyR3JhZC5hZGRDb2xvclN0b3AoMC42OCwgJyNlYWIzMDgnKTtcbiAgICBiYXJHcmFkLmFkZENvbG9yU3RvcCgxLCAnI2VmNDQ0NCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYXJHcmFkO1xuICAgIGN0eC5maWxsUmVjdChneCwgZ3kgKyBnaCAtIDUsIGd3LCA1KTtcblxuICAgIC8vIFNwZWN0cmFsIHJlZmxlY3RhbmNlIGN1cnZlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHN0ZXBzID0gNDA7XG4gICAgY29uc3Qgc3dlZXBSYXRpbyA9IE1hdGgubWluKDEsIHNjYW5BbmltICogMS40KTtcbiAgICBjb25zdCBtYXhJID0gTWF0aC5tYXgoMiwgTWF0aC5mbG9vcihzdGVwcyAqIHN3ZWVwUmF0aW8pKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBtYXhJOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBubSA9IDM4MCArIHQgKiAzMjA7XG4gICAgICBsZXQgdmFsID0gMC4xOCArIE1hdGguc2luKHQgKiA3KSAqIDAuMDM7XG4gICAgICBpZiAoem9uZS5wZWFrTm0gPiAwKSB7XG4gICAgICAgIC8vIFNoYXJwIHN0cnVjdHVyYWwgaXJpZGVzY2VuY2UgR2F1c3NpYW4gcGVha1xuICAgICAgICBjb25zdCBkID0gKG5tIC0gem9uZS5wZWFrTm0pIC8gMjY7XG4gICAgICAgIHZhbCArPSBNYXRoLmV4cCgtZCAqIGQpICogMC43MjtcbiAgICAgIH0gZWxzZSBpZiAoem9uZS5tZWxhbm9zb21lID09PSAncGhhZW9tZWxhbm9zb21lJyB8fCB6b25lLm1lbGFub3NvbWUgPT09ICdiYW5kZWRfbWl4Jykge1xuICAgICAgICAvLyBXYXJtIHJlZGRpc2ggc2xvcGVcbiAgICAgICAgdmFsICs9IHQgKiAwLjM0O1xuICAgICAgfSBlbHNlIGlmICh6b25lLm1lbGFub3NvbWUgPT09ICdzcGFuZ2xlZF9xdWlsbCcpIHtcbiAgICAgICAgdmFsICs9IDAuMjggKyBNYXRoLnNpbih0ICogMTQpICogMC4xO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRGVlcCBtZWxhbmluIGFic29ycHRpb24gKGZsYXQgbG93IGN1cnZlKVxuICAgICAgICB2YWwgPSAwLjE0ICsgdCAqIDAuMDg7XG4gICAgICB9XG4gICAgICBjb25zdCB4ID0gZ3ggKyB0ICogZ3c7XG4gICAgICBjb25zdCB5ID0gZ3kgKyBnaCAtIDggLSBNYXRoLm1pbigwLjk1LCB2YWwpICogKGdoIC0gMTIpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHpvbmUucGVha05tID4gMCA/ICcjMzhiZGY4JyA6ICcjZjU5ZTBiJztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEZvb3RlciBubSBsYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC5mb250ID0gJzcwMCA5cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dCgnMzgwbm0nLCBneCwgcHkgKyBwaCAtIDcpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dCh6b25lLnBlYWtObSA+IDAgPyBgUEVBSyAke3pvbmUucGVha05tfW5tYCA6ICdOTyBTSEVFTiBQRUFLJywgZ3ggKyBndywgcHkgKyBwaCAtIDcpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UXVpbGxDYWxpcGVyT3ZlcmxheShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzbGFiQm94OiBSZWN0LFxuICAgIHBpbjogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyIH0sXG4gICAgem9uZTogWm9uZURlZixcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB3ID0gTWF0aC5taW4oMTg4LCBzbGFiQm94LncgKiAwLjQ0KTtcbiAgICBjb25zdCBwaCA9IDg0O1xuICAgIGNvbnN0IHBpbkluQm90dG9tTGVmdCA9XG4gICAgICBwaW4ueCA8IHNsYWJCb3gueCArIHNsYWJCb3gudyAqIDAuNDUgJiYgcGluLnkgPiBzbGFiQm94LnkgKyBzbGFiQm94LmggKiAwLjUyO1xuICAgIGNvbnN0IHB4ID0gcGluSW5Cb3R0b21MZWZ0ID8gc2xhYkJveC54ICsgc2xhYkJveC53IC0gcHcgLSAxNCA6IHNsYWJCb3gueCArIDE0O1xuICAgIGNvbnN0IHB5ID0gc2xhYkJveC55ICsgc2xhYkJveC5oIC0gcGggLSAxNDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gem9uZS5oYXNRdWlsbEtub2JzID8gJyMzNGQzOTknIDogJyNlYWI4NTQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGluLngsIHBpbi55KTtcbiAgICBjdHgubGluZVRvKHB4ICsgcHcgKiAwLjUsIHB5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMzEsIDIwLCAxMiwgMC45NCknO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcHgsIHB5LCBwdywgcGgsIDkpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gem9uZS5oYXNRdWlsbEtub2JzID8gJyMzNGQzOTknIDogJyNlYWI4NTQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSB6b25lLmhhc1F1aWxsS25vYnMgPyAnIzZlZTdiNycgOiAnI2Y2ZWVkOSc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIHpvbmUuaGFzUXVpbGxLbm9icyA/ICdRVUlMTCBLTk9CUzogREVURUNURUQnIDogJ1FVSUxMIEtOT0JTOiBOT05FJyxcbiAgICAgIHB4ICsgMTAsXG4gICAgICBweSArIDE3LFxuICAgICk7XG5cbiAgICAvLyBCb25lIHNoYWZ0IGRpYWdyYW1cbiAgICBjb25zdCBieCA9IHB4ICsgMTQ7XG4gICAgY29uc3QgYnkgPSBweSArIDQ3O1xuICAgIGNvbnN0IGJ3ID0gcHcgLSAyODtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2M4YTk3ZSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEwO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhieCwgYnkpO1xuICAgIGN0eC5saW5lVG8oYnggKyBidywgYnkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGlmICh6b25lLmhhc1F1aWxsS25vYnMpIHtcbiAgICAgIC8vIFJoeXRobWljIGdsb3dpbmcgdWxuYXIgcGFwaWxsYWUga25vYnMgYWxvbmcgYm9uZSB0b3AgZWRnZVxuICAgICAgY29uc3Qga25vYnMgPSA2O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBrbm9iczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGt4ID0gYnggKyAxMiArIChpIC8gKGtub2JzIC0gMSkpICogKGJ3IC0gMjQpO1xuICAgICAgICBjb25zdCBwdWxzZSA9IDMuNSArIE1hdGguc2luKHRpbWUgKiA1ICsgaSkgKiAwLjY7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhreCwgYnkgLSA3LCBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICAvLyBGZWF0aGVyIHJhY2hpcyBsaW5lIGVtZXJnaW5nIGZyb20gZWFjaCBrbm9iXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExMCwgMjMxLCAxODMsIDAuNjUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGt4LCBieSAtIDgpO1xuICAgICAgICBjdHgubGluZVRvKGt4IC0gNywgYnkgLSAyMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2E3ZjNkMCc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgOXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnQU5DSE9SRUQgRkxJR0hUIEZFQVRIRVJTJywgcHggKyAxMCwgcHkgKyBwaCAtIDkpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTb2Z0IHdpc3B5IHByb3RvZmVhdGhlcnNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzNCwgMTg0LCA4NCwgMC42KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGt4ID0gYnggKyA4ICsgKGkgLyA5KSAqIChidyAtIDE2KTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGt4LCBieSAtIDUpO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhreCAtIDQsIGJ5IC0gMTQsIGt4ICsgMywgYnkgLSAxOSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q2YzNhMSc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgOXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnU01PT1RIIEJPTkUgXHUwMEI3IERPV05ZIEZVWlonLCBweCArIDEwLCBweSArIHBoIC0gOSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BvcnRyYWl0RWFzZWwoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5lYXNlbFJlY3Q7XG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIEFyY2hpdmFsIG11c2V1bSBpbGx1c3RyYXRpb24gcGxhdGUgYmFja2luZ1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuNTIpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDIyO1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMTA7XG4gICAgY29uc3QgcGxhdGVHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHIueCwgci55LCByLngsIHIueSArIHIuaCk7XG4gICAgcGxhdGVHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZiZjVlNicpO1xuICAgIHBsYXRlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNlZGUwYzInKTtcbiAgICBjdHguZmlsbFN0eWxlID0gcGxhdGVHcmFkO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgci54LCByLnksIHIudywgci5oLCAxMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRG91YmxlIG11c2V1bS1wbGF0ZSBib3JkZXJcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjN2Q1NzFkJztcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgci54LCByLnksIHIudywgci5oLCAxMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNSwgODcsIDI5LCAwLjQyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCByLnggKyA3LCByLnkgKyA3LCByLncgLSAxNCwgci5oIC0gMTQsIDgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEhlYWRlciBpbnNpZGUgcGxhdGVcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy53aWR0aCA8IDkyMCB8fCB0aGlzLmhlaWdodCA8IDUwMDtcbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDE0IDogMjA7XG4gICAgY29uc3QgdGl0bGVZID0gci55ICsgKGNvbXBhY3QgPyAyNCA6IDMwKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzI0MTkxMCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDE3IDogMjJ9cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICBjdHguZmlsbFRleHQoc3RhdGUuY2FzZURlZi5zY2llbnRpZmljTmFtZSwgci54ICsgcGFkWCwgdGl0bGVZKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzZjNTIzOCc7XG4gICAgY3R4LmZvbnQgPSBgNDAwICR7Y29tcGFjdCA/IDExLjUgOiAxM31weCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIGAke3N0YXRlLmNhc2VEZWYubmlja25hbWV9IFx1MDBCNyAke3N0YXRlLmNhc2VEZWYuZXJhfWAsXG4gICAgICByLnggKyBwYWRYLFxuICAgICAgdGl0bGVZICsgKGNvbXBhY3QgPyAxNSA6IDE4KSxcbiAgICApO1xuXG4gICAgLy8gU3RhdHVzIGJhZGdlIHRvcC1yaWdodCBvZiBlYXNlbFxuICAgIGNvbnN0IHZlcmlmaWVkQ291bnQgPSBzdGF0ZS5jYXNlRGVmLnpvbmVzLmZpbHRlcihcbiAgICAgICh6KSA9PiBzdGF0ZS56b25lU3RhdGVzW3ouaWRdPy5zdGF0dXMgPT09ICd2ZXJpZmllZCcsXG4gICAgKS5sZW5ndGg7XG4gICAgY29uc3QgbWl4dXBDb3VudCA9IHN0YXRlLmNhc2VEZWYuem9uZXMuZmlsdGVyKFxuICAgICAgKHopID0+IHN0YXRlLnpvbmVTdGF0ZXNbei5pZF0/LnN0YXR1cyA9PT0gJ21peHVwJyxcbiAgICApLmxlbmd0aDtcbiAgICBjb25zdCBiYWRnZVRleHQgPSBzdGF0ZS5jYXNlQ29tcGxldGVcbiAgICAgID8gJ1ZFUklGSUVEIFBMQVRFJ1xuICAgICAgOiBtaXh1cENvdW50ID4gMFxuICAgICAgICA/IGBNSVhVUCBERVRFQ1RFRCFgXG4gICAgICAgIDogdmVyaWZpZWRDb3VudCA9PT0gMFxuICAgICAgICAgID8gJzE5NTBzIEdSQVkgTElaQVJEJ1xuICAgICAgICAgIDogYFJFQ09OU1RSVUNUSU5HICR7dmVyaWZpZWRDb3VudH0vNGA7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IGJ3ID0gY3R4Lm1lYXN1cmVUZXh0KGJhZGdlVGV4dCkud2lkdGggKyAxNjtcbiAgICBjb25zdCBieCA9IHIueCArIHIudyAtIHBhZFggLSBidztcbiAgICBjb25zdCBieSA9IHIueSArIChjb21wYWN0ID8gMTIgOiAxNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLmNhc2VDb21wbGV0ZVxuICAgICAgPyAnIzJiN2E0YidcbiAgICAgIDogbWl4dXBDb3VudCA+IDBcbiAgICAgICAgPyAnI2M4NGIzMSdcbiAgICAgICAgOiB2ZXJpZmllZENvdW50ID09PSAwXG4gICAgICAgICAgPyAnIzZiNzI4MCdcbiAgICAgICAgICA6ICcjYjQ3YjI0JztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJ4LCBieSwgYncsIDIwLCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjllYic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoYmFkZ2VUZXh0LCBieCArIGJ3ICogMC41LCBieSArIDEwLjUpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdhbHBoYWJldGljJztcblxuICAgIC8vIERpbm9zYXVyIHBvcnRyYWl0IGRyYXcgYXJlYVxuICAgIGNvbnN0IGltZ1RvcCA9IHRpdGxlWSArIChjb21wYWN0ID8gMjIgOiAyOCk7XG4gICAgY29uc3QgaW1nQm94OiBSZWN0ID0ge1xuICAgICAgeDogci54ICsgMTYsXG4gICAgICB5OiBpbWdUb3AsXG4gICAgICB3OiByLncgLSAzMixcbiAgICAgIGg6IE1hdGgubWF4KDkwLCByLnkgKyByLmggLSBpbWdUb3AgLSAxNiksXG4gICAgfTtcblxuICAgIHRoaXMuZHJhd0xheWVyZWREaW5vUG9ydHJhaXQoY3R4LCBpbWdCb3gsIHN0YXRlKTtcblxuICAgIC8vIEZpbHRlcmVkIEp1bmdsZSBMaWdodCAmIFN0YW1wIEZpbmFsZSB3aGVuIENhc2UgQ29tcGxldGVcbiAgICBpZiAoc3RhdGUuY2FzZUNvbXBsZXRlKSB7XG4gICAgICB0aGlzLmRyYXdKdW5nbGVMaWdodEZpbmFsZShjdHgsIHIsIHN0YXRlLnRpbWUsIHN0YXRlLmNvbXBsZXRlQW5pbSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xheWVyZWREaW5vUG9ydHJhaXQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYm94OiBSZWN0LFxuICAgIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ySW1nID0gdGhpcy5kaW5vSW1nc1tzdGF0ZS5jYXNlRGVmLmlkXTtcbiAgICBjb25zdCBncmF5Q2FudmFzID0gdGhpcy5ncmF5RGlub3Nbc3RhdGUuY2FzZURlZi5pZF07XG4gICAgaWYgKCFjb2xvckltZyB8fCAhZ3JheUNhbnZhcykgcmV0dXJuO1xuXG4gICAgY29uc3QgY3JvcCA9IHN0YXRlLmNhc2VEZWYuc3ByaXRlQ3JvcDtcbiAgICBjb25zdCBhc3BlY3QgPSBjcm9wLncgLyBjcm9wLmg7XG4gICAgbGV0IGR3ID0gYm94Lnc7XG4gICAgbGV0IGRoID0gZHcgLyBhc3BlY3Q7XG4gICAgaWYgKGRoID4gYm94LmgpIHtcbiAgICAgIGRoID0gYm94Lmg7XG4gICAgICBkdyA9IGRoICogYXNwZWN0O1xuICAgIH1cbiAgICBjb25zdCBkeCA9IGJveC54ICsgKGJveC53IC0gZHcpICogMC41O1xuICAgIGNvbnN0IGR5ID0gYm94LnkgKyAoYm94LmggLSBkaCkgKiAwLjU7XG5cbiAgICAvLyBTdWJ0bGUgZ3JvdW5kIHNoYWRvdyB1bmRlciBkaW5vc2F1ciBmZWV0XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNzIsIDU0LCAzNCwgMC4xNCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShkeCArIGR3ICogMC41NiwgZHkgKyBkaCAqIDAuOTYsIGR3ICogMC4yOCwgZGggKiAwLjA0NSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENvbXBvc2l0ZSBpbnRvIHNjcmF0Y2ggY2FudmFzIGF0IG5hdGl2ZSBjcm9wIHNpemUgZm9yIGNyaXNwIG1hc2tpbmdcbiAgICBjb25zdCBzdyA9IGNyb3AudztcbiAgICBjb25zdCBzaCA9IGNyb3AuaDtcbiAgICBpZiAodGhpcy5zY3JhdGNoQ2FudmFzLndpZHRoICE9PSBzdyB8fCB0aGlzLnNjcmF0Y2hDYW52YXMuaGVpZ2h0ICE9PSBzaCkge1xuICAgICAgdGhpcy5zY3JhdGNoQ2FudmFzLndpZHRoID0gc3c7XG4gICAgICB0aGlzLnNjcmF0Y2hDYW52YXMuaGVpZ2h0ID0gc2g7XG4gICAgICB0aGlzLm1peHVwQ2FudmFzLndpZHRoID0gc3c7XG4gICAgICB0aGlzLm1peHVwQ2FudmFzLmhlaWdodCA9IHNoO1xuICAgIH1cblxuICAgIGNvbnN0IHNjdHggPSB0aGlzLnNjcmF0Y2hDdHg7XG4gICAgc2N0eC5jbGVhclJlY3QoMCwgMCwgc3csIHNoKTtcblxuICAgIC8vIExheWVyIDE6IEJhc2UgMTk1MHMgRHJhYiBHcmF5LUxpemFyZCBwbGF0ZVxuICAgIHNjdHguZHJhd0ltYWdlKGdyYXlDYW52YXMsIDAsIDApO1xuXG4gICAgLy8gTGF5ZXIgMjogVmVyaWZpZWQgZmVhdGhlcmVkIHpvbmVzIChmdWxsIHZpYnJhbnQgbmF0dXJhbC1oaXN0b3J5IGNvbG9yISlcbiAgICBpZiAoc3RhdGUuY2FzZUNvbXBsZXRlKSB7XG4gICAgICBzY3R4LmRyYXdJbWFnZShjb2xvckltZywgY3JvcC54LCBjcm9wLnksIGNyb3AudywgY3JvcC5oLCAwLCAwLCBzdywgc2gpO1xuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IHpvbmUgb2Ygc3RhdGUuY2FzZURlZi56b25lcykge1xuICAgICAgICBjb25zdCB6U3RhdGUgPSBzdGF0ZS56b25lU3RhdGVzW3pvbmUuaWRdO1xuICAgICAgICBpZiAoIXpTdGF0ZSB8fCB6U3RhdGUuc3RhdHVzICE9PSAndmVyaWZpZWQnKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgcmV2ID0gTWF0aC5tYXgoMC4xNSwgelN0YXRlLnJldmVhbFByb2dyZXNzKTtcbiAgICAgICAgc2N0eC5zYXZlKCk7XG4gICAgICAgIHNjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAoY29uc3QgbSBvZiB6b25lLnBvcnRyYWl0TWFza3MpIHtcbiAgICAgICAgICBzY3R4LmVsbGlwc2UoXG4gICAgICAgICAgICBtLmN4ICogc3csXG4gICAgICAgICAgICBtLmN5ICogc2gsXG4gICAgICAgICAgICBtLnJ4ICogc3cgKiByZXYsXG4gICAgICAgICAgICBtLnJ5ICogc2ggKiByZXYsXG4gICAgICAgICAgICBtLnJvdCA/PyAwLFxuICAgICAgICAgICAgMCxcbiAgICAgICAgICAgIE1hdGguUEkgKiAyLFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgICAgc2N0eC5jbGlwKCk7XG4gICAgICAgIHNjdHguZHJhd0ltYWdlKGNvbG9ySW1nLCBjcm9wLngsIGNyb3AueSwgY3JvcC53LCBjcm9wLmgsIDAsIDAsIHN3LCBzaCk7XG4gICAgICAgIHNjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIExheWVyIDM6IENyZWF0aXZlIE1peHVwIGh5YnJpZCBtYXJraW5ncyBjbGlwcGVkIHN0cmljdGx5IHRvIHRoZSBkaW5vc2F1ciBzaWxob3VldHRlIVxuICAgIGNvbnN0IGhhc01peHVwID0gc3RhdGUuY2FzZURlZi56b25lcy5zb21lKCh6KSA9PiBzdGF0ZS56b25lU3RhdGVzW3ouaWRdPy5zdGF0dXMgPT09ICdtaXh1cCcpO1xuICAgIGlmIChoYXNNaXh1cCkge1xuICAgICAgY29uc3QgbWN0eCA9IHRoaXMubWl4dXBDdHg7XG4gICAgICBtY3R4LmNsZWFyUmVjdCgwLCAwLCBzdywgc2gpO1xuICAgICAgbWN0eC5kcmF3SW1hZ2UoY29sb3JJbWcsIGNyb3AueCwgY3JvcC55LCBjcm9wLncsIGNyb3AuaCwgMCwgMCwgc3csIHNoKTtcbiAgICAgIG1jdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ3NvdXJjZS1hdG9wJztcblxuICAgICAgZm9yIChjb25zdCB6b25lIG9mIHN0YXRlLmNhc2VEZWYuem9uZXMpIHtcbiAgICAgICAgY29uc3QgelN0YXRlID0gc3RhdGUuem9uZVN0YXRlc1t6b25lLmlkXTtcbiAgICAgICAgaWYgKCF6U3RhdGUgfHwgelN0YXRlLnN0YXR1cyAhPT0gJ21peHVwJyB8fCAhelN0YXRlLm1peHVwU3R5bGUpIGNvbnRpbnVlO1xuICAgICAgICBtY3R4LnNhdmUoKTtcbiAgICAgICAgbWN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgZm9yIChjb25zdCBtIG9mIHpvbmUucG9ydHJhaXRNYXNrcykge1xuICAgICAgICAgIG1jdHguZWxsaXBzZShtLmN4ICogc3csIG0uY3kgKiBzaCwgbS5yeCAqIHN3LCBtLnJ5ICogc2gsIG0ucm90ID8/IDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgfVxuICAgICAgICBtY3R4LmNsaXAoKTtcbiAgICAgICAgdGhpcy5wYWludE1peHVwUGF0dGVybihtY3R4LCBzdywgc2gsIHpTdGF0ZS5taXh1cFN0eWxlLCBzdGF0ZS50aW1lKTtcbiAgICAgICAgbWN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgICBtY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdzb3VyY2Utb3Zlcic7XG5cbiAgICAgIC8vIERyYXcgb25seSB0aGUgbWl4dXAtY2xpcHBlZCB6b25lcyBvbnRvIHNjcmF0Y2hDYW52YXNcbiAgICAgIGZvciAoY29uc3Qgem9uZSBvZiBzdGF0ZS5jYXNlRGVmLnpvbmVzKSB7XG4gICAgICAgIGNvbnN0IHpTdGF0ZSA9IHN0YXRlLnpvbmVTdGF0ZXNbem9uZS5pZF07XG4gICAgICAgIGlmICghelN0YXRlIHx8IHpTdGF0ZS5zdGF0dXMgIT09ICdtaXh1cCcpIGNvbnRpbnVlO1xuICAgICAgICBzY3R4LnNhdmUoKTtcbiAgICAgICAgc2N0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgZm9yIChjb25zdCBtIG9mIHpvbmUucG9ydHJhaXRNYXNrcykge1xuICAgICAgICAgIHNjdHguZWxsaXBzZShtLmN4ICogc3csIG0uY3kgKiBzaCwgbS5yeCAqIHN3LCBtLnJ5ICogc2gsIG0ucm90ID8/IDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgfVxuICAgICAgICBzY3R4LmNsaXAoKTtcbiAgICAgICAgc2N0eC5kcmF3SW1hZ2UodGhpcy5taXh1cENhbnZhcywgMCwgMCk7XG4gICAgICAgIHNjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIExheWVyIDQ6IEdsb3NzeSBJcmlkZXNjZW50IFNoZWVuIHBhc3Mgb24gdmVyaWZpZWQgaXJpZGVzY2VudCB6b25lcyAob3IgZmluaXNoZWQgTWljcm9yYXB0b3IpXG4gICAgY29uc3QgaGFzSXJpZGVzY2VudCA9IHN0YXRlLmNhc2VEZWYuem9uZXMuc29tZShcbiAgICAgICh6KSA9PiB6LmlzSXJpZGVzY2VudCAmJiBzdGF0ZS56b25lU3RhdGVzW3ouaWRdPy5zdGF0dXMgPT09ICd2ZXJpZmllZCcsXG4gICAgKTtcbiAgICBpZiAoaGFzSXJpZGVzY2VudCkge1xuICAgICAgc2N0eC5zYXZlKCk7XG4gICAgICBzY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdzb3VyY2UtYXRvcCc7XG4gICAgICBjb25zdCBzd2VlcFggPSAoKHN0YXRlLnRpbWUgKiAxNjApICUgKHN3ICsgMjYwKSkgLSAxMzA7XG4gICAgICBjb25zdCBzaGVlbiA9IHNjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoc3dlZXBYIC0gNzAsIDAsIHN3ZWVwWCArIDcwLCBzaCAqIDAuNik7XG4gICAgICBzaGVlbi5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwKScpO1xuICAgICAgc2hlZW4uYWRkQ29sb3JTdG9wKDAuNSwgc3RhdGUuY2FzZUNvbXBsZXRlID8gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC4zOCknIDogJ3JnYmEoOTYsIDE2NSwgMjUwLCAwLjI4KScpO1xuICAgICAgc2hlZW4uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE2NywgMTM5LCAyNTAsIDApJyk7XG4gICAgICBzY3R4LmZpbGxTdHlsZSA9IHNoZWVuO1xuICAgICAgc2N0eC5maWxsUmVjdCgwLCAwLCBzdywgc2gpO1xuICAgICAgc2N0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQmxpdCBjb21wb3NpdGUgZGlub3NhdXIgb250byBlYXNlbFxuICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5zY3JhdGNoQ2FudmFzLCBkeCwgZHksIGR3LCBkaCk7XG5cbiAgICAvLyBTdWJ0bGUgY2FsbG91dCByaW5nIG9uIHRoZSBlYXNlbCBoaWdobGlnaHRpbmcgdGhlIGN1cnJlbnRseSBzZWxlY3RlZCB6b25lXG4gICAgaWYgKHN0YXRlLnNlbGVjdGVkWm9uZUlkICYmICFzdGF0ZS5jYXNlQ29tcGxldGUpIHtcbiAgICAgIGNvbnN0IHpvbmUgPSBzdGF0ZS5jYXNlRGVmLnpvbmVzLmZpbmQoKHopID0+IHouaWQgPT09IHN0YXRlLnNlbGVjdGVkWm9uZUlkKTtcbiAgICAgIGNvbnN0IHpTdGF0ZSA9IHpvbmUgPyBzdGF0ZS56b25lU3RhdGVzW3pvbmUuaWRdIDogbnVsbDtcbiAgICAgIGlmICh6b25lICYmIHpTdGF0ZSAmJiB6b25lLnBvcnRyYWl0TWFza3NbMF0pIHtcbiAgICAgICAgY29uc3QgbSA9IHpvbmUucG9ydHJhaXRNYXNrc1swXTtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgICB6U3RhdGUuc3RhdHVzID09PSAnbWl4dXAnXG4gICAgICAgICAgICA/ICcjZTExZDQ4J1xuICAgICAgICAgICAgOiB6U3RhdGUuc3RhdHVzID09PSAndmVyaWZpZWQnXG4gICAgICAgICAgICAgID8gJ3JnYmEoNDMsIDEyMiwgNzUsIDAuNyknXG4gICAgICAgICAgICAgIDogJ3JnYmEoMTkzLCAxMzUsIDM3LCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzYsIDVdKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZShcbiAgICAgICAgICBkeCArIG0uY3ggKiBkdyxcbiAgICAgICAgICBkeSArIG0uY3kgKiBkaCxcbiAgICAgICAgICBtLnJ4ICogZHcgKiAwLjg1LFxuICAgICAgICAgIG0ucnkgKiBkaCAqIDAuODUsXG4gICAgICAgICAgbS5yb3QgPz8gMCxcbiAgICAgICAgICAwLFxuICAgICAgICAgIE1hdGguUEkgKiAyLFxuICAgICAgICApO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwYWludE1peHVwUGF0dGVybihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHN0eWxlOiBNaXh1cFN0eWxlLFxuICAgIHRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2hpZnQgPSAodGltZSAqIDE4KSAlIDM2O1xuICAgIGlmIChzdHlsZSA9PT0gJ25lb25fcG9sa2EnKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCA2NSwgMTYwLCAwLjcyKSc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZGUwNDcnO1xuICAgICAgZm9yIChsZXQgeSA9IDA7IHkgPCBoICsgMjg7IHkgKz0gMjYpIHtcbiAgICAgICAgZm9yIChsZXQgeCA9IDA7IHggPCB3ICsgMjg7IHggKz0gMjYpIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyh4ICsgKCh5IC8gMjYpICUgMikgKiAxMywgeSwgNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHN0eWxlID09PSAnemVicmFfY2xvd24nKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTAsIDIyMCwgMC43OCknO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjNiNWMnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEwO1xuICAgICAgZm9yIChsZXQgeCA9IC1oOyB4IDwgdyArIGg7IHggKz0gMjgpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHggKyBzaGlmdCwgMCk7XG4gICAgICAgIGN0eC5saW5lVG8oeCArIHNoaWZ0ICsgaCAqIDAuNDUsIGgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzdHlsZSA9PT0gJ2Rpc2NvX3N0cmlwZXMnKSB7XG4gICAgICBjb25zdCBjb2xvcnMgPSBbJ3JnYmEoMjUxLCAxNDYsIDYwLCAwLjc4KScsICdyZ2JhKDE2MywgMjMwLCA1MywgMC43OCknLCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNzgpJ107XG4gICAgICBmb3IgKGxldCB5ID0gMDsgeSA8IGg7IHkgKz0gMTgpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yc1tNYXRoLmZsb29yKHkgLyAxOCkgJSBjb2xvcnMubGVuZ3RoXTtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIHksIHcsIDE4KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gYWNpZF9hcmd5bGVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzNCwgMjExLCAyMzgsIDAuNzIpJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMTcsIDcwLCAyMzksIDAuNzUpJztcbiAgICAgIGNvbnN0IHMgPSAyNjtcbiAgICAgIGZvciAobGV0IHkgPSAwOyB5IDwgaCArIHM7IHkgKz0gcykge1xuICAgICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHcgKyBzOyB4ICs9IHMpIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbyh4LCB5IC0gcyAqIDAuNDUpO1xuICAgICAgICAgIGN0eC5saW5lVG8oeCArIHMgKiAwLjQ1LCB5KTtcbiAgICAgICAgICBjdHgubGluZVRvKHgsIHkgKyBzICogMC40NSk7XG4gICAgICAgICAgY3R4LmxpbmVUbyh4IC0gcyAqIDAuNDUsIHkpO1xuICAgICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SnVuZ2xlTGlnaHRGaW5hbGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcjogUmVjdCxcbiAgICB0aW1lOiBudW1iZXIsXG4gICAgYW5pbTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgci54ICsgMiwgci55ICsgMiwgci53IC0gNCwgci5oIC0gNCwgMTApO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBTb2Z0IGZpbHRlcmVkIGp1bmdsZSBjYW5vcHkgc3VubGlnaHQgYmVhbXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRpbWUgKiAwLjkgKyBpICogMS43KSAqIDE4O1xuICAgICAgY29uc3QgYnggPSByLnggKyByLncgKiAoMC4yICsgaSAqIDAuMykgKyBzd2F5O1xuICAgICAgY29uc3QgYmVhbUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoYngsIHIueSwgYnggKyA5NSwgci55ICsgci5oKTtcbiAgICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTMsIDIyNCwgNzEsICR7MC4yMiAqIGFuaW19KWApO1xuICAgICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDE5MCwgMjQyLCAxMDAsICR7MC4xMiAqIGFuaW19KWApO1xuICAgICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1MywgMjI0LCA3MSwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBiZWFtR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYnggLSAyNCwgci55KTtcbiAgICAgIGN0eC5saW5lVG8oYnggKyAzNiwgci55KTtcbiAgICAgIGN0eC5saW5lVG8oYnggKyAxNDUsIHIueSArIHIuaCk7XG4gICAgICBjdHgubGluZVRvKGJ4ICsgNTUsIHIueSArIHIuaCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIENyaXNwIG11c2V1bSB3YXgvaW5rIFwiU0NJRU5USUZJQ0FMTFkgVkVSSUZJRURcIiBzdGFtcFxuICAgIGNvbnN0IHN0YW1wU2NhbGUgPSAxICsgTWF0aC5tYXgoMCwgMSAtIGFuaW0gKiAyLjUpICogMC42O1xuICAgIGNvbnN0IHN4ID0gci54ICsgci53IC0gMTAyO1xuICAgIGNvbnN0IHN5ID0gci55ICsgci5oIC0gNDI7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHN4LCBzeSk7XG4gICAgY3R4LnJvdGF0ZSgtMC4xNCk7XG4gICAgY3R4LnNjYWxlKHN0YW1wU2NhbGUsIHN0YW1wU2NhbGUpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWluKDEsIGFuaW0gKiAyKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjOTkxYjFiJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU0LCAyNDIsIDI0MiwgMC44OCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtODIsIC0yMCwgMTY0LCA0MCwgNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNTMsIDI3LCAyNywgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgLTc3LCAtMTUsIDE1NCwgMzAsIDQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk5MWIxYic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwLjVweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoJ1NDSUVOVElGSUNBTExZJywgMCwgLTUpO1xuICAgIGN0eC5maWxsVGV4dCgnVkVSSUZJRUQgUExBVEUnLCAwLCA4KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHAuYWxwaGEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJhZCA9IE1hdGgubWluKHIsIHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByYWQsIHkpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSwgeCArIHcsIHkgKyBoLCByYWQpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSArIGgsIHgsIHkgKyBoLCByYWQpO1xuICAgIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcmFkKTtcbiAgICBjdHguYXJjVG8oeCwgeSwgeCArIHcsIHksIHJhZCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFN0dWRpb0F1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDQVNFUyB9IGZyb20gJy4vY2FzZXMnO1xuaW1wb3J0IHsgU3R1ZGlvUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB0eXBlIHsgQ2FzZURlZiwgR2FtZUhhbmRsZSwgU2F2ZURhdGEsIFRvb2xUeXBlLCBab25lUnVudGltZVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHNvbHZlZENhc2VzOiBbXSxcbiAgaGlnaFNjb3JlOiAwLFxuICBjdXJyZW50Q2FzZUluZGV4OiAwLFxufTtcblxuY2xhc3MgRGlub0ZvcmVuc2ljc0dhbWUge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IFN0dWRpb1JlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvOiBTdHVkaW9BdWRpbztcblxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RSYWYgPSAwO1xuXG4gIHByaXZhdGUgY2FzZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzb2x2ZWRDYXNlcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuXG4gIHByaXZhdGUgdXZPbiA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZVRvb2w6IFRvb2xUeXBlID0gJ21pY3Jvc2NvcGUnO1xuICBwcml2YXRlIHNlbGVjdGVkWm9uZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3ZlcmVkWm9uZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlclkgPSAwO1xuXG4gIHByaXZhdGUgem9uZVN0YXRlczogUmVjb3JkPHN0cmluZywgWm9uZVJ1bnRpbWVTdGF0ZT4gPSB7fTtcbiAgcHJpdmF0ZSBjYXNlQ29tcGxldGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb21wbGV0ZUFuaW0gPSAwO1xuICBwcml2YXRlIHNwZWN0cm9BbmltID0gMTtcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXNlVGFic0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB6b25lc1ZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY29yZVZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBndWlkZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZ3VpZGVNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xvc2VHdWlkZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB1dkJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbWljcm9CdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNwZWN0cm9CdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHF1aWxsQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGRyYXdlclRpdGxlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjYW5QaWxsc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbHVlTm90ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkaWFnR3JpZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZUJhckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZUNvcHlFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbmV4dENhc2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0dWRpby1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFN0dWRpb1JlbmRlcmVyKHRoaXMuY2FudmFzKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IFN0dWRpb0F1ZGlvKCk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jYXNlVGFic0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nhc2UtdGFicycpITtcbiAgICB0aGlzLnpvbmVzVmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnem9uZXMtdmFsJykhO1xuICAgIHRoaXMuc2NvcmVWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS12YWwnKSE7XG4gICAgdGhpcy5tdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5ndWlkZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmd1aWRlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtbW9kYWwnKSE7XG4gICAgdGhpcy5jbG9zZUd1aWRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nsb3NlLWd1aWRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy51dkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXV2JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5taWNyb0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLW1pY3Jvc2NvcGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNwZWN0cm9CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1zcGVjdHJvc2NvcGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnF1aWxsQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtcXVpbGwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZHJhd2VyVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmF3ZXItdGl0bGUnKSE7XG4gICAgdGhpcy5zY2FuUGlsbHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FuLXBpbGxzJykhO1xuICAgIHRoaXMuY2x1ZU5vdGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbHVlLW5vdGUnKSE7XG4gICAgdGhpcy5kaWFnR3JpZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWdub3Npcy1ncmlkJykhO1xuICAgIHRoaXMuY29tcGxldGVCYXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWNvbXBsZXRlLWJhcicpITtcbiAgICB0aGlzLmNvbXBsZXRlQ29weUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nhc2UtY29tcGxldGUtY29weScpITtcbiAgICB0aGlzLm5leHRDYXNlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25leHQtY2FzZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuaW5pdENhc2VTdGF0ZSgwKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB1bmRlZmluZWQpLFxuICAgICAgdGhpcy5yZW5kZXJlci5sb2FkQXNzZXRzKCksXG4gICAgICB0aGlzLmh5ZHJhdGVTYXZlKCksXG4gICAgXSk7XG5cbiAgICB0aGlzLnJlbmRlckNhc2VUYWJzKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG5cbiAgICB0aGlzLmxhc3RSYWYgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKG5vdykgPT4gdGhpcy5sb29wKG5vdykpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPignZGlub19mb3JlbnNpY3Nfc2F2ZV92MScsIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIGlmIChBcnJheS5pc0FycmF5KHJhdy5zb2x2ZWRDYXNlcykpIHtcbiAgICAgICAgICByYXcuc29sdmVkQ2FzZXMuZm9yRWFjaCgoaWQpID0+IHRoaXMuc29sdmVkQ2FzZXMuYWRkKGlkKSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSkge1xuICAgICAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgoMCwgcmF3LmhpZ2hTY29yZSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKFxuICAgICAgICAgIE51bWJlci5pc0Zpbml0ZShyYXcuY3VycmVudENhc2VJbmRleCkgJiZcbiAgICAgICAgICByYXcuY3VycmVudENhc2VJbmRleCA+PSAwICYmXG4gICAgICAgICAgcmF3LmN1cnJlbnRDYXNlSW5kZXggPCBDQVNFUy5sZW5ndGhcbiAgICAgICAgKSB7XG4gICAgICAgICAgdGhpcy5pbml0Q2FzZVN0YXRlKHJhdy5jdXJyZW50Q2FzZUluZGV4KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICAgKCkgPT4gKHtcbiAgICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICAgIHNvbHZlZENhc2VzOiBBcnJheS5mcm9tKHRoaXMuc29sdmVkQ2FzZXMpLFxuICAgICAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICAgIGN1cnJlbnRDYXNlSW5kZXg6IHRoaXMuY2FzZUluZGV4LFxuICAgICAgICB9KSxcbiAgICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiAnZGlub19mb3JlbnNpY3Nfc2F2ZV92MScgfSxcbiAgICAgICk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgZmFsbGJhY2tcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50Q2FzZSgpOiBDYXNlRGVmIHtcbiAgICByZXR1cm4gQ0FTRVNbdGhpcy5jYXNlSW5kZXhdO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0Q2FzZVN0YXRlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNhc2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKENBU0VTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy56b25lU3RhdGVzID0ge307XG4gICAgZm9yIChjb25zdCB6IG9mIHRoaXMuY3VycmVudENhc2Uuem9uZXMpIHtcbiAgICAgIHRoaXMuem9uZVN0YXRlc1t6LmlkXSA9IHtcbiAgICAgICAgc3RhdHVzOiAndW5zY2FubmVkJyxcbiAgICAgICAgdXZTY2FubmVkOiBmYWxzZSxcbiAgICAgICAgbWljcm9TY2FubmVkOiBmYWxzZSxcbiAgICAgICAgc3BlY3Ryb1NjYW5uZWQ6IGZhbHNlLFxuICAgICAgICBxdWlsbFNjYW5uZWQ6IGZhbHNlLFxuICAgICAgICBjaG9zZW5PcHRpb25JZDogbnVsbCxcbiAgICAgICAgbWl4dXBTdHlsZTogbnVsbCxcbiAgICAgICAgbWl4dXBOb3RlOiBudWxsLFxuICAgICAgICByZXZlYWxQcm9ncmVzczogMCxcbiAgICAgICAgbGFzdFNjYW5UaW1lOiAwLFxuICAgICAgfTtcbiAgICB9XG4gICAgdGhpcy5jYXNlQ29tcGxldGUgPSBmYWxzZTtcbiAgICB0aGlzLmNvbXBsZXRlQW5pbSA9IDA7XG4gICAgdGhpcy51dk9uID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVUb29sID0gJ21pY3Jvc2NvcGUnO1xuICAgIC8vIEF1dG8tc2VsZWN0IFpvbmUgMSBzbyB0aGUgcGxheWVyIGltbWVkaWF0ZWx5IHNlZXMgdGhlIG1pY3Jvc2NvcGUgaW5zZXQgJiBkaWFnbm9zaXMgY2FyZHMhXG4gICAgY29uc3QgZmlyc3Rab25lID0gdGhpcy5jdXJyZW50Q2FzZS56b25lc1swXTtcbiAgICB0aGlzLnNlbGVjdGVkWm9uZUlkID0gZmlyc3Rab25lLmlkO1xuICAgIHRoaXMuem9uZVN0YXRlc1tmaXJzdFpvbmUuaWRdLm1pY3JvU2Nhbm5lZCA9IHRydWU7XG4gICAgdGhpcy5zcGVjdHJvQW5pbSA9IDE7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgLy8gU3RhcnQgQ1RBIChhbHNvIGFjY2VwdHMgY2xpY2sgYW55d2hlcmUgb24gdGl0bGUgb3ZlcmxheSBidXR0b24pXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRQbGF5aW5nKCkpO1xuXG4gICAgLy8gQ2FudmFzIHBvaW50ZXIgaW50ZXJhY3Rpb24gKG1vdXNlICsgdG91Y2ggdW5pZmllZClcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLnBvaW50ZXJYID0gZS5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgdGhpcy5wb2ludGVyWSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgICAgdGhpcy5ob3ZlcmVkWm9uZUlkID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0Wm9uZSh0aGlzLnBvaW50ZXJYLCB0aGlzLnBvaW50ZXJZKTtcbiAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9IHRoaXMuaG92ZXJlZFpvbmVJZCA/ICdwb2ludGVyJyA6IHRoaXMudXZPbiA/ICdjcm9zc2hhaXInIDogJ2RlZmF1bHQnO1xuXG4gICAgICAvLyBJZiBVViBsYW1wIGlzIE9OIGFuZCB1c2VyIHN3ZWVwcyBvdmVyIGEgem9uZSwgbWFyayBVViBzY2FubmVkIVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy51dk9uICYmIHRoaXMuaG92ZXJlZFpvbmVJZCkge1xuICAgICAgICBjb25zdCB6cyA9IHRoaXMuem9uZVN0YXRlc1t0aGlzLmhvdmVyZWRab25lSWRdO1xuICAgICAgICBpZiAoenMgJiYgIXpzLnV2U2Nhbm5lZCkge1xuICAgICAgICAgIHpzLnV2U2Nhbm5lZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICAgICAgICBjb25zdCB6RGVmID0gdGhpcy5jdXJyZW50Q2FzZS56b25lcy5maW5kKCh6KSA9PiB6LmlkID09PSB0aGlzLmhvdmVyZWRab25lSWQpO1xuICAgICAgICAgIGlmICh6RGVmKSB0aGlzLnJlbmRlcmVyLnNwYXduWm9uZVBhcnRpY2xlcyh6RGVmLCAnc3BhcmtsZScsIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ21pY3Jvc2NvcGUnLCB7IHZvbHVtZTogMC40NSwgcmF0ZTogMS4yNSB9KTtcbiAgICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHJldHVybjtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMucG9pbnRlclggPSBlLmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgICB0aGlzLnBvaW50ZXJZID0gZS5jbGllbnRZIC0gcmVjdC50b3A7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmVJZCA9IHRoaXMucmVuZGVyZXIuaGl0VGVzdFpvbmUodGhpcy5wb2ludGVyWCwgdGhpcy5wb2ludGVyWSk7XG4gICAgICBpZiAoaGl0Wm9uZUlkKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0Wm9uZShoaXRab25lSWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRm9yZW5zaWMgVG9vbCBidXR0b25zXG4gICAgdGhpcy51dkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8uaW5pdE9uR2VzdHVyZSgpO1xuICAgICAgdGhpcy50b2dnbGVVdigpO1xuICAgIH0pO1xuICAgIHRoaXMubWljcm9CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgIHRoaXMuc2V0VG9vbCgnbWljcm9zY29wZScpO1xuICAgIH0pO1xuICAgIHRoaXMuc3BlY3Ryb0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8uaW5pdE9uR2VzdHVyZSgpO1xuICAgICAgdGhpcy5zZXRUb29sKCdzcGVjdHJvc2NvcGUnKTtcbiAgICB9KTtcbiAgICB0aGlzLnF1aWxsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICB0aGlzLnNldFRvb2woJ3F1aWxsJyk7XG4gICAgfSk7XG5cbiAgICAvLyBOZXh0IFNwZWNpbWVuIGJ1dHRvblxuICAgIHRoaXMubmV4dENhc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5jYXNlSW5kZXggKyAxKSAlIENBU0VTLmxlbmd0aDtcbiAgICAgIHRoaXMuc2VsZWN0Q2FzZShuZXh0SWR4KTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgJiBHdWlkZSBidXR0b25zXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ndWlkZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8uaW5pdE9uR2VzdHVyZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuY2xvc2VHdWlkZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmd1aWRlTW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmd1aWRlTW9kYWwpIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0UGxheWluZygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5rZXkgPT09ICd1JyB8fCBlLmtleSA9PT0gJ1UnKSB0aGlzLnRvZ2dsZVV2KCk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHRoaXMuc2V0VG9vbCgnbWljcm9zY29wZScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSB0aGlzLnNldFRvb2woJ3NwZWN0cm9zY29wZScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdxJyB8fCBlLmtleSA9PT0gJ1EnKSB0aGlzLnNldFRvb2woJ3F1aWxsJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzQnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgICBjb25zdCB6ID0gdGhpcy5jdXJyZW50Q2FzZS56b25lc1tpZHhdO1xuICAgICAgICBpZiAoeikgdGhpcy5zZWxlY3Rab25lKHouaWQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0UGxheWluZygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8uaW5pdE9uR2VzdHVyZSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJyk/LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdENhc2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaW5pdENhc2VTdGF0ZShpbmRleCk7XG4gICAgdGhpcy5yZW5kZXJDYXNlVGFicygpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVV2KCk6IHZvaWQge1xuICAgIHRoaXMudXZPbiA9ICF0aGlzLnV2T247XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1dl90b2dnbGUnKTtcbiAgICBpZiAodGhpcy51dk9uICYmIHRoaXMuc2VsZWN0ZWRab25lSWQpIHtcbiAgICAgIGNvbnN0IHpzID0gdGhpcy56b25lU3RhdGVzW3RoaXMuc2VsZWN0ZWRab25lSWRdO1xuICAgICAgaWYgKHpzICYmICF6cy51dlNjYW5uZWQpIHtcbiAgICAgICAgenMudXZTY2FubmVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICAgICAgY29uc3QgekRlZiA9IHRoaXMuY3VycmVudENhc2Uuem9uZXMuZmluZCgoeikgPT4gei5pZCA9PT0gdGhpcy5zZWxlY3RlZFpvbmVJZCk7XG4gICAgICAgIGlmICh6RGVmKSB0aGlzLnJlbmRlcmVyLnNwYXduWm9uZVBhcnRpY2xlcyh6RGVmLCAnc3BhcmtsZScsIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VG9vbCh0b29sOiBUb29sVHlwZSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9IHRvb2w7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRab25lSWQpIHtcbiAgICAgIHRoaXMuYXBwbHlBY3RpdmVUb29sVG9ab25lKHRoaXMuc2VsZWN0ZWRab25lSWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgfVxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFpvbmUoem9uZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB6RGVmID0gdGhpcy5jdXJyZW50Q2FzZS56b25lcy5maW5kKCh6KSA9PiB6LmlkID09PSB6b25lSWQpO1xuICAgIGlmICghekRlZikgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRab25lSWQgPSB6b25lSWQ7XG4gICAgdGhpcy5hcHBseUFjdGl2ZVRvb2xUb1pvbmUoem9uZUlkKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlBY3RpdmVUb29sVG9ab25lKHpvbmVJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgenMgPSB0aGlzLnpvbmVTdGF0ZXNbem9uZUlkXTtcbiAgICBjb25zdCB6RGVmID0gdGhpcy5jdXJyZW50Q2FzZS56b25lcy5maW5kKCh6KSA9PiB6LmlkID09PSB6b25lSWQpO1xuICAgIGlmICghenMgfHwgIXpEZWYpIHJldHVybjtcblxuICAgIHpzLmxhc3RTY2FuVGltZSA9IHRoaXMudGltZTtcblxuICAgIGlmICh0aGlzLnV2T24gJiYgIXpzLnV2U2Nhbm5lZCkge1xuICAgICAgenMudXZTY2FubmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjU7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduWm9uZVBhcnRpY2xlcyh6RGVmLCAnc3BhcmtsZScsIGZhbHNlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnbWljcm9zY29wZScpIHtcbiAgICAgIGlmICghenMubWljcm9TY2FubmVkKSB7XG4gICAgICAgIHpzLm1pY3JvU2Nhbm5lZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMjA7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ21pY3Jvc2NvcGUnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3NwZWN0cm9zY29wZScpIHtcbiAgICAgIGlmICghenMuc3BlY3Ryb1NjYW5uZWQpIHtcbiAgICAgICAgenMuc3BlY3Ryb1NjYW5uZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDI1O1xuICAgICAgfVxuICAgICAgdGhpcy5zcGVjdHJvQW5pbSA9IDA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NwZWN0cm9zY29wZScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVUb29sID09PSAncXVpbGwnKSB7XG4gICAgICBpZiAoIXpzLnF1aWxsU2Nhbm5lZCkge1xuICAgICAgICB6cy5xdWlsbFNjYW5uZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDIwO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdxdWlsbF9jaGVjaycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXREaWFnbm9zaXMob3B0aW9uSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zZWxlY3RlZFpvbmVJZCB8fCB0aGlzLmNhc2VDb21wbGV0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IHpEZWYgPSB0aGlzLmN1cnJlbnRDYXNlLnpvbmVzLmZpbmQoKHopID0+IHouaWQgPT09IHRoaXMuc2VsZWN0ZWRab25lSWQpO1xuICAgIGNvbnN0IHpzID0gdGhpcy56b25lU3RhdGVzW3RoaXMuc2VsZWN0ZWRab25lSWRdO1xuICAgIGNvbnN0IG9wdCA9IHRoaXMuY3VycmVudENhc2Uub3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBvcHRpb25JZCk7XG4gICAgaWYgKCF6RGVmIHx8ICF6cyB8fCAhb3B0KSByZXR1cm47XG5cbiAgICB0aGlzLmF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICB6cy5jaG9zZW5PcHRpb25JZCA9IG9wdGlvbklkO1xuXG4gICAgaWYgKG9wdGlvbklkID09PSB6RGVmLmNvcnJlY3RPcHRpb25JZCkge1xuICAgICAgY29uc3Qgd2FzVmVyaWZpZWQgPSB6cy5zdGF0dXMgPT09ICd2ZXJpZmllZCc7XG4gICAgICB6cy5zdGF0dXMgPSAndmVyaWZpZWQnO1xuICAgICAgenMubWl4dXBTdHlsZSA9IG51bGw7XG4gICAgICB6cy5taXh1cE5vdGUgPSBudWxsO1xuICAgICAgenMucmV2ZWFsUHJvZ3Jlc3MgPSAwLjI7XG4gICAgICBpZiAoIXdhc1ZlcmlmaWVkKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdicnVzaF9wYWludCcpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blpvbmVQYXJ0aWNsZXMoekRlZiwgJ2JydXNoJywgdHJ1ZSk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGFsbCA0IHpvbmVzIGFyZSB2ZXJpZmllZFxuICAgICAgY29uc3QgYWxsRG9uZSA9IHRoaXMuY3VycmVudENhc2Uuem9uZXMuZXZlcnkoXG4gICAgICAgICh6KSA9PiB0aGlzLnpvbmVTdGF0ZXNbei5pZF0/LnN0YXR1cyA9PT0gJ3ZlcmlmaWVkJyxcbiAgICAgICk7XG4gICAgICBpZiAoYWxsRG9uZSkge1xuICAgICAgICB0aGlzLmNhc2VDb21wbGV0ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuY29tcGxldGVBbmltID0gMC4wMTtcbiAgICAgICAgdGhpcy5zb2x2ZWRDYXNlcy5hZGQodGhpcy5jdXJyZW50Q2FzZS5pZCk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjYXNlX2NvbXBsZXRlJyk7XG4gICAgICAgIHRoaXMucmVuZGVyQ2FzZVRhYnMoKTtcbiAgICAgICAgc2F2ZVN0YXRlKCdkaW5vX2ZvcmVuc2ljc19zYXZlX3YxJywge1xuICAgICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgICAgc29sdmVkQ2FzZXM6IEFycmF5LmZyb20odGhpcy5zb2x2ZWRDYXNlcyksXG4gICAgICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgICAgICBjdXJyZW50Q2FzZUluZGV4OiB0aGlzLmNhc2VJbmRleCxcbiAgICAgICAgfSkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEdlbnRseSBhZHZhbmNlIHNlbGVjdGlvbiB0byBuZXh0IHVudmVyaWZpZWQgem9uZSBhZnRlciBhIHNob3J0IHZpc3VhbCBiZWF0PyBLZWVwIGN1cnJlbnQgc28gdXNlciByZWFkcyB2ZXJpZmllZCBub3RlLCB0aGV5IGNhbiBjbGljayBuZXh0IHBpbiBvciBwcmVzcyAxLTRcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ3JlYXRpdmUgTWl4dXAhIFBhaW50IGJpemFycmUgaHlicmlkIG1hcmtpbmdzIG9uIHRoZSBkaW5vc2F1ciBwb3J0cmFpdCFcbiAgICAgIHpzLnN0YXR1cyA9ICdtaXh1cCc7XG4gICAgICB6cy5taXh1cFN0eWxlID0gb3B0Lm1peHVwU3R5bGU7XG4gICAgICB6cy5taXh1cE5vdGUgPSBvcHQubWl4dXBOb3RlO1xuICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAxNSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ21peHVwX2J1enonKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25ab25lUGFydGljbGVzKHpEZWYsICdtaXh1cCcsIHRydWUpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDYXNlVGFicygpOiB2b2lkIHtcbiAgICB0aGlzLmNhc2VUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgQ0FTRVMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2FzZS10YWIke2lkeCA9PT0gdGhpcy5jYXNlSW5kZXggPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNvbnN0IHNvbHZlZCA9IHRoaXMuc29sdmVkQ2FzZXMuaGFzKGMuaWQpO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3Bhbj4ke2MuY2FzZU51bWJlcn0uICR7Yy5zaG9ydE5hbWV9PC9zcGFuPiR7c29sdmVkID8gJzxzcGFuIGNsYXNzPVwiYmFkZ2UtZG9uZVwiPlx1MjcxMzwvc3Bhbj4nIDogJyd9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5zZWxlY3RDYXNlKGlkeCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2FzZVRhYnNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHZlcmlmaWVkQ291bnQgPSB0aGlzLmN1cnJlbnRDYXNlLnpvbmVzLmZpbHRlcihcbiAgICAgICh6KSA9PiB0aGlzLnpvbmVTdGF0ZXNbei5pZF0/LnN0YXR1cyA9PT0gJ3ZlcmlmaWVkJyxcbiAgICApLmxlbmd0aDtcbiAgICB0aGlzLnpvbmVzVmFsRWwudGV4dENvbnRlbnQgPSBgJHt2ZXJpZmllZENvdW50fS8ke3RoaXMuY3VycmVudENhc2Uuem9uZXMubGVuZ3RofWA7XG4gICAgdGhpcy5zY29yZVZhbEVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuXG4gICAgLy8gVXBkYXRlIHRvb2wgYnV0dG9uIHN0YXRlc1xuICAgIHRoaXMudXZCdG4uY2xhc3NMaXN0LnRvZ2dsZSgndXYtb24nLCB0aGlzLnV2T24pO1xuICAgIHRoaXMubWljcm9CdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5hY3RpdmVUb29sID09PSAnbWljcm9zY29wZScpO1xuICAgIHRoaXMuc3BlY3Ryb0J0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLmFjdGl2ZVRvb2wgPT09ICdzcGVjdHJvc2NvcGUnKTtcbiAgICB0aGlzLnF1aWxsQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3F1aWxsJyk7XG5cbiAgICBjb25zdCB6RGVmID0gdGhpcy5jdXJyZW50Q2FzZS56b25lcy5maW5kKCh6KSA9PiB6LmlkID09PSB0aGlzLnNlbGVjdGVkWm9uZUlkKSA/PyBudWxsO1xuICAgIGNvbnN0IHpzID0gekRlZiA/IHRoaXMuem9uZVN0YXRlc1t6RGVmLmlkXSA6IG51bGw7XG5cbiAgICBpZiAodGhpcy5jYXNlQ29tcGxldGUpIHtcbiAgICAgIHRoaXMuZHJhd2VyVGl0bGVFbC50ZXh0Q29udGVudCA9IGBQbGF0ZSBDb21wbGV0ZTogJHt0aGlzLmN1cnJlbnRDYXNlLnNjaWVudGlmaWNOYW1lfWA7XG4gICAgICB0aGlzLnNjYW5QaWxsc0VsLmlubmVySFRNTCA9ICc8c3BhbiBjbGFzcz1cInNjYW4tcGlsbCBkb25lXCI+QUxMIDQgWk9ORVMgVkVSSUZJRUQgXHUyNzEzPC9zcGFuPic7XG4gICAgICB0aGlzLmNsdWVOb3RlRWwuY2xhc3NOYW1lID0gJ2NsdWUtbm90ZSB2ZXJpZmllZC1ub3RlJztcbiAgICAgIHRoaXMuY2x1ZU5vdGVFbC50ZXh0Q29udGVudCA9IHRoaXMuY3VycmVudENhc2UuY29tcGxldGlvbkZhY3Q7XG4gICAgICB0aGlzLmRpYWdHcmlkRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIHRoaXMuY29tcGxldGVCYXJFbC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgY29uc3QgYWxsU29sdmVkID0gdGhpcy5zb2x2ZWRDYXNlcy5zaXplID49IENBU0VTLmxlbmd0aDtcbiAgICAgIHRoaXMuY29tcGxldGVDb3B5RWwudGV4dENvbnRlbnQgPSBhbGxTb2x2ZWRcbiAgICAgICAgPyAnQWxsIDMgbXVzZXVtIGRpbm9zYXVyIHBsYXRlcyB2ZXJpZmllZCEgRXhwbG9yZSBhbnkgc3BlY2ltZW4gb3IgcmVwbGF5LidcbiAgICAgICAgOiAnRmlsdGVyZWQganVuZ2xlIGxpZ2h0IHJldmVhbHMgdGhlIHRydWUgZmVhdGhlcmVkIHBsdW1hZ2UhJztcbiAgICAgIHRoaXMubmV4dENhc2VCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLmNhc2VJbmRleCA8IENBU0VTLmxlbmd0aCAtIDEgPyAnTkVYVCBTUEVDSU1FTiBcdTIxOTInIDogJ0JBQ0sgVE8gQ0FTRSAxIFx1MjE5Mic7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5jb21wbGV0ZUJhckVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgdGhpcy5kaWFnR3JpZEVsLnN0eWxlLmRpc3BsYXkgPSAnZ3JpZCc7XG5cbiAgICBpZiAoIXpEZWYgfHwgIXpzKSB7XG4gICAgICB0aGlzLmRyYXdlclRpdGxlRWwudGV4dENvbnRlbnQgPSAnU2VsZWN0IGEgRm9zc2lsIFNhbXBsZSBab25lJztcbiAgICAgIHRoaXMuc2NhblBpbGxzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgICB0aGlzLmNsdWVOb3RlRWwuY2xhc3NOYW1lID0gJ2NsdWUtbm90ZSc7XG4gICAgICB0aGlzLmNsdWVOb3RlRWwudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGFwIGFueSBudW1iZXJlZCBwaW4gb24gdGhlIGZvc3NpbCBzbGFiIHRvIHNjYW4gbWVsYW5vc29tZXMsIHJ1biBzcGVjdHJvc2NvcGUgdGVzdHMsIG9yIHRvZ2dsZSB0aGUgVVYgTGFtcC4nO1xuICAgICAgdGhpcy5kaWFnR3JpZEVsLmlubmVySFRNTCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd2VyVGl0bGVFbC50ZXh0Q29udGVudCA9IGBab25lICR7ekRlZi5pbmRleH06ICR7ekRlZi5uYW1lfWA7XG5cbiAgICAvLyBTY2FuIHByb2dyZXNzIHBpbGxzXG4gICAgdGhpcy5zY2FuUGlsbHNFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8c3BhbiBjbGFzcz1cInNjYW4tcGlsbCAke3pzLnV2U2Nhbm5lZCA/ICd1di1kb25lJyA6ICcnfVwiPlVWICR7enMudXZTY2FubmVkID8gJ1x1MjcxMycgOiAnXHUwMEI3J308L3NwYW4+XG4gICAgICA8c3BhbiBjbGFzcz1cInNjYW4tcGlsbCAke3pzLm1pY3JvU2Nhbm5lZCA/ICdkb25lJyA6ICcnfVwiPlNFTSAke3pzLm1pY3JvU2Nhbm5lZCA/ICdcdTI3MTMnIDogJ1x1MDBCNyd9PC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJzY2FuLXBpbGwgJHt6cy5zcGVjdHJvU2Nhbm5lZCA/ICdkb25lJyA6ICcnfVwiPlNQRUMgJHt6cy5zcGVjdHJvU2Nhbm5lZCA/ICdcdTI3MTMnIDogJ1x1MDBCNyd9PC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJzY2FuLXBpbGwgJHt6cy5xdWlsbFNjYW5uZWQgPyAnZG9uZScgOiAnJ31cIj5RVUlMTCAke3pzLnF1aWxsU2Nhbm5lZCA/ICdcdTI3MTMnIDogJ1x1MDBCNyd9PC9zcGFuPlxuICAgIGA7XG5cbiAgICAvLyBDb250ZXh0dWFsIGZvcmVuc2ljIGNsdWUgbm90ZVxuICAgIGlmICh6cy5zdGF0dXMgPT09ICdtaXh1cCcgJiYgenMubWl4dXBOb3RlKSB7XG4gICAgICB0aGlzLmNsdWVOb3RlRWwuY2xhc3NOYW1lID0gJ2NsdWUtbm90ZSBtaXh1cC1hbGVydCc7XG4gICAgICB0aGlzLmNsdWVOb3RlRWwudGV4dENvbnRlbnQgPSB6cy5taXh1cE5vdGU7XG4gICAgfSBlbHNlIGlmICh6cy5zdGF0dXMgPT09ICd2ZXJpZmllZCcpIHtcbiAgICAgIHRoaXMuY2x1ZU5vdGVFbC5jbGFzc05hbWUgPSAnY2x1ZS1ub3RlIHZlcmlmaWVkLW5vdGUnO1xuICAgICAgdGhpcy5jbHVlTm90ZUVsLnRleHRDb250ZW50ID0gekRlZi52ZXJpZmllZE5vdGU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2x1ZU5vdGVFbC5jbGFzc05hbWUgPSAnY2x1ZS1ub3RlJztcbiAgICAgIGlmICh0aGlzLnV2T24pIHtcbiAgICAgICAgdGhpcy5jbHVlTm90ZUVsLnRleHRDb250ZW50ID0gYFVWIExhbXA6ICR7ekRlZi51dlJldmVhbEhpbnR9YDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnc3BlY3Ryb3Njb3BlJykge1xuICAgICAgICB0aGlzLmNsdWVOb3RlRWwudGV4dENvbnRlbnQgPSBgU3BlY3Ryb3Njb3BlOiAke3pEZWYuc3BlY3Ryb05vdGV9YDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVUb29sID09PSAncXVpbGwnKSB7XG4gICAgICAgIHRoaXMuY2x1ZU5vdGVFbC50ZXh0Q29udGVudCA9IGBRdWlsbCBDYWxpcGVyOiAke3pEZWYucXVpbGxOb3RlfWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNsdWVOb3RlRWwudGV4dENvbnRlbnQgPSBgTWljcm9zY29wZTogJHt6RGVmLm1pY3Jvc2NvcGVOb3RlfWA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIDQgRGlhZ25vc2lzIE9wdGlvbiBDYXJkc1xuICAgIHRoaXMuZGlhZ0dyaWRFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG9wdCBvZiB0aGlzLmN1cnJlbnRDYXNlLm9wdGlvbnMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZGlhZy1jYXJkJztcbiAgICAgIGlmICh6cy5jaG9zZW5PcHRpb25JZCA9PT0gb3B0LmlkKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKHpzLnN0YXR1cyA9PT0gJ3ZlcmlmaWVkJyA/ICdzZWxlY3RlZC1jb3JyZWN0JyA6ICdzZWxlY3RlZC1taXh1cCcpO1xuICAgICAgfVxuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImRpYWctY2FyZC10b3BcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImRpYWctc3dhdGNoXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7b3B0LnN3YXRjaH07XCI+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuPiR7b3B0LmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkaWFnLXN1YlwiPiR7b3B0LnN1YmxhYmVsfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3VibWl0RGlhZ25vc2lzKG9wdC5pZCkpO1xuICAgICAgdGhpcy5kaWFnR3JpZEVsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgaWYgKHRoaXMuc3BlY3Ryb0FuaW0gPCAxKSB7XG4gICAgICB0aGlzLnNwZWN0cm9BbmltID0gTWF0aC5taW4oMSwgdGhpcy5zcGVjdHJvQW5pbSArIGR0ICogMi4yKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY2FzZUNvbXBsZXRlICYmIHRoaXMuY29tcGxldGVBbmltIDwgMSkge1xuICAgICAgdGhpcy5jb21wbGV0ZUFuaW0gPSBNYXRoLm1pbigxLCB0aGlzLmNvbXBsZXRlQW5pbSArIGR0ICogMS40KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCB6cyBvZiBPYmplY3QudmFsdWVzKHRoaXMuem9uZVN0YXRlcykpIHtcbiAgICAgIGlmICh6cy5zdGF0dXMgPT09ICd2ZXJpZmllZCcgJiYgenMucmV2ZWFsUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICAgIHpzLnJldmVhbFByb2dyZXNzID0gTWF0aC5taW4oMSwgenMucmV2ZWFsUHJvZ3Jlc3MgKyBkdCAqIDIuNCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucmVuZGVyZXIudXBkYXRlUGFydGljbGVzKGR0LCB0aGlzLmNhc2VDb21wbGV0ZSk7XG4gIH1cblxuICBwcml2YXRlIGxvb3Aobm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAobm93IC0gdGhpcy5sYXN0UmFmKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RSYWYgPSBub3c7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHtcbiAgICAgIGNhc2VEZWY6IHRoaXMuY3VycmVudENhc2UsXG4gICAgICB6b25lU3RhdGVzOiB0aGlzLnpvbmVTdGF0ZXMsXG4gICAgICBzZWxlY3RlZFpvbmVJZDogdGhpcy5zZWxlY3RlZFpvbmVJZCxcbiAgICAgIGhvdmVyZWRab25lSWQ6IHRoaXMuaG92ZXJlZFpvbmVJZCxcbiAgICAgIHV2T246IHRoaXMudXZPbixcbiAgICAgIGFjdGl2ZVRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgIHBvaW50ZXJYOiB0aGlzLnBvaW50ZXJYLFxuICAgICAgcG9pbnRlclk6IHRoaXMucG9pbnRlclksXG4gICAgICB0aW1lOiB0aGlzLnRpbWUsXG4gICAgICBjYXNlQ29tcGxldGU6IHRoaXMuY2FzZUNvbXBsZXRlLFxuICAgICAgY29tcGxldGVBbmltOiB0aGlzLmNvbXBsZXRlQW5pbSxcbiAgICAgIHNwZWN0cm9BbmltOiB0aGlzLnNwZWN0cm9BbmltLFxuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICB9KTtcblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgY2FzZUlkOiB0aGlzLmN1cnJlbnRDYXNlLmlkLFxuICAgICAgICBjYXNlSW5kZXg6IHRoaXMuY2FzZUluZGV4LFxuICAgICAgICB1dk9uOiB0aGlzLnV2T24sXG4gICAgICAgIGFjdGl2ZVRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgICAgc2VsZWN0ZWRab25lSWQ6IHRoaXMuc2VsZWN0ZWRab25lSWQsXG4gICAgICAgIHZlcmlmaWVkQ291bnQ6IDAsXG4gICAgICAgIHRvdGFsWm9uZXM6IHRoaXMuY3VycmVudENhc2Uuem9uZXMubGVuZ3RoLFxuICAgICAgICBtaXh1cENvdW50OiAwLFxuICAgICAgICBjYXNlQ29tcGxldGU6IHRoaXMuY2FzZUNvbXBsZXRlLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHtcbiAgICAgICAgICBjYXNlRGVmOiB0aGlzLmN1cnJlbnRDYXNlLFxuICAgICAgICAgIHpvbmVTdGF0ZXM6IHRoaXMuem9uZVN0YXRlcyxcbiAgICAgICAgICBzZWxlY3RlZFpvbmVJZDogdGhpcy5zZWxlY3RlZFpvbmVJZCxcbiAgICAgICAgICBob3ZlcmVkWm9uZUlkOiB0aGlzLmhvdmVyZWRab25lSWQsXG4gICAgICAgICAgdXZPbjogdGhpcy51dk9uLFxuICAgICAgICAgIGFjdGl2ZVRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgICAgICBwb2ludGVyWDogdGhpcy5wb2ludGVyWCxcbiAgICAgICAgICBwb2ludGVyWTogdGhpcy5wb2ludGVyWSxcbiAgICAgICAgICB0aW1lOiB0aGlzLnRpbWUsXG4gICAgICAgICAgY2FzZUNvbXBsZXRlOiB0aGlzLmNhc2VDb21wbGV0ZSxcbiAgICAgICAgICBjb21wbGV0ZUFuaW06IHRoaXMuY29tcGxldGVBbmltLFxuICAgICAgICAgIHNwZWN0cm9BbmltOiB0aGlzLnNwZWN0cm9BbmltLFxuICAgICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc2VsZWN0Wm9uZTogKGlkKSA9PiB0aGlzLnNlbGVjdFpvbmUoaWQpLFxuICAgICAgc3VibWl0RGlhZ25vc2lzOiAob3B0SWQpID0+IHRoaXMuc3VibWl0RGlhZ25vc2lzKG9wdElkKSxcbiAgICAgIHRvZ2dsZVV2OiAoKSA9PiB0aGlzLnRvZ2dsZVV2KCksXG4gICAgICBzZXRUb29sOiAodG9vbCkgPT4gdGhpcy5zZXRUb29sKHRvb2wpLFxuICAgICAgc2VsZWN0Q2FzZTogKGlkeCkgPT4gdGhpcy5zZWxlY3RDYXNlKGlkeCksXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgdmVyaWZpZWRDb3VudCA9IHRoaXMuY3VycmVudENhc2Uuem9uZXMuZmlsdGVyKFxuICAgICAgKHopID0+IHRoaXMuem9uZVN0YXRlc1t6LmlkXT8uc3RhdHVzID09PSAndmVyaWZpZWQnLFxuICAgICkubGVuZ3RoO1xuICAgIGNvbnN0IG1peHVwQ291bnQgPSB0aGlzLmN1cnJlbnRDYXNlLnpvbmVzLmZpbHRlcihcbiAgICAgICh6KSA9PiB0aGlzLnpvbmVTdGF0ZXNbei5pZF0/LnN0YXR1cyA9PT0gJ21peHVwJyxcbiAgICApLmxlbmd0aDtcblxuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBjYXNlSWQ6IHRoaXMuY3VycmVudENhc2UuaWQsXG4gICAgICBjYXNlSW5kZXg6IHRoaXMuY2FzZUluZGV4LFxuICAgICAgdXZPbjogdGhpcy51dk9uLFxuICAgICAgYWN0aXZlVG9vbDogdGhpcy5hY3RpdmVUb29sLFxuICAgICAgc2VsZWN0ZWRab25lSWQ6IHRoaXMuc2VsZWN0ZWRab25lSWQsXG4gICAgICB2ZXJpZmllZENvdW50LFxuICAgICAgdG90YWxab25lczogdGhpcy5jdXJyZW50Q2FzZS56b25lcy5sZW5ndGgsXG4gICAgICBtaXh1cENvdW50LFxuICAgICAgY2FzZUNvbXBsZXRlOiB0aGlzLmNhc2VDb21wbGV0ZSxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMucG9pbnRlclgpLCB5OiBNYXRoLnJvdW5kKHRoaXMucG9pbnRlclkpIH0sXG4gICAgfTtcbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgRGlub0ZvcmVuc2ljc0dhbWUoKTtcbmFwcC5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFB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LFVBQ1gsaUJBQWlCO0FBQUEsVUFDakIsY0FBYztBQUFBLFVBQ2QsZUFBZTtBQUFBLFlBQ2IsRUFBRSxJQUFJLE1BQU0sSUFBSSxNQUFNLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSyxFQUFFO0FBQUEsVUFDbkQ7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osZ0JBQWdCO0FBQUEsVUFDaEIsUUFBUTtBQUFBLFVBQ1IsY0FBYztBQUFBLFVBQ2QsYUFBYTtBQUFBLFVBQ2IsZUFBZTtBQUFBLFVBQ2YsV0FBVztBQUFBLFVBQ1gsaUJBQWlCO0FBQUEsVUFDakIsY0FBYztBQUFBLFVBQ2QsZUFBZTtBQUFBLFlBQ2IsRUFBRSxJQUFJLE1BQU0sSUFBSSxNQUFNLElBQUksS0FBTSxJQUFJLE1BQU0sS0FBSyxJQUFJO0FBQUEsWUFDbkQsRUFBRSxJQUFJLEtBQU0sSUFBSSxNQUFNLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSyxLQUFLO0FBQUEsVUFDdEQ7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osZ0JBQWdCO0FBQUEsVUFDaEIsUUFBUTtBQUFBLFVBQ1IsY0FBYztBQUFBLFVBQ2QsYUFBYTtBQUFBLFVBQ2IsZUFBZTtBQUFBLFVBQ2YsV0FBVztBQUFBLFVBQ1gsaUJBQWlCO0FBQUEsVUFDakIsY0FBYztBQUFBLFVBQ2QsZUFBZTtBQUFBLFlBQ2IsRUFBRSxJQUFJLE1BQU0sSUFBSSxNQUFNLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSyxLQUFLO0FBQUEsVUFDdEQ7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0Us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
