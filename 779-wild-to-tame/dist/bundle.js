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

  // src/species.ts
  var SPECIES_LIST = [
    {
      id: "corn",
      title: "Teosinte -> Sweet Corn",
      shortTitle: "Teosinte -> Corn",
      wildName: "Wild Teosinte",
      tameName: "Sweet Corn",
      scientificName: "Zea mays",
      resourceName: "Soil",
      tagline: "Transform stony grass seeds into plump golden ears of sweet corn.",
      goalHint: "Reach 70+ in all 3 traits (keep <= 92 & Diversity >= 25%)",
      accentColor: "#D99B26",
      traits: [
        {
          key: "plumpness",
          label: "Plumpness",
          shortLabel: "Plump",
          color: "#D99B26",
          wildRange: [8, 22],
          targetMin: 70,
          extremeThreshold: 92,
          extremeName: "Bursting Kernels",
          extremePenaltyText: "Fragile swollen kernels (+1 Soil, -5% Div)"
        },
        {
          key: "cobSize",
          label: "Cob Size",
          shortLabel: "Cob",
          color: "#2D6A4F",
          wildRange: [10, 24],
          targetMin: 70,
          extremeThreshold: 92,
          extremeName: "Brittle Giant Cob",
          extremePenaltyText: "Stalk snaps under weight (+1 Soil, -5% Div)"
        },
        {
          key: "sweetness",
          label: "Sweetness",
          shortLabel: "Sweet",
          color: "#E07A5F",
          wildRange: [6, 20],
          targetMin: 70,
          extremeThreshold: 92,
          extremeName: "Sugar-Rot Magnet",
          extremePenaltyText: "Attracts pests & blight (+1 Soil, -5% Div)"
        }
      ],
      cultivars: [
        {
          id: "sweet_corn",
          name: "Golden Heirloom Sweet Corn",
          scientificName: "Zea mays saccharata",
          summary: "Lush, full-rowed cobs bursting with tender golden kernels and resilient stalks.",
          check: ([p, c, s]) => p >= 70 && c >= 70 && s >= 70
        }
      ]
    },
    {
      id: "dog",
      title: "Wild Wolf -> Sled & Herding Dog",
      shortTitle: "Wolf -> Dog",
      wildName: "Timber Wolf",
      tameName: "Sled & Herding Dog",
      scientificName: "Canis lupus familiaris",
      resourceName: "Feed",
      tagline: "Co-evolve wary wild wolves into loyal, tireless sled and herding companions.",
      goalHint: "Reach 70+ in all 3 traits (keep <= 92 & Diversity >= 25%)",
      accentColor: "#35606C",
      traits: [
        {
          key: "tameness",
          label: "Tameness",
          shortLabel: "Tame",
          color: "#35606C",
          wildRange: [6, 20],
          targetMin: 70,
          extremeThreshold: 92,
          extremeName: "Perpetual Napper",
          extremePenaltyText: "Too docile to work (+1 Feed, -5% Div)"
        },
        {
          key: "endurance",
          label: "Endurance",
          shortLabel: "Endure",
          color: "#2D6A4F",
          wildRange: [22, 38],
          targetMin: 70,
          extremeThreshold: 92,
          extremeName: "Hyper-Zoomies",
          extremePenaltyText: "Burns double rations (+1 Feed, -5% Div)"
        },
        {
          key: "herding",
          label: "Herding",
          shortLabel: "Herd",
          color: "#C85A32",
          wildRange: [10, 26],
          targetMin: 70,
          extremeThreshold: 92,
          extremeName: "Obsessive Circler",
          extremePenaltyText: "Herds shadows nonstop (+1 Feed, -5% Div)"
        }
      ],
      cultivars: [
        {
          id: "sled_herding_dog",
          name: "Arctic Sled & Herding Dog",
          scientificName: "Canis lupus familiaris",
          summary: "Floppy-eared, warm-eyed working partner with thick winter stamina and keen herding focus.",
          check: ([t, e, h]) => t >= 70 && e >= 70 && h >= 70
        }
      ]
    },
    {
      id: "brassica",
      title: "Wild Mustard -> Brassica Trio",
      shortTitle: "Mustard -> Brassica",
      wildName: "Wild Mustard",
      tameName: "Kale / Broccoli / Cabbage",
      scientificName: "Brassica oleracea",
      resourceName: "Plot",
      tagline: "Branch one humble coastal weed into Kale, Broccoli, or Cabbage.",
      goalHint: "Push any branch trait to 75+ (keep <= 92 & Diversity >= 25%)",
      accentColor: "#2D6A4F",
      traits: [
        {
          key: "leafFrill",
          label: "Leaf Frill (Kale)",
          shortLabel: "Kale",
          color: "#2D6A4F",
          wildRange: [12, 26],
          targetMin: 75,
          extremeThreshold: 92,
          extremeName: "Frill Tangle",
          extremePenaltyText: "Traps dew & wilts (+1 Plot, -5% Div)"
        },
        {
          key: "floretDensity",
          label: "Florets (Broccoli)",
          shortLabel: "Broccoli",
          color: "#40916C",
          wildRange: [10, 24],
          targetMin: 75,
          extremeThreshold: 92,
          extremeName: "Bolted Mega-Crown",
          extremePenaltyText: "Crown splits open (+1 Plot, -5% Div)"
        },
        {
          key: "heartTightness",
          label: "Head (Cabbage)",
          shortLabel: "Cabbage",
          color: "#5B8E7D",
          wildRange: [8, 22],
          targetMin: 75,
          extremeThreshold: 92,
          extremeName: "Stone-Hard Head",
          extremePenaltyText: "Pressure-cracks core (+1 Plot, -5% Div)"
        }
      ],
      cultivars: [
        {
          id: "brassica_kale",
          name: "Emerald Curly Kale",
          scientificName: "Brassica oleracea var. sabellica",
          summary: "Deeply ruffled, nutrient-dense emerald leaves branching dramatically from the wild stem.",
          check: ([k, b, c]) => k >= 75 && k >= b && k >= c
        },
        {
          id: "brassica_broccoli",
          name: "Crown Heading Broccoli",
          scientificName: "Brassica oleracea var. italica",
          summary: "A lush, tightly packed dome of tender flower buds atop a sturdy garden stalk.",
          check: ([k, b, c]) => b >= 75 && b >= k && b >= c
        },
        {
          id: "brassica_cabbage",
          name: "Heirloom Head Cabbage",
          scientificName: "Brassica oleracea var. capitata",
          summary: "Crisp, densely folded terminal bud leaves forming a sweet, compact harvest head.",
          check: ([k, b, c]) => c >= 75 && c >= k && c >= b
        }
      ]
    }
  ];
  var SPECIES_MAP = {
    corn: SPECIES_LIST[0],
    dog: SPECIES_LIST[1],
    brassica: SPECIES_LIST[2]
  };

  // src/genetics.ts
  var STERILITY_THRESHOLD = 20;
  var WARNING_THRESHOLD = 35;
  var specimenCounter = 1;
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }
  function evaluateExtremes(species, traits) {
    const extremes = [];
    for (let i = 0; i < 3; i++) {
      const def = species.traits[i];
      if (traits[i] > def.extremeThreshold) {
        extremes.push({
          traitIndex: i,
          name: def.extremeName,
          penaltyText: def.extremePenaltyText
        });
      }
    }
    return extremes;
  }
  function makeCode(gen, idx) {
    const letter = String.fromCharCode(65 + idx % 26);
    return `G${gen}-${letter}`;
  }
  function createWildSpecimen(speciesId, generation, idx, isOutcross = false) {
    const species = SPECIES_MAP[speciesId];
    const traits = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const [lo, hi] = species.traits[i].wildRange;
      const bonus = idx % 3 === i ? randRange(5, 13) : randRange(-2, 4);
      traits[i] = Math.round(clamp(randRange(lo, hi) + bonus, 4, 48));
    }
    const alleles = Array.from({ length: 6 }, () => Number(Math.random().toFixed(3)));
    const extremes = evaluateExtremes(species, traits);
    return {
      id: `sp_${specimenCounter++}`,
      code: isOutcross ? `WILD-${generation}` : makeCode(generation, idx),
      generation,
      traits,
      alleles,
      tag: isOutcross ? "Outcross" : "Wild",
      viability: Math.round(randRange(86, 98)),
      sterile: false,
      culled: false,
      selected: false,
      feedCost: 1,
      extremes,
      seed: Math.floor(Math.random() * 1e5)
    };
  }
  function createInitialPopulation(speciesId) {
    const litter = [];
    for (let i = 0; i < 5; i++) {
      litter.push(createWildSpecimen(speciesId, 1, i, false));
    }
    return litter;
  }
  function computeParentDistance(a, b) {
    let alleleDiff = 0;
    for (let i = 0; i < a.alleles.length; i++) {
      alleleDiff += Math.abs(a.alleles[i] - b.alleles[i]);
    }
    alleleDiff /= a.alleles.length;
    let traitDiff = 0;
    for (let i = 0; i < 3; i++) {
      traitDiff += Math.abs(a.traits[i] - b.traits[i]) / 100;
    }
    traitDiff /= 3;
    return clamp(alleleDiff * 1.15 + traitDiff * 0.75, 0, 1);
  }
  function breedParents(speciesId, generation, parentA, parentB, currentDiversity) {
    const species = SPECIES_MAP[speciesId];
    const distance = computeParentDistance(parentA, parentB);
    const hadOutcross = parentA.tag === "Outcross" || parentB.tag === "Outcross";
    let diversityDelta;
    if (hadOutcross) {
      diversityDelta = Math.round(randRange(18, 25));
    } else {
      const similarityPenalty = (1 - distance) * 16;
      const selectionPressure = (parentA.traits[0] + parentA.traits[1] + parentA.traits[2] + parentB.traits[0] + parentB.traits[1] + parentB.traits[2]) / 600 * 8;
      diversityDelta = Math.round(4 - similarityPenalty - selectionPressure);
    }
    const parentExtremes = parentA.extremes.length + parentB.extremes.length;
    if (parentExtremes > 0) {
      diversityDelta -= parentExtremes * 5;
    }
    const newDiversity = clamp(Math.round(currentDiversity + diversityDelta), 4, 100);
    const sterilityCrisis = newDiversity < STERILITY_THRESHOLD;
    const count = sterilityCrisis ? 4 : newDiversity < WARNING_THRESHOLD ? 4 : 5;
    const offspring = [];
    let hadExtreme = false;
    for (let i = 0; i < count; i++) {
      const traits = [0, 0, 0];
      const specialtyIdx = i % 3;
      for (let t = 0; t < 3; t++) {
        const avg = (parentA.traits[t] + parentB.traits[t]) * 0.5;
        const top = Math.max(parentA.traits[t], parentB.traits[t]);
        const vigorBonus = newDiversity >= WARNING_THRESHOLD ? randRange(3, 10) : randRange(-3, 5);
        const specBoost = t === specialtyIdx ? randRange(4, 12) : randRange(-5, 5);
        const drift = (top - avg) * 0.45;
        const raw = avg + drift + vigorBonus + specBoost;
        traits[t] = Math.round(clamp(raw, 4, 100));
      }
      const alleles = parentA.alleles.map((alA, idx) => {
        const alB = parentB.alleles[idx];
        const pick = Math.random() < 0.5 ? alA : alB;
        const blend = pick * 0.8 + (alA + alB) * 0.5 * 0.2;
        const mut = (Math.random() - 0.5) * (newDiversity < WARNING_THRESHOLD ? 0.04 : 0.14);
        return Number(clamp(blend + mut, 0, 1).toFixed(3));
      });
      const extremes = evaluateExtremes(species, traits);
      if (extremes.length > 0) hadExtreme = true;
      const isSterile = sterilityCrisis;
      const viability = isSterile ? Math.round(randRange(5, 18)) : Math.round(clamp(newDiversity * 0.85 + randRange(8, 22) - extremes.length * 14, 24, 99));
      let tag = "Bred";
      if (isSterile) {
        tag = "Sterile";
      } else if (extremes.length > 0) {
        tag = "Extreme";
      } else if (hadOutcross) {
        tag = "Hybrid";
      } else if (newDiversity < WARNING_THRESHOLD) {
        tag = "Inbred";
      }
      offspring.push({
        id: `sp_${specimenCounter++}`,
        code: makeCode(generation, i),
        generation,
        traits,
        alleles,
        tag,
        viability,
        sterile: isSterile,
        culled: false,
        selected: false,
        feedCost: extremes.length > 0 ? 2 : 1,
        extremes,
        seed: Math.floor(Math.random() * 1e5)
      });
    }
    return {
      offspring,
      newDiversity,
      diversityDelta,
      sterilityCrisis,
      hadExtreme,
      hadOutcross
    };
  }
  function checkMilestone(speciesId, specimens, diversity) {
    if (diversity < 25) return null;
    const species = SPECIES_MAP[speciesId];
    for (const sp of specimens) {
      if (sp.sterile || sp.culled || sp.extremes.length > 0) continue;
      for (const cultivar of species.cultivars) {
        if (cultivar.check(sp.traits)) {
          return { cultivar, champion: sp };
        }
      }
    }
    return null;
  }
  function computeGenerationScore(specimens, diversity, generation) {
    const active = specimens.filter((s) => !s.culled && !s.sterile);
    if (active.length === 0) return 0;
    let bestAvg = 0;
    for (const s of active) {
      const avg = (s.traits[0] + s.traits[1] + s.traits[2]) / 3;
      if (avg > bestAvg) bestAvg = avg;
    }
    const diversityFactor = diversity / 100;
    const efficiencyBonus = Math.max(0, 18 - generation) * 12;
    return Math.round(bestAvg * 10 * (0.55 + 0.45 * diversityFactor) + efficiencyBonus);
  }

  // src/labCanvas.ts
  var LabBackgroundCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    motes = [];
    bursts = [];
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.resize();
      this.seedMotes();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    seedMotes() {
      const colors = ["rgba(45, 106, 79, 0.22)", "rgba(217, 155, 38, 0.24)", "rgba(53, 96, 108, 0.18)"];
      this.motes = [];
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 2 + Math.random() * 3.5,
          vx: (Math.random() - 0.5) * 14,
          vy: -6 - Math.random() * 12,
          alpha: 0.35 + Math.random() * 0.45,
          color: colors[i % colors.length]
        });
      }
    }
    spawnBurst(x, y, color, count = 16, shape = "circle") {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const spd = 45 + Math.random() * 130;
        this.bursts.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          size: 3 + Math.random() * 4.5,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          color,
          shape,
          rot: Math.random() * Math.PI * 2
        });
      }
    }
    spawnBreedWave(accentColor) {
      this.spawnBurst(this.width * 0.5, this.height * 0.46, accentColor, 22, "leaf");
    }
    spawnMilestoneCelebration() {
      const palette = ["#D99B26", "#2D6A4F", "#52B788", "#E07A5F"];
      for (let i = 0; i < 4; i++) {
        this.spawnBurst(
          this.width * (0.25 + i * 0.17),
          this.height * 0.38,
          palette[i % palette.length],
          18,
          "leaf"
        );
      }
    }
    update(dt) {
      const safeDt = Math.min(dt, 0.1);
      this.time += safeDt;
      for (const m of this.motes) {
        m.x += m.vx * safeDt + Math.sin(this.time + m.y * 0.01) * 4 * safeDt;
        m.y += m.vy * safeDt;
        if (m.y < -12) {
          m.y = this.height + 12;
          m.x = Math.random() * this.width;
        }
        if (m.x < -12) m.x = this.width + 12;
        if (m.x > this.width + 12) m.x = -12;
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const p = this.bursts[i];
        p.life += safeDt;
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.vy += 120 * safeDt;
        p.rot += safeDt * 3;
        if (p.life >= p.maxLife) {
          this.bursts.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "#F8F4E9");
      grad.addColorStop(1, "#E8DFC8");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      const gridStep = 40;
      ctx.strokeStyle = "rgba(45, 106, 79, 0.065)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = "rgba(45, 106, 79, 0.08)";
      ctx.lineWidth = 1.5;
      const helixX = Math.max(26, w * 0.03);
      ctx.beginPath();
      for (let y = 0; y <= h; y += 14) {
        const ox = Math.sin(y * 0.025 + this.time * 0.7) * 14;
        if (y === 0) ctx.moveTo(helixX + ox, y);
        else ctx.lineTo(helixX + ox, y);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let y = 0; y <= h; y += 14) {
        const ox = Math.sin(y * 0.025 + this.time * 0.7 + Math.PI) * 14;
        if (y === 0) ctx.moveTo(helixX + ox, y);
        else ctx.lineTo(helixX + ox, y);
      }
      ctx.stroke();
      ctx.restore();
      for (const m of this.motes) {
        ctx.save();
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const p of this.bursts) {
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "leaf") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  };

  // src/treeView.ts
  function renderEvolutionTree(container, history, species, selectedGen, onSelectGen) {
    const stepX = 76;
    const padL = 34;
    const padR = 34;
    const svgW = Math.max(320, padL + padR + Math.max(0, history.length - 1) * stepX);
    const svgH = 74;
    const midY = 38;
    const parts = [];
    parts.push(
      `<svg class="tree-svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Trait evolution tree">`
    );
    for (let i = 0; i < history.length; i++) {
      const node = history[i];
      const x = padL + i * stepX;
      if (i > 0) {
        const prevX = padL + (i - 1) * stepX;
        const stroke = node.hadSterility ? "#B5332A" : node.hadOutcross ? "#35606C" : "#2D6A4F";
        parts.push(
          `<line x1="${prevX}" y1="${midY}" x2="${x}" y2="${midY}" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" />`
        );
      }
      const twigs = Math.min(3, node.culledCount);
      for (let t = 0; t < twigs; t++) {
        const dir = t % 2 === 0 ? -1 : 1;
        const tx = x + 16 + t * 5;
        const ty = midY + dir * (16 + (t === 2 ? 7 : 0));
        parts.push(
          `<path d="M ${x} ${midY} Q ${x + 8} ${midY + dir * 6} ${tx} ${ty}" fill="none" stroke="rgba(166, 94, 68, 0.45)" stroke-width="1.3" stroke-dasharray="2.5 2" />`
        );
        parts.push(`<circle cx="${tx}" cy="${ty}" r="2.2" fill="rgba(166, 94, 68, 0.55)" />`);
      }
    }
    for (let i = 0; i < history.length; i++) {
      const node = history[i];
      const x = padL + i * stepX;
      const isActive = selectedGen === node.generation || selectedGen === null && i === history.length - 1;
      const fill = node.milestoneId ? "#D99B26" : node.hadSterility ? "#B5332A" : node.hadOutcross ? "#35606C" : "#2D6A4F";
      const ring = isActive ? `<circle cx="${x}" cy="${midY}" r="14" fill="none" stroke="${species.accentColor}" stroke-width="2" stroke-dasharray="3 2" />` : "";
      const shape = node.hadOutcross ? `<polygon points="${x},${midY - 10} ${x + 10},${midY} ${x},${midY + 10} ${x - 10},${midY}" fill="${fill}" stroke="#1C2B22" stroke-width="1.5" />` : `<circle cx="${x}" cy="${midY}" r="9.5" fill="${fill}" stroke="#1C2B22" stroke-width="1.5" />`;
      const badge = node.milestoneId ? `<text x="${x}" y="${midY - 14}" text-anchor="middle" font-size="11" fill="#D99B26">&#9733;</text>` : node.hadExtreme ? `<circle cx="${x + 8}" cy="${midY - 8}" r="3.5" fill="#B5332A" stroke="#FAF6EB" stroke-width="1" />` : "";
      parts.push(
        `<g class="tree-node" data-gen="${node.generation}" style="cursor:pointer">` + ring + shape + badge + `<text x="${x}" y="${midY + 3.5}" text-anchor="middle" font-family="SpaceMono, monospace" font-size="9" font-weight="700" fill="#FAF6EB">G${node.generation}</text><text x="${x}" y="${midY + 24}" text-anchor="middle" font-family="SpaceMono, monospace" font-size="9" fill="#3B4A41">${node.diversity}%</text></g>`
      );
    }
    parts.push("</svg>");
    container.innerHTML = parts.join("");
    container.scrollLeft = container.scrollWidth;
    container.querySelectorAll(".tree-node").forEach((el) => {
      el.addEventListener("click", () => {
        const gen = Number(el.dataset.gen);
        if (Number.isFinite(gen)) onSelectGen(gen);
      });
    });
  }

  // src/vectorArt.ts
  function lerp(a, b, t) {
    return a + (b - a) * Math.max(0, Math.min(1, t));
  }
  function lerpColor(hexA, hexB, t) {
    const c = Math.max(0, Math.min(1, t));
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const ar = a >> 16 & 255;
    const ag = a >> 8 & 255;
    const ab = a & 255;
    const br = b >> 16 & 255;
    const bg = b >> 8 & 255;
    const bb = b & 255;
    const r = Math.round(ar + (br - ar) * c);
    const g = Math.round(ag + (bg - ag) * c);
    const bl = Math.round(ab + (bb - ab) * c);
    return `rgb(${r}, ${g}, ${bl})`;
  }
  function drawSpecimenVector(ctx, w, h, speciesId, specimen, time = 0) {
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.52;
    const plateR = Math.min(w, h) * 0.43;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, plateR, 0, Math.PI * 2);
    ctx.fillStyle = specimen.sterile ? "#E5E0D5" : "#FAF6EB";
    ctx.fill();
    ctx.strokeStyle = specimen.sterile ? "rgba(130, 118, 104, 0.4)" : "rgba(45, 106, 79, 0.22)";
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(28, 43, 34, 0.16)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const ang = i * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (plateR - 4), cy + Math.sin(ang) * (plateR - 4));
      ctx.lineTo(cx + Math.cos(ang) * (plateR + 4), cy + Math.sin(ang) * (plateR + 4));
      ctx.stroke();
    }
    ctx.restore();
    if (specimen.sterile) {
      ctx.globalAlpha = 0.62;
    }
    if (speciesId === "corn") {
      drawCorn(ctx, cx, cy, plateR, specimen, time);
    } else if (speciesId === "dog") {
      drawDog(ctx, cx, cy, plateR, specimen, time);
    } else {
      drawBrassica(ctx, cx, cy, plateR, specimen, time);
    }
    if (specimen.sterile) {
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = "#B5332A";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - plateR * 0.35, cy - plateR * 0.35);
      ctx.lineTo(cx + plateR * 0.35, cy + plateR * 0.35);
      ctx.moveTo(cx + plateR * 0.35, cy - plateR * 0.35);
      ctx.lineTo(cx - plateR * 0.35, cy + plateR * 0.35);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawCorn(ctx, cx, cy, r, sp, time) {
    const plump = sp.traits[0] / 100;
    const cob = sp.traits[1] / 100;
    const sweet = sp.traits[2] / 100;
    const brittleCob = sp.traits[1] > 92;
    const bursting = sp.traits[0] > 92;
    const sugarRot = sp.traits[2] > 92;
    const ink = "#1C2B22";
    const sway = Math.sin(time * 2.1 + sp.seed) * 0.03;
    ctx.save();
    ctx.translate(cx, cy + r * 0.14);
    ctx.rotate(brittleCob ? 0.24 + sway : sway);
    const stalkH = r * 0.42;
    const stalkW = lerp(3.5, 9, cob);
    ctx.fillStyle = lerpColor("#6B7A47", "#4E8C57", cob);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-stalkW * 0.5, r * 0.25, stalkW, stalkH, 3);
    ctx.fill();
    ctx.stroke();
    if (brittleCob) {
      ctx.strokeStyle = "#B5332A";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-stalkW, r * 0.42);
      ctx.lineTo(0, r * 0.37);
      ctx.lineTo(stalkW, r * 0.46);
      ctx.stroke();
    }
    const cobH = lerp(r * 0.72, r * 1.28, cob) * (brittleCob ? 1.12 : 1);
    const cobW = lerp(r * 0.16, r * 0.54, cob * 0.55 + plump * 0.45);
    const topY = -cobH * 0.62;
    const botY = cobH * 0.38;
    const huskColor = lerpColor("#7A8B52", "#3F8252", cob);
    const huskLight = lerpColor("#9AAB6B", "#68AD73", cob);
    const drawHusk = (dir, spread, lenScale) => {
      ctx.beginPath();
      ctx.moveTo(0, botY + 4);
      ctx.quadraticCurveTo(
        dir * (cobW * 1.15 + spread * r * 0.25),
        lerp(botY, topY, 0.35),
        dir * (cobW * 0.9 + spread * r * 0.38),
        lerp(botY, topY, 0.65 * lenScale)
      );
      ctx.quadraticCurveTo(
        dir * (cobW * 0.45),
        lerp(botY, topY, 0.48),
        0,
        botY - 4
      );
      ctx.closePath();
      ctx.fillStyle = spread > 0.5 ? huskLight : huskColor;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };
    drawHusk(-1, 0.85, 0.95);
    drawHusk(1, 0.85, 0.92);
    const silkCount = Math.round(lerp(2, 9, sweet));
    ctx.strokeStyle = lerpColor("#8D7F5E", "#E3A73B", sweet);
    ctx.lineWidth = 1.25;
    for (let i = 0; i < silkCount; i++) {
      const u = silkCount === 1 ? 0 : i / (silkCount - 1) * 2 - 1;
      ctx.beginPath();
      ctx.moveTo(u * cobW * 0.22, topY + 2);
      ctx.quadraticCurveTo(
        u * cobW * 0.75 + Math.sin(time * 2.5 + i) * 3,
        topY - r * 0.18,
        u * cobW * 1.15,
        topY - r * lerp(0.12, 0.28, sweet)
      );
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, (topY + botY) * 0.5, cobW * 0.52, cobH * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = lerpColor("#8E8265", "#C89828", sweet);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const cols = Math.max(1, Math.round(lerp(1, 6, plump * 0.65 + cob * 0.35)));
    const rows = Math.max(5, Math.round(lerp(6, 11, cob * 0.6 + plump * 0.4)));
    const kernelFill = lerpColor("#6D6249", "#F4C44E", sweet);
    const kernelHi = lerpColor("#9A8E6F", "#FFF0A8", sweet);
    for (let row = 0; row < rows; row++) {
      const v = (row + 0.5) / rows;
      const y = lerp(topY + 5, botY - 5, v);
      const taper = Math.sin(v * Math.PI);
      const rowHalfW = cobW * 0.46 * (0.35 + 0.65 * taper);
      const rowCols = Math.max(1, Math.round(cols * (0.45 + 0.55 * taper)));
      for (let col = 0; col < rowCols; col++) {
        const u = rowCols === 1 ? 0 : col / (rowCols - 1) * 2 - 1;
        const x = u * rowHalfW * 0.82;
        const kw = lerp(4.2, cobW / Math.max(2, cols) * 1.12, plump) * (bursting ? 1.22 : 1);
        const kh = cobH / rows * lerp(0.74, 0.96, plump) * (bursting ? 1.16 : 1);
        ctx.fillStyle = (row + col) % 3 === 0 ? kernelHi : kernelFill;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.1;
        if (plump < 0.28) {
          ctx.beginPath();
          ctx.moveTo(x, y - kh * 0.55);
          ctx.lineTo(x + kw * 0.55, y + kh * 0.45);
          ctx.lineTo(x - kw * 0.55, y + kh * 0.45);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.roundRect(x - kw * 0.5, y - kh * 0.48, kw, kh * 0.96, Math.min(kw, kh) * 0.42);
          ctx.fill();
          ctx.stroke();
          if (sweet > 0.45) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
            ctx.beginPath();
            ctx.ellipse(x - kw * 0.14, y - kh * 0.14, kw * 0.15, kh * 0.14, -0.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (bursting && (row + col) % 4 === 0) {
          ctx.strokeStyle = "#B5332A";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - kw * 0.25, y - kh * 0.15);
          ctx.lineTo(x + kw * 0.2, y + kh * 0.2);
          ctx.stroke();
        }
      }
    }
    drawHusk(-1, 0.22, 0.55);
    drawHusk(1, 0.22, 0.52);
    if (sugarRot) {
      ctx.fillStyle = "#D97706";
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * cobW * 0.55;
        const dy = botY + 8 + (time * 18 + i * 7) % 10;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#1C2B22";
      for (let i = 0; i < 3; i++) {
        const ang = time * 3.5 + i * 2.1;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * (cobW * 0.95), topY + 12 + Math.sin(ang * 1.4) * 14, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawDog(ctx, cx, cy, r, sp, time) {
    const tame = sp.traits[0] / 100;
    const endure = sp.traits[1] / 100;
    const herd = sp.traits[2] / 100;
    const napper = sp.traits[0] > 92;
    const zoomies = sp.traits[1] > 92;
    const circler = sp.traits[2] > 92;
    const ink = "#1C2B22";
    const baseCoat = lerpColor("#76736C", "#C48A52", tame * 0.7 + herd * 0.3);
    const darkCoat = lerpColor("#4D4B46", "#3A322C", herd * 0.75 + endure * 0.25);
    const creamCoat = lerpColor("#B7B2A6", "#F8F2E4", tame * 0.65 + endure * 0.35);
    ctx.save();
    const jitterX = zoomies ? Math.sin(time * 28) * 3.5 : 0;
    ctx.translate(cx + jitterX, cy + r * 0.08);
    const wag = Math.sin(time * (zoomies ? 14 : 4.2) + sp.seed) * lerp(0.05, 0.28, tame);
    ctx.save();
    ctx.translate(r * 0.34, r * 0.14);
    ctx.rotate(lerp(0.65, -0.75, endure * 0.55 + tame * 0.45) + wag);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const tailW = lerp(5, 13, endure);
    ctx.quadraticCurveTo(r * 0.28, -r * lerp(0.05, 0.42, endure), r * 0.12, -r * lerp(0.18, 0.54, endure));
    ctx.quadraticCurveTo(r * 0.02, -r * lerp(0.1, 0.28, endure), 0, tailW * 0.55);
    ctx.closePath();
    ctx.fillStyle = endure > 0.5 ? creamCoat : darkCoat;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    const bodyRx = r * lerp(0.36, 0.42, endure);
    const bodyRy = r * lerp(0.24, 0.3, endure);
    ctx.beginPath();
    ctx.ellipse(r * 0.06, r * 0.18, bodyRx, bodyRy, -0.06, 0, Math.PI * 2);
    ctx.fillStyle = baseCoat;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.stroke();
    if (endure > 0.35 || herd > 0.35) {
      ctx.beginPath();
      ctx.ellipse(-r * 0.12, r * 0.12, r * lerp(0.16, 0.26, endure), r * lerp(0.18, 0.25, endure), 0.25, 0, Math.PI * 2);
      ctx.fillStyle = creamCoat;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    if (tame > 0.45 || herd > 0.45) {
      ctx.beginPath();
      ctx.ellipse(r * 0.18, r * 0.12, r * 0.18, r * 0.13, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = darkCoat;
      ctx.fill();
    }
    const legSpread = zoomies ? Math.sin(time * 22) * 5 : 0;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = creamCoat;
    const legPositions = [-r * 0.16 - legSpread * 0.4, -r * 0.04 + legSpread * 0.4, r * 0.22 - legSpread * 0.4, r * 0.32 + legSpread * 0.4];
    for (let i = 0; i < 4; i++) {
      const lx = legPositions[i];
      const lw = lerp(6, 9, endure);
      ctx.beginPath();
      ctx.roundRect(lx - lw * 0.5, r * 0.32, lw, r * 0.26, 3);
      ctx.fill();
      ctx.stroke();
    }
    const hx = -r * 0.2;
    const hy = -r * 0.16 + (napper ? r * 0.12 : 0);
    const drawEar = (side) => {
      ctx.save();
      ctx.translate(hx + side * r * 0.18, hy - r * 0.18);
      ctx.beginPath();
      if (tame < 0.45) {
        const tilt = lerp(0, side * 0.45, tame / 0.45);
        ctx.rotate(tilt);
        ctx.moveTo(-r * 0.08, r * 0.04);
        ctx.lineTo(side * r * 0.04, -r * 0.28);
        ctx.lineTo(r * 0.1, r * 0.04);
        ctx.closePath();
      } else {
        const flop = (tame - 0.45) / 0.55;
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(
          side * r * lerp(0.18, 0.26, flop),
          -r * lerp(0.14, 0.02, flop),
          side * r * lerp(0.14, 0.22, flop),
          r * lerp(0.08, 0.28, flop)
        );
        ctx.quadraticCurveTo(side * r * 0.04, r * lerp(0.14, 0.22, flop), -side * r * 0.04, r * 0.04);
        ctx.closePath();
      }
      ctx.fillStyle = darkCoat;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    };
    drawEar(-1);
    drawEar(1);
    const headRx = r * lerp(0.24, 0.29, tame);
    const headRy = r * lerp(0.22, 0.26, tame);
    ctx.beginPath();
    ctx.ellipse(hx, hy, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = baseCoat;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.stroke();
    if (herd > 0.35) {
      ctx.beginPath();
      ctx.moveTo(hx, hy - headRy * 0.92);
      ctx.lineTo(hx + r * 0.06, hy + r * 0.04);
      ctx.lineTo(hx - r * 0.06, hy + r * 0.04);
      ctx.closePath();
      ctx.fillStyle = creamCoat;
      ctx.fill();
    }
    const muzzleLen = r * lerp(0.26, 0.16, tame);
    ctx.beginPath();
    ctx.ellipse(hx - muzzleLen * 0.52, hy + r * 0.08, muzzleLen * 0.65, r * 0.11, 0, 0, Math.PI * 2);
    ctx.fillStyle = creamCoat;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(hx - muzzleLen * 1.02, hy + r * 0.05, r * 0.06, r * 0.045, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#1C2B22";
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx - muzzleLen * 0.9, hy + r * 0.13);
    if (tame > 0.5) {
      ctx.quadraticCurveTo(hx - muzzleLen * 0.45, hy + r * 0.2, hx - muzzleLen * 0.15, hy + r * 0.12);
    } else {
      ctx.lineTo(hx - muzzleLen * 0.2, hy + r * 0.13);
    }
    ctx.stroke();
    const ex = hx - r * 0.08;
    const ey = hy - r * 0.04;
    if (napper) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = "#B5332A";
      ctx.font = "bold 11px SpaceMono, monospace";
      const floatY = time * 12 % 12;
      ctx.fillText("Zzz", hx + r * 0.18, hy - r * 0.34 - floatY * 0.5);
    } else {
      ctx.beginPath();
      ctx.ellipse(ex, ey, r * lerp(0.05, 0.062, tame), r * lerp(0.032, 0.062, tame), lerp(-0.22, 0, tame), 0, Math.PI * 2);
      ctx.fillStyle = lerpColor("#E0A82E", "#2B1F19", tame);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ex - 1.5, ey - 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (zoomies) {
      ctx.strokeStyle = "#B5332A";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const ly = -r * 0.05 + i * 11;
        ctx.beginPath();
        ctx.moveTo(r * 0.48, ly);
        ctx.lineTo(r * 0.72, ly);
        ctx.stroke();
      }
    }
    if (circler) {
      ctx.strokeStyle = "#B5332A";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(0, -r * 0.45, r * 0.22, time * 2, time * 2 + Math.PI * 1.45);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
  function drawBrassica(ctx, cx, cy, r, sp, time) {
    const kale = sp.traits[0] / 100;
    const broc = sp.traits[1] / 100;
    const cabb = sp.traits[2] / 100;
    const frillTangle = sp.traits[0] > 92;
    const boltedCrown = sp.traits[1] > 92;
    const stoneHead = sp.traits[2] > 92;
    const ink = "#1C2B22";
    const sway = Math.sin(time * 1.9 + sp.seed) * 0.025;
    ctx.save();
    ctx.translate(cx, cy + r * 0.28);
    ctx.rotate(sway);
    const stalkW = lerp(5, 18, Math.max(broc, kale * 0.6));
    const stalkH = r * lerp(0.55, 0.28, cabb);
    ctx.fillStyle = lerpColor("#7A9B56", "#4E8F5B", Math.max(kale, broc));
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-stalkW * 0.5, -stalkH * 0.4, stalkW, stalkH, 4);
    ctx.fill();
    ctx.stroke();
    const leafCount = Math.round(lerp(4, 10, kale));
    const leafLen = r * lerp(0.38, 0.78, kale);
    const leafFill = lerpColor("#6E9B5C", "#1F6347", kale);
    for (let i = 0; i < leafCount; i++) {
      const t = leafCount === 1 ? 0 : i / (leafCount - 1);
      const angle = lerp(-Math.PI * 0.88, -Math.PI * 0.12, t);
      ctx.save();
      ctx.translate(0, -stalkH * 0.25);
      ctx.rotate(angle + Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const frillAmp = lerp(1.5, 9.5, kale) * (frillTangle ? 1.45 : 1);
      const steps = 8;
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const wOff = Math.sin(u * Math.PI) * r * lerp(0.11, 0.22, kale) + Math.sin(u * Math.PI * 5) * frillAmp * 0.45;
        ctx.lineTo(-wOff, -u * leafLen);
      }
      for (let s = steps; s >= 1; s--) {
        const u = s / steps;
        const wOff = Math.sin(u * Math.PI) * r * lerp(0.11, 0.22, kale) + Math.sin(u * Math.PI * 5) * frillAmp * 0.45;
        ctx.lineTo(wOff, -u * leafLen);
      }
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? leafFill : lerpColor(leafFill, "#52B788", 0.3);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.strokeStyle = "rgba(245, 240, 228, 0.55)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(0, -leafLen * 0.82);
      ctx.stroke();
      ctx.restore();
    }
    if (broc > 0.22) {
      const domeR = r * lerp(0.16, 0.52, broc) * (boltedCrown ? 1.15 : 1);
      const domeY = -stalkH * 0.45 - domeR * 0.45;
      const florets = Math.round(lerp(5, 15, broc));
      for (let i = 0; i < florets; i++) {
        const ang = lerp(-Math.PI * 0.95, -Math.PI * 0.05, i / Math.max(1, florets - 1));
        const dist = domeR * (i % 2 === 0 ? 0.65 : 0.34);
        const fx = Math.cos(ang) * dist;
        const fy = domeY + Math.sin(ang) * dist * 0.72;
        const fr = domeR * lerp(0.28, 0.38, broc);
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? "#2D6A4F" : "#1E513A";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
      if (boltedCrown) {
        ctx.strokeStyle = "#B5332A";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, domeY - domeR * 0.65);
        ctx.lineTo(-5, domeY - domeR * 0.2);
        ctx.lineTo(4, domeY + domeR * 0.2);
        ctx.stroke();
      }
    }
    if (cabb > 0.24) {
      const headR = r * lerp(0.16, 0.48, cabb);
      const headY = -stalkH * 0.38 - headR * 0.42;
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.fillStyle = lerpColor("#A7D397", "#DCEFD0", cabb);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.strokeStyle = "#3B7A57";
      ctx.lineWidth = 1.4;
      for (let l = 0; l < 3; l++) {
        const lr = headR * (0.82 - l * 0.22);
        ctx.beginPath();
        ctx.arc(l * 2 - 2, headY, lr, -Math.PI * 0.75 + l * 0.4, Math.PI * 0.45 + l * 0.3);
        ctx.stroke();
      }
      if (stoneHead) {
        ctx.strokeStyle = "#B5332A";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-headR * 0.4, headY - headR * 0.3);
        ctx.lineTo(0, headY);
        ctx.lineTo(headR * 0.35, headY - headR * 0.15);
        ctx.moveTo(0, headY);
        ctx.lineTo(-headR * 0.1, headY + headR * 0.45);
        ctx.stroke();
      }
    }
    const wildness = 1 - Math.max(kale, broc, cabb);
    if (wildness > 0.22) {
      const flowers = Math.max(2, Math.round(wildness * 6));
      for (let i = 0; i < flowers; i++) {
        const fx = (i - (flowers - 1) * 0.5) * r * 0.22;
        const fy = -stalkH * 0.65 - Math.abs(Math.sin(i * 1.7 + sp.seed)) * r * 0.28;
        ctx.fillStyle = "#F2C94C";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 0.9;
        for (let p = 0; p < 4; p++) {
          const ang = p * Math.PI / 2 + 0.4;
          ctx.beginPath();
          ctx.ellipse(fx + Math.cos(ang) * 4, fy + Math.sin(ang) * 4, 3.2, 2.1, ang, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedMilestones: [],
    bestScore: 0,
    totalGenerationsBred: 0
  };
  var FEED_CAPACITY = 3;
  var WildToTameGame = class {
    bgCanvas;
    audio = createAudio({ bgmVolume: 0.34, sfxVolume: 0.72, muteStorageKey: "wtt_muted" });
    audioLoaded = false;
    audioUnlocked = false;
    screen = "title";
    paused = false;
    animTime = 0;
    lastRaf = 0;
    speciesId = "corn";
    generation = 1;
    diversity = 88;
    score = 0;
    lives = 2;
    // Emergency Wild Outcross rescues remaining
    outcrossCooldown = 0;
    sterilityCrisis = false;
    milestoneUnlocked = null;
    unlockedThisRun = /* @__PURE__ */ new Set();
    selectedTreeGen = null;
    toastMessage = "Select 2 parents to breed Gen 2";
    specimens = [];
    history = [];
    specimenCanvases = /* @__PURE__ */ new Map();
    titlePreviewCanvases = /* @__PURE__ */ new Map();
    titlePreviewSpecimens;
    championSpecimen = null;
    save = { ...DEFAULT_SAVE };
    // DOM references
    elSpeciesTabs = document.getElementById("species-tabs");
    elHudGen = document.getElementById("hud-gen");
    elHudDiv = document.getElementById("hud-diversity");
    elBarDiv = document.getElementById("bar-diversity");
    elPillDiv = document.getElementById("pill-diversity");
    elHudResLabel = document.getElementById("hud-resource-label");
    elHudFeed = document.getElementById("hud-feed");
    elPillFeed = document.getElementById("pill-feed");
    elHudScore = document.getElementById("hud-score");
    elStatusStrip = document.getElementById("status-strip");
    elStatusLeft = document.getElementById("status-left");
    elToastNote = document.getElementById("toast-note");
    elGrid = document.getElementById("specimen-grid");
    elDockInfo = document.getElementById("dock-info");
    elBtnOutcross = document.getElementById("btn-outcross");
    elBtnBreed = document.getElementById("btn-breed");
    elBtnMute = document.getElementById("btn-mute");
    elBtnReset = document.getElementById("btn-reset");
    elTreeContainer = document.getElementById("tree-container");
    elTreeInspector = document.getElementById("tree-inspector");
    elOverlayTitle = document.getElementById("overlay-title");
    elTitlePicker = document.getElementById("title-lineage-picker");
    elStartBtn = document.getElementById("start-btn");
    elOverlayMilestone = document.getElementById("overlay-milestone");
    elMsTitle = document.getElementById("ms-title");
    elMsSummary = document.getElementById("ms-summary");
    elMsStats = document.getElementById("ms-stats");
    elMsCanvas = document.getElementById("ms-canvas");
    elOverlayGameover = document.getElementById("overlay-gameover");
    elGoSummary = document.getElementById("go-summary");
    constructor() {
      const canvas = document.getElementById("bg-canvas");
      this.bgCanvas = new LabBackgroundCanvas(canvas);
      this.titlePreviewSpecimens = {
        corn: { ...createWildSpecimen("corn", 1, 0), traits: [76, 78, 82], code: "CORN" },
        dog: { ...createWildSpecimen("dog", 1, 0), traits: [80, 76, 74], code: "DOG" },
        brassica: { ...createWildSpecimen("brassica", 1, 0), traits: [35, 82, 32], code: "BRAS" }
      };
      this.initAudio();
      this.bindEvents();
      this.initLineage("corn");
      this.renderTitlePicker();
      this.hydrateSave();
      this.exposeHandle();
      this.lastRaf = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("wtt_progress_v1", DEFAULT_SAVE);
        this.save = {
          ...DEFAULT_SAVE,
          ...loaded,
          unlockedMilestones: Array.isArray(loaded.unlockedMilestones) ? loaded.unlockedMilestones : [],
          bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
          totalGenerationsBred: Number.isFinite(loaded.totalGenerationsBred) ? loaded.totalGenerationsBred : 0
        };
        this.renderSpeciesTabs();
      } catch {
      }
    }
    async persistSave() {
      try {
        await saveState("wtt_progress_v1", this.save);
      } catch {
      }
    }
    initAudio() {
      this.audio.load({
        bgm: "assets/audio/bgm_lab.mp3",
        select: "assets/audio/select.wav",
        cull: "assets/audio/cull.wav",
        breed: "assets/audio/breed.wav",
        outcross: "assets/audio/outcross.wav",
        milestone: "assets/audio/milestone.wav",
        warning: "assets/audio/warning.wav",
        extreme: "assets/audio/extreme.wav"
      }).then(() => {
        this.audioLoaded = true;
        if (this.audioUnlocked && !this.audio.isMuted()) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.45, fadeMs: 600 });
        }
      }).catch(() => {
      });
      this.updateMuteIcon();
    }
    unlockAudio() {
      if (this.audioUnlocked) return;
      this.audioUnlocked = true;
      this.audio.unlock();
      if (this.audioLoaded && !this.audio.isMuted()) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.45, fadeMs: 500 });
      }
    }
    playSfx(key) {
      if (!this.audioUnlocked) this.unlockAudio();
      if (this.audioLoaded) {
        this.audio.playSfx(key, { jitter: 0.04 });
      }
    }
    updateMuteIcon() {
      this.elBtnMute.innerHTML = this.audio.isMuted() ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
    }
    bindEvents() {
      window.addEventListener("resize", () => this.bgCanvas.resize());
      const onFirstGesture = () => this.unlockAudio();
      window.addEventListener("pointerdown", onFirstGesture, { once: true });
      this.elStartBtn.addEventListener("click", () => {
        this.unlockAudio();
        this.startGame(this.speciesId);
      });
      this.elBtnMute.addEventListener("click", () => {
        this.unlockAudio();
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      this.elBtnReset.addEventListener("click", () => {
        this.unlockAudio();
        this.playSfx("cull");
        this.initLineage(this.speciesId);
      });
      this.elBtnBreed.addEventListener("click", () => {
        this.unlockAudio();
        this.breedNextGeneration();
      });
      this.elBtnOutcross.addEventListener("click", () => {
        this.unlockAudio();
        this.introduceOutcross();
      });
      document.getElementById("ms-continue").addEventListener("click", () => {
        this.elOverlayMilestone.classList.add("hidden");
        this.toastMessage = "Endless mode: keep refining or try another branch!";
        this.renderUI();
      });
      document.getElementById("ms-switch").addEventListener("click", () => {
        this.elOverlayMilestone.classList.add("hidden");
        this.switchToNextSpecies();
      });
      document.getElementById("ms-new").addEventListener("click", () => {
        this.elOverlayMilestone.classList.add("hidden");
        this.initLineage(this.speciesId);
      });
      document.getElementById("go-retry").addEventListener("click", () => {
        this.elOverlayGameover.classList.add("hidden");
        this.screen = "playing";
        this.initLineage(this.speciesId);
      });
      document.getElementById("go-switch").addEventListener("click", () => {
        this.elOverlayGameover.classList.add("hidden");
        this.screen = "playing";
        this.switchToNextSpecies();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.unlockAudio();
            this.startGame(this.speciesId);
          }
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key >= "1" && e.key <= "6") {
          const idx = Number(e.key) - 1;
          this.selectParent(idx);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.breedNextGeneration();
        } else if (e.key.toLowerCase() === "o") {
          this.introduceOutcross();
        } else if (e.key.toLowerCase() === "m") {
          this.audio.toggleMute();
          this.updateMuteIcon();
        }
      });
    }
    renderTitlePicker() {
      this.elTitlePicker.innerHTML = "";
      this.titlePreviewCanvases.clear();
      for (const sp of SPECIES_LIST) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `lineage-option${sp.id === this.speciesId ? " active" : ""}`;
        card.dataset.species = sp.id;
        const canvas = document.createElement("canvas");
        canvas.className = "lineage-preview-canvas";
        canvas.width = 192;
        canvas.height = 164;
        this.titlePreviewCanvases.set(sp.id, canvas);
        const h3 = document.createElement("h3");
        h3.textContent = sp.shortTitle;
        const p = document.createElement("p");
        p.textContent = sp.tagline;
        card.append(canvas, h3, p);
        card.addEventListener("click", () => {
          this.speciesId = sp.id;
          this.initLineage(sp.id);
          this.elTitlePicker.querySelectorAll(".lineage-option").forEach((el) => {
            el.classList.toggle("active", el.dataset.species === sp.id);
          });
        });
        this.elTitlePicker.appendChild(card);
      }
    }
    switchToNextSpecies() {
      const order = ["corn", "dog", "brassica"];
      const next = order[(order.indexOf(this.speciesId) + 1) % order.length];
      this.initLineage(next);
    }
    startGame(id) {
      if (id && id !== this.speciesId) {
        this.initLineage(id);
      }
      this.screen = "playing";
      this.elOverlayTitle.classList.add("hidden");
      this.elOverlayGameover.classList.add("hidden");
      this.elOverlayMilestone.classList.add("hidden");
      this.playSfx("breed");
      this.bgCanvas.spawnBreedWave(SPECIES_MAP[this.speciesId].accentColor);
      this.renderUI();
    }
    initLineage(id) {
      this.speciesId = id;
      this.generation = 1;
      this.diversity = 88;
      this.score = 0;
      this.lives = 2;
      this.outcrossCooldown = 0;
      this.sterilityCrisis = false;
      this.milestoneUnlocked = null;
      this.unlockedThisRun.clear();
      this.selectedTreeGen = null;
      this.specimens = createInitialPopulation(id);
      this.toastMessage = `Select 2 parents to breed Gen 2`;
      const avg = this.computeAverageTraits(this.specimens);
      this.history = [
        {
          generation: 1,
          avgTraits: avg,
          bestTraits: this.computeBestTraits(this.specimens),
          diversity: this.diversity,
          culledCount: 0,
          selectedCodes: [],
          hadOutcross: false,
          hadExtreme: false,
          hadSterility: false,
          milestoneId: null,
          milestoneName: null
        }
      ];
      this.renderUI();
    }
    computeAverageTraits(list) {
      const active = list.filter((s) => !s.culled);
      if (active.length === 0) return [0, 0, 0];
      const sum = [0, 0, 0];
      for (const s of active) {
        sum[0] += s.traits[0];
        sum[1] += s.traits[1];
        sum[2] += s.traits[2];
      }
      return [
        Math.round(sum[0] / active.length),
        Math.round(sum[1] / active.length),
        Math.round(sum[2] / active.length)
      ];
    }
    computeBestTraits(list) {
      const best = [0, 0, 0];
      for (const s of list) {
        if (s.culled) continue;
        best[0] = Math.max(best[0], s.traits[0]);
        best[1] = Math.max(best[1], s.traits[1]);
        best[2] = Math.max(best[2], s.traits[2]);
      }
      return best;
    }
    selectParent(index) {
      const sp = this.specimens[index];
      if (!sp || sp.culled || sp.sterile) return;
      if (sp.selected) {
        sp.selected = false;
        this.playSfx("select");
      } else {
        const currentlySelected = this.specimens.filter((s) => s.selected);
        if (currentlySelected.length >= 2) {
          currentlySelected[0].selected = false;
        }
        sp.selected = true;
        this.playSfx("select");
        navigator.vibrate?.(10);
      }
      this.renderUI();
    }
    cullSpecimen(index) {
      const sp = this.specimens[index];
      if (!sp || sp.culled) return;
      const remainingActive = this.specimens.filter((s) => !s.culled && !s.sterile);
      if (!sp.sterile && remainingActive.length <= 2) {
        this.toastMessage = "Keep at least 2 viable specimens to breed!";
        this.renderUI();
        return;
      }
      sp.culled = true;
      sp.selected = false;
      this.playSfx("cull");
      navigator.vibrate?.(14);
      this.toastMessage = `Culled ${sp.code} to conserve ${SPECIES_MAP[this.speciesId].resourceName}.`;
      this.renderUI();
    }
    introduceOutcross() {
      if (!this.sterilityCrisis && this.outcrossCooldown > 0) {
        this.toastMessage = `Wild Outcross ready in ${this.outcrossCooldown} gen.`;
        this.renderUI();
        return false;
      }
      if (this.sterilityCrisis) {
        if (this.lives <= 0) {
          this.triggerCollapse();
          return false;
        }
        this.lives -= 1;
        this.sterilityCrisis = false;
        this.diversity = Math.max(this.diversity + 22, 38);
        for (let i = 0; i < Math.min(2, this.specimens.length); i++) {
          this.specimens[i] = createWildSpecimen(this.speciesId, this.generation, i, true);
          this.specimens[i].selected = true;
        }
        this.outcrossCooldown = 2;
        this.playSfx("outcross");
        this.bgCanvas.spawnBreedWave("#35606C");
        this.toastMessage = `Wild Outcross rescue! Diversity restored to ${this.diversity}% (${this.lives} rescues left).`;
        this.renderUI();
        return true;
      }
      let targetIdx = this.specimens.findIndex((s) => s.culled);
      if (targetIdx === -1) {
        let minScore = Infinity;
        for (let i = 0; i < this.specimens.length; i++) {
          if (this.specimens[i].selected) continue;
          const avg = (this.specimens[i].traits[0] + this.specimens[i].traits[1] + this.specimens[i].traits[2]) / 3;
          if (avg < minScore) {
            minScore = avg;
            targetIdx = i;
          }
        }
      }
      if (targetIdx === -1) targetIdx = this.specimens.length - 1;
      this.specimens[targetIdx] = createWildSpecimen(this.speciesId, this.generation, targetIdx, true);
      this.outcrossCooldown = 2;
      this.playSfx("outcross");
      this.bgCanvas.spawnBreedWave("#35606C");
      this.toastMessage = `Introduced Wild Outcross (${this.specimens[targetIdx].code}) \u2014 breed it to boost Diversity!`;
      this.renderUI();
      return true;
    }
    breedNextGeneration() {
      if (this.sterilityCrisis) {
        this.toastMessage = "Sterility Wall active! Use Wild Outcross to rescue the lineage.";
        this.playSfx("warning");
        this.renderUI();
        return false;
      }
      const parents = this.specimens.filter((s) => s.selected && !s.culled && !s.sterile);
      if (parents.length !== 2) {
        this.toastMessage = "Select exactly 2 viable parents first.";
        this.renderUI();
        return false;
      }
      const selectedFeedCost = parents[0].feedCost + parents[1].feedCost;
      if (selectedFeedCost > FEED_CAPACITY) {
        const res = SPECIES_MAP[this.speciesId].resourceName;
        this.toastMessage = `Over ${res} budget (${selectedFeedCost}/${FEED_CAPACITY})! Pair an Extreme with a balanced parent.`;
        this.playSfx("warning");
        this.renderUI();
        return false;
      }
      const culledCount = this.specimens.length - 2;
      const prevNode = this.history[this.history.length - 1];
      if (prevNode) {
        prevNode.culledCount = culledCount;
        prevNode.selectedCodes = [parents[0].code, parents[1].code];
      }
      this.generation += 1;
      if (this.outcrossCooldown > 0) this.outcrossCooldown -= 1;
      const result = breedParents(this.speciesId, this.generation, parents[0], parents[1], this.diversity);
      this.specimens = result.offspring;
      this.diversity = result.newDiversity;
      this.sterilityCrisis = result.sterilityCrisis;
      this.score = Math.max(this.score, computeGenerationScore(this.specimens, this.diversity, this.generation));
      this.save.totalGenerationsBred += 1;
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      let newMilestone = null;
      const hit = checkMilestone(this.speciesId, this.specimens, this.diversity);
      if (hit && !this.unlockedThisRun.has(hit.cultivar.id)) {
        this.unlockedThisRun.add(hit.cultivar.id);
        this.milestoneUnlocked = hit.cultivar.id;
        this.championSpecimen = hit.champion;
        newMilestone = { id: hit.cultivar.id, name: hit.cultivar.name };
        if (!this.save.unlockedMilestones.includes(hit.cultivar.id)) {
          this.save.unlockedMilestones.push(hit.cultivar.id);
        }
        this.score += 350;
        this.save.bestScore = Math.max(this.save.bestScore, this.score);
        this.persistSave();
      }
      this.history.push({
        generation: this.generation,
        avgTraits: this.computeAverageTraits(this.specimens),
        bestTraits: this.computeBestTraits(this.specimens),
        diversity: this.diversity,
        culledCount: 0,
        selectedCodes: [],
        hadOutcross: result.hadOutcross,
        hadExtreme: result.hadExtreme,
        hadSterility: result.sterilityCrisis,
        milestoneId: newMilestone?.id ?? null,
        milestoneName: newMilestone?.name ?? null
      });
      this.selectedTreeGen = null;
      if (newMilestone && hit) {
        this.playSfx("milestone");
        this.bgCanvas.spawnMilestoneCelebration();
        this.showMilestoneModal(hit.cultivar.name, hit.cultivar.scientificName, hit.cultivar.summary, hit.champion);
        this.toastMessage = `Milestone Unlocked: ${hit.cultivar.name}!`;
      } else if (result.sterilityCrisis) {
        this.playSfx("warning");
        if (this.lives <= 0) {
          this.triggerCollapse();
        } else {
          this.toastMessage = `STERILITY WALL! Diversity dropped to ${this.diversity}%. Rescue with Wild Outcross!`;
        }
      } else if (result.hadExtreme) {
        this.playSfx("extreme");
        this.bgCanvas.spawnBreedWave("#B5332A");
        this.toastMessage = `Gen ${this.generation}: Over-Correction Extreme appeared! Watch trait balance.`;
      } else {
        this.playSfx("breed");
        this.bgCanvas.spawnBreedWave(SPECIES_MAP[this.speciesId].accentColor);
        const sign = result.diversityDelta >= 0 ? "+" : "";
        this.toastMessage = `Bred Gen ${this.generation} (Diversity ${sign}${result.diversityDelta}%). Select 2 parents.`;
      }
      this.renderUI();
      return true;
    }
    triggerCollapse() {
      this.screen = "gameover";
      this.playSfx("warning");
      this.elGoSummary.textContent = `At Generation ${this.generation}, ${SPECIES_MAP[this.speciesId].shortTitle} hit a terminal genetic bottleneck (${this.diversity}% diversity) with no wild rescues remaining. Peak Score: ${this.score}.`;
      this.elOverlayGameover.classList.remove("hidden");
      this.renderUI();
    }
    showMilestoneModal(name, sciName, summary, champion) {
      this.elMsTitle.textContent = name;
      this.elMsSummary.textContent = `${sciName} \u2014 ${summary}`;
      const sp = SPECIES_MAP[this.speciesId];
      this.elMsStats.innerHTML = `<div><strong>Generation:</strong> ${this.generation}</div><div><strong>Genetic Diversity:</strong> ${this.diversity}%</div><div><strong>${sp.traits[0].shortLabel}:</strong> ${champion.traits[0]} &middot; <strong>${sp.traits[1].shortLabel}:</strong> ${champion.traits[1]} &middot; <strong>${sp.traits[2].shortLabel}:</strong> ${champion.traits[2]}</div><div><strong>Lab Score:</strong> ${this.score}</div>`;
      this.elOverlayMilestone.classList.remove("hidden");
      const ctx = this.elMsCanvas.getContext("2d");
      if (ctx) {
        drawSpecimenVector(ctx, this.elMsCanvas.width, this.elMsCanvas.height, this.speciesId, champion, this.animTime);
      }
    }
    renderSpeciesTabs() {
      this.elSpeciesTabs.innerHTML = "";
      for (const sp of SPECIES_LIST) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `species-tab${sp.id === this.speciesId ? " active" : ""}`;
        const unlocked = sp.cultivars.some((c) => this.save.unlockedMilestones.includes(c.id));
        btn.innerHTML = `${sp.shortTitle}${unlocked ? ' <span class="star-pip">&#9733;</span>' : ""}`;
        btn.addEventListener("click", () => {
          this.unlockAudio();
          this.playSfx("select");
          this.initLineage(sp.id);
        });
        this.elSpeciesTabs.appendChild(btn);
      }
    }
    renderUI() {
      const species = SPECIES_MAP[this.speciesId];
      this.renderSpeciesTabs();
      this.elHudGen.textContent = String(this.generation);
      this.elHudDiv.textContent = `${this.diversity}%`;
      this.elBarDiv.style.width = `${this.diversity}%`;
      this.elPillDiv.classList.remove("warn", "danger");
      if (this.diversity < STERILITY_THRESHOLD) {
        this.elBarDiv.style.backgroundColor = "#B5332A";
        this.elPillDiv.classList.add("danger");
      } else if (this.diversity < WARNING_THRESHOLD) {
        this.elBarDiv.style.backgroundColor = "#D99B26";
        this.elPillDiv.classList.add("warn");
      } else {
        this.elBarDiv.style.backgroundColor = "#2D6A4F";
      }
      const activeSpecimens = this.specimens.filter((s) => !s.culled);
      const totalActiveFeed = activeSpecimens.reduce((acc, s) => acc + s.feedCost, 0);
      const selectedParents = this.specimens.filter((s) => s.selected && !s.culled && !s.sterile);
      const selectedFeed = selectedParents.reduce((acc, s) => acc + s.feedCost, 0);
      this.elHudResLabel.textContent = species.resourceName;
      this.elHudFeed.textContent = `${totalActiveFeed} / ${FEED_CAPACITY}`;
      this.elPillFeed.classList.toggle("warn", totalActiveFeed > FEED_CAPACITY);
      this.elHudScore.textContent = String(this.score);
      this.elStatusStrip.classList.remove("crisis", "warning");
      if (this.sterilityCrisis) {
        this.elStatusStrip.classList.add("crisis");
        this.elStatusLeft.innerHTML = `<span class="crisis-badge">STERILITY WALL</span><span>Diversity &lt; 20% \u2014 offspring are non-viable! Introduce a Wild Outcross to rescue (${this.lives} left).</span>`;
      } else if (this.diversity < WARNING_THRESHOLD) {
        this.elStatusStrip.classList.add("warning");
        this.elStatusLeft.innerHTML = `<span class="crisis-badge" style="background:#D99B26;color:#1C2B22;">BOTTLENECK</span><span>Diversity is low (${this.diversity}%). Cross diverse parents or add a Wild Outcross before hitting 20%.</span>`;
      } else {
        this.elStatusLeft.innerHTML = `<span class="goal-badge">TARGET</span><span>${species.goalHint}</span>`;
      }
      this.elToastNote.textContent = this.toastMessage;
      this.elGrid.innerHTML = "";
      this.specimenCanvases.clear();
      this.specimens.forEach((sp, idx) => {
        const card = document.createElement("div");
        card.className = "specimen-card";
        if (sp.selected) card.classList.add("selected");
        if (sp.culled) card.classList.add("culled");
        if (sp.sterile) card.classList.add("sterile");
        card.dataset.index = String(idx);
        const head = document.createElement("div");
        head.className = "card-head";
        head.innerHTML = `<span class="card-code">${sp.code}</span><span class="card-tag tag-${sp.tag}">${sp.tag}</span>`;
        const artWrap = document.createElement("div");
        artWrap.className = "specimen-art-wrap";
        const canvas = document.createElement("canvas");
        canvas.className = "specimen-canvas";
        canvas.width = 272;
        canvas.height = 236;
        this.specimenCanvases.set(sp.id, canvas);
        artWrap.appendChild(canvas);
        if (sp.selected) {
          const pBadge = document.createElement("span");
          pBadge.className = "parent-badge";
          const pNum = selectedParents.indexOf(sp) + 1;
          pBadge.textContent = `PARENT ${pNum}`;
          artWrap.appendChild(pBadge);
        }
        const costBadge = document.createElement("span");
        costBadge.className = `cost-badge${sp.feedCost > 1 ? " heavy" : ""}`;
        costBadge.textContent = `${sp.feedCost} ${species.resourceName}`;
        artWrap.appendChild(costBadge);
        const traitsList = document.createElement("div");
        traitsList.className = "traits-list";
        for (let t = 0; t < 3; t++) {
          const tDef = species.traits[t];
          const val = sp.traits[t];
          const isExtreme = val > tDef.extremeThreshold;
          const row = document.createElement("div");
          row.className = "trait-row";
          row.innerHTML = `<div class="trait-meta"><span>${tDef.shortLabel}</span><strong style="color:${isExtreme ? "#B5332A" : "#1C2B22"}">${val}</strong></div><div class="trait-bar-bg"><div class="trait-bar-fill" style="width:${val}%;background:${isExtreme ? "#B5332A" : tDef.color};"></div><div class="trait-tick" style="left:${tDef.targetMin}%" title="Target ${tDef.targetMin}"></div><div class="trait-tick extreme-tick" style="left:${tDef.extremeThreshold}%" title="Extreme ${tDef.extremeThreshold}"></div></div>`;
          traitsList.appendChild(row);
        }
        card.append(head, artWrap, traitsList);
        if (sp.extremes.length > 0) {
          const ex = document.createElement("div");
          ex.className = "extreme-pill";
          ex.textContent = `! ${sp.extremes[0].name}`;
          ex.title = sp.extremes[0].penaltyText;
          card.appendChild(ex);
        }
        const foot = document.createElement("div");
        foot.className = "card-foot";
        const hint = document.createElement("span");
        hint.className = "select-hint";
        if (sp.culled) {
          hint.textContent = "Culled";
          hint.style.color = "#7E766B";
        } else if (sp.sterile) {
          hint.textContent = "Non-Viable";
          hint.style.color = "#B5332A";
        } else if (sp.selected) {
          hint.textContent = "Selected";
          hint.style.color = "#B87B12";
        } else {
          hint.textContent = "Tap to Select";
        }
        const cullBtn = document.createElement("button");
        cullBtn.type = "button";
        cullBtn.className = "cull-btn";
        cullBtn.textContent = sp.culled ? "Culled" : "Cull";
        cullBtn.disabled = sp.culled;
        cullBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.unlockAudio();
          this.cullSpecimen(idx);
        });
        foot.append(hint, cullBtn);
        card.appendChild(foot);
        card.addEventListener("click", () => {
          this.unlockAudio();
          this.selectParent(idx);
        });
        this.elGrid.appendChild(card);
      });
      const unculledNonParents = this.specimens.filter((s) => !s.culled && !s.selected).length;
      if (this.sterilityCrisis) {
        this.elDockInfo.textContent = `Sterility Crisis: 0 viable pairs. Rescue with a Wild Outcross (${this.lives} rescues left).`;
        this.elBtnOutcross.disabled = false;
        this.elBtnOutcross.className = "btn btn-danger";
        this.elBtnOutcross.textContent = this.lives > 0 ? "Rescue with Wild Outcross" : "Accept Collapse";
        this.elBtnBreed.disabled = true;
        this.elBtnBreed.textContent = "Reproduction Blocked";
      } else {
        this.elBtnOutcross.className = "btn btn-secondary";
        this.elBtnOutcross.disabled = this.outcrossCooldown > 0;
        this.elBtnOutcross.textContent = this.outcrossCooldown > 0 ? `Wild Outcross (${this.outcrossCooldown}g)` : "Introduce Wild Outcross";
        if (selectedParents.length === 2) {
          const overBudget = selectedFeed > FEED_CAPACITY;
          this.elBtnBreed.disabled = overBudget;
          if (overBudget) {
            this.elBtnBreed.textContent = `Over ${species.resourceName} Budget (${selectedFeed}/${FEED_CAPACITY})`;
            this.elDockInfo.textContent = `2 Extreme parents cost ${selectedFeed} ${species.resourceName} (max ${FEED_CAPACITY}). Pick 1 balanced parent.`;
          } else {
            this.elBtnBreed.textContent = unculledNonParents > 0 ? `Cull ${unculledNonParents} & Breed Gen ${this.generation + 1}` : `Breed Gen ${this.generation + 1}`;
            this.elDockInfo.textContent = `Ready: ${parentsLabel(selectedParents)} (${selectedFeed}/${FEED_CAPACITY} ${species.resourceName})`;
          }
        } else {
          this.elBtnBreed.disabled = true;
          this.elBtnBreed.textContent = `Select 2 Parents (${selectedParents.length}/2)`;
          this.elDockInfo.textContent = `Sustaining ${activeSpecimens.length} specimens (${totalActiveFeed}/${FEED_CAPACITY} ${species.resourceName}) \xB7 Select 2 parents`;
        }
      }
      renderEvolutionTree(
        this.elTreeContainer,
        this.history,
        species,
        this.selectedTreeGen,
        (gen) => {
          this.selectedTreeGen = gen;
          this.renderUI();
        }
      );
      const inspected = this.history.find((n) => n.generation === this.selectedTreeGen) ?? this.history[this.history.length - 1];
      if (inspected) {
        const t = species.traits;
        this.elTreeInspector.textContent = `Gen ${inspected.generation} \xB7 Avg ${t[0].shortLabel} ${inspected.avgTraits[0]} / ${t[1].shortLabel} ${inspected.avgTraits[1]} / ${t[2].shortLabel} ${inspected.avgTraits[2]} \xB7 Div ${inspected.diversity}%` + (inspected.milestoneName ? ` \xB7 \u2605 ${inspected.milestoneName}` : "");
      }
      this.drawAllSpecimenCanvases();
    }
    drawAllSpecimenCanvases() {
      for (const sp of this.specimens) {
        const canvas = this.specimenCanvases.get(sp.id);
        if (!canvas) continue;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          drawSpecimenVector(ctx, canvas.width, canvas.height, this.speciesId, sp, this.animTime);
        }
      }
      if (this.screen === "title") {
        for (const sp of SPECIES_LIST) {
          const canvas = this.titlePreviewCanvases.get(sp.id);
          if (!canvas) continue;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            drawSpecimenVector(
              ctx,
              canvas.width,
              canvas.height,
              sp.id,
              this.titlePreviewSpecimens[sp.id],
              this.animTime
            );
          }
        }
      }
      if (!this.elOverlayMilestone.classList.contains("hidden") && this.championSpecimen) {
        const ctx = this.elMsCanvas.getContext("2d");
        if (ctx) {
          drawSpecimenVector(
            ctx,
            this.elMsCanvas.width,
            this.elMsCanvas.height,
            this.speciesId,
            this.championSpecimen,
            this.animTime
          );
        }
      }
    }
    step(dt) {
      if (this.paused) return;
      this.animTime += dt;
      this.bgCanvas.update(dt);
      this.bgCanvas.render();
      this.drawAllSpecimenCanvases();
    }
    loop(now) {
      const dt = Math.min((now - this.lastRaf) / 1e3, 0.1);
      this.lastRaf = now;
      this.step(dt);
      requestAnimationFrame((ts) => this.loop(ts));
    }
    getStateSnapshot() {
      const active = this.specimens.filter((s) => !s.culled);
      const viable = active.filter((s) => !s.sterile);
      const selected = viable.filter((s) => s.selected);
      const avg = this.computeAverageTraits(this.specimens);
      const avgAll = Math.round((avg[0] + avg[1] + avg[2]) / 3);
      return {
        screen: this.screen,
        speciesId: this.speciesId,
        generation: this.generation,
        score: this.score,
        lives: this.lives,
        diversity: this.diversity,
        feedUsed: active.reduce((acc, s) => acc + s.feedCost, 0),
        feedCapacity: FEED_CAPACITY,
        selectedCount: selected.length,
        viableCount: viable.length,
        sterilityCrisis: this.sterilityCrisis,
        milestoneUnlocked: this.milestoneUnlocked,
        player: {
          species: this.speciesId,
          generation: this.generation,
          diversity: this.diversity,
          avgTrait: avgAll
        }
      };
    }
    exposeHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectSpecies(id) {
          self.initLineage(id);
        },
        startGame(id) {
          self.startGame(id);
        },
        selectParent(index) {
          self.selectParent(index);
        },
        cullSpecimen(index) {
          self.cullSpecimen(index);
        },
        breedNextGeneration() {
          return self.breedNextGeneration();
        },
        introduceOutcross() {
          return self.introduceOutcross();
        }
      };
      window.game = handle;
    }
  };
  function parentsLabel(parents) {
    return `${parents[0].code} x ${parents[1].code}`;
  }
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    new WildToTameGame();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zcGVjaWVzLnRzIiwgIi4uL3NyYy9nZW5ldGljcy50cyIsICIuLi9zcmMvbGFiQ2FudmFzLnRzIiwgIi4uL3NyYy90cmVlVmlldy50cyIsICIuLi9zcmMvdmVjdG9yQXJ0LnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTcGVjaWVzQ29uZmlnLCBTcGVjaWVzSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNQRUNJRVNfTElTVDogU3BlY2llc0NvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdjb3JuJyxcbiAgICB0aXRsZTogJ1Rlb3NpbnRlIC0+IFN3ZWV0IENvcm4nLFxuICAgIHNob3J0VGl0bGU6ICdUZW9zaW50ZSAtPiBDb3JuJyxcbiAgICB3aWxkTmFtZTogJ1dpbGQgVGVvc2ludGUnLFxuICAgIHRhbWVOYW1lOiAnU3dlZXQgQ29ybicsXG4gICAgc2NpZW50aWZpY05hbWU6ICdaZWEgbWF5cycsXG4gICAgcmVzb3VyY2VOYW1lOiAnU29pbCcsXG4gICAgdGFnbGluZTogJ1RyYW5zZm9ybSBzdG9ueSBncmFzcyBzZWVkcyBpbnRvIHBsdW1wIGdvbGRlbiBlYXJzIG9mIHN3ZWV0IGNvcm4uJyxcbiAgICBnb2FsSGludDogJ1JlYWNoIDcwKyBpbiBhbGwgMyB0cmFpdHMgKGtlZXAgPD0gOTIgJiBEaXZlcnNpdHkgPj0gMjUlKScsXG4gICAgYWNjZW50Q29sb3I6ICcjRDk5QjI2JyxcbiAgICB0cmFpdHM6IFtcbiAgICAgIHtcbiAgICAgICAga2V5OiAncGx1bXBuZXNzJyxcbiAgICAgICAgbGFiZWw6ICdQbHVtcG5lc3MnLFxuICAgICAgICBzaG9ydExhYmVsOiAnUGx1bXAnLFxuICAgICAgICBjb2xvcjogJyNEOTlCMjYnLFxuICAgICAgICB3aWxkUmFuZ2U6IFs4LCAyMl0sXG4gICAgICAgIHRhcmdldE1pbjogNzAsXG4gICAgICAgIGV4dHJlbWVUaHJlc2hvbGQ6IDkyLFxuICAgICAgICBleHRyZW1lTmFtZTogJ0J1cnN0aW5nIEtlcm5lbHMnLFxuICAgICAgICBleHRyZW1lUGVuYWx0eVRleHQ6ICdGcmFnaWxlIHN3b2xsZW4ga2VybmVscyAoKzEgU29pbCwgLTUlIERpdiknXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdjb2JTaXplJyxcbiAgICAgICAgbGFiZWw6ICdDb2IgU2l6ZScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdDb2InLFxuICAgICAgICBjb2xvcjogJyMyRDZBNEYnLFxuICAgICAgICB3aWxkUmFuZ2U6IFsxMCwgMjRdLFxuICAgICAgICB0YXJnZXRNaW46IDcwLFxuICAgICAgICBleHRyZW1lVGhyZXNob2xkOiA5MixcbiAgICAgICAgZXh0cmVtZU5hbWU6ICdCcml0dGxlIEdpYW50IENvYicsXG4gICAgICAgIGV4dHJlbWVQZW5hbHR5VGV4dDogJ1N0YWxrIHNuYXBzIHVuZGVyIHdlaWdodCAoKzEgU29pbCwgLTUlIERpdiknXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdzd2VldG5lc3MnLFxuICAgICAgICBsYWJlbDogJ1N3ZWV0bmVzcycsXG4gICAgICAgIHNob3J0TGFiZWw6ICdTd2VldCcsXG4gICAgICAgIGNvbG9yOiAnI0UwN0E1RicsXG4gICAgICAgIHdpbGRSYW5nZTogWzYsIDIwXSxcbiAgICAgICAgdGFyZ2V0TWluOiA3MCxcbiAgICAgICAgZXh0cmVtZVRocmVzaG9sZDogOTIsXG4gICAgICAgIGV4dHJlbWVOYW1lOiAnU3VnYXItUm90IE1hZ25ldCcsXG4gICAgICAgIGV4dHJlbWVQZW5hbHR5VGV4dDogJ0F0dHJhY3RzIHBlc3RzICYgYmxpZ2h0ICgrMSBTb2lsLCAtNSUgRGl2KSdcbiAgICAgIH1cbiAgICBdLFxuICAgIGN1bHRpdmFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3N3ZWV0X2Nvcm4nLFxuICAgICAgICBuYW1lOiAnR29sZGVuIEhlaXJsb29tIFN3ZWV0IENvcm4nLFxuICAgICAgICBzY2llbnRpZmljTmFtZTogJ1plYSBtYXlzIHNhY2NoYXJhdGEnLFxuICAgICAgICBzdW1tYXJ5OiAnTHVzaCwgZnVsbC1yb3dlZCBjb2JzIGJ1cnN0aW5nIHdpdGggdGVuZGVyIGdvbGRlbiBrZXJuZWxzIGFuZCByZXNpbGllbnQgc3RhbGtzLicsXG4gICAgICAgIGNoZWNrOiAoW3AsIGMsIHNdKSA9PiBwID49IDcwICYmIGMgPj0gNzAgJiYgcyA+PSA3MFxuICAgICAgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIGlkOiAnZG9nJyxcbiAgICB0aXRsZTogJ1dpbGQgV29sZiAtPiBTbGVkICYgSGVyZGluZyBEb2cnLFxuICAgIHNob3J0VGl0bGU6ICdXb2xmIC0+IERvZycsXG4gICAgd2lsZE5hbWU6ICdUaW1iZXIgV29sZicsXG4gICAgdGFtZU5hbWU6ICdTbGVkICYgSGVyZGluZyBEb2cnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQ2FuaXMgbHVwdXMgZmFtaWxpYXJpcycsXG4gICAgcmVzb3VyY2VOYW1lOiAnRmVlZCcsXG4gICAgdGFnbGluZTogJ0NvLWV2b2x2ZSB3YXJ5IHdpbGQgd29sdmVzIGludG8gbG95YWwsIHRpcmVsZXNzIHNsZWQgYW5kIGhlcmRpbmcgY29tcGFuaW9ucy4nLFxuICAgIGdvYWxIaW50OiAnUmVhY2ggNzArIGluIGFsbCAzIHRyYWl0cyAoa2VlcCA8PSA5MiAmIERpdmVyc2l0eSA+PSAyNSUpJyxcbiAgICBhY2NlbnRDb2xvcjogJyMzNTYwNkMnLFxuICAgIHRyYWl0czogW1xuICAgICAge1xuICAgICAgICBrZXk6ICd0YW1lbmVzcycsXG4gICAgICAgIGxhYmVsOiAnVGFtZW5lc3MnLFxuICAgICAgICBzaG9ydExhYmVsOiAnVGFtZScsXG4gICAgICAgIGNvbG9yOiAnIzM1NjA2QycsXG4gICAgICAgIHdpbGRSYW5nZTogWzYsIDIwXSxcbiAgICAgICAgdGFyZ2V0TWluOiA3MCxcbiAgICAgICAgZXh0cmVtZVRocmVzaG9sZDogOTIsXG4gICAgICAgIGV4dHJlbWVOYW1lOiAnUGVycGV0dWFsIE5hcHBlcicsXG4gICAgICAgIGV4dHJlbWVQZW5hbHR5VGV4dDogJ1RvbyBkb2NpbGUgdG8gd29yayAoKzEgRmVlZCwgLTUlIERpdiknXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdlbmR1cmFuY2UnLFxuICAgICAgICBsYWJlbDogJ0VuZHVyYW5jZScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdFbmR1cmUnLFxuICAgICAgICBjb2xvcjogJyMyRDZBNEYnLFxuICAgICAgICB3aWxkUmFuZ2U6IFsyMiwgMzhdLFxuICAgICAgICB0YXJnZXRNaW46IDcwLFxuICAgICAgICBleHRyZW1lVGhyZXNob2xkOiA5MixcbiAgICAgICAgZXh0cmVtZU5hbWU6ICdIeXBlci1ab29taWVzJyxcbiAgICAgICAgZXh0cmVtZVBlbmFsdHlUZXh0OiAnQnVybnMgZG91YmxlIHJhdGlvbnMgKCsxIEZlZWQsIC01JSBEaXYpJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2V5OiAnaGVyZGluZycsXG4gICAgICAgIGxhYmVsOiAnSGVyZGluZycsXG4gICAgICAgIHNob3J0TGFiZWw6ICdIZXJkJyxcbiAgICAgICAgY29sb3I6ICcjQzg1QTMyJyxcbiAgICAgICAgd2lsZFJhbmdlOiBbMTAsIDI2XSxcbiAgICAgICAgdGFyZ2V0TWluOiA3MCxcbiAgICAgICAgZXh0cmVtZVRocmVzaG9sZDogOTIsXG4gICAgICAgIGV4dHJlbWVOYW1lOiAnT2JzZXNzaXZlIENpcmNsZXInLFxuICAgICAgICBleHRyZW1lUGVuYWx0eVRleHQ6ICdIZXJkcyBzaGFkb3dzIG5vbnN0b3AgKCsxIEZlZWQsIC01JSBEaXYpJ1xuICAgICAgfVxuICAgIF0sXG4gICAgY3VsdGl2YXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2xlZF9oZXJkaW5nX2RvZycsXG4gICAgICAgIG5hbWU6ICdBcmN0aWMgU2xlZCAmIEhlcmRpbmcgRG9nJyxcbiAgICAgICAgc2NpZW50aWZpY05hbWU6ICdDYW5pcyBsdXB1cyBmYW1pbGlhcmlzJyxcbiAgICAgICAgc3VtbWFyeTogJ0Zsb3BweS1lYXJlZCwgd2FybS1leWVkIHdvcmtpbmcgcGFydG5lciB3aXRoIHRoaWNrIHdpbnRlciBzdGFtaW5hIGFuZCBrZWVuIGhlcmRpbmcgZm9jdXMuJyxcbiAgICAgICAgY2hlY2s6IChbdCwgZSwgaF0pID0+IHQgPj0gNzAgJiYgZSA+PSA3MCAmJiBoID49IDcwXG4gICAgICB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgaWQ6ICdicmFzc2ljYScsXG4gICAgdGl0bGU6ICdXaWxkIE11c3RhcmQgLT4gQnJhc3NpY2EgVHJpbycsXG4gICAgc2hvcnRUaXRsZTogJ011c3RhcmQgLT4gQnJhc3NpY2EnLFxuICAgIHdpbGROYW1lOiAnV2lsZCBNdXN0YXJkJyxcbiAgICB0YW1lTmFtZTogJ0thbGUgLyBCcm9jY29saSAvIENhYmJhZ2UnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQnJhc3NpY2Egb2xlcmFjZWEnLFxuICAgIHJlc291cmNlTmFtZTogJ1Bsb3QnLFxuICAgIHRhZ2xpbmU6ICdCcmFuY2ggb25lIGh1bWJsZSBjb2FzdGFsIHdlZWQgaW50byBLYWxlLCBCcm9jY29saSwgb3IgQ2FiYmFnZS4nLFxuICAgIGdvYWxIaW50OiAnUHVzaCBhbnkgYnJhbmNoIHRyYWl0IHRvIDc1KyAoa2VlcCA8PSA5MiAmIERpdmVyc2l0eSA+PSAyNSUpJyxcbiAgICBhY2NlbnRDb2xvcjogJyMyRDZBNEYnLFxuICAgIHRyYWl0czogW1xuICAgICAge1xuICAgICAgICBrZXk6ICdsZWFmRnJpbGwnLFxuICAgICAgICBsYWJlbDogJ0xlYWYgRnJpbGwgKEthbGUpJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0thbGUnLFxuICAgICAgICBjb2xvcjogJyMyRDZBNEYnLFxuICAgICAgICB3aWxkUmFuZ2U6IFsxMiwgMjZdLFxuICAgICAgICB0YXJnZXRNaW46IDc1LFxuICAgICAgICBleHRyZW1lVGhyZXNob2xkOiA5MixcbiAgICAgICAgZXh0cmVtZU5hbWU6ICdGcmlsbCBUYW5nbGUnLFxuICAgICAgICBleHRyZW1lUGVuYWx0eVRleHQ6ICdUcmFwcyBkZXcgJiB3aWx0cyAoKzEgUGxvdCwgLTUlIERpdiknXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdmbG9yZXREZW5zaXR5JyxcbiAgICAgICAgbGFiZWw6ICdGbG9yZXRzIChCcm9jY29saSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnQnJvY2NvbGknLFxuICAgICAgICBjb2xvcjogJyM0MDkxNkMnLFxuICAgICAgICB3aWxkUmFuZ2U6IFsxMCwgMjRdLFxuICAgICAgICB0YXJnZXRNaW46IDc1LFxuICAgICAgICBleHRyZW1lVGhyZXNob2xkOiA5MixcbiAgICAgICAgZXh0cmVtZU5hbWU6ICdCb2x0ZWQgTWVnYS1Dcm93bicsXG4gICAgICAgIGV4dHJlbWVQZW5hbHR5VGV4dDogJ0Nyb3duIHNwbGl0cyBvcGVuICgrMSBQbG90LCAtNSUgRGl2KSdcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtleTogJ2hlYXJ0VGlnaHRuZXNzJyxcbiAgICAgICAgbGFiZWw6ICdIZWFkIChDYWJiYWdlKScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdDYWJiYWdlJyxcbiAgICAgICAgY29sb3I6ICcjNUI4RTdEJyxcbiAgICAgICAgd2lsZFJhbmdlOiBbOCwgMjJdLFxuICAgICAgICB0YXJnZXRNaW46IDc1LFxuICAgICAgICBleHRyZW1lVGhyZXNob2xkOiA5MixcbiAgICAgICAgZXh0cmVtZU5hbWU6ICdTdG9uZS1IYXJkIEhlYWQnLFxuICAgICAgICBleHRyZW1lUGVuYWx0eVRleHQ6ICdQcmVzc3VyZS1jcmFja3MgY29yZSAoKzEgUGxvdCwgLTUlIERpdiknXG4gICAgICB9XG4gICAgXSxcbiAgICBjdWx0aXZhcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdicmFzc2ljYV9rYWxlJyxcbiAgICAgICAgbmFtZTogJ0VtZXJhbGQgQ3VybHkgS2FsZScsXG4gICAgICAgIHNjaWVudGlmaWNOYW1lOiAnQnJhc3NpY2Egb2xlcmFjZWEgdmFyLiBzYWJlbGxpY2EnLFxuICAgICAgICBzdW1tYXJ5OiAnRGVlcGx5IHJ1ZmZsZWQsIG51dHJpZW50LWRlbnNlIGVtZXJhbGQgbGVhdmVzIGJyYW5jaGluZyBkcmFtYXRpY2FsbHkgZnJvbSB0aGUgd2lsZCBzdGVtLicsXG4gICAgICAgIGNoZWNrOiAoW2ssIGIsIGNdKSA9PiBrID49IDc1ICYmIGsgPj0gYiAmJiBrID49IGNcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnJhc3NpY2FfYnJvY2NvbGknLFxuICAgICAgICBuYW1lOiAnQ3Jvd24gSGVhZGluZyBCcm9jY29saScsXG4gICAgICAgIHNjaWVudGlmaWNOYW1lOiAnQnJhc3NpY2Egb2xlcmFjZWEgdmFyLiBpdGFsaWNhJyxcbiAgICAgICAgc3VtbWFyeTogJ0EgbHVzaCwgdGlnaHRseSBwYWNrZWQgZG9tZSBvZiB0ZW5kZXIgZmxvd2VyIGJ1ZHMgYXRvcCBhIHN0dXJkeSBnYXJkZW4gc3RhbGsuJyxcbiAgICAgICAgY2hlY2s6IChbaywgYiwgY10pID0+IGIgPj0gNzUgJiYgYiA+PSBrICYmIGIgPj0gY1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdicmFzc2ljYV9jYWJiYWdlJyxcbiAgICAgICAgbmFtZTogJ0hlaXJsb29tIEhlYWQgQ2FiYmFnZScsXG4gICAgICAgIHNjaWVudGlmaWNOYW1lOiAnQnJhc3NpY2Egb2xlcmFjZWEgdmFyLiBjYXBpdGF0YScsXG4gICAgICAgIHN1bW1hcnk6ICdDcmlzcCwgZGVuc2VseSBmb2xkZWQgdGVybWluYWwgYnVkIGxlYXZlcyBmb3JtaW5nIGEgc3dlZXQsIGNvbXBhY3QgaGFydmVzdCBoZWFkLicsXG4gICAgICAgIGNoZWNrOiAoW2ssIGIsIGNdKSA9PiBjID49IDc1ICYmIGMgPj0gayAmJiBjID49IGJcbiAgICAgIH1cbiAgICBdXG4gIH1cbl07XG5cbmV4cG9ydCBjb25zdCBTUEVDSUVTX01BUDogUmVjb3JkPFNwZWNpZXNJZCwgU3BlY2llc0NvbmZpZz4gPSB7XG4gIGNvcm46IFNQRUNJRVNfTElTVFswXSxcbiAgZG9nOiBTUEVDSUVTX0xJU1RbMV0sXG4gIGJyYXNzaWNhOiBTUEVDSUVTX0xJU1RbMl1cbn07XG4iLCAiaW1wb3J0IHsgU1BFQ0lFU19NQVAgfSBmcm9tICcuL3NwZWNpZXMnO1xuaW1wb3J0IHR5cGUge1xuICBDdWx0aXZhclRhcmdldCxcbiAgRXh0cmVtZU11dGF0aW9uLFxuICBTcGVjaWVzQ29uZmlnLFxuICBTcGVjaWVzSWQsXG4gIFNwZWNpbWVuXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1RFUklMSVRZX1RIUkVTSE9MRCA9IDIwO1xuZXhwb3J0IGNvbnN0IFdBUk5JTkdfVEhSRVNIT0xEID0gMzU7XG5leHBvcnQgY29uc3QgQkFTRV9GRUVEX0NBUEFDSVRZID0gMjtcblxubGV0IHNwZWNpbWVuQ291bnRlciA9IDE7XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmZ1bmN0aW9uIHJhbmRSYW5nZShtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gbWluICsgTWF0aC5yYW5kb20oKSAqIChtYXggLSBtaW4pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVFeHRyZW1lcyhzcGVjaWVzOiBTcGVjaWVzQ29uZmlnLCB0cmFpdHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSk6IEV4dHJlbWVNdXRhdGlvbltdIHtcbiAgY29uc3QgZXh0cmVtZXM6IEV4dHJlbWVNdXRhdGlvbltdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgY29uc3QgZGVmID0gc3BlY2llcy50cmFpdHNbaV07XG4gICAgaWYgKHRyYWl0c1tpXSA+IGRlZi5leHRyZW1lVGhyZXNob2xkKSB7XG4gICAgICBleHRyZW1lcy5wdXNoKHtcbiAgICAgICAgdHJhaXRJbmRleDogaSxcbiAgICAgICAgbmFtZTogZGVmLmV4dHJlbWVOYW1lLFxuICAgICAgICBwZW5hbHR5VGV4dDogZGVmLmV4dHJlbWVQZW5hbHR5VGV4dFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBleHRyZW1lcztcbn1cblxuZnVuY3Rpb24gbWFrZUNvZGUoZ2VuOiBudW1iZXIsIGlkeDogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgbGV0dGVyID0gU3RyaW5nLmZyb21DaGFyQ29kZSg2NSArIChpZHggJSAyNikpO1xuICByZXR1cm4gYEcke2dlbn0tJHtsZXR0ZXJ9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVdpbGRTcGVjaW1lbihzcGVjaWVzSWQ6IFNwZWNpZXNJZCwgZ2VuZXJhdGlvbjogbnVtYmVyLCBpZHg6IG51bWJlciwgaXNPdXRjcm9zcyA9IGZhbHNlKTogU3BlY2ltZW4ge1xuICBjb25zdCBzcGVjaWVzID0gU1BFQ0lFU19NQVBbc3BlY2llc0lkXTtcbiAgY29uc3QgdHJhaXRzOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0gPSBbMCwgMCwgMF07XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgY29uc3QgW2xvLCBoaV0gPSBzcGVjaWVzLnRyYWl0c1tpXS53aWxkUmFuZ2U7XG4gICAgLy8gR2l2ZSBvbmUgdHJhaXQgYSBtaWxkIG5hdHVyYWwgZWRnZSBzbyBlYXJseSBjaG9pY2VzIGFyZSBpbnRlcmVzdGluZ1xuICAgIGNvbnN0IGJvbnVzID0gaWR4ICUgMyA9PT0gaSA/IHJhbmRSYW5nZSg1LCAxMykgOiByYW5kUmFuZ2UoLTIsIDQpO1xuICAgIHRyYWl0c1tpXSA9IE1hdGgucm91bmQoY2xhbXAocmFuZFJhbmdlKGxvLCBoaSkgKyBib251cywgNCwgNDgpKTtcbiAgfVxuXG4gIC8vIEZyZXNoLCB3aWRlbHkgc3ByZWFkIHdpbGQgYWxsZWxlc1xuICBjb25zdCBhbGxlbGVzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogNiB9LCAoKSA9PiBOdW1iZXIoTWF0aC5yYW5kb20oKS50b0ZpeGVkKDMpKSk7XG4gIGNvbnN0IGV4dHJlbWVzID0gZXZhbHVhdGVFeHRyZW1lcyhzcGVjaWVzLCB0cmFpdHMpO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IGBzcF8ke3NwZWNpbWVuQ291bnRlcisrfWAsXG4gICAgY29kZTogaXNPdXRjcm9zcyA/IGBXSUxELSR7Z2VuZXJhdGlvbn1gIDogbWFrZUNvZGUoZ2VuZXJhdGlvbiwgaWR4KSxcbiAgICBnZW5lcmF0aW9uLFxuICAgIHRyYWl0cyxcbiAgICBhbGxlbGVzLFxuICAgIHRhZzogaXNPdXRjcm9zcyA/ICdPdXRjcm9zcycgOiAnV2lsZCcsXG4gICAgdmlhYmlsaXR5OiBNYXRoLnJvdW5kKHJhbmRSYW5nZSg4NiwgOTgpKSxcbiAgICBzdGVyaWxlOiBmYWxzZSxcbiAgICBjdWxsZWQ6IGZhbHNlLFxuICAgIHNlbGVjdGVkOiBmYWxzZSxcbiAgICBmZWVkQ29zdDogMSxcbiAgICBleHRyZW1lcyxcbiAgICBzZWVkOiBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxMDAwMDApXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsUG9wdWxhdGlvbihzcGVjaWVzSWQ6IFNwZWNpZXNJZCk6IFNwZWNpbWVuW10ge1xuICBjb25zdCBsaXR0ZXI6IFNwZWNpbWVuW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICBsaXR0ZXIucHVzaChjcmVhdGVXaWxkU3BlY2ltZW4oc3BlY2llc0lkLCAxLCBpLCBmYWxzZSkpO1xuICB9XG4gIHJldHVybiBsaXR0ZXI7XG59XG5cbi8qKlxuICogTWVhc3VyZXMgZ2VuZXRpYyBkaXN0YW5jZSBiZXR3ZWVuIHR3byBwYXJlbnRzIGluIFswLCAxXS5cbiAqIEhpZ2hlciBkaXN0YW5jZSA9IG1vcmUgZGl2ZXJzZSBjcm9zczsgbG93ZXIgPSBpbmJyZWQvc2ltaWxhci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVQYXJlbnREaXN0YW5jZShhOiBTcGVjaW1lbiwgYjogU3BlY2ltZW4pOiBudW1iZXIge1xuICBsZXQgYWxsZWxlRGlmZiA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgYS5hbGxlbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgYWxsZWxlRGlmZiArPSBNYXRoLmFicyhhLmFsbGVsZXNbaV0gLSBiLmFsbGVsZXNbaV0pO1xuICB9XG4gIGFsbGVsZURpZmYgLz0gYS5hbGxlbGVzLmxlbmd0aDsgLy8gfjAuLjAuNTVcblxuICBsZXQgdHJhaXREaWZmID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICB0cmFpdERpZmYgKz0gTWF0aC5hYnMoYS50cmFpdHNbaV0gLSBiLnRyYWl0c1tpXSkgLyAxMDA7XG4gIH1cbiAgdHJhaXREaWZmIC89IDM7XG5cbiAgcmV0dXJuIGNsYW1wKGFsbGVsZURpZmYgKiAxLjE1ICsgdHJhaXREaWZmICogMC43NSwgMCwgMSk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQnJlZWRSZXN1bHQge1xuICBvZmZzcHJpbmc6IFNwZWNpbWVuW107XG4gIG5ld0RpdmVyc2l0eTogbnVtYmVyO1xuICBkaXZlcnNpdHlEZWx0YTogbnVtYmVyO1xuICBzdGVyaWxpdHlDcmlzaXM6IGJvb2xlYW47XG4gIGhhZEV4dHJlbWU6IGJvb2xlYW47XG4gIGhhZE91dGNyb3NzOiBib29sZWFuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnJlZWRQYXJlbnRzKFxuICBzcGVjaWVzSWQ6IFNwZWNpZXNJZCxcbiAgZ2VuZXJhdGlvbjogbnVtYmVyLFxuICBwYXJlbnRBOiBTcGVjaW1lbixcbiAgcGFyZW50QjogU3BlY2ltZW4sXG4gIGN1cnJlbnREaXZlcnNpdHk6IG51bWJlclxuKTogQnJlZWRSZXN1bHQge1xuICBjb25zdCBzcGVjaWVzID0gU1BFQ0lFU19NQVBbc3BlY2llc0lkXTtcbiAgY29uc3QgZGlzdGFuY2UgPSBjb21wdXRlUGFyZW50RGlzdGFuY2UocGFyZW50QSwgcGFyZW50Qik7XG4gIGNvbnN0IGhhZE91dGNyb3NzID0gcGFyZW50QS50YWcgPT09ICdPdXRjcm9zcycgfHwgcGFyZW50Qi50YWcgPT09ICdPdXRjcm9zcyc7XG5cbiAgLy8gR2VuZXRpYyBkaXZlcnNpdHkgZHluYW1pY3M6XG4gIC8vIC0gT3V0Y3Jvc3NpbmcgcmVzdG9yZXMgc2lnbmlmaWNhbnQgZGl2ZXJzaXR5ICgrMTggdG8gKzI2KVxuICAvLyAtIERpdmVyc2Ugbm9uLXdpbGQgcGFyZW50cyBsb3NlIGxlc3MgZGl2ZXJzaXR5ICgtNCB0byArMilcbiAgLy8gLSBTaW1pbGFyIGhpZ2gtdHJhaXQgcGFyZW50cyBuYXJyb3cgdGhlIGJvdHRsZW5lY2sgc3Ryb25nbHkgKC0xMCB0byAtMTgpXG4gIGxldCBkaXZlcnNpdHlEZWx0YTogbnVtYmVyO1xuICBpZiAoaGFkT3V0Y3Jvc3MpIHtcbiAgICBkaXZlcnNpdHlEZWx0YSA9IE1hdGgucm91bmQocmFuZFJhbmdlKDE4LCAyNSkpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IHNpbWlsYXJpdHlQZW5hbHR5ID0gKDEgLSBkaXN0YW5jZSkgKiAxNjsgLy8gMC4uMTZcbiAgICBjb25zdCBzZWxlY3Rpb25QcmVzc3VyZSA9ICgocGFyZW50QS50cmFpdHNbMF0gKyBwYXJlbnRBLnRyYWl0c1sxXSArIHBhcmVudEEudHJhaXRzWzJdICsgcGFyZW50Qi50cmFpdHNbMF0gKyBwYXJlbnRCLnRyYWl0c1sxXSArIHBhcmVudEIudHJhaXRzWzJdKSAvIDYwMCkgKiA4O1xuICAgIGRpdmVyc2l0eURlbHRhID0gTWF0aC5yb3VuZCg0IC0gc2ltaWxhcml0eVBlbmFsdHkgLSBzZWxlY3Rpb25QcmVzc3VyZSk7XG4gIH1cblxuICAvLyBPdmVyLWNvcnJlY3Rpb24gZXh0cmVtZXMgb24gcGFyZW50cyBhZGQgZXh0cmEgZnJhZ2lsaXR5L2luYnJlZWRpbmcgY29zdFxuICBjb25zdCBwYXJlbnRFeHRyZW1lcyA9IHBhcmVudEEuZXh0cmVtZXMubGVuZ3RoICsgcGFyZW50Qi5leHRyZW1lcy5sZW5ndGg7XG4gIGlmIChwYXJlbnRFeHRyZW1lcyA+IDApIHtcbiAgICBkaXZlcnNpdHlEZWx0YSAtPSBwYXJlbnRFeHRyZW1lcyAqIDU7XG4gIH1cblxuICBjb25zdCBuZXdEaXZlcnNpdHkgPSBjbGFtcChNYXRoLnJvdW5kKGN1cnJlbnREaXZlcnNpdHkgKyBkaXZlcnNpdHlEZWx0YSksIDQsIDEwMCk7XG4gIGNvbnN0IHN0ZXJpbGl0eUNyaXNpcyA9IG5ld0RpdmVyc2l0eSA8IFNURVJJTElUWV9USFJFU0hPTEQ7XG5cbiAgLy8gTGl0dGVyIHNpemU6IDUgbm9ybWFsbHksIDQgdW5kZXIgYm90dGxlbmVjayB3YXJuaW5nLCA0IG1vc3RseSBzdGVyaWxlIGR1cmluZyBzdGVyaWxpdHkgd2FsbFxuICBjb25zdCBjb3VudCA9IHN0ZXJpbGl0eUNyaXNpcyA/IDQgOiBuZXdEaXZlcnNpdHkgPCBXQVJOSU5HX1RIUkVTSE9MRCA/IDQgOiA1O1xuICBjb25zdCBvZmZzcHJpbmc6IFNwZWNpbWVuW10gPSBbXTtcbiAgbGV0IGhhZEV4dHJlbWUgPSBmYWxzZTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICBjb25zdCB0cmFpdHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwXTtcbiAgICAvLyBHaXZlIGVhY2ggb2Zmc3ByaW5nIHNsaWdodGx5IGRpZmZlcmVudCByZWNvbWJpbmF0aW9uIGVtcGhhc2lzIHNvIHBsYXllciBoYXMgcmVhbCBjaG9pY2VzXG4gICAgY29uc3Qgc3BlY2lhbHR5SWR4ID0gaSAlIDM7XG5cbiAgICBmb3IgKGxldCB0ID0gMDsgdCA8IDM7IHQrKykge1xuICAgICAgY29uc3QgYXZnID0gKHBhcmVudEEudHJhaXRzW3RdICsgcGFyZW50Qi50cmFpdHNbdF0pICogMC41O1xuICAgICAgY29uc3QgdG9wID0gTWF0aC5tYXgocGFyZW50QS50cmFpdHNbdF0sIHBhcmVudEIudHJhaXRzW3RdKTtcbiAgICAgIC8vIEFydGlmaWNpYWwgc2VsZWN0aW9uIGFtcGxpZmljYXRpb246IHN0cm9uZ2VyIHVwd2FyZCBnYWluIHdoZW4gZGl2ZXJzaXR5IGlzIGhlYWx0aHksXG4gICAgICAvLyBwbHVzIHJpc2sgb2Ygb3ZlcnNob290aW5nIHBhc3QgOTIgd2hlbiBwYXJlbnRzIGFyZSBhbHJlYWR5IHZlcnkgaGlnaCFcbiAgICAgIGNvbnN0IHZpZ29yQm9udXMgPSBuZXdEaXZlcnNpdHkgPj0gV0FSTklOR19USFJFU0hPTEQgPyByYW5kUmFuZ2UoMywgMTApIDogcmFuZFJhbmdlKC0zLCA1KTtcbiAgICAgIGNvbnN0IHNwZWNCb29zdCA9IHQgPT09IHNwZWNpYWx0eUlkeCA/IHJhbmRSYW5nZSg0LCAxMikgOiByYW5kUmFuZ2UoLTUsIDUpO1xuICAgICAgY29uc3QgZHJpZnQgPSAodG9wIC0gYXZnKSAqIDAuNDU7XG4gICAgICBjb25zdCByYXcgPSBhdmcgKyBkcmlmdCArIHZpZ29yQm9udXMgKyBzcGVjQm9vc3Q7XG4gICAgICB0cmFpdHNbdF0gPSBNYXRoLnJvdW5kKGNsYW1wKHJhdywgNCwgMTAwKSk7XG4gICAgfVxuXG4gICAgLy8gUmVjb21iaW5lIGFsbGVsZXMgd2l0aCBzbWFsbCBtdXRhdGlvblxuICAgIGNvbnN0IGFsbGVsZXMgPSBwYXJlbnRBLmFsbGVsZXMubWFwKChhbEEsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYWxCID0gcGFyZW50Qi5hbGxlbGVzW2lkeF07XG4gICAgICBjb25zdCBwaWNrID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IGFsQSA6IGFsQjtcbiAgICAgIGNvbnN0IGJsZW5kID0gcGljayAqIDAuOCArICgoYWxBICsgYWxCKSAqIDAuNSkgKiAwLjI7XG4gICAgICBjb25zdCBtdXQgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAobmV3RGl2ZXJzaXR5IDwgV0FSTklOR19USFJFU0hPTEQgPyAwLjA0IDogMC4xNCk7XG4gICAgICByZXR1cm4gTnVtYmVyKGNsYW1wKGJsZW5kICsgbXV0LCAwLCAxKS50b0ZpeGVkKDMpKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGV4dHJlbWVzID0gZXZhbHVhdGVFeHRyZW1lcyhzcGVjaWVzLCB0cmFpdHMpO1xuICAgIGlmIChleHRyZW1lcy5sZW5ndGggPiAwKSBoYWRFeHRyZW1lID0gdHJ1ZTtcblxuICAgIC8vIER1cmluZyBTdGVyaWxpdHkgV2FsbCBDcmlzaXMgKDwyMCUgZGl2ZXJzaXR5KSwgb2Zmc3ByaW5nIGZhaWwgdG8gcmVwcm9kdWNlIChub24tdmlhYmxlKVxuICAgIGNvbnN0IGlzU3RlcmlsZSA9IHN0ZXJpbGl0eUNyaXNpcztcbiAgICBjb25zdCB2aWFiaWxpdHkgPSBpc1N0ZXJpbGVcbiAgICAgID8gTWF0aC5yb3VuZChyYW5kUmFuZ2UoNSwgMTgpKVxuICAgICAgOiBNYXRoLnJvdW5kKGNsYW1wKG5ld0RpdmVyc2l0eSAqIDAuODUgKyByYW5kUmFuZ2UoOCwgMjIpIC0gZXh0cmVtZXMubGVuZ3RoICogMTQsIDI0LCA5OSkpO1xuXG4gICAgbGV0IHRhZzogU3BlY2ltZW5bJ3RhZyddID0gJ0JyZWQnO1xuICAgIGlmIChpc1N0ZXJpbGUpIHtcbiAgICAgIHRhZyA9ICdTdGVyaWxlJztcbiAgICB9IGVsc2UgaWYgKGV4dHJlbWVzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRhZyA9ICdFeHRyZW1lJztcbiAgICB9IGVsc2UgaWYgKGhhZE91dGNyb3NzKSB7XG4gICAgICB0YWcgPSAnSHlicmlkJztcbiAgICB9IGVsc2UgaWYgKG5ld0RpdmVyc2l0eSA8IFdBUk5JTkdfVEhSRVNIT0xEKSB7XG4gICAgICB0YWcgPSAnSW5icmVkJztcbiAgICB9XG5cbiAgICBvZmZzcHJpbmcucHVzaCh7XG4gICAgICBpZDogYHNwXyR7c3BlY2ltZW5Db3VudGVyKyt9YCxcbiAgICAgIGNvZGU6IG1ha2VDb2RlKGdlbmVyYXRpb24sIGkpLFxuICAgICAgZ2VuZXJhdGlvbixcbiAgICAgIHRyYWl0cyxcbiAgICAgIGFsbGVsZXMsXG4gICAgICB0YWcsXG4gICAgICB2aWFiaWxpdHksXG4gICAgICBzdGVyaWxlOiBpc1N0ZXJpbGUsXG4gICAgICBjdWxsZWQ6IGZhbHNlLFxuICAgICAgc2VsZWN0ZWQ6IGZhbHNlLFxuICAgICAgZmVlZENvc3Q6IGV4dHJlbWVzLmxlbmd0aCA+IDAgPyAyIDogMSxcbiAgICAgIGV4dHJlbWVzLFxuICAgICAgc2VlZDogTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMTAwMDAwKVxuICAgIH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBvZmZzcHJpbmcsXG4gICAgbmV3RGl2ZXJzaXR5LFxuICAgIGRpdmVyc2l0eURlbHRhLFxuICAgIHN0ZXJpbGl0eUNyaXNpcyxcbiAgICBoYWRFeHRyZW1lLFxuICAgIGhhZE91dGNyb3NzXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjaGVja01pbGVzdG9uZShcbiAgc3BlY2llc0lkOiBTcGVjaWVzSWQsXG4gIHNwZWNpbWVuczogU3BlY2ltZW5bXSxcbiAgZGl2ZXJzaXR5OiBudW1iZXJcbik6IHsgY3VsdGl2YXI6IEN1bHRpdmFyVGFyZ2V0OyBjaGFtcGlvbjogU3BlY2ltZW4gfSB8IG51bGwge1xuICBpZiAoZGl2ZXJzaXR5IDwgMjUpIHJldHVybiBudWxsO1xuICBjb25zdCBzcGVjaWVzID0gU1BFQ0lFU19NQVBbc3BlY2llc0lkXTtcblxuICBmb3IgKGNvbnN0IHNwIG9mIHNwZWNpbWVucykge1xuICAgIGlmIChzcC5zdGVyaWxlIHx8IHNwLmN1bGxlZCB8fCBzcC5leHRyZW1lcy5sZW5ndGggPiAwKSBjb250aW51ZTtcbiAgICBmb3IgKGNvbnN0IGN1bHRpdmFyIG9mIHNwZWNpZXMuY3VsdGl2YXJzKSB7XG4gICAgICBpZiAoY3VsdGl2YXIuY2hlY2soc3AudHJhaXRzKSkge1xuICAgICAgICByZXR1cm4geyBjdWx0aXZhciwgY2hhbXBpb246IHNwIH07XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUdlbmVyYXRpb25TY29yZShzcGVjaW1lbnM6IFNwZWNpbWVuW10sIGRpdmVyc2l0eTogbnVtYmVyLCBnZW5lcmF0aW9uOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBhY3RpdmUgPSBzcGVjaW1lbnMuZmlsdGVyKChzKSA9PiAhcy5jdWxsZWQgJiYgIXMuc3RlcmlsZSk7XG4gIGlmIChhY3RpdmUubGVuZ3RoID09PSAwKSByZXR1cm4gMDtcbiAgbGV0IGJlc3RBdmcgPSAwO1xuICBmb3IgKGNvbnN0IHMgb2YgYWN0aXZlKSB7XG4gICAgY29uc3QgYXZnID0gKHMudHJhaXRzWzBdICsgcy50cmFpdHNbMV0gKyBzLnRyYWl0c1syXSkgLyAzO1xuICAgIGlmIChhdmcgPiBiZXN0QXZnKSBiZXN0QXZnID0gYXZnO1xuICB9XG4gIGNvbnN0IGRpdmVyc2l0eUZhY3RvciA9IGRpdmVyc2l0eSAvIDEwMDtcbiAgY29uc3QgZWZmaWNpZW5jeUJvbnVzID0gTWF0aC5tYXgoMCwgMTggLSBnZW5lcmF0aW9uKSAqIDEyO1xuICByZXR1cm4gTWF0aC5yb3VuZChiZXN0QXZnICogMTAgKiAoMC41NSArIDAuNDUgKiBkaXZlcnNpdHlGYWN0b3IpICsgZWZmaWNpZW5jeUJvbnVzKTtcbn1cbiIsICJpbnRlcmZhY2UgTW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBCdXJzdFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHNoYXBlOiAnY2lyY2xlJyB8ICdsZWFmJztcbiAgcm90OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJCYWNrZ3JvdW5kQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBtb3RlczogTW90ZVtdID0gW107XG4gIHByaXZhdGUgYnVyc3RzOiBCdXJzdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5zZWVkTW90ZXMoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7dGhpcy5oZWlnaHR9cHhgO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkTW90ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JzID0gWydyZ2JhKDQ1LCAxMDYsIDc5LCAwLjIyKScsICdyZ2JhKDIxNywgMTU1LCAzOCwgMC4yNCknLCAncmdiYSg1MywgOTYsIDEwOCwgMC4xOCknXTtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIHRoaXMuaGVpZ2h0LFxuICAgICAgICByOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB2eTogLTYgLSBNYXRoLnJhbmRvbSgpICogMTIsXG4gICAgICAgIGFscGhhOiAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nLCBjb3VudCA9IDE2LCBzaGFwZTogJ2NpcmNsZScgfCAnbGVhZicgPSAnY2lyY2xlJyk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDEzMDtcbiAgICAgIHRoaXMuYnVyc3RzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAyMCxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNoYXBlLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMlxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgc3Bhd25CcmVlZFdhdmUoYWNjZW50Q29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLndpZHRoICogMC41LCB0aGlzLmhlaWdodCAqIDAuNDYsIGFjY2VudENvbG9yLCAyMiwgJ2xlYWYnKTtcbiAgfVxuXG4gIHNwYXduTWlsZXN0b25lQ2VsZWJyYXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFsnI0Q5OUIyNicsICcjMkQ2QTRGJywgJyM1MkI3ODgnLCAnI0UwN0E1RiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduQnVyc3QoXG4gICAgICAgIHRoaXMud2lkdGggKiAoMC4yNSArIGkgKiAwLjE3KSxcbiAgICAgICAgdGhpcy5oZWlnaHQgKiAwLjM4LFxuICAgICAgICBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF0sXG4gICAgICAgIDE4LFxuICAgICAgICAnbGVhZidcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gc2FmZUR0O1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogc2FmZUR0ICsgTWF0aC5zaW4odGhpcy50aW1lICsgbS55ICogMC4wMSkgKiA0ICogc2FmZUR0O1xuICAgICAgbS55ICs9IG0udnkgKiBzYWZlRHQ7XG4gICAgICBpZiAobS55IDwgLTEyKSB7XG4gICAgICAgIG0ueSA9IHRoaXMuaGVpZ2h0ICsgMTI7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoO1xuICAgICAgfVxuICAgICAgaWYgKG0ueCA8IC0xMikgbS54ID0gdGhpcy53aWR0aCArIDEyO1xuICAgICAgaWYgKG0ueCA+IHRoaXMud2lkdGggKyAxMikgbS54ID0gLTEyO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1cnN0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuYnVyc3RzW2ldO1xuICAgICAgcC5saWZlICs9IHNhZmVEdDtcbiAgICAgIHAueCArPSBwLnZ4ICogc2FmZUR0O1xuICAgICAgcC55ICs9IHAudnkgKiBzYWZlRHQ7XG4gICAgICBwLnZ5ICs9IDEyMCAqIHNhZmVEdDtcbiAgICAgIHAucm90ICs9IHNhZmVEdCAqIDM7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLmJ1cnN0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIFdhcm0gYXJjaGl2YWwgcGFyY2htZW50IHJhZGlhbCBncmFkaWVudFxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNCwgNDAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyNGOEY0RTknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnI0U4REZDOCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIENyaXNwIGJvdGFuaWNhbCBkcmFmdGluZyBncmlkXG4gICAgY29uc3QgZ3JpZFN0ZXAgPSA0MDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0NSwgMTA2LCA3OSwgMC4wNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSBncmlkU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbyh4ICsgMC41LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDAuNSwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IGg7IHkgKz0gZ3JpZFN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSArIDAuNSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkgKyAwLjUpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgYW5pbWF0ZWQgRE5BIGRvdWJsZS1oZWxpeCB3YXRlcm1hcmsgYWxvbmcgbGVmdCBtYXJnaW5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ1LCAxMDYsIDc5LCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjb25zdCBoZWxpeFggPSBNYXRoLm1heCgyNiwgdyAqIDAuMDMpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8PSBoOyB5ICs9IDE0KSB7XG4gICAgICBjb25zdCBveCA9IE1hdGguc2luKHkgKiAwLjAyNSArIHRoaXMudGltZSAqIDAuNykgKiAxNDtcbiAgICAgIGlmICh5ID09PSAwKSBjdHgubW92ZVRvKGhlbGl4WCArIG94LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhoZWxpeFggKyBveCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gaDsgeSArPSAxNCkge1xuICAgICAgY29uc3Qgb3ggPSBNYXRoLnNpbih5ICogMC4wMjUgKyB0aGlzLnRpbWUgKiAwLjcgKyBNYXRoLlBJKSAqIDE0O1xuICAgICAgaWYgKHkgPT09IDApIGN0eC5tb3ZlVG8oaGVsaXhYICsgb3gsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKGhlbGl4WCArIG94LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBGbG9hdGluZyBwb2xsZW4gbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IG0uYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gbS5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobS54LCBtLnksIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQnVyc3QgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuYnVyc3RzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgYWxwaGEpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgaWYgKHAuc2hhcGUgPT09ICdsZWFmJykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIHAuc2l6ZSAqIDEuNCwgcC5zaXplICogMC42NSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIHAuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEdlbmVyYXRpb25Ob2RlLCBTcGVjaWVzQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbi8qKlxuICogUmVuZGVycyBhIGNvbXBhY3QgYnJhbmNoaW5nIHRyYWl0LWV2b2x1dGlvbiBTVkcgdHJlZSBpbnNpZGUgYGNvbnRhaW5lcmAuXG4gKiBTaG93cyBzdXJ2aXZpbmcgbGluZWFnZSB0cnVuaywgY3VsbGVkIGRlYWQtZW5kIHR3aWdzLCBvdXRjcm9zcyBkaWFtb25kcyxcbiAqIGV4dHJlbWUgd2FybmluZ3MsIGFuZCBtaWxlc3RvbmUgc3RhcnMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJFdm9sdXRpb25UcmVlKFxuICBjb250YWluZXI6IEhUTUxFbGVtZW50LFxuICBoaXN0b3J5OiBHZW5lcmF0aW9uTm9kZVtdLFxuICBzcGVjaWVzOiBTcGVjaWVzQ29uZmlnLFxuICBzZWxlY3RlZEdlbjogbnVtYmVyIHwgbnVsbCxcbiAgb25TZWxlY3RHZW46IChnZW46IG51bWJlcikgPT4gdm9pZFxuKTogdm9pZCB7XG4gIGNvbnN0IHN0ZXBYID0gNzY7XG4gIGNvbnN0IHBhZEwgPSAzNDtcbiAgY29uc3QgcGFkUiA9IDM0O1xuICBjb25zdCBzdmdXID0gTWF0aC5tYXgoMzIwLCBwYWRMICsgcGFkUiArIE1hdGgubWF4KDAsIGhpc3RvcnkubGVuZ3RoIC0gMSkgKiBzdGVwWCk7XG4gIGNvbnN0IHN2Z0ggPSA3NDtcbiAgY29uc3QgbWlkWSA9IDM4O1xuXG4gIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICBwYXJ0cy5wdXNoKFxuICAgIGA8c3ZnIGNsYXNzPVwidHJlZS1zdmdcIiB3aWR0aD1cIiR7c3ZnV31cIiBoZWlnaHQ9XCIke3N2Z0h9XCIgdmlld0JveD1cIjAgMCAke3N2Z1d9ICR7c3ZnSH1cIiByb2xlPVwiaW1nXCIgYXJpYS1sYWJlbD1cIlRyYWl0IGV2b2x1dGlvbiB0cmVlXCI+YFxuICApO1xuXG4gIC8vIENvbm5lY3RpbmcgdHJ1bmsgbGluZXMgJiBjdWxsZWQgZGVhZC1lbmQgdHdpZ3NcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBoaXN0b3J5Lmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3Qgbm9kZSA9IGhpc3RvcnlbaV07XG4gICAgY29uc3QgeCA9IHBhZEwgKyBpICogc3RlcFg7XG5cbiAgICBpZiAoaSA+IDApIHtcbiAgICAgIGNvbnN0IHByZXZYID0gcGFkTCArIChpIC0gMSkgKiBzdGVwWDtcbiAgICAgIGNvbnN0IHN0cm9rZSA9IG5vZGUuaGFkU3RlcmlsaXR5XG4gICAgICAgID8gJyNCNTMzMkEnXG4gICAgICAgIDogbm9kZS5oYWRPdXRjcm9zc1xuICAgICAgICAgID8gJyMzNTYwNkMnXG4gICAgICAgICAgOiAnIzJENkE0Ric7XG4gICAgICBwYXJ0cy5wdXNoKFxuICAgICAgICBgPGxpbmUgeDE9XCIke3ByZXZYfVwiIHkxPVwiJHttaWRZfVwiIHgyPVwiJHt4fVwiIHkyPVwiJHttaWRZfVwiIHN0cm9rZT1cIiR7c3Ryb2tlfVwiIHN0cm9rZS13aWR0aD1cIjIuNlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiAvPmBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gU21hbGwgY3VsbGVkIHR3aWdzIGJyYW5jaGluZyB1cC9kb3duXG4gICAgY29uc3QgdHdpZ3MgPSBNYXRoLm1pbigzLCBub2RlLmN1bGxlZENvdW50KTtcbiAgICBmb3IgKGxldCB0ID0gMDsgdCA8IHR3aWdzOyB0KyspIHtcbiAgICAgIGNvbnN0IGRpciA9IHQgJSAyID09PSAwID8gLTEgOiAxO1xuICAgICAgY29uc3QgdHggPSB4ICsgMTYgKyB0ICogNTtcbiAgICAgIGNvbnN0IHR5ID0gbWlkWSArIGRpciAqICgxNiArICh0ID09PSAyID8gNyA6IDApKTtcbiAgICAgIHBhcnRzLnB1c2goXG4gICAgICAgIGA8cGF0aCBkPVwiTSAke3h9ICR7bWlkWX0gUSAke3ggKyA4fSAke21pZFkgKyBkaXIgKiA2fSAke3R4fSAke3R5fVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwicmdiYSgxNjYsIDk0LCA2OCwgMC40NSlcIiBzdHJva2Utd2lkdGg9XCIxLjNcIiBzdHJva2UtZGFzaGFycmF5PVwiMi41IDJcIiAvPmBcbiAgICAgICk7XG4gICAgICBwYXJ0cy5wdXNoKGA8Y2lyY2xlIGN4PVwiJHt0eH1cIiBjeT1cIiR7dHl9XCIgcj1cIjIuMlwiIGZpbGw9XCJyZ2JhKDE2NiwgOTQsIDY4LCAwLjU1KVwiIC8+YCk7XG4gICAgfVxuICB9XG5cbiAgLy8gR2VuZXJhdGlvbiBub2Rlc1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGhpc3RvcnkubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBub2RlID0gaGlzdG9yeVtpXTtcbiAgICBjb25zdCB4ID0gcGFkTCArIGkgKiBzdGVwWDtcbiAgICBjb25zdCBpc0FjdGl2ZSA9IHNlbGVjdGVkR2VuID09PSBub2RlLmdlbmVyYXRpb24gfHwgKHNlbGVjdGVkR2VuID09PSBudWxsICYmIGkgPT09IGhpc3RvcnkubGVuZ3RoIC0gMSk7XG4gICAgY29uc3QgZmlsbCA9IG5vZGUubWlsZXN0b25lSWRcbiAgICAgID8gJyNEOTlCMjYnXG4gICAgICA6IG5vZGUuaGFkU3RlcmlsaXR5XG4gICAgICAgID8gJyNCNTMzMkEnXG4gICAgICAgIDogbm9kZS5oYWRPdXRjcm9zc1xuICAgICAgICAgID8gJyMzNTYwNkMnXG4gICAgICAgICAgOiAnIzJENkE0Ric7XG5cbiAgICBjb25zdCByaW5nID0gaXNBY3RpdmVcbiAgICAgID8gYDxjaXJjbGUgY3g9XCIke3h9XCIgY3k9XCIke21pZFl9XCIgcj1cIjE0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIke3NwZWNpZXMuYWNjZW50Q29sb3J9XCIgc3Ryb2tlLXdpZHRoPVwiMlwiIHN0cm9rZS1kYXNoYXJyYXk9XCIzIDJcIiAvPmBcbiAgICAgIDogJyc7XG5cbiAgICBjb25zdCBzaGFwZSA9IG5vZGUuaGFkT3V0Y3Jvc3NcbiAgICAgID8gYDxwb2x5Z29uIHBvaW50cz1cIiR7eH0sJHttaWRZIC0gMTB9ICR7eCArIDEwfSwke21pZFl9ICR7eH0sJHttaWRZICsgMTB9ICR7eCAtIDEwfSwke21pZFl9XCIgZmlsbD1cIiR7ZmlsbH1cIiBzdHJva2U9XCIjMUMyQjIyXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgLz5gXG4gICAgICA6IGA8Y2lyY2xlIGN4PVwiJHt4fVwiIGN5PVwiJHttaWRZfVwiIHI9XCI5LjVcIiBmaWxsPVwiJHtmaWxsfVwiIHN0cm9rZT1cIiMxQzJCMjJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIiAvPmA7XG5cbiAgICBjb25zdCBiYWRnZSA9IG5vZGUubWlsZXN0b25lSWRcbiAgICAgID8gYDx0ZXh0IHg9XCIke3h9XCIgeT1cIiR7bWlkWSAtIDE0fVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1zaXplPVwiMTFcIiBmaWxsPVwiI0Q5OUIyNlwiPiYjOTczMzs8L3RleHQ+YFxuICAgICAgOiBub2RlLmhhZEV4dHJlbWVcbiAgICAgICAgPyBgPGNpcmNsZSBjeD1cIiR7eCArIDh9XCIgY3k9XCIke21pZFkgLSA4fVwiIHI9XCIzLjVcIiBmaWxsPVwiI0I1MzMyQVwiIHN0cm9rZT1cIiNGQUY2RUJcIiBzdHJva2Utd2lkdGg9XCIxXCIgLz5gXG4gICAgICAgIDogJyc7XG5cbiAgICBwYXJ0cy5wdXNoKFxuICAgICAgYDxnIGNsYXNzPVwidHJlZS1ub2RlXCIgZGF0YS1nZW49XCIke25vZGUuZ2VuZXJhdGlvbn1cIiBzdHlsZT1cImN1cnNvcjpwb2ludGVyXCI+YCArXG4gICAgICAgIHJpbmcgK1xuICAgICAgICBzaGFwZSArXG4gICAgICAgIGJhZGdlICtcbiAgICAgICAgYDx0ZXh0IHg9XCIke3h9XCIgeT1cIiR7bWlkWSArIDMuNX1cIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vLCBtb25vc3BhY2VcIiBmb250LXNpemU9XCI5XCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmaWxsPVwiI0ZBRjZFQlwiPkcke25vZGUuZ2VuZXJhdGlvbn08L3RleHQ+YCArXG4gICAgICAgIGA8dGV4dCB4PVwiJHt4fVwiIHk9XCIke21pZFkgKyAyNH1cIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vLCBtb25vc3BhY2VcIiBmb250LXNpemU9XCI5XCIgZmlsbD1cIiMzQjRBNDFcIj4ke25vZGUuZGl2ZXJzaXR5fSU8L3RleHQ+YCArXG4gICAgICAgIGA8L2c+YFxuICAgICk7XG4gIH1cblxuICBwYXJ0cy5wdXNoKCc8L3N2Zz4nKTtcbiAgY29udGFpbmVyLmlubmVySFRNTCA9IHBhcnRzLmpvaW4oJycpO1xuXG4gIC8vIEF1dG8tc2Nyb2xsIHRvIGxhdGVzdCBnZW5lcmF0aW9uXG4gIGNvbnRhaW5lci5zY3JvbGxMZWZ0ID0gY29udGFpbmVyLnNjcm9sbFdpZHRoO1xuXG4gIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsPFNWR0dFbGVtZW50PignLnRyZWUtbm9kZScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBnZW4gPSBOdW1iZXIoZWwuZGF0YXNldC5nZW4pO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShnZW4pKSBvblNlbGVjdEdlbihnZW4pO1xuICAgIH0pO1xuICB9KTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNwZWNpZXNJZCwgU3BlY2ltZW4gfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gbGVycChhOiBudW1iZXIsIGI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIGEgKyAoYiAtIGEpICogTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xufVxuXG5mdW5jdGlvbiBsZXJwQ29sb3IoaGV4QTogc3RyaW5nLCBoZXhCOiBzdHJpbmcsIHQ6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSk7XG4gIGNvbnN0IGEgPSBwYXJzZUludChoZXhBLnNsaWNlKDEpLCAxNik7XG4gIGNvbnN0IGIgPSBwYXJzZUludChoZXhCLnNsaWNlKDEpLCAxNik7XG4gIGNvbnN0IGFyID0gKGEgPj4gMTYpICYgMjU1O1xuICBjb25zdCBhZyA9IChhID4+IDgpICYgMjU1O1xuICBjb25zdCBhYiA9IGEgJiAyNTU7XG4gIGNvbnN0IGJyID0gKGIgPj4gMTYpICYgMjU1O1xuICBjb25zdCBiZyA9IChiID4+IDgpICYgMjU1O1xuICBjb25zdCBiYiA9IGIgJiAyNTU7XG4gIGNvbnN0IHIgPSBNYXRoLnJvdW5kKGFyICsgKGJyIC0gYXIpICogYyk7XG4gIGNvbnN0IGcgPSBNYXRoLnJvdW5kKGFnICsgKGJnIC0gYWcpICogYyk7XG4gIGNvbnN0IGJsID0gTWF0aC5yb3VuZChhYiArIChiYiAtIGFiKSAqIGMpO1xuICByZXR1cm4gYHJnYigke3J9LCAke2d9LCAke2JsfSlgO1xufVxuXG4vKipcbiAqIERyYXdzIGEgY3Jpc3AgMkQgYm90YW5pY2FsL3pvb2xvZ2ljYWwgdmVjdG9yIGlsbHVzdHJhdGlvbiBvZiBhIHNwZWNpbWVuLFxuICogc21vb3RobHkgbW9ycGhpbmcgYW5hdG9teSwgY29sb3IsIGFuZCBleHRyZW1lIG11dGF0aW9ucyBmcm9tIGl0cyAzIHRyYWl0cy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdTcGVjaW1lblZlY3RvcihcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICBzcGVjaWVzSWQ6IFNwZWNpZXNJZCxcbiAgc3BlY2ltZW46IFNwZWNpbWVuLFxuICB0aW1lID0gMFxuKTogdm9pZCB7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgLy8gU3VidGxlIGJvdGFuaWNhbCBzcGVjaW1lbiBwbGF0ZSBiYWNrZHJvcCAoYXJjaGl2YWwgcGFwZXIgY2lyY2xlICsgY3Jvc3NoYWlyKVxuICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gIGNvbnN0IGN5ID0gaCAqIDAuNTI7XG4gIGNvbnN0IHBsYXRlUiA9IE1hdGgubWluKHcsIGgpICogMC40MztcblxuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCBwbGF0ZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGxTdHlsZSA9IHNwZWNpbWVuLnN0ZXJpbGUgPyAnI0U1RTBENScgOiAnI0ZBRjZFQic7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IHNwZWNpbWVuLnN0ZXJpbGUgPyAncmdiYSgxMzAsIDExOCwgMTA0LCAwLjQpJyA6ICdyZ2JhKDQ1LCAxMDYsIDc5LCAwLjIyKSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gIC8vIEZpbmUgZHJhZnRpbmcgdGlja3MgYXQgTi9FL1MvV1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyOCwgNDMsIDM0LCAwLjE2KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgIGNvbnN0IGFuZyA9IChpICogTWF0aC5QSSkgLyAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4ICsgTWF0aC5jb3MoYW5nKSAqIChwbGF0ZVIgLSA0KSwgY3kgKyBNYXRoLnNpbihhbmcpICogKHBsYXRlUiAtIDQpKTtcbiAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3MoYW5nKSAqIChwbGF0ZVIgKyA0KSwgY3kgKyBNYXRoLnNpbihhbmcpICogKHBsYXRlUiArIDQpKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbiAgY3R4LnJlc3RvcmUoKTtcblxuICBpZiAoc3BlY2ltZW4uc3RlcmlsZSkge1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNjI7XG4gIH1cblxuICBpZiAoc3BlY2llc0lkID09PSAnY29ybicpIHtcbiAgICBkcmF3Q29ybihjdHgsIGN4LCBjeSwgcGxhdGVSLCBzcGVjaW1lbiwgdGltZSk7XG4gIH0gZWxzZSBpZiAoc3BlY2llc0lkID09PSAnZG9nJykge1xuICAgIGRyYXdEb2coY3R4LCBjeCwgY3ksIHBsYXRlUiwgc3BlY2ltZW4sIHRpbWUpO1xuICB9IGVsc2Uge1xuICAgIGRyYXdCcmFzc2ljYShjdHgsIGN4LCBjeSwgcGxhdGVSLCBzcGVjaW1lbiwgdGltZSk7XG4gIH1cblxuICAvLyBTdGVyaWxlIG92ZXJsYXkgbWFyayAoY3JhY2tlZCBoZWxpeCAvIFgpXG4gIGlmIChzcGVjaW1lbi5zdGVyaWxlKSB7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC44NTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0I1MzMyQSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIHBsYXRlUiAqIDAuMzUsIGN5IC0gcGxhdGVSICogMC4zNSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIHBsYXRlUiAqIDAuMzUsIGN5ICsgcGxhdGVSICogMC4zNSk7XG4gICAgY3R4Lm1vdmVUbyhjeCArIHBsYXRlUiAqIDAuMzUsIGN5IC0gcGxhdGVSICogMC4zNSk7XG4gICAgY3R4LmxpbmVUbyhjeCAtIHBsYXRlUiAqIDAuMzUsIGN5ICsgcGxhdGVSICogMC4zNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0Nvcm4oXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICByOiBudW1iZXIsXG4gIHNwOiBTcGVjaW1lbixcbiAgdGltZTogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgcGx1bXAgPSBzcC50cmFpdHNbMF0gLyAxMDA7IC8vIGtlcm5lbCBmdWxsbmVzcyAmIHJvdyBjb3VudFxuICBjb25zdCBjb2IgPSBzcC50cmFpdHNbMV0gLyAxMDA7ICAgLy8gbGVuZ3RoICYgd2lkdGggb2YgY29iXG4gIGNvbnN0IHN3ZWV0ID0gc3AudHJhaXRzWzJdIC8gMTAwOyAvLyBzdG9ueSBicm93biAtPiBob25leSBnb2xkICsgc2lsa3kgdGFzc2VsXG5cbiAgY29uc3QgYnJpdHRsZUNvYiA9IHNwLnRyYWl0c1sxXSA+IDkyO1xuICBjb25zdCBidXJzdGluZyA9IHNwLnRyYWl0c1swXSA+IDkyO1xuICBjb25zdCBzdWdhclJvdCA9IHNwLnRyYWl0c1syXSA+IDkyO1xuXG4gIGNvbnN0IGluayA9ICcjMUMyQjIyJztcbiAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRpbWUgKiAyLjEgKyBzcC5zZWVkKSAqIDAuMDM7XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZShjeCwgY3kgKyByICogMC4xNCk7XG4gIGN0eC5yb3RhdGUoYnJpdHRsZUNvYiA/IDAuMjQgKyBzd2F5IDogc3dheSk7XG5cbiAgLy8gU3RhbGsgc3RlbVxuICBjb25zdCBzdGFsa0ggPSByICogMC40MjtcbiAgY29uc3Qgc3RhbGtXID0gbGVycCgzLjUsIDksIGNvYik7XG4gIGN0eC5maWxsU3R5bGUgPSBsZXJwQ29sb3IoJyM2QjdBNDcnLCAnIzRFOEM1NycsIGNvYik7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgucm91bmRSZWN0KC1zdGFsa1cgKiAwLjUsIHIgKiAwLjI1LCBzdGFsa1csIHN0YWxrSCwgMyk7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBCcml0dGxlIHN0YWxrIHNuYXAgY3JhY2tcbiAgaWYgKGJyaXR0bGVDb2IpIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0I1MzMyQSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLXN0YWxrVywgciAqIDAuNDIpO1xuICAgIGN0eC5saW5lVG8oMCwgciAqIDAuMzcpO1xuICAgIGN0eC5saW5lVG8oc3RhbGtXLCByICogMC40Nik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gQ29iIGRpbWVuc2lvbnNcbiAgY29uc3QgY29iSCA9IGxlcnAociAqIDAuNzIsIHIgKiAxLjI4LCBjb2IpICogKGJyaXR0bGVDb2IgPyAxLjEyIDogMSk7XG4gIGNvbnN0IGNvYlcgPSBsZXJwKHIgKiAwLjE2LCByICogMC41NCwgY29iICogMC41NSArIHBsdW1wICogMC40NSk7XG4gIGNvbnN0IHRvcFkgPSAtY29iSCAqIDAuNjI7XG4gIGNvbnN0IGJvdFkgPSBjb2JIICogMC4zODtcblxuICAvLyBCYWNrIGh1c2sgbGVhdmVzXG4gIGNvbnN0IGh1c2tDb2xvciA9IGxlcnBDb2xvcignIzdBOEI1MicsICcjM0Y4MjUyJywgY29iKTtcbiAgY29uc3QgaHVza0xpZ2h0ID0gbGVycENvbG9yKCcjOUFBQjZCJywgJyM2OEFENzMnLCBjb2IpO1xuICBjb25zdCBkcmF3SHVzayA9IChkaXI6IG51bWJlciwgc3ByZWFkOiBudW1iZXIsIGxlblNjYWxlOiBudW1iZXIpID0+IHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBib3RZICsgNCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oXG4gICAgICBkaXIgKiAoY29iVyAqIDEuMTUgKyBzcHJlYWQgKiByICogMC4yNSksXG4gICAgICBsZXJwKGJvdFksIHRvcFksIDAuMzUpLFxuICAgICAgZGlyICogKGNvYlcgKiAwLjkgKyBzcHJlYWQgKiByICogMC4zOCksXG4gICAgICBsZXJwKGJvdFksIHRvcFksIDAuNjUgKiBsZW5TY2FsZSlcbiAgICApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKFxuICAgICAgZGlyICogKGNvYlcgKiAwLjQ1KSxcbiAgICAgIGxlcnAoYm90WSwgdG9wWSwgMC40OCksXG4gICAgICAwLFxuICAgICAgYm90WSAtIDRcbiAgICApO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3ByZWFkID4gMC41ID8gaHVza0xpZ2h0IDogaHVza0NvbG9yO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9O1xuXG4gIGRyYXdIdXNrKC0xLCAwLjg1LCAwLjk1KTtcbiAgZHJhd0h1c2soMSwgMC44NSwgMC45Mik7XG5cbiAgLy8gU2lsa3kgdGFzc2VscyBhdCB0b3AgKGdyb3cgZnVsbGVyIGFuZCB3YXJtZXIgd2l0aCBzd2VldG5lc3MpXG4gIGNvbnN0IHNpbGtDb3VudCA9IE1hdGgucm91bmQobGVycCgyLCA5LCBzd2VldCkpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBsZXJwQ29sb3IoJyM4RDdGNUUnLCAnI0UzQTczQicsIHN3ZWV0KTtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc2lsa0NvdW50OyBpKyspIHtcbiAgICBjb25zdCB1ID0gc2lsa0NvdW50ID09PSAxID8gMCA6IChpIC8gKHNpbGtDb3VudCAtIDEpKSAqIDIgLSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHUgKiBjb2JXICogMC4yMiwgdG9wWSArIDIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKFxuICAgICAgdSAqIGNvYlcgKiAwLjc1ICsgTWF0aC5zaW4odGltZSAqIDIuNSArIGkpICogMyxcbiAgICAgIHRvcFkgLSByICogMC4xOCxcbiAgICAgIHUgKiBjb2JXICogMS4xNSxcbiAgICAgIHRvcFkgLSByICogbGVycCgwLjEyLCAwLjI4LCBzd2VldClcbiAgICApO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIENvYiBjb3JlIHNpbGhvdWV0dGVcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZSgwLCAodG9wWSArIGJvdFkpICogMC41LCBjb2JXICogMC41MiwgY29iSCAqIDAuNSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbFN0eWxlID0gbGVycENvbG9yKCcjOEU4MjY1JywgJyNDODk4MjgnLCBzd2VldCk7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEtlcm5lbHM6IFRlb3NpbnRlIGhhcyAxLTIgc3BhcnNlIGNvbHVtbnMgb2YgaGFyZCB0cmlhbmd1bGFyIHNlZWRzOyBTd2VldCBDb3JuIGhhcyA0LTcgZGVuc2Ugcm93cyBvZiBwbHVtcCBnb2xkZW4ga2VybmVsc1xuICBjb25zdCBjb2xzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChsZXJwKDEsIDYsIHBsdW1wICogMC42NSArIGNvYiAqIDAuMzUpKSk7XG4gIGNvbnN0IHJvd3MgPSBNYXRoLm1heCg1LCBNYXRoLnJvdW5kKGxlcnAoNiwgMTEsIGNvYiAqIDAuNiArIHBsdW1wICogMC40KSkpO1xuICBjb25zdCBrZXJuZWxGaWxsID0gbGVycENvbG9yKCcjNkQ2MjQ5JywgJyNGNEM0NEUnLCBzd2VldCk7XG4gIGNvbnN0IGtlcm5lbEhpID0gbGVycENvbG9yKCcjOUE4RTZGJywgJyNGRkYwQTgnLCBzd2VldCk7XG5cbiAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgcm93czsgcm93KyspIHtcbiAgICBjb25zdCB2ID0gKHJvdyArIDAuNSkgLyByb3dzO1xuICAgIGNvbnN0IHkgPSBsZXJwKHRvcFkgKyA1LCBib3RZIC0gNSwgdik7XG4gICAgLy8gVGFwZXIgd2lkdGggYWxvbmcgY29iIGVsbGlwc2VcbiAgICBjb25zdCB0YXBlciA9IE1hdGguc2luKHYgKiBNYXRoLlBJKTtcbiAgICBjb25zdCByb3dIYWxmVyA9IGNvYlcgKiAwLjQ2ICogKDAuMzUgKyAwLjY1ICogdGFwZXIpO1xuICAgIGNvbnN0IHJvd0NvbHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKGNvbHMgKiAoMC40NSArIDAuNTUgKiB0YXBlcikpKTtcblxuICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IHJvd0NvbHM7IGNvbCsrKSB7XG4gICAgICBjb25zdCB1ID0gcm93Q29scyA9PT0gMSA/IDAgOiAoY29sIC8gKHJvd0NvbHMgLSAxKSkgKiAyIC0gMTtcbiAgICAgIGNvbnN0IHggPSB1ICogcm93SGFsZlcgKiAwLjgyO1xuICAgICAgY29uc3Qga3cgPSBsZXJwKDQuMiwgKGNvYlcgLyBNYXRoLm1heCgyLCBjb2xzKSkgKiAxLjEyLCBwbHVtcCkgKiAoYnVyc3RpbmcgPyAxLjIyIDogMSk7XG4gICAgICBjb25zdCBraCA9IChjb2JIIC8gcm93cykgKiBsZXJwKDAuNzQsIDAuOTYsIHBsdW1wKSAqIChidXJzdGluZyA/IDEuMTYgOiAxKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IChyb3cgKyBjb2wpICUgMyA9PT0gMCA/IGtlcm5lbEhpIDoga2VybmVsRmlsbDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjE7XG5cbiAgICAgIGlmIChwbHVtcCA8IDAuMjgpIHtcbiAgICAgICAgLy8gSGFyZCB0cmlhbmd1bGFyIHRlb3NpbnRlIHNlZWQgY2FzZVxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oeCwgeSAtIGtoICogMC41NSk7XG4gICAgICAgIGN0eC5saW5lVG8oeCArIGt3ICogMC41NSwgeSArIGtoICogMC40NSk7XG4gICAgICAgIGN0eC5saW5lVG8oeCAtIGt3ICogMC41NSwgeSArIGtoICogMC40NSk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUGx1bXAgcm91bmRlZCBjb3JuIGtlcm5lbFxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QoeCAtIGt3ICogMC41LCB5IC0ga2ggKiAwLjQ4LCBrdywga2ggKiAwLjk2LCBNYXRoLm1pbihrdywga2gpICogMC40Mik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBTd2VldCBnbG9zc3kgaGlnaGxpZ2h0XG4gICAgICAgIGlmIChzd2VldCA+IDAuNDUpIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC41NSknO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguZWxsaXBzZSh4IC0ga3cgKiAwLjE0LCB5IC0ga2ggKiAwLjE0LCBrdyAqIDAuMTUsIGtoICogMC4xNCwgLTAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQnVyc3Rpbmcga2VybmVsIGNyYWNrIG1hcmtzXG4gICAgICBpZiAoYnVyc3RpbmcgJiYgKHJvdyArIGNvbCkgJSA0ID09PSAwKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjQjUzMzJBJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4IC0ga3cgKiAwLjI1LCB5IC0ga2ggKiAwLjE1KTtcbiAgICAgICAgY3R4LmxpbmVUbyh4ICsga3cgKiAwLjIsIHkgKyBraCAqIDAuMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBGcm9udCBodWdnaW5nIGh1c2sgcGV0YWxzXG4gIGRyYXdIdXNrKC0xLCAwLjIyLCAwLjU1KTtcbiAgZHJhd0h1c2soMSwgMC4yMiwgMC41Mik7XG5cbiAgLy8gU3VnYXItcm90IHN5cnVweSBkcm9wcyAmIHRpbnkgcGVzdHNcbiAgaWYgKHN1Z2FyUm90KSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRDk3NzA2JztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgZHggPSAoaSAtIDEpICogY29iVyAqIDAuNTU7XG4gICAgICBjb25zdCBkeSA9IGJvdFkgKyA4ICsgKCh0aW1lICogMTggKyBpICogNykgJSAxMCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGR4LCBkeSwgMi44LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICAvLyBUaW55IGJ1enppbmcgZG90c1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFDMkIyMic7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IHRpbWUgKiAzLjUgKyBpICogMi4xO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhNYXRoLmNvcyhhbmcpICogKGNvYlcgKiAwLjk1KSwgdG9wWSArIDEyICsgTWF0aC5zaW4oYW5nICogMS40KSAqIDE0LCAxLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0RvZyhcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgc3A6IFNwZWNpbWVuLFxuICB0aW1lOiBudW1iZXJcbik6IHZvaWQge1xuICBjb25zdCB0YW1lID0gc3AudHJhaXRzWzBdIC8gMTAwOyAgICAvLyBmbG9wcHkgZWFycywgcm91bmQgZXllcywgcGllYmFsZCBwYXRjaGVzLCBzb2Z0IG11enpsZVxuICBjb25zdCBlbmR1cmUgPSBzcC50cmFpdHNbMV0gLyAxMDA7ICAvLyB0aGljayB3aW50ZXIgcnVmZiwgY3VybGVkIHNsZWQgdGFpbCwgc3R1cmR5IGNoZXN0XG4gIGNvbnN0IGhlcmQgPSBzcC50cmFpdHNbMl0gLyAxMDA7ICAgIC8vIGNvbGxpZSBibGF6ZSwgYWxlcnQgY29sbGFyIG1hcmtpbmdzXG5cbiAgY29uc3QgbmFwcGVyID0gc3AudHJhaXRzWzBdID4gOTI7XG4gIGNvbnN0IHpvb21pZXMgPSBzcC50cmFpdHNbMV0gPiA5MjtcbiAgY29uc3QgY2lyY2xlciA9IHNwLnRyYWl0c1syXSA+IDkyO1xuXG4gIGNvbnN0IGluayA9ICcjMUMyQjIyJztcbiAgY29uc3QgYmFzZUNvYXQgPSBsZXJwQ29sb3IoJyM3NjczNkMnLCAnI0M0OEE1MicsIHRhbWUgKiAwLjcgKyBoZXJkICogMC4zKTtcbiAgY29uc3QgZGFya0NvYXQgPSBsZXJwQ29sb3IoJyM0RDRCNDYnLCAnIzNBMzIyQycsIGhlcmQgKiAwLjc1ICsgZW5kdXJlICogMC4yNSk7XG4gIGNvbnN0IGNyZWFtQ29hdCA9IGxlcnBDb2xvcignI0I3QjJBNicsICcjRjhGMkU0JywgdGFtZSAqIDAuNjUgKyBlbmR1cmUgKiAwLjM1KTtcblxuICBjdHguc2F2ZSgpO1xuICBjb25zdCBqaXR0ZXJYID0gem9vbWllcyA/IE1hdGguc2luKHRpbWUgKiAyOCkgKiAzLjUgOiAwO1xuICBjdHgudHJhbnNsYXRlKGN4ICsgaml0dGVyWCwgY3kgKyByICogMC4wOCk7XG5cbiAgLy8gVGFpbCAobG93IHRlbnNlIHdvbGYgdGFpbCAtPiBwbHVzaCBjdXJsZWQgd2FnZ2luZyBzbGVkIHRhaWwpXG4gIGNvbnN0IHdhZyA9IE1hdGguc2luKHRpbWUgKiAoem9vbWllcyA/IDE0IDogNC4yKSArIHNwLnNlZWQpICogbGVycCgwLjA1LCAwLjI4LCB0YW1lKTtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZShyICogMC4zNCwgciAqIDAuMTQpO1xuICBjdHgucm90YXRlKGxlcnAoMC42NSwgLTAuNzUsIGVuZHVyZSAqIDAuNTUgKyB0YW1lICogMC40NSkgKyB3YWcpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oMCwgMCk7XG4gIGNvbnN0IHRhaWxXID0gbGVycCg1LCAxMywgZW5kdXJlKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8ociAqIDAuMjgsIC1yICogbGVycCgwLjA1LCAwLjQyLCBlbmR1cmUpLCByICogMC4xMiwgLXIgKiBsZXJwKDAuMTgsIDAuNTQsIGVuZHVyZSkpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbyhyICogMC4wMiwgLXIgKiBsZXJwKDAuMSwgMC4yOCwgZW5kdXJlKSwgMCwgdGFpbFcgKiAwLjU1KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gZW5kdXJlID4gMC41ID8gY3JlYW1Db2F0IDogZGFya0NvYXQ7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIEJvZHkgJiBjaGVzdCAoc2xlZWsgbGVhbiB3b2xmIC0+IGRlZXAgc3R1cmR5IHNsZWQgY2hlc3QpXG4gIGNvbnN0IGJvZHlSeCA9IHIgKiBsZXJwKDAuMzYsIDAuNDIsIGVuZHVyZSk7XG4gIGNvbnN0IGJvZHlSeSA9IHIgKiBsZXJwKDAuMjQsIDAuMywgZW5kdXJlKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZShyICogMC4wNiwgciAqIDAuMTgsIGJvZHlSeCwgYm9keVJ5LCAtMC4wNiwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbFN0eWxlID0gYmFzZUNvYXQ7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNztcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFdpbnRlciBzbGVkIHJ1ZmYgLyBoZXJkaW5nIHdoaXRlIGNvbGxhclxuICBpZiAoZW5kdXJlID4gMC4zNSB8fCBoZXJkID4gMC4zNSkge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgtciAqIDAuMTIsIHIgKiAwLjEyLCByICogbGVycCgwLjE2LCAwLjI2LCBlbmR1cmUpLCByICogbGVycCgwLjE4LCAwLjI1LCBlbmR1cmUpLCAwLjI1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNyZWFtQ29hdDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIFBpZWJhbGQgLyBoZXJkaW5nIHNhZGRsZSBwYXRjaFxuICBpZiAodGFtZSA+IDAuNDUgfHwgaGVyZCA+IDAuNDUpIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UociAqIDAuMTgsIHIgKiAwLjEyLCByICogMC4xOCwgciAqIDAuMTMsIDAuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBkYXJrQ29hdDtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgLy8gTGVnc1xuICBjb25zdCBsZWdTcHJlYWQgPSB6b29taWVzID8gTWF0aC5zaW4odGltZSAqIDIyKSAqIDUgOiAwO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gIGN0eC5maWxsU3R5bGUgPSBjcmVhbUNvYXQ7XG4gIGNvbnN0IGxlZ1Bvc2l0aW9ucyA9IFstciAqIDAuMTYgLSBsZWdTcHJlYWQgKiAwLjQsIC1yICogMC4wNCArIGxlZ1NwcmVhZCAqIDAuNCwgciAqIDAuMjIgLSBsZWdTcHJlYWQgKiAwLjQsIHIgKiAwLjMyICsgbGVnU3ByZWFkICogMC40XTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICBjb25zdCBseCA9IGxlZ1Bvc2l0aW9uc1tpXTtcbiAgICBjb25zdCBsdyA9IGxlcnAoNiwgOSwgZW5kdXJlKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChseCAtIGx3ICogMC41LCByICogMC4zMiwgbHcsIHIgKiAwLjI2LCAzKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEhlYWQgcG9zaXRpb25cbiAgY29uc3QgaHggPSAtciAqIDAuMjtcbiAgY29uc3QgaHkgPSAtciAqIDAuMTYgKyAobmFwcGVyID8gciAqIDAuMTIgOiAwKTtcblxuICAvLyBFYXJzOiBzaGFycCB1cHJpZ2h0IHdvbGYgdHJpYW5nbGVzIC0+IHNvZnQgZmxvcHB5IGRvZyBlYXJzIVxuICBjb25zdCBkcmF3RWFyID0gKHNpZGU6IG51bWJlcikgPT4ge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShoeCArIHNpZGUgKiByICogMC4xOCwgaHkgLSByICogMC4xOCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGlmICh0YW1lIDwgMC40NSkge1xuICAgICAgLy8gUG9pbnRlZCB3b2xmIGVhciwgZ3JhZHVhbGx5IHRpbHRpbmcgb3V0d2FyZFxuICAgICAgY29uc3QgdGlsdCA9IGxlcnAoMCwgc2lkZSAqIDAuNDUsIHRhbWUgLyAwLjQ1KTtcbiAgICAgIGN0eC5yb3RhdGUodGlsdCk7XG4gICAgICBjdHgubW92ZVRvKC1yICogMC4wOCwgciAqIDAuMDQpO1xuICAgICAgY3R4LmxpbmVUbyhzaWRlICogciAqIDAuMDQsIC1yICogMC4yOCk7XG4gICAgICBjdHgubGluZVRvKHIgKiAwLjEsIHIgKiAwLjA0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRmxvcHB5IHJvdW5kZWQgZG9nIGVhciBmb2xkaW5nIGRvd24gd2l0aCB0YW1lbmVzc1xuICAgICAgY29uc3QgZmxvcCA9ICh0YW1lIC0gMC40NSkgLyAwLjU1O1xuICAgICAgY3R4Lm1vdmVUbygwLCAwKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKFxuICAgICAgICBzaWRlICogciAqIGxlcnAoMC4xOCwgMC4yNiwgZmxvcCksXG4gICAgICAgIC1yICogbGVycCgwLjE0LCAwLjAyLCBmbG9wKSxcbiAgICAgICAgc2lkZSAqIHIgKiBsZXJwKDAuMTQsIDAuMjIsIGZsb3ApLFxuICAgICAgICByICogbGVycCgwLjA4LCAwLjI4LCBmbG9wKVxuICAgICAgKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHNpZGUgKiByICogMC4wNCwgciAqIGxlcnAoMC4xNCwgMC4yMiwgZmxvcCksIC1zaWRlICogciAqIDAuMDQsIHIgKiAwLjA0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGRhcmtDb2F0O1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH07XG5cbiAgZHJhd0VhcigtMSk7XG4gIGRyYXdFYXIoMSk7XG5cbiAgLy8gSGVhZCBzaGFwZSAoYW5ndWxhciB3b2xmIC0+IHJvdW5kZXIgZnJpZW5kbHkgZG9nIGNyYW5pdW0pXG4gIGNvbnN0IGhlYWRSeCA9IHIgKiBsZXJwKDAuMjQsIDAuMjksIHRhbWUpO1xuICBjb25zdCBoZWFkUnkgPSByICogbGVycCgwLjIyLCAwLjI2LCB0YW1lKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZShoeCwgaHksIGhlYWRSeCwgaGVhZFJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSBiYXNlQ29hdDtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICBjdHgubGluZVdpZHRoID0gMS43O1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gSGVyZGluZyBjb2xsaWUgZm9yZWhlYWQgYmxhemVcbiAgaWYgKGhlcmQgPiAwLjM1KSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oaHgsIGh5IC0gaGVhZFJ5ICogMC45Mik7XG4gICAgY3R4LmxpbmVUbyhoeCArIHIgKiAwLjA2LCBoeSArIHIgKiAwLjA0KTtcbiAgICBjdHgubGluZVRvKGh4IC0gciAqIDAuMDYsIGh5ICsgciAqIDAuMDQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY3JlYW1Db2F0O1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICAvLyBNdXp6bGUgKGxvbmcgbmFycm93IHdvbGYgc25vdXQgLT4gc2hvcnRlciBzb2Z0ZXIgZG9nIG11enpsZSlcbiAgY29uc3QgbXV6emxlTGVuID0gciAqIGxlcnAoMC4yNiwgMC4xNiwgdGFtZSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoaHggLSBtdXp6bGVMZW4gKiAwLjUyLCBoeSArIHIgKiAwLjA4LCBtdXp6bGVMZW4gKiAwLjY1LCByICogMC4xMSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbFN0eWxlID0gY3JlYW1Db2F0O1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBOb3NlXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoaHggLSBtdXp6bGVMZW4gKiAxLjAyLCBoeSArIHIgKiAwLjA1LCByICogMC4wNiwgciAqIDAuMDQ1LCAwLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzFDMkIyMic7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gTW91dGggKGZpZXJjZSBzdHJhaWdodCB3b2xmIGxpbmUgLT4gaGFwcHkgc21pbGluZyBkb2cgY3VydmUpXG4gIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKGh4IC0gbXV6emxlTGVuICogMC45LCBoeSArIHIgKiAwLjEzKTtcbiAgaWYgKHRhbWUgPiAwLjUpIHtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhoeCAtIG11enpsZUxlbiAqIDAuNDUsIGh5ICsgciAqIDAuMiwgaHggLSBtdXp6bGVMZW4gKiAwLjE1LCBoeSArIHIgKiAwLjEyKTtcbiAgfSBlbHNlIHtcbiAgICBjdHgubGluZVRvKGh4IC0gbXV6emxlTGVuICogMC4yLCBoeSArIHIgKiAwLjEzKTtcbiAgfVxuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gRXllcyAoYW1iZXIgc2xhbnRlZCB3b2xmIGV5ZSAtPiB3YXJtIGRhcmsgcm91bmQgZG9nIGV5ZSwgb3Igc2xlZXBpbmcgYXJjcyBpZiBOYXBwZXIhKVxuICBjb25zdCBleCA9IGh4IC0gciAqIDAuMDg7XG4gIGNvbnN0IGV5ID0gaHkgLSByICogMC4wNDtcbiAgaWYgKG5hcHBlcikge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGV4LCBleSwgciAqIDAuMDU1LCAwLjE1ICogTWF0aC5QSSwgMC44NSAqIE1hdGguUEkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBGbG9hdGluZyBaenpcbiAgICBjdHguZmlsbFN0eWxlID0gJyNCNTMzMkEnO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgZmxvYXRZID0gKHRpbWUgKiAxMikgJSAxMjtcbiAgICBjdHguZmlsbFRleHQoJ1p6eicsIGh4ICsgciAqIDAuMTgsIGh5IC0gciAqIDAuMzQgLSBmbG9hdFkgKiAwLjUpO1xuICB9IGVsc2Uge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShleCwgZXksIHIgKiBsZXJwKDAuMDUsIDAuMDYyLCB0YW1lKSwgciAqIGxlcnAoMC4wMzIsIDAuMDYyLCB0YW1lKSwgbGVycCgtMC4yMiwgMCwgdGFtZSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGVycENvbG9yKCcjRTBBODJFJywgJyMyQjFGMTknLCB0YW1lKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICBjdHgubGluZVdpZHRoID0gMS4xO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBFeWUgc3BhcmtsZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZXggLSAxLjUsIGV5IC0gMS41LCAxLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgLy8gRXh0cmVtZSB2aXN1YWwgY3VlczogWm9vbWllIHNwZWVkIGxpbmVzIG9yIENpcmNsZXIgYXJyb3dzXG4gIGlmICh6b29taWVzKSB7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNCNTMzMkEnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGx5ID0gLXIgKiAwLjA1ICsgaSAqIDExO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhyICogMC40OCwgbHkpO1xuICAgICAgY3R4LmxpbmVUbyhyICogMC43MiwgbHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuICBpZiAoY2lyY2xlcikge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjQjUzMzJBJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIC1yICogMC40NSwgciAqIDAuMjIsIHRpbWUgKiAyLCB0aW1lICogMiArIE1hdGguUEkgKiAxLjQ1KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdCcmFzc2ljYShcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgc3A6IFNwZWNpbWVuLFxuICB0aW1lOiBudW1iZXJcbik6IHZvaWQge1xuICBjb25zdCBrYWxlID0gc3AudHJhaXRzWzBdIC8gMTAwOyAgICAgLy8gTGVhZiBmcmlsbFxuICBjb25zdCBicm9jID0gc3AudHJhaXRzWzFdIC8gMTAwOyAgICAgLy8gRmxvcmV0IGRvbWVcbiAgY29uc3QgY2FiYiA9IHNwLnRyYWl0c1syXSAvIDEwMDsgICAgIC8vIFRpZ2h0IGNlbnRyYWwgaGVhZFxuXG4gIGNvbnN0IGZyaWxsVGFuZ2xlID0gc3AudHJhaXRzWzBdID4gOTI7XG4gIGNvbnN0IGJvbHRlZENyb3duID0gc3AudHJhaXRzWzFdID4gOTI7XG4gIGNvbnN0IHN0b25lSGVhZCA9IHNwLnRyYWl0c1syXSA+IDkyO1xuXG4gIGNvbnN0IGluayA9ICcjMUMyQjIyJztcbiAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRpbWUgKiAxLjkgKyBzcC5zZWVkKSAqIDAuMDI1O1xuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUoY3gsIGN5ICsgciAqIDAuMjgpO1xuICBjdHgucm90YXRlKHN3YXkpO1xuXG4gIC8vIE1haW4gc3RhbGsgKHRoaWNrZW5zIGZvciBicm9jY29saS9rYWxlLCBzaG9ydGVucyBmb3IgY2FiYmFnZSlcbiAgY29uc3Qgc3RhbGtXID0gbGVycCg1LCAxOCwgTWF0aC5tYXgoYnJvYywga2FsZSAqIDAuNikpO1xuICBjb25zdCBzdGFsa0ggPSByICogbGVycCgwLjU1LCAwLjI4LCBjYWJiKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGxlcnBDb2xvcignIzdBOUI1NicsICcjNEU4RjVCJywgTWF0aC5tYXgoa2FsZSwgYnJvYykpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LnJvdW5kUmVjdCgtc3RhbGtXICogMC41LCAtc3RhbGtIICogMC40LCBzdGFsa1csIHN0YWxrSCwgNCk7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBPdXRlciBsZWF2ZXMgKG1vcnBoIGludG8gZHJhbWF0aWMgcnVmZmxlZCBLYWxlIHJvc2V0dGVzIGFzIGthbGUgaW5jcmVhc2VzISlcbiAgY29uc3QgbGVhZkNvdW50ID0gTWF0aC5yb3VuZChsZXJwKDQsIDEwLCBrYWxlKSk7XG4gIGNvbnN0IGxlYWZMZW4gPSByICogbGVycCgwLjM4LCAwLjc4LCBrYWxlKTtcbiAgY29uc3QgbGVhZkZpbGwgPSBsZXJwQ29sb3IoJyM2RTlCNUMnLCAnIzFGNjM0NycsIGthbGUpO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbGVhZkNvdW50OyBpKyspIHtcbiAgICBjb25zdCB0ID0gbGVhZkNvdW50ID09PSAxID8gMCA6IGkgLyAobGVhZkNvdW50IC0gMSk7XG4gICAgY29uc3QgYW5nbGUgPSBsZXJwKC1NYXRoLlBJICogMC44OCwgLU1hdGguUEkgKiAwLjEyLCB0KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoMCwgLXN0YWxrSCAqIDAuMjUpO1xuICAgIGN0eC5yb3RhdGUoYW5nbGUgKyBNYXRoLlBJICogMC41KTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgIGNvbnN0IGZyaWxsQW1wID0gbGVycCgxLjUsIDkuNSwga2FsZSkgKiAoZnJpbGxUYW5nbGUgPyAxLjQ1IDogMSk7XG4gICAgY29uc3Qgc3RlcHMgPSA4O1xuICAgIC8vIExlZnQgc2NhbGxvcGVkIGVkZ2VcbiAgICBmb3IgKGxldCBzID0gMTsgcyA8PSBzdGVwczsgcysrKSB7XG4gICAgICBjb25zdCB1ID0gcyAvIHN0ZXBzO1xuICAgICAgY29uc3Qgd09mZiA9IE1hdGguc2luKHUgKiBNYXRoLlBJKSAqIHIgKiBsZXJwKDAuMTEsIDAuMjIsIGthbGUpICsgTWF0aC5zaW4odSAqIE1hdGguUEkgKiA1KSAqIGZyaWxsQW1wICogMC40NTtcbiAgICAgIGN0eC5saW5lVG8oLXdPZmYsIC11ICogbGVhZkxlbik7XG4gICAgfVxuICAgIC8vIFJpZ2h0IHNjYWxsb3BlZCBlZGdlIGJhY2tcbiAgICBmb3IgKGxldCBzID0gc3RlcHM7IHMgPj0gMTsgcy0tKSB7XG4gICAgICBjb25zdCB1ID0gcyAvIHN0ZXBzO1xuICAgICAgY29uc3Qgd09mZiA9IE1hdGguc2luKHUgKiBNYXRoLlBJKSAqIHIgKiBsZXJwKDAuMTEsIDAuMjIsIGthbGUpICsgTWF0aC5zaW4odSAqIE1hdGguUEkgKiA1KSAqIGZyaWxsQW1wICogMC40NTtcbiAgICAgIGN0eC5saW5lVG8od09mZiwgLXUgKiBsZWFmTGVuKTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpICUgMiA9PT0gMCA/IGxlYWZGaWxsIDogbGVycENvbG9yKGxlYWZGaWxsLCAnIzUyQjc4OCcsIDAuMyk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ2VudHJhbCBsZWFmIG1pZHJpYiB2ZWluXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAyNDAsIDIyOCwgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgLTIpO1xuICAgIGN0eC5saW5lVG8oMCwgLWxlYWZMZW4gKiAwLjgyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIEJyb2Njb2xpIGZsb3JldCBkb21lIChlbWVyZ2VzIHdoZW4gYnJvYyA+IDAuMjUpXG4gIGlmIChicm9jID4gMC4yMikge1xuICAgIGNvbnN0IGRvbWVSID0gciAqIGxlcnAoMC4xNiwgMC41MiwgYnJvYykgKiAoYm9sdGVkQ3Jvd24gPyAxLjE1IDogMSk7XG4gICAgY29uc3QgZG9tZVkgPSAtc3RhbGtIICogMC40NSAtIGRvbWVSICogMC40NTtcbiAgICBjb25zdCBmbG9yZXRzID0gTWF0aC5yb3VuZChsZXJwKDUsIDE1LCBicm9jKSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBmbG9yZXRzOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IGxlcnAoLU1hdGguUEkgKiAwLjk1LCAtTWF0aC5QSSAqIDAuMDUsIGkgLyBNYXRoLm1heCgxLCBmbG9yZXRzIC0gMSkpO1xuICAgICAgY29uc3QgZGlzdCA9IGRvbWVSICogKGkgJSAyID09PSAwID8gMC42NSA6IDAuMzQpO1xuICAgICAgY29uc3QgZnggPSBNYXRoLmNvcyhhbmcpICogZGlzdDtcbiAgICAgIGNvbnN0IGZ5ID0gZG9tZVkgKyBNYXRoLnNpbihhbmcpICogZGlzdCAqIDAuNzI7XG4gICAgICBjb25zdCBmciA9IGRvbWVSICogbGVycCgwLjI4LCAwLjM4LCBicm9jKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZngsIGZ5LCBmciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgJSAzID09PSAwID8gJyMyRDZBNEYnIDogJyMxRTUxM0EnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICAvLyBTcGxpdCBjcmFjayBpZiBib2x0ZWQgbWVnYS1jcm93blxuICAgIGlmIChib2x0ZWRDcm93bikge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNCNTMzMkEnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgZG9tZVkgLSBkb21lUiAqIDAuNjUpO1xuICAgICAgY3R4LmxpbmVUbygtNSwgZG9tZVkgLSBkb21lUiAqIDAuMik7XG4gICAgICBjdHgubGluZVRvKDQsIGRvbWVZICsgZG9tZVIgKiAwLjIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIENhYmJhZ2UgLyBDYXVsaWZsb3dlciB0aWdodCBoZWFkIChlbWVyZ2VzIHdoZW4gY2FiYiA+IDAuMjUpXG4gIGlmIChjYWJiID4gMC4yNCkge1xuICAgIGNvbnN0IGhlYWRSID0gciAqIGxlcnAoMC4xNiwgMC40OCwgY2FiYik7XG4gICAgY29uc3QgaGVhZFkgPSAtc3RhbGtIICogMC4zOCAtIGhlYWRSICogMC40MjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCBoZWFkWSwgaGVhZFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGVycENvbG9yKCcjQTdEMzk3JywgJyNEQ0VGRDAnLCBjYWJiKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIExheWVyZWQgZm9sZGVkIGNhYmJhZ2UgbGVhZiBhcmNzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzQjdBNTcnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgZm9yIChsZXQgbCA9IDA7IGwgPCAzOyBsKyspIHtcbiAgICAgIGNvbnN0IGxyID0gaGVhZFIgKiAoMC44MiAtIGwgKiAwLjIyKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobCAqIDIgLSAyLCBoZWFkWSwgbHIsIC1NYXRoLlBJICogMC43NSArIGwgKiAwLjQsIE1hdGguUEkgKiAwLjQ1ICsgbCAqIDAuMyk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGlmIChzdG9uZUhlYWQpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjQjUzMzJBJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtaGVhZFIgKiAwLjQsIGhlYWRZIC0gaGVhZFIgKiAwLjMpO1xuICAgICAgY3R4LmxpbmVUbygwLCBoZWFkWSk7XG4gICAgICBjdHgubGluZVRvKGhlYWRSICogMC4zNSwgaGVhZFkgLSBoZWFkUiAqIDAuMTUpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBoZWFkWSk7XG4gICAgICBjdHgubGluZVRvKC1oZWFkUiAqIDAuMSwgaGVhZFkgKyBoZWFkUiAqIDAuNDUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIFdpbGQgTXVzdGFyZCBzbWFsbCB5ZWxsb3cgNC1wZXRhbCBmbG93ZXJzIChwcm9taW5lbnQgd2hlbiB3aWxkLCBmYWRlIGFzIGRvbWVzdGljYXRlZClcbiAgY29uc3Qgd2lsZG5lc3MgPSAxIC0gTWF0aC5tYXgoa2FsZSwgYnJvYywgY2FiYik7XG4gIGlmICh3aWxkbmVzcyA+IDAuMjIpIHtcbiAgICBjb25zdCBmbG93ZXJzID0gTWF0aC5tYXgoMiwgTWF0aC5yb3VuZCh3aWxkbmVzcyAqIDYpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGZsb3dlcnM7IGkrKykge1xuICAgICAgY29uc3QgZnggPSAoaSAtIChmbG93ZXJzIC0gMSkgKiAwLjUpICogciAqIDAuMjI7XG4gICAgICBjb25zdCBmeSA9IC1zdGFsa0ggKiAwLjY1IC0gTWF0aC5hYnMoTWF0aC5zaW4oaSAqIDEuNyArIHNwLnNlZWQpKSAqIHIgKiAwLjI4O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRjJDOTRDJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAwLjk7XG4gICAgICBmb3IgKGxldCBwID0gMDsgcCA8IDQ7IHArKykge1xuICAgICAgICBjb25zdCBhbmcgPSAocCAqIE1hdGguUEkpIC8gMiArIDAuNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZShmeCArIE1hdGguY29zKGFuZykgKiA0LCBmeSArIE1hdGguc2luKGFuZykgKiA0LCAzLjIsIDIuMSwgYW5nLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgU1RFUklMSVRZX1RIUkVTSE9MRCxcbiAgV0FSTklOR19USFJFU0hPTEQsXG4gIGJyZWVkUGFyZW50cyxcbiAgY2hlY2tNaWxlc3RvbmUsXG4gIGNvbXB1dGVHZW5lcmF0aW9uU2NvcmUsXG4gIGNyZWF0ZUluaXRpYWxQb3B1bGF0aW9uLFxuICBjcmVhdGVXaWxkU3BlY2ltZW5cbn0gZnJvbSAnLi9nZW5ldGljcyc7XG5pbXBvcnQgeyBMYWJCYWNrZ3JvdW5kQ2FudmFzIH0gZnJvbSAnLi9sYWJDYW52YXMnO1xuaW1wb3J0IHsgU1BFQ0lFU19MSVNULCBTUEVDSUVTX01BUCB9IGZyb20gJy4vc3BlY2llcyc7XG5pbXBvcnQgeyByZW5kZXJFdm9sdXRpb25UcmVlIH0gZnJvbSAnLi90cmVlVmlldyc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBHZW5lcmF0aW9uTm9kZSxcbiAgU2F2ZWRQcm9ncmVzcyxcbiAgU2NyZWVuU3RhdGUsXG4gIFNwZWNpZXNJZCxcbiAgU3BlY2ltZW5cbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBkcmF3U3BlY2ltZW5WZWN0b3IgfSBmcm9tICcuL3ZlY3RvckFydCc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRNaWxlc3RvbmVzOiBbXSxcbiAgYmVzdFNjb3JlOiAwLFxuICB0b3RhbEdlbmVyYXRpb25zQnJlZDogMFxufTtcblxuY29uc3QgRkVFRF9DQVBBQ0lUWSA9IDM7IC8vIFN1cHBvcnRzIDIgbm9ybWFsIHBhcmVudHMgKGNvc3QgMikgb3IgMSBub3JtYWwgKyAxIGV4dHJlbWUgKGNvc3QgMyksIGJsb2NrcyAyIGV4dHJlbWVzIChjb3N0IDQpXG5cbmNsYXNzIFdpbGRUb1RhbWVHYW1lIHtcbiAgcHJpdmF0ZSBiZ0NhbnZhczogTGFiQmFja2dyb3VuZENhbnZhcztcbiAgcHJpdmF0ZSBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHsgYmdtVm9sdW1lOiAwLjM0LCBzZnhWb2x1bWU6IDAuNzIsIG11dGVTdG9yYWdlS2V5OiAnd3R0X211dGVkJyB9KTtcbiAgcHJpdmF0ZSBhdWRpb0xvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGF1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0UmFmID0gMDtcblxuICBwcml2YXRlIHNwZWNpZXNJZDogU3BlY2llc0lkID0gJ2Nvcm4nO1xuICBwcml2YXRlIGdlbmVyYXRpb24gPSAxO1xuICBwcml2YXRlIGRpdmVyc2l0eSA9IDg4O1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDI7IC8vIEVtZXJnZW5jeSBXaWxkIE91dGNyb3NzIHJlc2N1ZXMgcmVtYWluaW5nXG4gIHByaXZhdGUgb3V0Y3Jvc3NDb29sZG93biA9IDA7XG4gIHByaXZhdGUgc3RlcmlsaXR5Q3Jpc2lzID0gZmFsc2U7XG4gIHByaXZhdGUgbWlsZXN0b25lVW5sb2NrZWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkVGhpc1J1biA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHNlbGVjdGVkVHJlZUdlbjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdG9hc3RNZXNzYWdlID0gJ1NlbGVjdCAyIHBhcmVudHMgdG8gYnJlZWQgR2VuIDInO1xuXG4gIHByaXZhdGUgc3BlY2ltZW5zOiBTcGVjaW1lbltdID0gW107XG4gIHByaXZhdGUgaGlzdG9yeTogR2VuZXJhdGlvbk5vZGVbXSA9IFtdO1xuICBwcml2YXRlIHNwZWNpbWVuQ2FudmFzZXM6IE1hcDxzdHJpbmcsIEhUTUxDYW52YXNFbGVtZW50PiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSB0aXRsZVByZXZpZXdDYW52YXNlczogTWFwPFNwZWNpZXNJZCwgSFRNTENhbnZhc0VsZW1lbnQ+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHRpdGxlUHJldmlld1NwZWNpbWVuczogUmVjb3JkPFNwZWNpZXNJZCwgU3BlY2ltZW4+O1xuICBwcml2YXRlIGNoYW1waW9uU3BlY2ltZW46IFNwZWNpbWVuIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlZFByb2dyZXNzID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGVsU3BlY2llc1RhYnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY2llcy10YWJzJykhO1xuICBwcml2YXRlIGVsSHVkR2VuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nZW4nKSE7XG4gIHByaXZhdGUgZWxIdWREaXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRpdmVyc2l0eScpITtcbiAgcHJpdmF0ZSBlbEJhckRpdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZGl2ZXJzaXR5JykhO1xuICBwcml2YXRlIGVsUGlsbERpdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWxsLWRpdmVyc2l0eScpITtcbiAgcHJpdmF0ZSBlbEh1ZFJlc0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yZXNvdXJjZS1sYWJlbCcpITtcbiAgcHJpdmF0ZSBlbEh1ZEZlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZlZWQnKSE7XG4gIHByaXZhdGUgZWxQaWxsRmVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWxsLWZlZWQnKSE7XG4gIHByaXZhdGUgZWxIdWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgZWxTdGF0dXNTdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtc3RyaXAnKSE7XG4gIHByaXZhdGUgZWxTdGF0dXNMZWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1sZWZ0JykhO1xuICBwcml2YXRlIGVsVG9hc3ROb3RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LW5vdGUnKSE7XG4gIHByaXZhdGUgZWxHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWNpbWVuLWdyaWQnKSE7XG4gIHByaXZhdGUgZWxEb2NrSW5mbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLWluZm8nKSE7XG4gIHByaXZhdGUgZWxCdG5PdXRjcm9zcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3V0Y3Jvc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkJyZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1icmVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUcmVlQ29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyZWUtY29udGFpbmVyJykhO1xuICBwcml2YXRlIGVsVHJlZUluc3BlY3RvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmVlLWluc3BlY3RvcicpITtcblxuICBwcml2YXRlIGVsT3ZlcmxheVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktdGl0bGUnKSE7XG4gIHByaXZhdGUgZWxUaXRsZVBpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1saW5lYWdlLXBpY2tlcicpITtcbiAgcHJpdmF0ZSBlbFN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWxPdmVybGF5TWlsZXN0b25lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktbWlsZXN0b25lJykhO1xuICBwcml2YXRlIGVsTXNUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtcy10aXRsZScpITtcbiAgcHJpdmF0ZSBlbE1zU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtcy1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGVsTXNTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtcy1zdGF0cycpITtcbiAgcHJpdmF0ZSBlbE1zQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21zLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxPdmVybGF5R2FtZW92ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1nYW1lb3ZlcicpITtcbiAgcHJpdmF0ZSBlbEdvU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zdW1tYXJ5JykhO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmJnQ2FudmFzID0gbmV3IExhYkJhY2tncm91bmRDYW52YXMoY2FudmFzKTtcblxuICAgIC8vIFByZS1idWlsZCBzaG93Y2FzZSBzcGVjaW1lbnMgZm9yIHRoZSB0aXRsZSBsaW5lYWdlIHBpY2tlclxuICAgIHRoaXMudGl0bGVQcmV2aWV3U3BlY2ltZW5zID0ge1xuICAgICAgY29ybjogeyAuLi5jcmVhdGVXaWxkU3BlY2ltZW4oJ2Nvcm4nLCAxLCAwKSwgdHJhaXRzOiBbNzYsIDc4LCA4Ml0sIGNvZGU6ICdDT1JOJyB9LFxuICAgICAgZG9nOiB7IC4uLmNyZWF0ZVdpbGRTcGVjaW1lbignZG9nJywgMSwgMCksIHRyYWl0czogWzgwLCA3NiwgNzRdLCBjb2RlOiAnRE9HJyB9LFxuICAgICAgYnJhc3NpY2E6IHsgLi4uY3JlYXRlV2lsZFNwZWNpbWVuKCdicmFzc2ljYScsIDEsIDApLCB0cmFpdHM6IFszNSwgODIsIDMyXSwgY29kZTogJ0JSQVMnIH1cbiAgICB9O1xuXG4gICAgdGhpcy5pbml0QXVkaW8oKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmluaXRMaW5lYWdlKCdjb3JuJyk7XG4gICAgdGhpcy5yZW5kZXJUaXRsZVBpY2tlcigpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLmV4cG9zZUhhbmRsZSgpO1xuXG4gICAgdGhpcy5sYXN0UmFmID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRQcm9ncmVzcz4oJ3d0dF9wcm9ncmVzc192MScsIERFRkFVTFRfU0FWRSk7XG4gICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICB1bmxvY2tlZE1pbGVzdG9uZXM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnVubG9ja2VkTWlsZXN0b25lcykgPyBsb2FkZWQudW5sb2NrZWRNaWxlc3RvbmVzIDogW10sXG4gICAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0U2NvcmUpID8gbG9hZGVkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgIHRvdGFsR2VuZXJhdGlvbnNCcmVkOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLnRvdGFsR2VuZXJhdGlvbnNCcmVkKSA/IGxvYWRlZC50b3RhbEdlbmVyYXRpb25zQnJlZCA6IDBcbiAgICAgIH07XG4gICAgICB0aGlzLnJlbmRlclNwZWNpZXNUYWJzKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgc3RvcmFnZSBmYWlsdXJlXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwZXJzaXN0U2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc2F2ZVN0YXRlKCd3dHRfcHJvZ3Jlc3NfdjEnLCB0aGlzLnNhdmUpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0QXVkaW8oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpb1xuICAgICAgLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2xhYi5tcDMnLFxuICAgICAgICBzZWxlY3Q6ICdhc3NldHMvYXVkaW8vc2VsZWN0LndhdicsXG4gICAgICAgIGN1bGw6ICdhc3NldHMvYXVkaW8vY3VsbC53YXYnLFxuICAgICAgICBicmVlZDogJ2Fzc2V0cy9hdWRpby9icmVlZC53YXYnLFxuICAgICAgICBvdXRjcm9zczogJ2Fzc2V0cy9hdWRpby9vdXRjcm9zcy53YXYnLFxuICAgICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vbWlsZXN0b25lLndhdicsXG4gICAgICAgIHdhcm5pbmc6ICdhc3NldHMvYXVkaW8vd2FybmluZy53YXYnLFxuICAgICAgICBleHRyZW1lOiAnYXNzZXRzL2F1ZGlvL2V4dHJlbWUud2F2J1xuICAgICAgfSlcbiAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpb0xvYWRlZCA9IHRydWU7XG4gICAgICAgIGlmICh0aGlzLmF1ZGlvVW5sb2NrZWQgJiYgIXRoaXMuYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40NSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAvLyBub24tZmF0YWwgaWYgb2ZmbGluZSBvciBtdXRlZFxuICAgICAgfSk7XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tBdWRpbygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpb1VubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpb1VubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmF1ZGlvTG9hZGVkICYmICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40NSwgZmFkZU1zOiA1MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U2Z4KGtleTogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmF1ZGlvVW5sb2NrZWQpIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICBpZiAodGhpcy5hdWRpb0xvYWRlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlSWNvbigpOiB2b2lkIHtcbiAgICB0aGlzLmVsQnRuTXV0ZS5pbm5lckhUTUwgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKVxuICAgICAgPyAnPHN2ZyB3aWR0aD1cIjE2XCIgaGVpZ2h0PVwiMTZcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cG9seWdvbiBwb2ludHM9XCIxMSA1IDYgOSAyIDkgMiAxNSA2IDE1IDExIDE5IDExIDVcIj48L3BvbHlnb24+PGxpbmUgeDE9XCIyM1wiIHkxPVwiOVwiIHgyPVwiMTdcIiB5Mj1cIjE1XCI+PC9saW5lPjxsaW5lIHgxPVwiMTdcIiB5MT1cIjlcIiB4Mj1cIjIzXCIgeTI9XCIxNVwiPjwvbGluZT48L3N2Zz4nXG4gICAgICA6ICc8c3ZnIHdpZHRoPVwiMTZcIiBoZWlnaHQ9XCIxNlwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiPjwvcG9seWdvbj48cGF0aCBkPVwiTTE1LjU0IDguNDZhNSA1IDAgMCAxIDAgNy4wN1wiPjwvcGF0aD48cGF0aCBkPVwiTTE5LjA3IDQuOTNhMTAgMTAgMCAwIDEgMCAxNC4xNFwiPjwvcGF0aD48L3N2Zz4nO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmJnQ2FudmFzLnJlc2l6ZSgpKTtcblxuICAgIC8vIEZpcnN0LWdlc3R1cmUgYXVkaW8gdW5sb2NrXG4gICAgY29uc3Qgb25GaXJzdEdlc3R1cmUgPSAoKSA9PiB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25GaXJzdEdlc3R1cmUsIHsgb25jZTogdHJ1ZSB9KTtcblxuICAgIHRoaXMuZWxTdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKHRoaXMuc3BlY2llc0lkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLnBsYXlTZngoJ2N1bGwnKTtcbiAgICAgIHRoaXMuaW5pdExpbmVhZ2UodGhpcy5zcGVjaWVzSWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkJyZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5icmVlZE5leHRHZW5lcmF0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuT3V0Y3Jvc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLmludHJvZHVjZU91dGNyb3NzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNaWxlc3RvbmUgbW9kYWwgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtcy1jb250aW51ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZWxPdmVybGF5TWlsZXN0b25lLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50b2FzdE1lc3NhZ2UgPSAnRW5kbGVzcyBtb2RlOiBrZWVwIHJlZmluaW5nIG9yIHRyeSBhbm90aGVyIGJyYW5jaCEnO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtcy1zd2l0Y2gnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVsT3ZlcmxheU1pbGVzdG9uZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3dpdGNoVG9OZXh0U3BlY2llcygpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtcy1uZXcnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVsT3ZlcmxheU1pbGVzdG9uZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaW5pdExpbmVhZ2UodGhpcy5zcGVjaWVzSWQpO1xuICAgIH0pO1xuXG4gICAgLy8gR2FtZW92ZXIgbW9kYWwgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1yZXRyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZWxPdmVybGF5R2FtZW92ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuaW5pdExpbmVhZ2UodGhpcy5zcGVjaWVzSWQpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zd2l0Y2gnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVsT3ZlcmxheUdhbWVvdmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnN3aXRjaFRvTmV4dFNwZWNpZXMoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUodGhpcy5zcGVjaWVzSWQpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc2Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgdGhpcy5zZWxlY3RQYXJlbnQoaWR4KTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYnJlZWROZXh0R2VuZXJhdGlvbigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbycpIHtcbiAgICAgICAgdGhpcy5pbnRyb2R1Y2VPdXRjcm9zcygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24oKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVQaWNrZXIoKTogdm9pZCB7XG4gICAgdGhpcy5lbFRpdGxlUGlja2VyLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMudGl0bGVQcmV2aWV3Q2FudmFzZXMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3Qgc3Agb2YgU1BFQ0lFU19MSVNUKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYGxpbmVhZ2Utb3B0aW9uJHtzcC5pZCA9PT0gdGhpcy5zcGVjaWVzSWQgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgY2FyZC5kYXRhc2V0LnNwZWNpZXMgPSBzcC5pZDtcblxuICAgICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgICBjYW52YXMuY2xhc3NOYW1lID0gJ2xpbmVhZ2UtcHJldmlldy1jYW52YXMnO1xuICAgICAgY2FudmFzLndpZHRoID0gMTkyO1xuICAgICAgY2FudmFzLmhlaWdodCA9IDE2NDtcbiAgICAgIHRoaXMudGl0bGVQcmV2aWV3Q2FudmFzZXMuc2V0KHNwLmlkLCBjYW52YXMpO1xuXG4gICAgICBjb25zdCBoMyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2gzJyk7XG4gICAgICBoMy50ZXh0Q29udGVudCA9IHNwLnNob3J0VGl0bGU7XG5cbiAgICAgIGNvbnN0IHAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBwLnRleHRDb250ZW50ID0gc3AudGFnbGluZTtcblxuICAgICAgY2FyZC5hcHBlbmQoY2FudmFzLCBoMywgcCk7XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNwZWNpZXNJZCA9IHNwLmlkO1xuICAgICAgICB0aGlzLmluaXRMaW5lYWdlKHNwLmlkKTtcbiAgICAgICAgdGhpcy5lbFRpdGxlUGlja2VyLnF1ZXJ5U2VsZWN0b3JBbGwoJy5saW5lYWdlLW9wdGlvbicpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgKGVsIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LnNwZWNpZXMgPT09IHNwLmlkKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5lbFRpdGxlUGlja2VyLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3dpdGNoVG9OZXh0U3BlY2llcygpOiB2b2lkIHtcbiAgICBjb25zdCBvcmRlcjogU3BlY2llc0lkW10gPSBbJ2Nvcm4nLCAnZG9nJywgJ2JyYXNzaWNhJ107XG4gICAgY29uc3QgbmV4dCA9IG9yZGVyWyhvcmRlci5pbmRleE9mKHRoaXMuc3BlY2llc0lkKSArIDEpICUgb3JkZXIubGVuZ3RoXTtcbiAgICB0aGlzLmluaXRMaW5lYWdlKG5leHQpO1xuICB9XG5cbiAgc3RhcnRHYW1lKGlkPzogU3BlY2llc0lkKTogdm9pZCB7XG4gICAgaWYgKGlkICYmIGlkICE9PSB0aGlzLnNwZWNpZXNJZCkge1xuICAgICAgdGhpcy5pbml0TGluZWFnZShpZCk7XG4gICAgfVxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZWxPdmVybGF5VGl0bGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbE92ZXJsYXlHYW1lb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsT3ZlcmxheU1pbGVzdG9uZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnBsYXlTZngoJ2JyZWVkJyk7XG4gICAgdGhpcy5iZ0NhbnZhcy5zcGF3bkJyZWVkV2F2ZShTUEVDSUVTX01BUFt0aGlzLnNwZWNpZXNJZF0uYWNjZW50Q29sb3IpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIGluaXRMaW5lYWdlKGlkOiBTcGVjaWVzSWQpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWNpZXNJZCA9IGlkO1xuICAgIHRoaXMuZ2VuZXJhdGlvbiA9IDE7XG4gICAgdGhpcy5kaXZlcnNpdHkgPSA4ODtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMjtcbiAgICB0aGlzLm91dGNyb3NzQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuc3RlcmlsaXR5Q3Jpc2lzID0gZmFsc2U7XG4gICAgdGhpcy5taWxlc3RvbmVVbmxvY2tlZCA9IG51bGw7XG4gICAgdGhpcy51bmxvY2tlZFRoaXNSdW4uY2xlYXIoKTtcbiAgICB0aGlzLnNlbGVjdGVkVHJlZUdlbiA9IG51bGw7XG4gICAgdGhpcy5zcGVjaW1lbnMgPSBjcmVhdGVJbml0aWFsUG9wdWxhdGlvbihpZCk7XG4gICAgdGhpcy50b2FzdE1lc3NhZ2UgPSBgU2VsZWN0IDIgcGFyZW50cyB0byBicmVlZCBHZW4gMmA7XG5cbiAgICBjb25zdCBhdmcgPSB0aGlzLmNvbXB1dGVBdmVyYWdlVHJhaXRzKHRoaXMuc3BlY2ltZW5zKTtcbiAgICB0aGlzLmhpc3RvcnkgPSBbXG4gICAgICB7XG4gICAgICAgIGdlbmVyYXRpb246IDEsXG4gICAgICAgIGF2Z1RyYWl0czogYXZnLFxuICAgICAgICBiZXN0VHJhaXRzOiB0aGlzLmNvbXB1dGVCZXN0VHJhaXRzKHRoaXMuc3BlY2ltZW5zKSxcbiAgICAgICAgZGl2ZXJzaXR5OiB0aGlzLmRpdmVyc2l0eSxcbiAgICAgICAgY3VsbGVkQ291bnQ6IDAsXG4gICAgICAgIHNlbGVjdGVkQ29kZXM6IFtdLFxuICAgICAgICBoYWRPdXRjcm9zczogZmFsc2UsXG4gICAgICAgIGhhZEV4dHJlbWU6IGZhbHNlLFxuICAgICAgICBoYWRTdGVyaWxpdHk6IGZhbHNlLFxuICAgICAgICBtaWxlc3RvbmVJZDogbnVsbCxcbiAgICAgICAgbWlsZXN0b25lTmFtZTogbnVsbFxuICAgICAgfVxuICAgIF07XG5cbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVBdmVyYWdlVHJhaXRzKGxpc3Q6IFNwZWNpbWVuW10pOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0ge1xuICAgIGNvbnN0IGFjdGl2ZSA9IGxpc3QuZmlsdGVyKChzKSA9PiAhcy5jdWxsZWQpO1xuICAgIGlmIChhY3RpdmUubGVuZ3RoID09PSAwKSByZXR1cm4gWzAsIDAsIDBdO1xuICAgIGNvbnN0IHN1bTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gWzAsIDAsIDBdO1xuICAgIGZvciAoY29uc3QgcyBvZiBhY3RpdmUpIHtcbiAgICAgIHN1bVswXSArPSBzLnRyYWl0c1swXTtcbiAgICAgIHN1bVsxXSArPSBzLnRyYWl0c1sxXTtcbiAgICAgIHN1bVsyXSArPSBzLnRyYWl0c1syXTtcbiAgICB9XG4gICAgcmV0dXJuIFtcbiAgICAgIE1hdGgucm91bmQoc3VtWzBdIC8gYWN0aXZlLmxlbmd0aCksXG4gICAgICBNYXRoLnJvdW5kKHN1bVsxXSAvIGFjdGl2ZS5sZW5ndGgpLFxuICAgICAgTWF0aC5yb3VuZChzdW1bMl0gLyBhY3RpdmUubGVuZ3RoKVxuICAgIF07XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVCZXN0VHJhaXRzKGxpc3Q6IFNwZWNpbWVuW10pOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0ge1xuICAgIGNvbnN0IGJlc3Q6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwXTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgbGlzdCkge1xuICAgICAgaWYgKHMuY3VsbGVkKSBjb250aW51ZTtcbiAgICAgIGJlc3RbMF0gPSBNYXRoLm1heChiZXN0WzBdLCBzLnRyYWl0c1swXSk7XG4gICAgICBiZXN0WzFdID0gTWF0aC5tYXgoYmVzdFsxXSwgcy50cmFpdHNbMV0pO1xuICAgICAgYmVzdFsyXSA9IE1hdGgubWF4KGJlc3RbMl0sIHMudHJhaXRzWzJdKTtcbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBzZWxlY3RQYXJlbnQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwID0gdGhpcy5zcGVjaW1lbnNbaW5kZXhdO1xuICAgIGlmICghc3AgfHwgc3AuY3VsbGVkIHx8IHNwLnN0ZXJpbGUpIHJldHVybjtcblxuICAgIGlmIChzcC5zZWxlY3RlZCkge1xuICAgICAgc3Auc2VsZWN0ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucGxheVNmeCgnc2VsZWN0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGN1cnJlbnRseVNlbGVjdGVkID0gdGhpcy5zcGVjaW1lbnMuZmlsdGVyKChzKSA9PiBzLnNlbGVjdGVkKTtcbiAgICAgIGlmIChjdXJyZW50bHlTZWxlY3RlZC5sZW5ndGggPj0gMikge1xuICAgICAgICAvLyBEZXNlbGVjdCB0aGUgb2xkZXN0IHNlbGVjdGVkIHBhcmVudCBzbyB0b2dnbGluZyBmZWVscyBzbW9vdGhcbiAgICAgICAgY3VycmVudGx5U2VsZWN0ZWRbMF0uc2VsZWN0ZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHNwLnNlbGVjdGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucGxheVNmeCgnc2VsZWN0Jyk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEwKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBjdWxsU3BlY2ltZW4oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwID0gdGhpcy5zcGVjaW1lbnNbaW5kZXhdO1xuICAgIGlmICghc3AgfHwgc3AuY3VsbGVkKSByZXR1cm47XG5cbiAgICBjb25zdCByZW1haW5pbmdBY3RpdmUgPSB0aGlzLnNwZWNpbWVucy5maWx0ZXIoKHMpID0+ICFzLmN1bGxlZCAmJiAhcy5zdGVyaWxlKTtcbiAgICBpZiAoIXNwLnN0ZXJpbGUgJiYgcmVtYWluaW5nQWN0aXZlLmxlbmd0aCA8PSAyKSB7XG4gICAgICB0aGlzLnRvYXN0TWVzc2FnZSA9ICdLZWVwIGF0IGxlYXN0IDIgdmlhYmxlIHNwZWNpbWVucyB0byBicmVlZCEnO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNwLmN1bGxlZCA9IHRydWU7XG4gICAgc3Auc2VsZWN0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBsYXlTZngoJ2N1bGwnKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE0KTtcbiAgICB0aGlzLnRvYXN0TWVzc2FnZSA9IGBDdWxsZWQgJHtzcC5jb2RlfSB0byBjb25zZXJ2ZSAke1NQRUNJRVNfTUFQW3RoaXMuc3BlY2llc0lkXS5yZXNvdXJjZU5hbWV9LmA7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgaW50cm9kdWNlT3V0Y3Jvc3MoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLnN0ZXJpbGl0eUNyaXNpcyAmJiB0aGlzLm91dGNyb3NzQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0TWVzc2FnZSA9IGBXaWxkIE91dGNyb3NzIHJlYWR5IGluICR7dGhpcy5vdXRjcm9zc0Nvb2xkb3dufSBnZW4uYDtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGVyaWxpdHlDcmlzaXMpIHtcbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29sbGFwc2UoKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5saXZlcyAtPSAxO1xuICAgICAgdGhpcy5zdGVyaWxpdHlDcmlzaXMgPSBmYWxzZTtcbiAgICAgIHRoaXMuZGl2ZXJzaXR5ID0gTWF0aC5tYXgodGhpcy5kaXZlcnNpdHkgKyAyMiwgMzgpO1xuICAgICAgLy8gUmVwbGFjZSAyIHN0ZXJpbGUgc2xvdHMgd2l0aCAyIGZyZXNoIHZpYWJsZSB3aWxkL2h5YnJpZCByZXNjdWUgc3BlY2ltZW5zXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1hdGgubWluKDIsIHRoaXMuc3BlY2ltZW5zLmxlbmd0aCk7IGkrKykge1xuICAgICAgICB0aGlzLnNwZWNpbWVuc1tpXSA9IGNyZWF0ZVdpbGRTcGVjaW1lbih0aGlzLnNwZWNpZXNJZCwgdGhpcy5nZW5lcmF0aW9uLCBpLCB0cnVlKTtcbiAgICAgICAgdGhpcy5zcGVjaW1lbnNbaV0uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5vdXRjcm9zc0Nvb2xkb3duID0gMjtcbiAgICAgIHRoaXMucGxheVNmeCgnb3V0Y3Jvc3MnKTtcbiAgICAgIHRoaXMuYmdDYW52YXMuc3Bhd25CcmVlZFdhdmUoJyMzNTYwNkMnKTtcbiAgICAgIHRoaXMudG9hc3RNZXNzYWdlID0gYFdpbGQgT3V0Y3Jvc3MgcmVzY3VlISBEaXZlcnNpdHkgcmVzdG9yZWQgdG8gJHt0aGlzLmRpdmVyc2l0eX0lICgke3RoaXMubGl2ZXN9IHJlc2N1ZXMgbGVmdCkuYDtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIC8vIE5vcm1hbCBvdXRjcm9zczogcmVwbGFjZSBhIGN1bGxlZCBvciBsb3dlc3QtYXZlcmFnZSB1bnNlbGVjdGVkIHNwZWNpbWVuIHdpdGggYSBmcmVzaCB3aWxkIGFuY2VzdG9yXG4gICAgbGV0IHRhcmdldElkeCA9IHRoaXMuc3BlY2ltZW5zLmZpbmRJbmRleCgocykgPT4gcy5jdWxsZWQpO1xuICAgIGlmICh0YXJnZXRJZHggPT09IC0xKSB7XG4gICAgICBsZXQgbWluU2NvcmUgPSBJbmZpbml0eTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zcGVjaW1lbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHRoaXMuc3BlY2ltZW5zW2ldLnNlbGVjdGVkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYXZnID0gKHRoaXMuc3BlY2ltZW5zW2ldLnRyYWl0c1swXSArIHRoaXMuc3BlY2ltZW5zW2ldLnRyYWl0c1sxXSArIHRoaXMuc3BlY2ltZW5zW2ldLnRyYWl0c1syXSkgLyAzO1xuICAgICAgICBpZiAoYXZnIDwgbWluU2NvcmUpIHtcbiAgICAgICAgICBtaW5TY29yZSA9IGF2ZztcbiAgICAgICAgICB0YXJnZXRJZHggPSBpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0YXJnZXRJZHggPT09IC0xKSB0YXJnZXRJZHggPSB0aGlzLnNwZWNpbWVucy5sZW5ndGggLSAxO1xuXG4gICAgdGhpcy5zcGVjaW1lbnNbdGFyZ2V0SWR4XSA9IGNyZWF0ZVdpbGRTcGVjaW1lbih0aGlzLnNwZWNpZXNJZCwgdGhpcy5nZW5lcmF0aW9uLCB0YXJnZXRJZHgsIHRydWUpO1xuICAgIHRoaXMub3V0Y3Jvc3NDb29sZG93biA9IDI7XG4gICAgdGhpcy5wbGF5U2Z4KCdvdXRjcm9zcycpO1xuICAgIHRoaXMuYmdDYW52YXMuc3Bhd25CcmVlZFdhdmUoJyMzNTYwNkMnKTtcbiAgICB0aGlzLnRvYXN0TWVzc2FnZSA9IGBJbnRyb2R1Y2VkIFdpbGQgT3V0Y3Jvc3MgKCR7dGhpcy5zcGVjaW1lbnNbdGFyZ2V0SWR4XS5jb2RlfSkgXHUyMDE0IGJyZWVkIGl0IHRvIGJvb3N0IERpdmVyc2l0eSFgO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGJyZWVkTmV4dEdlbmVyYXRpb24oKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RlcmlsaXR5Q3Jpc2lzKSB7XG4gICAgICB0aGlzLnRvYXN0TWVzc2FnZSA9ICdTdGVyaWxpdHkgV2FsbCBhY3RpdmUhIFVzZSBXaWxkIE91dGNyb3NzIHRvIHJlc2N1ZSB0aGUgbGluZWFnZS4nO1xuICAgICAgdGhpcy5wbGF5U2Z4KCd3YXJuaW5nJyk7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgcGFyZW50cyA9IHRoaXMuc3BlY2ltZW5zLmZpbHRlcigocykgPT4gcy5zZWxlY3RlZCAmJiAhcy5jdWxsZWQgJiYgIXMuc3RlcmlsZSk7XG4gICAgaWYgKHBhcmVudHMubGVuZ3RoICE9PSAyKSB7XG4gICAgICB0aGlzLnRvYXN0TWVzc2FnZSA9ICdTZWxlY3QgZXhhY3RseSAyIHZpYWJsZSBwYXJlbnRzIGZpcnN0Lic7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3Qgc2VsZWN0ZWRGZWVkQ29zdCA9IHBhcmVudHNbMF0uZmVlZENvc3QgKyBwYXJlbnRzWzFdLmZlZWRDb3N0O1xuICAgIGlmIChzZWxlY3RlZEZlZWRDb3N0ID4gRkVFRF9DQVBBQ0lUWSkge1xuICAgICAgY29uc3QgcmVzID0gU1BFQ0lFU19NQVBbdGhpcy5zcGVjaWVzSWRdLnJlc291cmNlTmFtZTtcbiAgICAgIHRoaXMudG9hc3RNZXNzYWdlID0gYE92ZXIgJHtyZXN9IGJ1ZGdldCAoJHtzZWxlY3RlZEZlZWRDb3N0fS8ke0ZFRURfQ0FQQUNJVFl9KSEgUGFpciBhbiBFeHRyZW1lIHdpdGggYSBiYWxhbmNlZCBwYXJlbnQuYDtcbiAgICAgIHRoaXMucGxheVNmeCgnd2FybmluZycpO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFJlY29yZCBob3cgbWFueSB3ZXJlIGN1bGxlZCBpbiB0aGUgZGVwYXJ0aW5nIGdlbmVyYXRpb25cbiAgICBjb25zdCBjdWxsZWRDb3VudCA9IHRoaXMuc3BlY2ltZW5zLmxlbmd0aCAtIDI7XG4gICAgY29uc3QgcHJldk5vZGUgPSB0aGlzLmhpc3RvcnlbdGhpcy5oaXN0b3J5Lmxlbmd0aCAtIDFdO1xuICAgIGlmIChwcmV2Tm9kZSkge1xuICAgICAgcHJldk5vZGUuY3VsbGVkQ291bnQgPSBjdWxsZWRDb3VudDtcbiAgICAgIHByZXZOb2RlLnNlbGVjdGVkQ29kZXMgPSBbcGFyZW50c1swXS5jb2RlLCBwYXJlbnRzWzFdLmNvZGVdO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgZ2VuZXJhdGlvblxuICAgIHRoaXMuZ2VuZXJhdGlvbiArPSAxO1xuICAgIGlmICh0aGlzLm91dGNyb3NzQ29vbGRvd24gPiAwKSB0aGlzLm91dGNyb3NzQ29vbGRvd24gLT0gMTtcblxuICAgIGNvbnN0IHJlc3VsdCA9IGJyZWVkUGFyZW50cyh0aGlzLnNwZWNpZXNJZCwgdGhpcy5nZW5lcmF0aW9uLCBwYXJlbnRzWzBdLCBwYXJlbnRzWzFdLCB0aGlzLmRpdmVyc2l0eSk7XG4gICAgdGhpcy5zcGVjaW1lbnMgPSByZXN1bHQub2Zmc3ByaW5nO1xuICAgIHRoaXMuZGl2ZXJzaXR5ID0gcmVzdWx0Lm5ld0RpdmVyc2l0eTtcbiAgICB0aGlzLnN0ZXJpbGl0eUNyaXNpcyA9IHJlc3VsdC5zdGVyaWxpdHlDcmlzaXM7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KHRoaXMuc2NvcmUsIGNvbXB1dGVHZW5lcmF0aW9uU2NvcmUodGhpcy5zcGVjaW1lbnMsIHRoaXMuZGl2ZXJzaXR5LCB0aGlzLmdlbmVyYXRpb24pKTtcbiAgICB0aGlzLnNhdmUudG90YWxHZW5lcmF0aW9uc0JyZWQgKz0gMTtcbiAgICB0aGlzLnNhdmUuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG5cbiAgICAvLyBDaGVjayBtaWxlc3RvbmVzXG4gICAgbGV0IG5ld01pbGVzdG9uZTogeyBpZDogc3RyaW5nOyBuYW1lOiBzdHJpbmcgfSB8IG51bGwgPSBudWxsO1xuICAgIGNvbnN0IGhpdCA9IGNoZWNrTWlsZXN0b25lKHRoaXMuc3BlY2llc0lkLCB0aGlzLnNwZWNpbWVucywgdGhpcy5kaXZlcnNpdHkpO1xuICAgIGlmIChoaXQgJiYgIXRoaXMudW5sb2NrZWRUaGlzUnVuLmhhcyhoaXQuY3VsdGl2YXIuaWQpKSB7XG4gICAgICB0aGlzLnVubG9ja2VkVGhpc1J1bi5hZGQoaGl0LmN1bHRpdmFyLmlkKTtcbiAgICAgIHRoaXMubWlsZXN0b25lVW5sb2NrZWQgPSBoaXQuY3VsdGl2YXIuaWQ7XG4gICAgICB0aGlzLmNoYW1waW9uU3BlY2ltZW4gPSBoaXQuY2hhbXBpb247XG4gICAgICBuZXdNaWxlc3RvbmUgPSB7IGlkOiBoaXQuY3VsdGl2YXIuaWQsIG5hbWU6IGhpdC5jdWx0aXZhci5uYW1lIH07XG5cbiAgICAgIGlmICghdGhpcy5zYXZlLnVubG9ja2VkTWlsZXN0b25lcy5pbmNsdWRlcyhoaXQuY3VsdGl2YXIuaWQpKSB7XG4gICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZE1pbGVzdG9uZXMucHVzaChoaXQuY3VsdGl2YXIuaWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zY29yZSArPSAzNTA7XG4gICAgICB0aGlzLnNhdmUuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5oaXN0b3J5LnB1c2goe1xuICAgICAgZ2VuZXJhdGlvbjogdGhpcy5nZW5lcmF0aW9uLFxuICAgICAgYXZnVHJhaXRzOiB0aGlzLmNvbXB1dGVBdmVyYWdlVHJhaXRzKHRoaXMuc3BlY2ltZW5zKSxcbiAgICAgIGJlc3RUcmFpdHM6IHRoaXMuY29tcHV0ZUJlc3RUcmFpdHModGhpcy5zcGVjaW1lbnMpLFxuICAgICAgZGl2ZXJzaXR5OiB0aGlzLmRpdmVyc2l0eSxcbiAgICAgIGN1bGxlZENvdW50OiAwLFxuICAgICAgc2VsZWN0ZWRDb2RlczogW10sXG4gICAgICBoYWRPdXRjcm9zczogcmVzdWx0LmhhZE91dGNyb3NzLFxuICAgICAgaGFkRXh0cmVtZTogcmVzdWx0LmhhZEV4dHJlbWUsXG4gICAgICBoYWRTdGVyaWxpdHk6IHJlc3VsdC5zdGVyaWxpdHlDcmlzaXMsXG4gICAgICBtaWxlc3RvbmVJZDogbmV3TWlsZXN0b25lPy5pZCA/PyBudWxsLFxuICAgICAgbWlsZXN0b25lTmFtZTogbmV3TWlsZXN0b25lPy5uYW1lID8/IG51bGxcbiAgICB9KTtcbiAgICB0aGlzLnNlbGVjdGVkVHJlZUdlbiA9IG51bGw7XG5cbiAgICAvLyBGZWVkYmFjayBhdWRpbyAmIHBhcnRpY2xlc1xuICAgIGlmIChuZXdNaWxlc3RvbmUgJiYgaGl0KSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ21pbGVzdG9uZScpO1xuICAgICAgdGhpcy5iZ0NhbnZhcy5zcGF3bk1pbGVzdG9uZUNlbGVicmF0aW9uKCk7XG4gICAgICB0aGlzLnNob3dNaWxlc3RvbmVNb2RhbChoaXQuY3VsdGl2YXIubmFtZSwgaGl0LmN1bHRpdmFyLnNjaWVudGlmaWNOYW1lLCBoaXQuY3VsdGl2YXIuc3VtbWFyeSwgaGl0LmNoYW1waW9uKTtcbiAgICAgIHRoaXMudG9hc3RNZXNzYWdlID0gYE1pbGVzdG9uZSBVbmxvY2tlZDogJHtoaXQuY3VsdGl2YXIubmFtZX0hYDtcbiAgICB9IGVsc2UgaWYgKHJlc3VsdC5zdGVyaWxpdHlDcmlzaXMpIHtcbiAgICAgIHRoaXMucGxheVNmeCgnd2FybmluZycpO1xuICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb2xsYXBzZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50b2FzdE1lc3NhZ2UgPSBgU1RFUklMSVRZIFdBTEwhIERpdmVyc2l0eSBkcm9wcGVkIHRvICR7dGhpcy5kaXZlcnNpdHl9JS4gUmVzY3VlIHdpdGggV2lsZCBPdXRjcm9zcyFgO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAocmVzdWx0LmhhZEV4dHJlbWUpIHtcbiAgICAgIHRoaXMucGxheVNmeCgnZXh0cmVtZScpO1xuICAgICAgdGhpcy5iZ0NhbnZhcy5zcGF3bkJyZWVkV2F2ZSgnI0I1MzMyQScpO1xuICAgICAgdGhpcy50b2FzdE1lc3NhZ2UgPSBgR2VuICR7dGhpcy5nZW5lcmF0aW9ufTogT3Zlci1Db3JyZWN0aW9uIEV4dHJlbWUgYXBwZWFyZWQhIFdhdGNoIHRyYWl0IGJhbGFuY2UuYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdicmVlZCcpO1xuICAgICAgdGhpcy5iZ0NhbnZhcy5zcGF3bkJyZWVkV2F2ZShTUEVDSUVTX01BUFt0aGlzLnNwZWNpZXNJZF0uYWNjZW50Q29sb3IpO1xuICAgICAgY29uc3Qgc2lnbiA9IHJlc3VsdC5kaXZlcnNpdHlEZWx0YSA+PSAwID8gJysnIDogJyc7XG4gICAgICB0aGlzLnRvYXN0TWVzc2FnZSA9IGBCcmVkIEdlbiAke3RoaXMuZ2VuZXJhdGlvbn0gKERpdmVyc2l0eSAke3NpZ259JHtyZXN1bHQuZGl2ZXJzaXR5RGVsdGF9JSkuIFNlbGVjdCAyIHBhcmVudHMuYDtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb2xsYXBzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5wbGF5U2Z4KCd3YXJuaW5nJyk7XG4gICAgdGhpcy5lbEdvU3VtbWFyeS50ZXh0Q29udGVudCA9IGBBdCBHZW5lcmF0aW9uICR7dGhpcy5nZW5lcmF0aW9ufSwgJHtTUEVDSUVTX01BUFt0aGlzLnNwZWNpZXNJZF0uc2hvcnRUaXRsZX0gaGl0IGEgdGVybWluYWwgZ2VuZXRpYyBib3R0bGVuZWNrICgke3RoaXMuZGl2ZXJzaXR5fSUgZGl2ZXJzaXR5KSB3aXRoIG5vIHdpbGQgcmVzY3VlcyByZW1haW5pbmcuIFBlYWsgU2NvcmU6ICR7dGhpcy5zY29yZX0uYDtcbiAgICB0aGlzLmVsT3ZlcmxheUdhbWVvdmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd01pbGVzdG9uZU1vZGFsKG5hbWU6IHN0cmluZywgc2NpTmFtZTogc3RyaW5nLCBzdW1tYXJ5OiBzdHJpbmcsIGNoYW1waW9uOiBTcGVjaW1lbik6IHZvaWQge1xuICAgIHRoaXMuZWxNc1RpdGxlLnRleHRDb250ZW50ID0gbmFtZTtcbiAgICB0aGlzLmVsTXNTdW1tYXJ5LnRleHRDb250ZW50ID0gYCR7c2NpTmFtZX0gXHUyMDE0ICR7c3VtbWFyeX1gO1xuICAgIGNvbnN0IHNwID0gU1BFQ0lFU19NQVBbdGhpcy5zcGVjaWVzSWRdO1xuICAgIHRoaXMuZWxNc1N0YXRzLmlubmVySFRNTCA9XG4gICAgICBgPGRpdj48c3Ryb25nPkdlbmVyYXRpb246PC9zdHJvbmc+ICR7dGhpcy5nZW5lcmF0aW9ufTwvZGl2PmAgK1xuICAgICAgYDxkaXY+PHN0cm9uZz5HZW5ldGljIERpdmVyc2l0eTo8L3N0cm9uZz4gJHt0aGlzLmRpdmVyc2l0eX0lPC9kaXY+YCArXG4gICAgICBgPGRpdj48c3Ryb25nPiR7c3AudHJhaXRzWzBdLnNob3J0TGFiZWx9Ojwvc3Ryb25nPiAke2NoYW1waW9uLnRyYWl0c1swXX0gJm1pZGRvdDsgPHN0cm9uZz4ke3NwLnRyYWl0c1sxXS5zaG9ydExhYmVsfTo8L3N0cm9uZz4gJHtjaGFtcGlvbi50cmFpdHNbMV19ICZtaWRkb3Q7IDxzdHJvbmc+JHtzcC50cmFpdHNbMl0uc2hvcnRMYWJlbH06PC9zdHJvbmc+ICR7Y2hhbXBpb24udHJhaXRzWzJdfTwvZGl2PmAgK1xuICAgICAgYDxkaXY+PHN0cm9uZz5MYWIgU2NvcmU6PC9zdHJvbmc+ICR7dGhpcy5zY29yZX08L2Rpdj5gO1xuICAgIHRoaXMuZWxPdmVybGF5TWlsZXN0b25lLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZWxNc0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmIChjdHgpIHtcbiAgICAgIGRyYXdTcGVjaW1lblZlY3RvcihjdHgsIHRoaXMuZWxNc0NhbnZhcy53aWR0aCwgdGhpcy5lbE1zQ2FudmFzLmhlaWdodCwgdGhpcy5zcGVjaWVzSWQsIGNoYW1waW9uLCB0aGlzLmFuaW1UaW1lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNwZWNpZXNUYWJzKCk6IHZvaWQge1xuICAgIHRoaXMuZWxTcGVjaWVzVGFicy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHNwIG9mIFNQRUNJRVNfTElTVCkge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBzcGVjaWVzLXRhYiR7c3AuaWQgPT09IHRoaXMuc3BlY2llc0lkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gc3AuY3VsdGl2YXJzLnNvbWUoKGMpID0+IHRoaXMuc2F2ZS51bmxvY2tlZE1pbGVzdG9uZXMuaW5jbHVkZXMoYy5pZCkpO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGAke3NwLnNob3J0VGl0bGV9JHt1bmxvY2tlZCA/ICcgPHNwYW4gY2xhc3M9XCJzdGFyLXBpcFwiPiYjOTczMzs8L3NwYW4+JyA6ICcnfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdzZWxlY3QnKTtcbiAgICAgICAgdGhpcy5pbml0TGluZWFnZShzcC5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxTcGVjaWVzVGFicy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVUkoKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlY2llcyA9IFNQRUNJRVNfTUFQW3RoaXMuc3BlY2llc0lkXTtcbiAgICB0aGlzLnJlbmRlclNwZWNpZXNUYWJzKCk7XG5cbiAgICAvLyBUb3AgSFVEIHZhbHVlc1xuICAgIHRoaXMuZWxIdWRHZW4udGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5nZW5lcmF0aW9uKTtcbiAgICB0aGlzLmVsSHVkRGl2LnRleHRDb250ZW50ID0gYCR7dGhpcy5kaXZlcnNpdHl9JWA7XG4gICAgdGhpcy5lbEJhckRpdi5zdHlsZS53aWR0aCA9IGAke3RoaXMuZGl2ZXJzaXR5fSVgO1xuXG4gICAgdGhpcy5lbFBpbGxEaXYuY2xhc3NMaXN0LnJlbW92ZSgnd2FybicsICdkYW5nZXInKTtcbiAgICBpZiAodGhpcy5kaXZlcnNpdHkgPCBTVEVSSUxJVFlfVEhSRVNIT0xEKSB7XG4gICAgICB0aGlzLmVsQmFyRGl2LnN0eWxlLmJhY2tncm91bmRDb2xvciA9ICcjQjUzMzJBJztcbiAgICAgIHRoaXMuZWxQaWxsRGl2LmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5kaXZlcnNpdHkgPCBXQVJOSU5HX1RIUkVTSE9MRCkge1xuICAgICAgdGhpcy5lbEJhckRpdi5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSAnI0Q5OUIyNic7XG4gICAgICB0aGlzLmVsUGlsbERpdi5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxCYXJEaXYuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyMyRDZBNEYnO1xuICAgIH1cblxuICAgIGNvbnN0IGFjdGl2ZVNwZWNpbWVucyA9IHRoaXMuc3BlY2ltZW5zLmZpbHRlcigocykgPT4gIXMuY3VsbGVkKTtcbiAgICBjb25zdCB0b3RhbEFjdGl2ZUZlZWQgPSBhY3RpdmVTcGVjaW1lbnMucmVkdWNlKChhY2MsIHMpID0+IGFjYyArIHMuZmVlZENvc3QsIDApO1xuICAgIGNvbnN0IHNlbGVjdGVkUGFyZW50cyA9IHRoaXMuc3BlY2ltZW5zLmZpbHRlcigocykgPT4gcy5zZWxlY3RlZCAmJiAhcy5jdWxsZWQgJiYgIXMuc3RlcmlsZSk7XG4gICAgY29uc3Qgc2VsZWN0ZWRGZWVkID0gc2VsZWN0ZWRQYXJlbnRzLnJlZHVjZSgoYWNjLCBzKSA9PiBhY2MgKyBzLmZlZWRDb3N0LCAwKTtcblxuICAgIHRoaXMuZWxIdWRSZXNMYWJlbC50ZXh0Q29udGVudCA9IHNwZWNpZXMucmVzb3VyY2VOYW1lO1xuICAgIHRoaXMuZWxIdWRGZWVkLnRleHRDb250ZW50ID0gYCR7dG90YWxBY3RpdmVGZWVkfSAvICR7RkVFRF9DQVBBQ0lUWX1gO1xuICAgIHRoaXMuZWxQaWxsRmVlZC5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgdG90YWxBY3RpdmVGZWVkID4gRkVFRF9DQVBBQ0lUWSk7XG4gICAgdGhpcy5lbEh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuXG4gICAgLy8gR29hbCAvIENyaXNpcyBzdHJpcFxuICAgIHRoaXMuZWxTdGF0dXNTdHJpcC5jbGFzc0xpc3QucmVtb3ZlKCdjcmlzaXMnLCAnd2FybmluZycpO1xuICAgIGlmICh0aGlzLnN0ZXJpbGl0eUNyaXNpcykge1xuICAgICAgdGhpcy5lbFN0YXR1c1N0cmlwLmNsYXNzTGlzdC5hZGQoJ2NyaXNpcycpO1xuICAgICAgdGhpcy5lbFN0YXR1c0xlZnQuaW5uZXJIVE1MID1cbiAgICAgICAgYDxzcGFuIGNsYXNzPVwiY3Jpc2lzLWJhZGdlXCI+U1RFUklMSVRZIFdBTEw8L3NwYW4+YCArXG4gICAgICAgIGA8c3Bhbj5EaXZlcnNpdHkgJmx0OyAyMCUgXHUyMDE0IG9mZnNwcmluZyBhcmUgbm9uLXZpYWJsZSEgSW50cm9kdWNlIGEgV2lsZCBPdXRjcm9zcyB0byByZXNjdWUgKCR7dGhpcy5saXZlc30gbGVmdCkuPC9zcGFuPmA7XG4gICAgfSBlbHNlIGlmICh0aGlzLmRpdmVyc2l0eSA8IFdBUk5JTkdfVEhSRVNIT0xEKSB7XG4gICAgICB0aGlzLmVsU3RhdHVzU3RyaXAuY2xhc3NMaXN0LmFkZCgnd2FybmluZycpO1xuICAgICAgdGhpcy5lbFN0YXR1c0xlZnQuaW5uZXJIVE1MID1cbiAgICAgICAgYDxzcGFuIGNsYXNzPVwiY3Jpc2lzLWJhZGdlXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiNEOTlCMjY7Y29sb3I6IzFDMkIyMjtcIj5CT1RUTEVORUNLPC9zcGFuPmAgK1xuICAgICAgICBgPHNwYW4+RGl2ZXJzaXR5IGlzIGxvdyAoJHt0aGlzLmRpdmVyc2l0eX0lKS4gQ3Jvc3MgZGl2ZXJzZSBwYXJlbnRzIG9yIGFkZCBhIFdpbGQgT3V0Y3Jvc3MgYmVmb3JlIGhpdHRpbmcgMjAlLjwvc3Bhbj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsU3RhdHVzTGVmdC5pbm5lckhUTUwgPVxuICAgICAgICBgPHNwYW4gY2xhc3M9XCJnb2FsLWJhZGdlXCI+VEFSR0VUPC9zcGFuPmAgK1xuICAgICAgICBgPHNwYW4+JHtzcGVjaWVzLmdvYWxIaW50fTwvc3Bhbj5gO1xuICAgIH1cbiAgICB0aGlzLmVsVG9hc3ROb3RlLnRleHRDb250ZW50ID0gdGhpcy50b2FzdE1lc3NhZ2U7XG5cbiAgICAvLyBTcGVjaW1lbiBjYXJkc1xuICAgIHRoaXMuZWxHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMuc3BlY2ltZW5DYW52YXNlcy5jbGVhcigpO1xuXG4gICAgdGhpcy5zcGVjaW1lbnMuZm9yRWFjaCgoc3AsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnc3BlY2ltZW4tY2FyZCc7XG4gICAgICBpZiAoc3Auc2VsZWN0ZWQpIGNhcmQuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgIGlmIChzcC5jdWxsZWQpIGNhcmQuY2xhc3NMaXN0LmFkZCgnY3VsbGVkJyk7XG4gICAgICBpZiAoc3Auc3RlcmlsZSkgY2FyZC5jbGFzc0xpc3QuYWRkKCdzdGVyaWxlJyk7XG4gICAgICBjYXJkLmRhdGFzZXQuaW5kZXggPSBTdHJpbmcoaWR4KTtcblxuICAgICAgLy8gSGVhZGVyXG4gICAgICBjb25zdCBoZWFkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZWFkLmNsYXNzTmFtZSA9ICdjYXJkLWhlYWQnO1xuICAgICAgaGVhZC5pbm5lckhUTUwgPVxuICAgICAgICBgPHNwYW4gY2xhc3M9XCJjYXJkLWNvZGVcIj4ke3NwLmNvZGV9PC9zcGFuPmAgK1xuICAgICAgICBgPHNwYW4gY2xhc3M9XCJjYXJkLXRhZyB0YWctJHtzcC50YWd9XCI+JHtzcC50YWd9PC9zcGFuPmA7XG5cbiAgICAgIC8vIEFydCBjYW52YXNcbiAgICAgIGNvbnN0IGFydFdyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGFydFdyYXAuY2xhc3NOYW1lID0gJ3NwZWNpbWVuLWFydC13cmFwJztcblxuICAgICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgICBjYW52YXMuY2xhc3NOYW1lID0gJ3NwZWNpbWVuLWNhbnZhcyc7XG4gICAgICBjYW52YXMud2lkdGggPSAyNzI7XG4gICAgICBjYW52YXMuaGVpZ2h0ID0gMjM2O1xuICAgICAgdGhpcy5zcGVjaW1lbkNhbnZhc2VzLnNldChzcC5pZCwgY2FudmFzKTtcbiAgICAgIGFydFdyYXAuYXBwZW5kQ2hpbGQoY2FudmFzKTtcblxuICAgICAgaWYgKHNwLnNlbGVjdGVkKSB7XG4gICAgICAgIGNvbnN0IHBCYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgcEJhZGdlLmNsYXNzTmFtZSA9ICdwYXJlbnQtYmFkZ2UnO1xuICAgICAgICBjb25zdCBwTnVtID0gc2VsZWN0ZWRQYXJlbnRzLmluZGV4T2Yoc3ApICsgMTtcbiAgICAgICAgcEJhZGdlLnRleHRDb250ZW50ID0gYFBBUkVOVCAke3BOdW19YDtcbiAgICAgICAgYXJ0V3JhcC5hcHBlbmRDaGlsZChwQmFkZ2UpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBjb3N0QmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjb3N0QmFkZ2UuY2xhc3NOYW1lID0gYGNvc3QtYmFkZ2Uke3NwLmZlZWRDb3N0ID4gMSA/ICcgaGVhdnknIDogJyd9YDtcbiAgICAgIGNvc3RCYWRnZS50ZXh0Q29udGVudCA9IGAke3NwLmZlZWRDb3N0fSAke3NwZWNpZXMucmVzb3VyY2VOYW1lfWA7XG4gICAgICBhcnRXcmFwLmFwcGVuZENoaWxkKGNvc3RCYWRnZSk7XG5cbiAgICAgIC8vIFRyYWl0c1xuICAgICAgY29uc3QgdHJhaXRzTGlzdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdHJhaXRzTGlzdC5jbGFzc05hbWUgPSAndHJhaXRzLWxpc3QnO1xuICAgICAgZm9yIChsZXQgdCA9IDA7IHQgPCAzOyB0KyspIHtcbiAgICAgICAgY29uc3QgdERlZiA9IHNwZWNpZXMudHJhaXRzW3RdO1xuICAgICAgICBjb25zdCB2YWwgPSBzcC50cmFpdHNbdF07XG4gICAgICAgIGNvbnN0IGlzRXh0cmVtZSA9IHZhbCA+IHREZWYuZXh0cmVtZVRocmVzaG9sZDtcbiAgICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHJvdy5jbGFzc05hbWUgPSAndHJhaXQtcm93JztcbiAgICAgICAgcm93LmlubmVySFRNTCA9XG4gICAgICAgICAgYDxkaXYgY2xhc3M9XCJ0cmFpdC1tZXRhXCI+PHNwYW4+JHt0RGVmLnNob3J0TGFiZWx9PC9zcGFuPjxzdHJvbmcgc3R5bGU9XCJjb2xvcjoke2lzRXh0cmVtZSA/ICcjQjUzMzJBJyA6ICcjMUMyQjIyJ31cIj4ke3ZhbH08L3N0cm9uZz48L2Rpdj5gICtcbiAgICAgICAgICBgPGRpdiBjbGFzcz1cInRyYWl0LWJhci1iZ1wiPmAgK1xuICAgICAgICAgICAgYDxkaXYgY2xhc3M9XCJ0cmFpdC1iYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHt2YWx9JTtiYWNrZ3JvdW5kOiR7aXNFeHRyZW1lID8gJyNCNTMzMkEnIDogdERlZi5jb2xvcn07XCI+PC9kaXY+YCArXG4gICAgICAgICAgICBgPGRpdiBjbGFzcz1cInRyYWl0LXRpY2tcIiBzdHlsZT1cImxlZnQ6JHt0RGVmLnRhcmdldE1pbn0lXCIgdGl0bGU9XCJUYXJnZXQgJHt0RGVmLnRhcmdldE1pbn1cIj48L2Rpdj5gICtcbiAgICAgICAgICAgIGA8ZGl2IGNsYXNzPVwidHJhaXQtdGljayBleHRyZW1lLXRpY2tcIiBzdHlsZT1cImxlZnQ6JHt0RGVmLmV4dHJlbWVUaHJlc2hvbGR9JVwiIHRpdGxlPVwiRXh0cmVtZSAke3REZWYuZXh0cmVtZVRocmVzaG9sZH1cIj48L2Rpdj5gICtcbiAgICAgICAgICBgPC9kaXY+YDtcbiAgICAgICAgdHJhaXRzTGlzdC5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgfVxuXG4gICAgICBjYXJkLmFwcGVuZChoZWFkLCBhcnRXcmFwLCB0cmFpdHNMaXN0KTtcblxuICAgICAgLy8gRXh0cmVtZSBjYWxsb3V0IGlmIHByZXNlbnRcbiAgICAgIGlmIChzcC5leHRyZW1lcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGV4ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGV4LmNsYXNzTmFtZSA9ICdleHRyZW1lLXBpbGwnO1xuICAgICAgICBleC50ZXh0Q29udGVudCA9IGAhICR7c3AuZXh0cmVtZXNbMF0ubmFtZX1gO1xuICAgICAgICBleC50aXRsZSA9IHNwLmV4dHJlbWVzWzBdLnBlbmFsdHlUZXh0O1xuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKGV4KTtcbiAgICAgIH1cblxuICAgICAgLy8gRm9vdGVyXG4gICAgICBjb25zdCBmb290ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBmb290LmNsYXNzTmFtZSA9ICdjYXJkLWZvb3QnO1xuXG4gICAgICBjb25zdCBoaW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgaGludC5jbGFzc05hbWUgPSAnc2VsZWN0LWhpbnQnO1xuICAgICAgaWYgKHNwLmN1bGxlZCkge1xuICAgICAgICBoaW50LnRleHRDb250ZW50ID0gJ0N1bGxlZCc7XG4gICAgICAgIGhpbnQuc3R5bGUuY29sb3IgPSAnIzdFNzY2Qic7XG4gICAgICB9IGVsc2UgaWYgKHNwLnN0ZXJpbGUpIHtcbiAgICAgICAgaGludC50ZXh0Q29udGVudCA9ICdOb24tVmlhYmxlJztcbiAgICAgICAgaGludC5zdHlsZS5jb2xvciA9ICcjQjUzMzJBJztcbiAgICAgIH0gZWxzZSBpZiAoc3Auc2VsZWN0ZWQpIHtcbiAgICAgICAgaGludC50ZXh0Q29udGVudCA9ICdTZWxlY3RlZCc7XG4gICAgICAgIGhpbnQuc3R5bGUuY29sb3IgPSAnI0I4N0IxMic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBoaW50LnRleHRDb250ZW50ID0gJ1RhcCB0byBTZWxlY3QnO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBjdWxsQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjdWxsQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGN1bGxCdG4uY2xhc3NOYW1lID0gJ2N1bGwtYnRuJztcbiAgICAgIGN1bGxCdG4udGV4dENvbnRlbnQgPSBzcC5jdWxsZWQgPyAnQ3VsbGVkJyA6ICdDdWxsJztcbiAgICAgIGN1bGxCdG4uZGlzYWJsZWQgPSBzcC5jdWxsZWQ7XG4gICAgICBjdWxsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgICB0aGlzLmN1bGxTcGVjaW1lbihpZHgpO1xuICAgICAgfSk7XG5cbiAgICAgIGZvb3QuYXBwZW5kKGhpbnQsIGN1bGxCdG4pO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChmb290KTtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgICB0aGlzLnNlbGVjdFBhcmVudChpZHgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZWxHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuXG4gICAgLy8gQWN0aW9uIGRvY2tcbiAgICBjb25zdCB1bmN1bGxlZE5vblBhcmVudHMgPSB0aGlzLnNwZWNpbWVucy5maWx0ZXIoKHMpID0+ICFzLmN1bGxlZCAmJiAhcy5zZWxlY3RlZCkubGVuZ3RoO1xuICAgIGlmICh0aGlzLnN0ZXJpbGl0eUNyaXNpcykge1xuICAgICAgdGhpcy5lbERvY2tJbmZvLnRleHRDb250ZW50ID0gYFN0ZXJpbGl0eSBDcmlzaXM6IDAgdmlhYmxlIHBhaXJzLiBSZXNjdWUgd2l0aCBhIFdpbGQgT3V0Y3Jvc3MgKCR7dGhpcy5saXZlc30gcmVzY3VlcyBsZWZ0KS5gO1xuICAgICAgdGhpcy5lbEJ0bk91dGNyb3NzLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmVsQnRuT3V0Y3Jvc3MuY2xhc3NOYW1lID0gJ2J0biBidG4tZGFuZ2VyJztcbiAgICAgIHRoaXMuZWxCdG5PdXRjcm9zcy50ZXh0Q29udGVudCA9IHRoaXMubGl2ZXMgPiAwID8gJ1Jlc2N1ZSB3aXRoIFdpbGQgT3V0Y3Jvc3MnIDogJ0FjY2VwdCBDb2xsYXBzZSc7XG4gICAgICB0aGlzLmVsQnRuQnJlZWQuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbEJ0bkJyZWVkLnRleHRDb250ZW50ID0gJ1JlcHJvZHVjdGlvbiBCbG9ja2VkJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEJ0bk91dGNyb3NzLmNsYXNzTmFtZSA9ICdidG4gYnRuLXNlY29uZGFyeSc7XG4gICAgICB0aGlzLmVsQnRuT3V0Y3Jvc3MuZGlzYWJsZWQgPSB0aGlzLm91dGNyb3NzQ29vbGRvd24gPiAwO1xuICAgICAgdGhpcy5lbEJ0bk91dGNyb3NzLnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5vdXRjcm9zc0Nvb2xkb3duID4gMFxuICAgICAgICAgID8gYFdpbGQgT3V0Y3Jvc3MgKCR7dGhpcy5vdXRjcm9zc0Nvb2xkb3dufWcpYFxuICAgICAgICAgIDogJ0ludHJvZHVjZSBXaWxkIE91dGNyb3NzJztcblxuICAgICAgaWYgKHNlbGVjdGVkUGFyZW50cy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgY29uc3Qgb3ZlckJ1ZGdldCA9IHNlbGVjdGVkRmVlZCA+IEZFRURfQ0FQQUNJVFk7XG4gICAgICAgIHRoaXMuZWxCdG5CcmVlZC5kaXNhYmxlZCA9IG92ZXJCdWRnZXQ7XG4gICAgICAgIGlmIChvdmVyQnVkZ2V0KSB7XG4gICAgICAgICAgdGhpcy5lbEJ0bkJyZWVkLnRleHRDb250ZW50ID0gYE92ZXIgJHtzcGVjaWVzLnJlc291cmNlTmFtZX0gQnVkZ2V0ICgke3NlbGVjdGVkRmVlZH0vJHtGRUVEX0NBUEFDSVRZfSlgO1xuICAgICAgICAgIHRoaXMuZWxEb2NrSW5mby50ZXh0Q29udGVudCA9IGAyIEV4dHJlbWUgcGFyZW50cyBjb3N0ICR7c2VsZWN0ZWRGZWVkfSAke3NwZWNpZXMucmVzb3VyY2VOYW1lfSAobWF4ICR7RkVFRF9DQVBBQ0lUWX0pLiBQaWNrIDEgYmFsYW5jZWQgcGFyZW50LmA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5lbEJ0bkJyZWVkLnRleHRDb250ZW50ID1cbiAgICAgICAgICAgIHVuY3VsbGVkTm9uUGFyZW50cyA+IDBcbiAgICAgICAgICAgICAgPyBgQ3VsbCAke3VuY3VsbGVkTm9uUGFyZW50c30gJiBCcmVlZCBHZW4gJHt0aGlzLmdlbmVyYXRpb24gKyAxfWBcbiAgICAgICAgICAgICAgOiBgQnJlZWQgR2VuICR7dGhpcy5nZW5lcmF0aW9uICsgMX1gO1xuICAgICAgICAgIHRoaXMuZWxEb2NrSW5mby50ZXh0Q29udGVudCA9IGBSZWFkeTogJHtwYXJlbnRzTGFiZWwoc2VsZWN0ZWRQYXJlbnRzKX0gKCR7c2VsZWN0ZWRGZWVkfS8ke0ZFRURfQ0FQQUNJVFl9ICR7c3BlY2llcy5yZXNvdXJjZU5hbWV9KWA7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWxCdG5CcmVlZC5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuZWxCdG5CcmVlZC50ZXh0Q29udGVudCA9IGBTZWxlY3QgMiBQYXJlbnRzICgke3NlbGVjdGVkUGFyZW50cy5sZW5ndGh9LzIpYDtcbiAgICAgICAgdGhpcy5lbERvY2tJbmZvLnRleHRDb250ZW50ID0gYFN1c3RhaW5pbmcgJHthY3RpdmVTcGVjaW1lbnMubGVuZ3RofSBzcGVjaW1lbnMgKCR7dG90YWxBY3RpdmVGZWVkfS8ke0ZFRURfQ0FQQUNJVFl9ICR7c3BlY2llcy5yZXNvdXJjZU5hbWV9KSBcdTAwQjcgU2VsZWN0IDIgcGFyZW50c2A7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRXZvbHV0aW9uIFRyZWVcbiAgICByZW5kZXJFdm9sdXRpb25UcmVlKFxuICAgICAgdGhpcy5lbFRyZWVDb250YWluZXIsXG4gICAgICB0aGlzLmhpc3RvcnksXG4gICAgICBzcGVjaWVzLFxuICAgICAgdGhpcy5zZWxlY3RlZFRyZWVHZW4sXG4gICAgICAoZ2VuKSA9PiB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUcmVlR2VuID0gZ2VuO1xuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICB9XG4gICAgKTtcblxuICAgIGNvbnN0IGluc3BlY3RlZCA9XG4gICAgICB0aGlzLmhpc3RvcnkuZmluZCgobikgPT4gbi5nZW5lcmF0aW9uID09PSB0aGlzLnNlbGVjdGVkVHJlZUdlbikgPz9cbiAgICAgIHRoaXMuaGlzdG9yeVt0aGlzLmhpc3RvcnkubGVuZ3RoIC0gMV07XG4gICAgaWYgKGluc3BlY3RlZCkge1xuICAgICAgY29uc3QgdCA9IHNwZWNpZXMudHJhaXRzO1xuICAgICAgdGhpcy5lbFRyZWVJbnNwZWN0b3IudGV4dENvbnRlbnQgPVxuICAgICAgICBgR2VuICR7aW5zcGVjdGVkLmdlbmVyYXRpb259IFx1MDBCNyBBdmcgJHt0WzBdLnNob3J0TGFiZWx9ICR7aW5zcGVjdGVkLmF2Z1RyYWl0c1swXX0gLyAke3RbMV0uc2hvcnRMYWJlbH0gJHtpbnNwZWN0ZWQuYXZnVHJhaXRzWzFdfSAvICR7dFsyXS5zaG9ydExhYmVsfSAke2luc3BlY3RlZC5hdmdUcmFpdHNbMl19IFx1MDBCNyBEaXYgJHtpbnNwZWN0ZWQuZGl2ZXJzaXR5fSVgICtcbiAgICAgICAgKGluc3BlY3RlZC5taWxlc3RvbmVOYW1lID8gYCBcdTAwQjcgXHUyNjA1ICR7aW5zcGVjdGVkLm1pbGVzdG9uZU5hbWV9YCA6ICcnKTtcbiAgICB9XG5cbiAgICAvLyBJbW1lZGlhdGUgdmVjdG9yIGRyYXcgc28gZmlyc3QgZnJhbWUgaXMgY3Jpc3BcbiAgICB0aGlzLmRyYXdBbGxTcGVjaW1lbkNhbnZhc2VzKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbGxTcGVjaW1lbkNhbnZhc2VzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zcGVjaW1lbnMpIHtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuc3BlY2ltZW5DYW52YXNlcy5nZXQoc3AuaWQpO1xuICAgICAgaWYgKCFjYW52YXMpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgICBpZiAoY3R4KSB7XG4gICAgICAgIGRyYXdTcGVjaW1lblZlY3RvcihjdHgsIGNhbnZhcy53aWR0aCwgY2FudmFzLmhlaWdodCwgdGhpcy5zcGVjaWVzSWQsIHNwLCB0aGlzLmFuaW1UaW1lKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGZvciAoY29uc3Qgc3Agb2YgU1BFQ0lFU19MSVNUKSB7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMudGl0bGVQcmV2aWV3Q2FudmFzZXMuZ2V0KHNwLmlkKTtcbiAgICAgICAgaWYgKCFjYW52YXMpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgIGRyYXdTcGVjaW1lblZlY3RvcihcbiAgICAgICAgICAgIGN0eCxcbiAgICAgICAgICAgIGNhbnZhcy53aWR0aCxcbiAgICAgICAgICAgIGNhbnZhcy5oZWlnaHQsXG4gICAgICAgICAgICBzcC5pZCxcbiAgICAgICAgICAgIHRoaXMudGl0bGVQcmV2aWV3U3BlY2ltZW5zW3NwLmlkXSxcbiAgICAgICAgICAgIHRoaXMuYW5pbVRpbWVcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmVsT3ZlcmxheU1pbGVzdG9uZS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmIHRoaXMuY2hhbXBpb25TcGVjaW1lbikge1xuICAgICAgY29uc3QgY3R4ID0gdGhpcy5lbE1zQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgICBpZiAoY3R4KSB7XG4gICAgICAgIGRyYXdTcGVjaW1lblZlY3RvcihcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgdGhpcy5lbE1zQ2FudmFzLndpZHRoLFxuICAgICAgICAgIHRoaXMuZWxNc0NhbnZhcy5oZWlnaHQsXG4gICAgICAgICAgdGhpcy5zcGVjaWVzSWQsXG4gICAgICAgICAgdGhpcy5jaGFtcGlvblNwZWNpbWVuLFxuICAgICAgICAgIHRoaXMuYW5pbVRpbWVcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5iZ0NhbnZhcy51cGRhdGUoZHQpO1xuICAgIHRoaXMuYmdDYW52YXMucmVuZGVyKCk7XG4gICAgdGhpcy5kcmF3QWxsU3BlY2ltZW5DYW52YXNlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gdGhpcy5sYXN0UmFmKSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5sYXN0UmFmID0gbm93O1xuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc3BlY2ltZW5zLmZpbHRlcigocykgPT4gIXMuY3VsbGVkKTtcbiAgICBjb25zdCB2aWFibGUgPSBhY3RpdmUuZmlsdGVyKChzKSA9PiAhcy5zdGVyaWxlKTtcbiAgICBjb25zdCBzZWxlY3RlZCA9IHZpYWJsZS5maWx0ZXIoKHMpID0+IHMuc2VsZWN0ZWQpO1xuICAgIGNvbnN0IGF2ZyA9IHRoaXMuY29tcHV0ZUF2ZXJhZ2VUcmFpdHModGhpcy5zcGVjaW1lbnMpO1xuICAgIGNvbnN0IGF2Z0FsbCA9IE1hdGgucm91bmQoKGF2Z1swXSArIGF2Z1sxXSArIGF2Z1syXSkgLyAzKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc3BlY2llc0lkOiB0aGlzLnNwZWNpZXNJZCxcbiAgICAgIGdlbmVyYXRpb246IHRoaXMuZ2VuZXJhdGlvbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBkaXZlcnNpdHk6IHRoaXMuZGl2ZXJzaXR5LFxuICAgICAgZmVlZFVzZWQ6IGFjdGl2ZS5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgcy5mZWVkQ29zdCwgMCksXG4gICAgICBmZWVkQ2FwYWNpdHk6IEZFRURfQ0FQQUNJVFksXG4gICAgICBzZWxlY3RlZENvdW50OiBzZWxlY3RlZC5sZW5ndGgsXG4gICAgICB2aWFibGVDb3VudDogdmlhYmxlLmxlbmd0aCxcbiAgICAgIHN0ZXJpbGl0eUNyaXNpczogdGhpcy5zdGVyaWxpdHlDcmlzaXMsXG4gICAgICBtaWxlc3RvbmVVbmxvY2tlZDogdGhpcy5taWxlc3RvbmVVbmxvY2tlZCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzcGVjaWVzOiB0aGlzLnNwZWNpZXNJZCxcbiAgICAgICAgZ2VuZXJhdGlvbjogdGhpcy5nZW5lcmF0aW9uLFxuICAgICAgICBkaXZlcnNpdHk6IHRoaXMuZGl2ZXJzaXR5LFxuICAgICAgICBhdmdUcmFpdDogYXZnQWxsXG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdFNwZWNpZXMoaWQ6IFNwZWNpZXNJZCkge1xuICAgICAgICBzZWxmLmluaXRMaW5lYWdlKGlkKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoaWQ/OiBTcGVjaWVzSWQpIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUoaWQpO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdFBhcmVudChpbmRleDogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYuc2VsZWN0UGFyZW50KGluZGV4KTtcbiAgICAgIH0sXG4gICAgICBjdWxsU3BlY2ltZW4oaW5kZXg6IG51bWJlcikge1xuICAgICAgICBzZWxmLmN1bGxTcGVjaW1lbihpbmRleCk7XG4gICAgICB9LFxuICAgICAgYnJlZWROZXh0R2VuZXJhdGlvbigpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuYnJlZWROZXh0R2VuZXJhdGlvbigpO1xuICAgICAgfSxcbiAgICAgIGludHJvZHVjZU91dGNyb3NzKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5pbnRyb2R1Y2VPdXRjcm9zcygpO1xuICAgICAgfVxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cblxuZnVuY3Rpb24gcGFyZW50c0xhYmVsKHBhcmVudHM6IFNwZWNpbWVuW10pOiBzdHJpbmcge1xuICByZXR1cm4gYCR7cGFyZW50c1swXS5jb2RlfSB4ICR7cGFyZW50c1sxXS5jb2RlfWA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIHByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250XG4gIH1cbiAgbmV3IFdpbGRUb1RhbWVHYW1lKCk7XG59XG5cbmJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUOzs7QUN4RkEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMWJPLE1BQU0sZUFBZ0M7QUFBQSxJQUMzQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsU0FBUztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLE1BQ2IsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLE9BQU87QUFBQSxVQUNQLFdBQVcsQ0FBQyxHQUFHLEVBQUU7QUFBQSxVQUNqQixXQUFXO0FBQUEsVUFDWCxrQkFBa0I7QUFBQSxVQUNsQixhQUFhO0FBQUEsVUFDYixvQkFBb0I7QUFBQSxRQUN0QjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLE9BQU87QUFBQSxVQUNQLFdBQVcsQ0FBQyxJQUFJLEVBQUU7QUFBQSxVQUNsQixXQUFXO0FBQUEsVUFDWCxrQkFBa0I7QUFBQSxVQUNsQixhQUFhO0FBQUEsVUFDYixvQkFBb0I7QUFBQSxRQUN0QjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLE9BQU87QUFBQSxVQUNQLFdBQVcsQ0FBQyxHQUFHLEVBQUU7QUFBQSxVQUNqQixXQUFXO0FBQUEsVUFDWCxrQkFBa0I7QUFBQSxVQUNsQixhQUFhO0FBQUEsVUFDYixvQkFBb0I7QUFBQSxRQUN0QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixnQkFBZ0I7QUFBQSxVQUNoQixTQUFTO0FBQUEsVUFDVCxPQUFPLENBQUMsQ0FBQyxHQUFHLEdBQUcsQ0FBQyxNQUFNLEtBQUssTUFBTSxLQUFLLE1BQU0sS0FBSztBQUFBLFFBQ25EO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxTQUFTO0FBQUEsTUFDVCxVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsTUFDYixRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osT0FBTztBQUFBLFVBQ1AsV0FBVyxDQUFDLEdBQUcsRUFBRTtBQUFBLFVBQ2pCLFdBQVc7QUFBQSxVQUNYLGtCQUFrQjtBQUFBLFVBQ2xCLGFBQWE7QUFBQSxVQUNiLG9CQUFvQjtBQUFBLFFBQ3RCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osT0FBTztBQUFBLFVBQ1AsV0FBVyxDQUFDLElBQUksRUFBRTtBQUFBLFVBQ2xCLFdBQVc7QUFBQSxVQUNYLGtCQUFrQjtBQUFBLFVBQ2xCLGFBQWE7QUFBQSxVQUNiLG9CQUFvQjtBQUFBLFFBQ3RCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osT0FBTztBQUFBLFVBQ1AsV0FBVyxDQUFDLElBQUksRUFBRTtBQUFBLFVBQ2xCLFdBQVc7QUFBQSxVQUNYLGtCQUFrQjtBQUFBLFVBQ2xCLGFBQWE7QUFBQSxVQUNiLG9CQUFvQjtBQUFBLFFBQ3RCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1Q7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLGdCQUFnQjtBQUFBLFVBQ2hCLFNBQVM7QUFBQSxVQUNULE9BQU8sQ0FBQyxDQUFDLEdBQUcsR0FBRyxDQUFDLE1BQU0sS0FBSyxNQUFNLEtBQUssTUFBTSxLQUFLO0FBQUEsUUFDbkQ7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLFFBQVE7QUFBQSxRQUNOO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixPQUFPO0FBQUEsVUFDUCxXQUFXLENBQUMsSUFBSSxFQUFFO0FBQUEsVUFDbEIsV0FBVztBQUFBLFVBQ1gsa0JBQWtCO0FBQUEsVUFDbEIsYUFBYTtBQUFBLFVBQ2Isb0JBQW9CO0FBQUEsUUFDdEI7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixPQUFPO0FBQUEsVUFDUCxXQUFXLENBQUMsSUFBSSxFQUFFO0FBQUEsVUFDbEIsV0FBVztBQUFBLFVBQ1gsa0JBQWtCO0FBQUEsVUFDbEIsYUFBYTtBQUFBLFVBQ2Isb0JBQW9CO0FBQUEsUUFDdEI7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixPQUFPO0FBQUEsVUFDUCxXQUFXLENBQUMsR0FBRyxFQUFFO0FBQUEsVUFDakIsV0FBVztBQUFBLFVBQ1gsa0JBQWtCO0FBQUEsVUFDbEIsYUFBYTtBQUFBLFVBQ2Isb0JBQW9CO0FBQUEsUUFDdEI7QUFBQSxNQUNGO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sZ0JBQWdCO0FBQUEsVUFDaEIsU0FBUztBQUFBLFVBQ1QsT0FBTyxDQUFDLENBQUMsR0FBRyxHQUFHLENBQUMsTUFBTSxLQUFLLE1BQU0sS0FBSyxLQUFLLEtBQUs7QUFBQSxRQUNsRDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLGdCQUFnQjtBQUFBLFVBQ2hCLFNBQVM7QUFBQSxVQUNULE9BQU8sQ0FBQyxDQUFDLEdBQUcsR0FBRyxDQUFDLE1BQU0sS0FBSyxNQUFNLEtBQUssS0FBSyxLQUFLO0FBQUEsUUFDbEQ7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixnQkFBZ0I7QUFBQSxVQUNoQixTQUFTO0FBQUEsVUFDVCxPQUFPLENBQUMsQ0FBQyxHQUFHLEdBQUcsQ0FBQyxNQUFNLEtBQUssTUFBTSxLQUFLLEtBQUssS0FBSztBQUFBLFFBQ2xEO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxjQUFnRDtBQUFBLElBQzNELE1BQU0sYUFBYSxDQUFDO0FBQUEsSUFDcEIsS0FBSyxhQUFhLENBQUM7QUFBQSxJQUNuQixVQUFVLGFBQWEsQ0FBQztBQUFBLEVBQzFCOzs7QUN0TE8sTUFBTSxzQkFBc0I7QUFDNUIsTUFBTSxvQkFBb0I7QUFHakMsTUFBSSxrQkFBa0I7QUFFdEIsV0FBUyxNQUFNLEdBQVcsS0FBYSxLQUFxQjtBQUMxRCxXQUFPLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLENBQUMsQ0FBQztBQUFBLEVBQ3ZDO0FBRUEsV0FBUyxVQUFVLEtBQWEsS0FBcUI7QUFDbkQsV0FBTyxNQUFNLEtBQUssT0FBTyxLQUFLLE1BQU07QUFBQSxFQUN0QztBQUVPLFdBQVMsaUJBQWlCLFNBQXdCLFFBQXFEO0FBQzVHLFVBQU0sV0FBOEIsQ0FBQztBQUNyQyxhQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixZQUFNLE1BQU0sUUFBUSxPQUFPLENBQUM7QUFDNUIsVUFBSSxPQUFPLENBQUMsSUFBSSxJQUFJLGtCQUFrQjtBQUNwQyxpQkFBUyxLQUFLO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixNQUFNLElBQUk7QUFBQSxVQUNWLGFBQWEsSUFBSTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRUEsV0FBUyxTQUFTLEtBQWEsS0FBcUI7QUFDbEQsVUFBTSxTQUFTLE9BQU8sYUFBYSxLQUFNLE1BQU0sRUFBRztBQUNsRCxXQUFPLElBQUksR0FBRyxJQUFJLE1BQU07QUFBQSxFQUMxQjtBQUVPLFdBQVMsbUJBQW1CLFdBQXNCLFlBQW9CLEtBQWEsYUFBYSxPQUFpQjtBQUN0SCxVQUFNLFVBQVUsWUFBWSxTQUFTO0FBQ3JDLFVBQU0sU0FBbUMsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUNqRCxhQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixZQUFNLENBQUMsSUFBSSxFQUFFLElBQUksUUFBUSxPQUFPLENBQUMsRUFBRTtBQUVuQyxZQUFNLFFBQVEsTUFBTSxNQUFNLElBQUksVUFBVSxHQUFHLEVBQUUsSUFBSSxVQUFVLElBQUksQ0FBQztBQUNoRSxhQUFPLENBQUMsSUFBSSxLQUFLLE1BQU0sTUFBTSxVQUFVLElBQUksRUFBRSxJQUFJLE9BQU8sR0FBRyxFQUFFLENBQUM7QUFBQSxJQUNoRTtBQUdBLFVBQU0sVUFBVSxNQUFNLEtBQUssRUFBRSxRQUFRLEVBQUUsR0FBRyxNQUFNLE9BQU8sS0FBSyxPQUFPLEVBQUUsUUFBUSxDQUFDLENBQUMsQ0FBQztBQUNoRixVQUFNLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUVqRCxXQUFPO0FBQUEsTUFDTCxJQUFJLE1BQU0saUJBQWlCO0FBQUEsTUFDM0IsTUFBTSxhQUFhLFFBQVEsVUFBVSxLQUFLLFNBQVMsWUFBWSxHQUFHO0FBQUEsTUFDbEU7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsS0FBSyxhQUFhLGFBQWE7QUFBQSxNQUMvQixXQUFXLEtBQUssTUFBTSxVQUFVLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDdkMsU0FBUztBQUFBLE1BQ1QsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1Y7QUFBQSxNQUNBLE1BQU0sS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLEdBQU07QUFBQSxJQUN6QztBQUFBLEVBQ0Y7QUFFTyxXQUFTLHdCQUF3QixXQUFrQztBQUN4RSxVQUFNLFNBQXFCLENBQUM7QUFDNUIsYUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsYUFBTyxLQUFLLG1CQUFtQixXQUFXLEdBQUcsR0FBRyxLQUFLLENBQUM7QUFBQSxJQUN4RDtBQUNBLFdBQU87QUFBQSxFQUNUO0FBTU8sV0FBUyxzQkFBc0IsR0FBYSxHQUFxQjtBQUN0RSxRQUFJLGFBQWE7QUFDakIsYUFBUyxJQUFJLEdBQUcsSUFBSSxFQUFFLFFBQVEsUUFBUSxLQUFLO0FBQ3pDLG9CQUFjLEtBQUssSUFBSSxFQUFFLFFBQVEsQ0FBQyxJQUFJLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxJQUNwRDtBQUNBLGtCQUFjLEVBQUUsUUFBUTtBQUV4QixRQUFJLFlBQVk7QUFDaEIsYUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsbUJBQWEsS0FBSyxJQUFJLEVBQUUsT0FBTyxDQUFDLElBQUksRUFBRSxPQUFPLENBQUMsQ0FBQyxJQUFJO0FBQUEsSUFDckQ7QUFDQSxpQkFBYTtBQUViLFdBQU8sTUFBTSxhQUFhLE9BQU8sWUFBWSxNQUFNLEdBQUcsQ0FBQztBQUFBLEVBQ3pEO0FBV08sV0FBUyxhQUNkLFdBQ0EsWUFDQSxTQUNBLFNBQ0Esa0JBQ2E7QUFDYixVQUFNLFVBQVUsWUFBWSxTQUFTO0FBQ3JDLFVBQU0sV0FBVyxzQkFBc0IsU0FBUyxPQUFPO0FBQ3ZELFVBQU0sY0FBYyxRQUFRLFFBQVEsY0FBYyxRQUFRLFFBQVE7QUFNbEUsUUFBSTtBQUNKLFFBQUksYUFBYTtBQUNmLHVCQUFpQixLQUFLLE1BQU0sVUFBVSxJQUFJLEVBQUUsQ0FBQztBQUFBLElBQy9DLE9BQU87QUFDTCxZQUFNLHFCQUFxQixJQUFJLFlBQVk7QUFDM0MsWUFBTSxxQkFBc0IsUUFBUSxPQUFPLENBQUMsSUFBSSxRQUFRLE9BQU8sQ0FBQyxJQUFJLFFBQVEsT0FBTyxDQUFDLElBQUksUUFBUSxPQUFPLENBQUMsSUFBSSxRQUFRLE9BQU8sQ0FBQyxJQUFJLFFBQVEsT0FBTyxDQUFDLEtBQUssTUFBTztBQUM1Six1QkFBaUIsS0FBSyxNQUFNLElBQUksb0JBQW9CLGlCQUFpQjtBQUFBLElBQ3ZFO0FBR0EsVUFBTSxpQkFBaUIsUUFBUSxTQUFTLFNBQVMsUUFBUSxTQUFTO0FBQ2xFLFFBQUksaUJBQWlCLEdBQUc7QUFDdEIsd0JBQWtCLGlCQUFpQjtBQUFBLElBQ3JDO0FBRUEsVUFBTSxlQUFlLE1BQU0sS0FBSyxNQUFNLG1CQUFtQixjQUFjLEdBQUcsR0FBRyxHQUFHO0FBQ2hGLFVBQU0sa0JBQWtCLGVBQWU7QUFHdkMsVUFBTSxRQUFRLGtCQUFrQixJQUFJLGVBQWUsb0JBQW9CLElBQUk7QUFDM0UsVUFBTSxZQUF3QixDQUFDO0FBQy9CLFFBQUksYUFBYTtBQUVqQixhQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixZQUFNLFNBQW1DLENBQUMsR0FBRyxHQUFHLENBQUM7QUFFakQsWUFBTSxlQUFlLElBQUk7QUFFekIsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxPQUFPLFFBQVEsT0FBTyxDQUFDLElBQUksUUFBUSxPQUFPLENBQUMsS0FBSztBQUN0RCxjQUFNLE1BQU0sS0FBSyxJQUFJLFFBQVEsT0FBTyxDQUFDLEdBQUcsUUFBUSxPQUFPLENBQUMsQ0FBQztBQUd6RCxjQUFNLGFBQWEsZ0JBQWdCLG9CQUFvQixVQUFVLEdBQUcsRUFBRSxJQUFJLFVBQVUsSUFBSSxDQUFDO0FBQ3pGLGNBQU0sWUFBWSxNQUFNLGVBQWUsVUFBVSxHQUFHLEVBQUUsSUFBSSxVQUFVLElBQUksQ0FBQztBQUN6RSxjQUFNLFNBQVMsTUFBTSxPQUFPO0FBQzVCLGNBQU0sTUFBTSxNQUFNLFFBQVEsYUFBYTtBQUN2QyxlQUFPLENBQUMsSUFBSSxLQUFLLE1BQU0sTUFBTSxLQUFLLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDM0M7QUFHQSxZQUFNLFVBQVUsUUFBUSxRQUFRLElBQUksQ0FBQyxLQUFLLFFBQVE7QUFDaEQsY0FBTSxNQUFNLFFBQVEsUUFBUSxHQUFHO0FBQy9CLGNBQU0sT0FBTyxLQUFLLE9BQU8sSUFBSSxNQUFNLE1BQU07QUFDekMsY0FBTSxRQUFRLE9BQU8sT0FBUSxNQUFNLE9BQU8sTUFBTztBQUNqRCxjQUFNLE9BQU8sS0FBSyxPQUFPLElBQUksUUFBUSxlQUFlLG9CQUFvQixPQUFPO0FBQy9FLGVBQU8sT0FBTyxNQUFNLFFBQVEsS0FBSyxHQUFHLENBQUMsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUFBLE1BQ25ELENBQUM7QUFFRCxZQUFNLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxVQUFJLFNBQVMsU0FBUyxFQUFHLGNBQWE7QUFHdEMsWUFBTSxZQUFZO0FBQ2xCLFlBQU0sWUFBWSxZQUNkLEtBQUssTUFBTSxVQUFVLEdBQUcsRUFBRSxDQUFDLElBQzNCLEtBQUssTUFBTSxNQUFNLGVBQWUsT0FBTyxVQUFVLEdBQUcsRUFBRSxJQUFJLFNBQVMsU0FBUyxJQUFJLElBQUksRUFBRSxDQUFDO0FBRTNGLFVBQUksTUFBdUI7QUFDM0IsVUFBSSxXQUFXO0FBQ2IsY0FBTTtBQUFBLE1BQ1IsV0FBVyxTQUFTLFNBQVMsR0FBRztBQUM5QixjQUFNO0FBQUEsTUFDUixXQUFXLGFBQWE7QUFDdEIsY0FBTTtBQUFBLE1BQ1IsV0FBVyxlQUFlLG1CQUFtQjtBQUMzQyxjQUFNO0FBQUEsTUFDUjtBQUVBLGdCQUFVLEtBQUs7QUFBQSxRQUNiLElBQUksTUFBTSxpQkFBaUI7QUFBQSxRQUMzQixNQUFNLFNBQVMsWUFBWSxDQUFDO0FBQUEsUUFDNUI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxTQUFTO0FBQUEsUUFDVCxRQUFRO0FBQUEsUUFDUixVQUFVO0FBQUEsUUFDVixVQUFVLFNBQVMsU0FBUyxJQUFJLElBQUk7QUFBQSxRQUNwQztBQUFBLFFBQ0EsTUFBTSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksR0FBTTtBQUFBLE1BQ3pDLENBQUM7QUFBQSxJQUNIO0FBRUEsV0FBTztBQUFBLE1BQ0w7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sV0FBUyxlQUNkLFdBQ0EsV0FDQSxXQUN5RDtBQUN6RCxRQUFJLFlBQVksR0FBSSxRQUFPO0FBQzNCLFVBQU0sVUFBVSxZQUFZLFNBQVM7QUFFckMsZUFBVyxNQUFNLFdBQVc7QUFDMUIsVUFBSSxHQUFHLFdBQVcsR0FBRyxVQUFVLEdBQUcsU0FBUyxTQUFTLEVBQUc7QUFDdkQsaUJBQVcsWUFBWSxRQUFRLFdBQVc7QUFDeEMsWUFBSSxTQUFTLE1BQU0sR0FBRyxNQUFNLEdBQUc7QUFDN0IsaUJBQU8sRUFBRSxVQUFVLFVBQVUsR0FBRztBQUFBLFFBQ2xDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsdUJBQXVCLFdBQXVCLFdBQW1CLFlBQTRCO0FBQzNHLFVBQU0sU0FBUyxVQUFVLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxVQUFVLENBQUMsRUFBRSxPQUFPO0FBQzlELFFBQUksT0FBTyxXQUFXLEVBQUcsUUFBTztBQUNoQyxRQUFJLFVBQVU7QUFDZCxlQUFXLEtBQUssUUFBUTtBQUN0QixZQUFNLE9BQU8sRUFBRSxPQUFPLENBQUMsSUFBSSxFQUFFLE9BQU8sQ0FBQyxJQUFJLEVBQUUsT0FBTyxDQUFDLEtBQUs7QUFDeEQsVUFBSSxNQUFNLFFBQVMsV0FBVTtBQUFBLElBQy9CO0FBQ0EsVUFBTSxrQkFBa0IsWUFBWTtBQUNwQyxVQUFNLGtCQUFrQixLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsSUFBSTtBQUN2RCxXQUFPLEtBQUssTUFBTSxVQUFVLE1BQU0sT0FBTyxPQUFPLG1CQUFtQixlQUFlO0FBQUEsRUFDcEY7OztBQ3JPTyxNQUFNLHNCQUFOLE1BQTBCO0FBQUEsSUFDdkI7QUFBQSxJQUNBO0FBQUEsSUFDQSxRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxNQUFNO0FBQUEsSUFDTixRQUFnQixDQUFDO0FBQUEsSUFDakIsU0FBMEIsQ0FBQztBQUFBLElBQzNCLE9BQU87QUFBQSxJQUVmLFlBQVksUUFBMkI7QUFDckMsV0FBSyxTQUFTO0FBQ2QsWUFBTSxNQUFNLE9BQU8sV0FBVyxJQUFJO0FBQ2xDLFVBQUksQ0FBQyxJQUFLLE9BQU0sSUFBSSxNQUFNLHdCQUF3QjtBQUNsRCxXQUFLLE1BQU07QUFDWCxXQUFLLE9BQU87QUFDWixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRUEsU0FBZTtBQUNiLFdBQUssTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBQ25ELFdBQUssUUFBUSxPQUFPLGNBQWM7QUFDbEMsV0FBSyxTQUFTLE9BQU8sZUFBZTtBQUNwQyxXQUFLLE9BQU8sUUFBUSxLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssR0FBRztBQUNwRCxXQUFLLE9BQU8sU0FBUyxLQUFLLE1BQU0sS0FBSyxTQUFTLEtBQUssR0FBRztBQUN0RCxXQUFLLE9BQU8sTUFBTSxRQUFRLEdBQUcsS0FBSyxLQUFLO0FBQ3ZDLFdBQUssT0FBTyxNQUFNLFNBQVMsR0FBRyxLQUFLLE1BQU07QUFDekMsV0FBSyxJQUFJLGFBQWEsS0FBSyxLQUFLLEdBQUcsR0FBRyxLQUFLLEtBQUssR0FBRyxDQUFDO0FBQUEsSUFDdEQ7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFlBQU0sU0FBUyxDQUFDLDJCQUEyQiw0QkFBNEIseUJBQXlCO0FBQ2hHLFdBQUssUUFBUSxDQUFDO0FBQ2QsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxNQUFNLEtBQUs7QUFBQSxVQUNkLEdBQUcsS0FBSyxPQUFPLElBQUksS0FBSztBQUFBLFVBQ3hCLEdBQUcsS0FBSyxPQUFPLElBQUksS0FBSztBQUFBLFVBQ3hCLEdBQUcsSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ3ZCLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzVCLElBQUksS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ3pCLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzlCLE9BQU8sT0FBTyxJQUFJLE9BQU8sTUFBTTtBQUFBLFFBQ2pDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRUEsV0FBVyxHQUFXLEdBQVcsT0FBZSxRQUFRLElBQUksUUFBMkIsVUFBZ0I7QUFDckcsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxNQUFPLEtBQUssS0FBSyxJQUFJLElBQUssU0FBUyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQ2hFLGNBQU0sTUFBTSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ2pDLGFBQUssT0FBTyxLQUFLO0FBQUEsVUFDZjtBQUFBLFVBQ0E7QUFBQSxVQUNBLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFVBQ3BCLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSSxNQUFNO0FBQUEsVUFDMUIsTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsTUFBTTtBQUFBLFVBQ04sU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDaEM7QUFBQSxVQUNBO0FBQUEsVUFDQSxLQUFLLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFFBQ2pDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRUEsZUFBZSxhQUEyQjtBQUN4QyxXQUFLLFdBQVcsS0FBSyxRQUFRLEtBQUssS0FBSyxTQUFTLE1BQU0sYUFBYSxJQUFJLE1BQU07QUFBQSxJQUMvRTtBQUFBLElBRUEsNEJBQWtDO0FBQ2hDLFlBQU0sVUFBVSxDQUFDLFdBQVcsV0FBVyxXQUFXLFNBQVM7QUFDM0QsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsYUFBSztBQUFBLFVBQ0gsS0FBSyxTQUFTLE9BQU8sSUFBSTtBQUFBLFVBQ3pCLEtBQUssU0FBUztBQUFBLFVBQ2QsUUFBUSxJQUFJLFFBQVEsTUFBTTtBQUFBLFVBQzFCO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRUEsT0FBTyxJQUFrQjtBQUN2QixZQUFNLFNBQVMsS0FBSyxJQUFJLElBQUksR0FBRztBQUMvQixXQUFLLFFBQVE7QUFFYixpQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixVQUFFLEtBQUssRUFBRSxLQUFLLFNBQVMsS0FBSyxJQUFJLEtBQUssT0FBTyxFQUFFLElBQUksSUFBSSxJQUFJLElBQUk7QUFDOUQsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFlBQUksRUFBRSxJQUFJLEtBQUs7QUFDYixZQUFFLElBQUksS0FBSyxTQUFTO0FBQ3BCLFlBQUUsSUFBSSxLQUFLLE9BQU8sSUFBSSxLQUFLO0FBQUEsUUFDN0I7QUFDQSxZQUFJLEVBQUUsSUFBSSxJQUFLLEdBQUUsSUFBSSxLQUFLLFFBQVE7QUFDbEMsWUFBSSxFQUFFLElBQUksS0FBSyxRQUFRLEdBQUksR0FBRSxJQUFJO0FBQUEsTUFDbkM7QUFFQSxlQUFTLElBQUksS0FBSyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNoRCxjQUFNLElBQUksS0FBSyxPQUFPLENBQUM7QUFDdkIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLE1BQU0sTUFBTTtBQUNkLFVBQUUsT0FBTyxTQUFTO0FBQ2xCLFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUztBQUN2QixlQUFLLE9BQU8sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFQSxTQUFlO0FBQ2IsWUFBTSxNQUFNLEtBQUs7QUFDakIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLElBQUksS0FBSztBQUdmLFlBQU0sT0FBTyxJQUFJLHFCQUFxQixJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxDQUFDLElBQUksSUFBSTtBQUNuRyxXQUFLLGFBQWEsR0FBRyxTQUFTO0FBQzlCLFdBQUssYUFBYSxHQUFHLFNBQVM7QUFDOUIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBR3ZCLFlBQU0sV0FBVztBQUNqQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLFVBQVU7QUFDckMsWUFBSSxPQUFPLElBQUksS0FBSyxDQUFDO0FBQ3JCLFlBQUksT0FBTyxJQUFJLEtBQUssQ0FBQztBQUFBLE1BQ3ZCO0FBQ0EsZUFBUyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssVUFBVTtBQUNyQyxZQUFJLE9BQU8sR0FBRyxJQUFJLEdBQUc7QUFDckIsWUFBSSxPQUFPLEdBQUcsSUFBSSxHQUFHO0FBQUEsTUFDdkI7QUFDQSxVQUFJLE9BQU87QUFHWCxVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFlBQU0sU0FBUyxLQUFLLElBQUksSUFBSSxJQUFJLElBQUk7QUFDcEMsVUFBSSxVQUFVO0FBQ2QsZUFBUyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssSUFBSTtBQUMvQixjQUFNLEtBQUssS0FBSyxJQUFJLElBQUksUUFBUSxLQUFLLE9BQU8sR0FBRyxJQUFJO0FBQ25ELFlBQUksTUFBTSxFQUFHLEtBQUksT0FBTyxTQUFTLElBQUksQ0FBQztBQUFBLFlBQ2pDLEtBQUksT0FBTyxTQUFTLElBQUksQ0FBQztBQUFBLE1BQ2hDO0FBQ0EsVUFBSSxPQUFPO0FBQ1gsVUFBSSxVQUFVO0FBQ2QsZUFBUyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssSUFBSTtBQUMvQixjQUFNLEtBQUssS0FBSyxJQUFJLElBQUksUUFBUSxLQUFLLE9BQU8sTUFBTSxLQUFLLEVBQUUsSUFBSTtBQUM3RCxZQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sU0FBUyxJQUFJLENBQUM7QUFBQSxZQUNqQyxLQUFJLE9BQU8sU0FBUyxJQUFJLENBQUM7QUFBQSxNQUNoQztBQUNBLFVBQUksT0FBTztBQUNYLFVBQUksUUFBUTtBQUdaLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLFlBQUksS0FBSztBQUNULFlBQUksY0FBYyxFQUFFO0FBQ3BCLFlBQUksWUFBWSxFQUFFO0FBQ2xCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3JDLFlBQUksS0FBSztBQUNULFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxpQkFBVyxLQUFLLEtBQUssUUFBUTtBQUMzQixjQUFNLFFBQVEsSUFBSSxFQUFFLE9BQU8sRUFBRTtBQUM3QixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWMsS0FBSyxJQUFJLEdBQUcsS0FBSztBQUNuQyxZQUFJLFVBQVUsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUN0QixZQUFJLE9BQU8sRUFBRSxHQUFHO0FBQ2hCLFlBQUksWUFBWSxFQUFFO0FBQ2xCLFlBQUksRUFBRSxVQUFVLFFBQVE7QUFDdEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxRQUFRLEdBQUcsR0FBRyxFQUFFLE9BQU8sS0FBSyxFQUFFLE9BQU8sTUFBTSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDaEUsY0FBSSxLQUFLO0FBQUEsUUFDWCxPQUFPO0FBQ0wsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLEdBQUcsR0FBRyxFQUFFLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNwQyxjQUFJLEtBQUs7QUFBQSxRQUNYO0FBQ0EsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUM3TU8sV0FBUyxvQkFDZCxXQUNBLFNBQ0EsU0FDQSxhQUNBLGFBQ007QUFDTixVQUFNLFFBQVE7QUFDZCxVQUFNLE9BQU87QUFDYixVQUFNLE9BQU87QUFDYixVQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssT0FBTyxPQUFPLEtBQUssSUFBSSxHQUFHLFFBQVEsU0FBUyxDQUFDLElBQUksS0FBSztBQUNoRixVQUFNLE9BQU87QUFDYixVQUFNLE9BQU87QUFFYixVQUFNLFFBQWtCLENBQUM7QUFDekIsVUFBTTtBQUFBLE1BQ0osZ0NBQWdDLElBQUksYUFBYSxJQUFJLGtCQUFrQixJQUFJLElBQUksSUFBSTtBQUFBLElBQ3JGO0FBR0EsYUFBUyxJQUFJLEdBQUcsSUFBSSxRQUFRLFFBQVEsS0FBSztBQUN2QyxZQUFNLE9BQU8sUUFBUSxDQUFDO0FBQ3RCLFlBQU0sSUFBSSxPQUFPLElBQUk7QUFFckIsVUFBSSxJQUFJLEdBQUc7QUFDVCxjQUFNLFFBQVEsUUFBUSxJQUFJLEtBQUs7QUFDL0IsY0FBTSxTQUFTLEtBQUssZUFDaEIsWUFDQSxLQUFLLGNBQ0gsWUFDQTtBQUNOLGNBQU07QUFBQSxVQUNKLGFBQWEsS0FBSyxTQUFTLElBQUksU0FBUyxDQUFDLFNBQVMsSUFBSSxhQUFhLE1BQU07QUFBQSxRQUMzRTtBQUFBLE1BQ0Y7QUFHQSxZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXO0FBQzFDLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQU0sTUFBTSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQy9CLGNBQU0sS0FBSyxJQUFJLEtBQUssSUFBSTtBQUN4QixjQUFNLEtBQUssT0FBTyxPQUFPLE1BQU0sTUFBTSxJQUFJLElBQUk7QUFDN0MsY0FBTTtBQUFBLFVBQ0osY0FBYyxDQUFDLElBQUksSUFBSSxNQUFNLElBQUksQ0FBQyxJQUFJLE9BQU8sTUFBTSxDQUFDLElBQUksRUFBRSxJQUFJLEVBQUU7QUFBQSxRQUNsRTtBQUNBLGNBQU0sS0FBSyxlQUFlLEVBQUUsU0FBUyxFQUFFLDZDQUE2QztBQUFBLE1BQ3RGO0FBQUEsSUFDRjtBQUdBLGFBQVMsSUFBSSxHQUFHLElBQUksUUFBUSxRQUFRLEtBQUs7QUFDdkMsWUFBTSxPQUFPLFFBQVEsQ0FBQztBQUN0QixZQUFNLElBQUksT0FBTyxJQUFJO0FBQ3JCLFlBQU0sV0FBVyxnQkFBZ0IsS0FBSyxjQUFlLGdCQUFnQixRQUFRLE1BQU0sUUFBUSxTQUFTO0FBQ3BHLFlBQU0sT0FBTyxLQUFLLGNBQ2QsWUFDQSxLQUFLLGVBQ0gsWUFDQSxLQUFLLGNBQ0gsWUFDQTtBQUVSLFlBQU0sT0FBTyxXQUNULGVBQWUsQ0FBQyxTQUFTLElBQUksZ0NBQWdDLFFBQVEsV0FBVyxpREFDaEY7QUFFSixZQUFNLFFBQVEsS0FBSyxjQUNmLG9CQUFvQixDQUFDLElBQUksT0FBTyxFQUFFLElBQUksSUFBSSxFQUFFLElBQUksSUFBSSxJQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsSUFBSSxJQUFJLEVBQUUsSUFBSSxJQUFJLFdBQVcsSUFBSSw2Q0FDdkcsZUFBZSxDQUFDLFNBQVMsSUFBSSxtQkFBbUIsSUFBSTtBQUV4RCxZQUFNLFFBQVEsS0FBSyxjQUNmLFlBQVksQ0FBQyxRQUFRLE9BQU8sRUFBRSx3RUFDOUIsS0FBSyxhQUNILGVBQWUsSUFBSSxDQUFDLFNBQVMsT0FBTyxDQUFDLGtFQUNyQztBQUVOLFlBQU07QUFBQSxRQUNKLGtDQUFrQyxLQUFLLFVBQVUsOEJBQy9DLE9BQ0EsUUFDQSxRQUNBLFlBQVksQ0FBQyxRQUFRLE9BQU8sR0FBRyw2R0FBNkcsS0FBSyxVQUFVLG1CQUMvSSxDQUFDLFFBQVEsT0FBTyxFQUFFLDBGQUEwRixLQUFLLFNBQVM7QUFBQSxNQUUxSTtBQUFBLElBQ0Y7QUFFQSxVQUFNLEtBQUssUUFBUTtBQUNuQixjQUFVLFlBQVksTUFBTSxLQUFLLEVBQUU7QUFHbkMsY0FBVSxhQUFhLFVBQVU7QUFFakMsY0FBVSxpQkFBOEIsWUFBWSxFQUFFLFFBQVEsQ0FBQyxPQUFPO0FBQ3BFLFNBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNqQyxjQUFNLE1BQU0sT0FBTyxHQUFHLFFBQVEsR0FBRztBQUNqQyxZQUFJLE9BQU8sU0FBUyxHQUFHLEVBQUcsYUFBWSxHQUFHO0FBQUEsTUFDM0MsQ0FBQztBQUFBLElBQ0gsQ0FBQztBQUFBLEVBQ0g7OztBQ3hHQSxXQUFTLEtBQUssR0FBVyxHQUFXLEdBQW1CO0FBQ3JELFdBQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDO0FBQUEsRUFDakQ7QUFFQSxXQUFTLFVBQVUsTUFBYyxNQUFjLEdBQW1CO0FBQ2hFLFVBQU0sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUM7QUFDcEMsVUFBTSxJQUFJLFNBQVMsS0FBSyxNQUFNLENBQUMsR0FBRyxFQUFFO0FBQ3BDLFVBQU0sSUFBSSxTQUFTLEtBQUssTUFBTSxDQUFDLEdBQUcsRUFBRTtBQUNwQyxVQUFNLEtBQU0sS0FBSyxLQUFNO0FBQ3ZCLFVBQU0sS0FBTSxLQUFLLElBQUs7QUFDdEIsVUFBTSxLQUFLLElBQUk7QUFDZixVQUFNLEtBQU0sS0FBSyxLQUFNO0FBQ3ZCLFVBQU0sS0FBTSxLQUFLLElBQUs7QUFDdEIsVUFBTSxLQUFLLElBQUk7QUFDZixVQUFNLElBQUksS0FBSyxNQUFNLE1BQU0sS0FBSyxNQUFNLENBQUM7QUFDdkMsVUFBTSxJQUFJLEtBQUssTUFBTSxNQUFNLEtBQUssTUFBTSxDQUFDO0FBQ3ZDLFVBQU0sS0FBSyxLQUFLLE1BQU0sTUFBTSxLQUFLLE1BQU0sQ0FBQztBQUN4QyxXQUFPLE9BQU8sQ0FBQyxLQUFLLENBQUMsS0FBSyxFQUFFO0FBQUEsRUFDOUI7QUFNTyxXQUFTLG1CQUNkLEtBQ0EsR0FDQSxHQUNBLFdBQ0EsVUFDQSxPQUFPLEdBQ0Q7QUFDTixRQUFJLEtBQUs7QUFDVCxRQUFJLFVBQVUsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd4QixVQUFNLEtBQUssSUFBSTtBQUNmLFVBQU0sS0FBSyxJQUFJO0FBQ2YsVUFBTSxTQUFTLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSTtBQUVoQyxRQUFJLEtBQUs7QUFDVCxRQUFJLFVBQVU7QUFDZCxRQUFJLElBQUksSUFBSSxJQUFJLFFBQVEsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN0QyxRQUFJLFlBQVksU0FBUyxVQUFVLFlBQVk7QUFDL0MsUUFBSSxLQUFLO0FBQ1QsUUFBSSxjQUFjLFNBQVMsVUFBVSw2QkFBNkI7QUFDbEUsUUFBSSxZQUFZO0FBQ2hCLFFBQUksWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLFFBQUksT0FBTztBQUNYLFFBQUksWUFBWSxDQUFDLENBQUM7QUFHbEIsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixhQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixZQUFNLE1BQU8sSUFBSSxLQUFLLEtBQU07QUFDNUIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssS0FBSyxJQUFJLEdBQUcsS0FBSyxTQUFTLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxLQUFLLFNBQVMsRUFBRTtBQUMvRSxVQUFJLE9BQU8sS0FBSyxLQUFLLElBQUksR0FBRyxLQUFLLFNBQVMsSUFBSSxLQUFLLEtBQUssSUFBSSxHQUFHLEtBQUssU0FBUyxFQUFFO0FBQy9FLFVBQUksT0FBTztBQUFBLElBQ2I7QUFDQSxRQUFJLFFBQVE7QUFFWixRQUFJLFNBQVMsU0FBUztBQUNwQixVQUFJLGNBQWM7QUFBQSxJQUNwQjtBQUVBLFFBQUksY0FBYyxRQUFRO0FBQ3hCLGVBQVMsS0FBSyxJQUFJLElBQUksUUFBUSxVQUFVLElBQUk7QUFBQSxJQUM5QyxXQUFXLGNBQWMsT0FBTztBQUM5QixjQUFRLEtBQUssSUFBSSxJQUFJLFFBQVEsVUFBVSxJQUFJO0FBQUEsSUFDN0MsT0FBTztBQUNMLG1CQUFhLEtBQUssSUFBSSxJQUFJLFFBQVEsVUFBVSxJQUFJO0FBQUEsSUFDbEQ7QUFHQSxRQUFJLFNBQVMsU0FBUztBQUNwQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sS0FBSyxTQUFTLE1BQU0sS0FBSyxTQUFTLElBQUk7QUFDakQsVUFBSSxPQUFPLEtBQUssU0FBUyxNQUFNLEtBQUssU0FBUyxJQUFJO0FBQ2pELFVBQUksT0FBTyxLQUFLLFNBQVMsTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUNqRCxVQUFJLE9BQU8sS0FBSyxTQUFTLE1BQU0sS0FBSyxTQUFTLElBQUk7QUFDakQsVUFBSSxPQUFPO0FBQUEsSUFDYjtBQUVBLFFBQUksUUFBUTtBQUFBLEVBQ2Q7QUFFQSxXQUFTLFNBQ1AsS0FDQSxJQUNBLElBQ0EsR0FDQSxJQUNBLE1BQ007QUFDTixVQUFNLFFBQVEsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUM3QixVQUFNLE1BQU0sR0FBRyxPQUFPLENBQUMsSUFBSTtBQUMzQixVQUFNLFFBQVEsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUU3QixVQUFNLGFBQWEsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUNsQyxVQUFNLFdBQVcsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUNoQyxVQUFNLFdBQVcsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUVoQyxVQUFNLE1BQU07QUFDWixVQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sTUFBTSxHQUFHLElBQUksSUFBSTtBQUU5QyxRQUFJLEtBQUs7QUFDVCxRQUFJLFVBQVUsSUFBSSxLQUFLLElBQUksSUFBSTtBQUMvQixRQUFJLE9BQU8sYUFBYSxPQUFPLE9BQU8sSUFBSTtBQUcxQyxVQUFNLFNBQVMsSUFBSTtBQUNuQixVQUFNLFNBQVMsS0FBSyxLQUFLLEdBQUcsR0FBRztBQUMvQixRQUFJLFlBQVksVUFBVSxXQUFXLFdBQVcsR0FBRztBQUNuRCxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksVUFBVSxDQUFDLFNBQVMsS0FBSyxJQUFJLE1BQU0sUUFBUSxRQUFRLENBQUM7QUFDeEQsUUFBSSxLQUFLO0FBQ1QsUUFBSSxPQUFPO0FBR1gsUUFBSSxZQUFZO0FBQ2QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sQ0FBQyxRQUFRLElBQUksSUFBSTtBQUM1QixVQUFJLE9BQU8sR0FBRyxJQUFJLElBQUk7QUFDdEIsVUFBSSxPQUFPLFFBQVEsSUFBSSxJQUFJO0FBQzNCLFVBQUksT0FBTztBQUFBLElBQ2I7QUFHQSxVQUFNLE9BQU8sS0FBSyxJQUFJLE1BQU0sSUFBSSxNQUFNLEdBQUcsS0FBSyxhQUFhLE9BQU87QUFDbEUsVUFBTSxPQUFPLEtBQUssSUFBSSxNQUFNLElBQUksTUFBTSxNQUFNLE9BQU8sUUFBUSxJQUFJO0FBQy9ELFVBQU0sT0FBTyxDQUFDLE9BQU87QUFDckIsVUFBTSxPQUFPLE9BQU87QUFHcEIsVUFBTSxZQUFZLFVBQVUsV0FBVyxXQUFXLEdBQUc7QUFDckQsVUFBTSxZQUFZLFVBQVUsV0FBVyxXQUFXLEdBQUc7QUFDckQsVUFBTSxXQUFXLENBQUMsS0FBYSxRQUFnQixhQUFxQjtBQUNsRSxVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sR0FBRyxPQUFPLENBQUM7QUFDdEIsVUFBSTtBQUFBLFFBQ0YsT0FBTyxPQUFPLE9BQU8sU0FBUyxJQUFJO0FBQUEsUUFDbEMsS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUFBLFFBQ3JCLE9BQU8sT0FBTyxNQUFNLFNBQVMsSUFBSTtBQUFBLFFBQ2pDLEtBQUssTUFBTSxNQUFNLE9BQU8sUUFBUTtBQUFBLE1BQ2xDO0FBQ0EsVUFBSTtBQUFBLFFBQ0YsT0FBTyxPQUFPO0FBQUEsUUFDZCxLQUFLLE1BQU0sTUFBTSxJQUFJO0FBQUEsUUFDckI7QUFBQSxRQUNBLE9BQU87QUFBQSxNQUNUO0FBQ0EsVUFBSSxVQUFVO0FBQ2QsVUFBSSxZQUFZLFNBQVMsTUFBTSxZQUFZO0FBQzNDLFVBQUksS0FBSztBQUNULFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQUEsSUFDYjtBQUVBLGFBQVMsSUFBSSxNQUFNLElBQUk7QUFDdkIsYUFBUyxHQUFHLE1BQU0sSUFBSTtBQUd0QixVQUFNLFlBQVksS0FBSyxNQUFNLEtBQUssR0FBRyxHQUFHLEtBQUssQ0FBQztBQUM5QyxRQUFJLGNBQWMsVUFBVSxXQUFXLFdBQVcsS0FBSztBQUN2RCxRQUFJLFlBQVk7QUFDaEIsYUFBUyxJQUFJLEdBQUcsSUFBSSxXQUFXLEtBQUs7QUFDbEMsWUFBTSxJQUFJLGNBQWMsSUFBSSxJQUFLLEtBQUssWUFBWSxLQUFNLElBQUk7QUFDNUQsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksT0FBTyxNQUFNLE9BQU8sQ0FBQztBQUNwQyxVQUFJO0FBQUEsUUFDRixJQUFJLE9BQU8sT0FBTyxLQUFLLElBQUksT0FBTyxNQUFNLENBQUMsSUFBSTtBQUFBLFFBQzdDLE9BQU8sSUFBSTtBQUFBLFFBQ1gsSUFBSSxPQUFPO0FBQUEsUUFDWCxPQUFPLElBQUksS0FBSyxNQUFNLE1BQU0sS0FBSztBQUFBLE1BQ25DO0FBQ0EsVUFBSSxPQUFPO0FBQUEsSUFDYjtBQUdBLFFBQUksVUFBVTtBQUNkLFFBQUksUUFBUSxJQUFJLE9BQU8sUUFBUSxLQUFLLE9BQU8sTUFBTSxPQUFPLEtBQUssR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzlFLFFBQUksWUFBWSxVQUFVLFdBQVcsV0FBVyxLQUFLO0FBQ3JELFFBQUksS0FBSztBQUNULFFBQUksY0FBYztBQUNsQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxPQUFPO0FBR1gsVUFBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLEdBQUcsR0FBRyxRQUFRLE9BQU8sTUFBTSxJQUFJLENBQUMsQ0FBQztBQUMxRSxVQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEtBQUssR0FBRyxJQUFJLE1BQU0sTUFBTSxRQUFRLEdBQUcsQ0FBQyxDQUFDO0FBQ3pFLFVBQU0sYUFBYSxVQUFVLFdBQVcsV0FBVyxLQUFLO0FBQ3hELFVBQU0sV0FBVyxVQUFVLFdBQVcsV0FBVyxLQUFLO0FBRXRELGFBQVMsTUFBTSxHQUFHLE1BQU0sTUFBTSxPQUFPO0FBQ25DLFlBQU0sS0FBSyxNQUFNLE9BQU87QUFDeEIsWUFBTSxJQUFJLEtBQUssT0FBTyxHQUFHLE9BQU8sR0FBRyxDQUFDO0FBRXBDLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxLQUFLLEVBQUU7QUFDbEMsWUFBTSxXQUFXLE9BQU8sUUFBUSxPQUFPLE9BQU87QUFDOUMsWUFBTSxVQUFVLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxRQUFRLE9BQU8sT0FBTyxNQUFNLENBQUM7QUFFcEUsZUFBUyxNQUFNLEdBQUcsTUFBTSxTQUFTLE9BQU87QUFDdEMsY0FBTSxJQUFJLFlBQVksSUFBSSxJQUFLLE9BQU8sVUFBVSxLQUFNLElBQUk7QUFDMUQsY0FBTSxJQUFJLElBQUksV0FBVztBQUN6QixjQUFNLEtBQUssS0FBSyxLQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsSUFBSSxJQUFLLE1BQU0sS0FBSyxLQUFLLFdBQVcsT0FBTztBQUNwRixjQUFNLEtBQU0sT0FBTyxPQUFRLEtBQUssTUFBTSxNQUFNLEtBQUssS0FBSyxXQUFXLE9BQU87QUFFeEUsWUFBSSxhQUFhLE1BQU0sT0FBTyxNQUFNLElBQUksV0FBVztBQUNuRCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBRWhCLFlBQUksUUFBUSxNQUFNO0FBRWhCLGNBQUksVUFBVTtBQUNkLGNBQUksT0FBTyxHQUFHLElBQUksS0FBSyxJQUFJO0FBQzNCLGNBQUksT0FBTyxJQUFJLEtBQUssTUFBTSxJQUFJLEtBQUssSUFBSTtBQUN2QyxjQUFJLE9BQU8sSUFBSSxLQUFLLE1BQU0sSUFBSSxLQUFLLElBQUk7QUFDdkMsY0FBSSxVQUFVO0FBQ2QsY0FBSSxLQUFLO0FBQ1QsY0FBSSxPQUFPO0FBQUEsUUFDYixPQUFPO0FBRUwsY0FBSSxVQUFVO0FBQ2QsY0FBSSxVQUFVLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxNQUFNLElBQUksS0FBSyxNQUFNLEtBQUssSUFBSSxJQUFJLEVBQUUsSUFBSSxJQUFJO0FBQ2pGLGNBQUksS0FBSztBQUNULGNBQUksT0FBTztBQUdYLGNBQUksUUFBUSxNQUFNO0FBQ2hCLGdCQUFJLFlBQVk7QUFDaEIsZ0JBQUksVUFBVTtBQUNkLGdCQUFJLFFBQVEsSUFBSSxLQUFLLE1BQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxNQUFNLEtBQUssTUFBTSxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDcEYsZ0JBQUksS0FBSztBQUFBLFVBQ1g7QUFBQSxRQUNGO0FBR0EsWUFBSSxhQUFhLE1BQU0sT0FBTyxNQUFNLEdBQUc7QUFDckMsY0FBSSxjQUFjO0FBQ2xCLGNBQUksWUFBWTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLE9BQU8sSUFBSSxLQUFLLE1BQU0sSUFBSSxLQUFLLElBQUk7QUFDdkMsY0FBSSxPQUFPLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxHQUFHO0FBQ3JDLGNBQUksT0FBTztBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUdBLGFBQVMsSUFBSSxNQUFNLElBQUk7QUFDdkIsYUFBUyxHQUFHLE1BQU0sSUFBSTtBQUd0QixRQUFJLFVBQVU7QUFDWixVQUFJLFlBQVk7QUFDaEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxNQUFNLElBQUksS0FBSyxPQUFPO0FBQzVCLGNBQU0sS0FBSyxPQUFPLEtBQU0sT0FBTyxLQUFLLElBQUksS0FBSztBQUM3QyxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNuQyxZQUFJLEtBQUs7QUFBQSxNQUNYO0FBRUEsVUFBSSxZQUFZO0FBQ2hCLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sTUFBTSxPQUFPLE1BQU0sSUFBSTtBQUM3QixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxPQUFPLE9BQU8sT0FBTyxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUcsSUFBSSxJQUFJLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNoRyxZQUFJLEtBQUs7QUFBQSxNQUNYO0FBQUEsSUFDRjtBQUVBLFFBQUksUUFBUTtBQUFBLEVBQ2Q7QUFFQSxXQUFTLFFBQ1AsS0FDQSxJQUNBLElBQ0EsR0FDQSxJQUNBLE1BQ007QUFDTixVQUFNLE9BQU8sR0FBRyxPQUFPLENBQUMsSUFBSTtBQUM1QixVQUFNLFNBQVMsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUM5QixVQUFNLE9BQU8sR0FBRyxPQUFPLENBQUMsSUFBSTtBQUU1QixVQUFNLFNBQVMsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUM5QixVQUFNLFVBQVUsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUMvQixVQUFNLFVBQVUsR0FBRyxPQUFPLENBQUMsSUFBSTtBQUUvQixVQUFNLE1BQU07QUFDWixVQUFNLFdBQVcsVUFBVSxXQUFXLFdBQVcsT0FBTyxNQUFNLE9BQU8sR0FBRztBQUN4RSxVQUFNLFdBQVcsVUFBVSxXQUFXLFdBQVcsT0FBTyxPQUFPLFNBQVMsSUFBSTtBQUM1RSxVQUFNLFlBQVksVUFBVSxXQUFXLFdBQVcsT0FBTyxPQUFPLFNBQVMsSUFBSTtBQUU3RSxRQUFJLEtBQUs7QUFDVCxVQUFNLFVBQVUsVUFBVSxLQUFLLElBQUksT0FBTyxFQUFFLElBQUksTUFBTTtBQUN0RCxRQUFJLFVBQVUsS0FBSyxTQUFTLEtBQUssSUFBSSxJQUFJO0FBR3pDLFVBQU0sTUFBTSxLQUFLLElBQUksUUFBUSxVQUFVLEtBQUssT0FBTyxHQUFHLElBQUksSUFBSSxLQUFLLE1BQU0sTUFBTSxJQUFJO0FBQ25GLFFBQUksS0FBSztBQUNULFFBQUksVUFBVSxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQ2hDLFFBQUksT0FBTyxLQUFLLE1BQU0sT0FBTyxTQUFTLE9BQU8sT0FBTyxJQUFJLElBQUksR0FBRztBQUMvRCxRQUFJLFVBQVU7QUFDZCxRQUFJLE9BQU8sR0FBRyxDQUFDO0FBQ2YsVUFBTSxRQUFRLEtBQUssR0FBRyxJQUFJLE1BQU07QUFDaEMsUUFBSSxpQkFBaUIsSUFBSSxNQUFNLENBQUMsSUFBSSxLQUFLLE1BQU0sTUFBTSxNQUFNLEdBQUcsSUFBSSxNQUFNLENBQUMsSUFBSSxLQUFLLE1BQU0sTUFBTSxNQUFNLENBQUM7QUFDckcsUUFBSSxpQkFBaUIsSUFBSSxNQUFNLENBQUMsSUFBSSxLQUFLLEtBQUssTUFBTSxNQUFNLEdBQUcsR0FBRyxRQUFRLElBQUk7QUFDNUUsUUFBSSxVQUFVO0FBQ2QsUUFBSSxZQUFZLFNBQVMsTUFBTSxZQUFZO0FBQzNDLFFBQUksS0FBSztBQUNULFFBQUksY0FBYztBQUNsQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxPQUFPO0FBQ1gsUUFBSSxRQUFRO0FBR1osVUFBTSxTQUFTLElBQUksS0FBSyxNQUFNLE1BQU0sTUFBTTtBQUMxQyxVQUFNLFNBQVMsSUFBSSxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQ3pDLFFBQUksVUFBVTtBQUNkLFFBQUksUUFBUSxJQUFJLE1BQU0sSUFBSSxNQUFNLFFBQVEsUUFBUSxPQUFPLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDckUsUUFBSSxZQUFZO0FBQ2hCLFFBQUksS0FBSztBQUNULFFBQUksY0FBYztBQUNsQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxPQUFPO0FBR1gsUUFBSSxTQUFTLFFBQVEsT0FBTyxNQUFNO0FBQ2hDLFVBQUksVUFBVTtBQUNkLFVBQUksUUFBUSxDQUFDLElBQUksTUFBTSxJQUFJLE1BQU0sSUFBSSxLQUFLLE1BQU0sTUFBTSxNQUFNLEdBQUcsSUFBSSxLQUFLLE1BQU0sTUFBTSxNQUFNLEdBQUcsTUFBTSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2pILFVBQUksWUFBWTtBQUNoQixVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUFBLElBQ2I7QUFHQSxRQUFJLE9BQU8sUUFBUSxPQUFPLE1BQU07QUFDOUIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxRQUFRLElBQUksTUFBTSxJQUFJLE1BQU0sSUFBSSxNQUFNLElBQUksTUFBTSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdkUsVUFBSSxZQUFZO0FBQ2hCLFVBQUksS0FBSztBQUFBLElBQ1g7QUFHQSxVQUFNLFlBQVksVUFBVSxLQUFLLElBQUksT0FBTyxFQUFFLElBQUksSUFBSTtBQUN0RCxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksWUFBWTtBQUNoQixVQUFNLGVBQWUsQ0FBQyxDQUFDLElBQUksT0FBTyxZQUFZLEtBQUssQ0FBQyxJQUFJLE9BQU8sWUFBWSxLQUFLLElBQUksT0FBTyxZQUFZLEtBQUssSUFBSSxPQUFPLFlBQVksR0FBRztBQUN0SSxhQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixZQUFNLEtBQUssYUFBYSxDQUFDO0FBQ3pCLFlBQU0sS0FBSyxLQUFLLEdBQUcsR0FBRyxNQUFNO0FBQzVCLFVBQUksVUFBVTtBQUNkLFVBQUksVUFBVSxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sSUFBSSxJQUFJLE1BQU0sQ0FBQztBQUN0RCxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU87QUFBQSxJQUNiO0FBR0EsVUFBTSxLQUFLLENBQUMsSUFBSTtBQUNoQixVQUFNLEtBQUssQ0FBQyxJQUFJLFFBQVEsU0FBUyxJQUFJLE9BQU87QUFHNUMsVUFBTSxVQUFVLENBQUMsU0FBaUI7QUFDaEMsVUFBSSxLQUFLO0FBQ1QsVUFBSSxVQUFVLEtBQUssT0FBTyxJQUFJLE1BQU0sS0FBSyxJQUFJLElBQUk7QUFDakQsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLE1BQU07QUFFZixjQUFNLE9BQU8sS0FBSyxHQUFHLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFDN0MsWUFBSSxPQUFPLElBQUk7QUFDZixZQUFJLE9BQU8sQ0FBQyxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQzlCLFlBQUksT0FBTyxPQUFPLElBQUksTUFBTSxDQUFDLElBQUksSUFBSTtBQUNyQyxZQUFJLE9BQU8sSUFBSSxLQUFLLElBQUksSUFBSTtBQUM1QixZQUFJLFVBQVU7QUFBQSxNQUNoQixPQUFPO0FBRUwsY0FBTSxRQUFRLE9BQU8sUUFBUTtBQUM3QixZQUFJLE9BQU8sR0FBRyxDQUFDO0FBQ2YsWUFBSTtBQUFBLFVBQ0YsT0FBTyxJQUFJLEtBQUssTUFBTSxNQUFNLElBQUk7QUFBQSxVQUNoQyxDQUFDLElBQUksS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUFBLFVBQzFCLE9BQU8sSUFBSSxLQUFLLE1BQU0sTUFBTSxJQUFJO0FBQUEsVUFDaEMsSUFBSSxLQUFLLE1BQU0sTUFBTSxJQUFJO0FBQUEsUUFDM0I7QUFDQSxZQUFJLGlCQUFpQixPQUFPLElBQUksTUFBTSxJQUFJLEtBQUssTUFBTSxNQUFNLElBQUksR0FBRyxDQUFDLE9BQU8sSUFBSSxNQUFNLElBQUksSUFBSTtBQUM1RixZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUNBLFVBQUksWUFBWTtBQUNoQixVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUNYLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFFQSxZQUFRLEVBQUU7QUFDVixZQUFRLENBQUM7QUFHVCxVQUFNLFNBQVMsSUFBSSxLQUFLLE1BQU0sTUFBTSxJQUFJO0FBQ3hDLFVBQU0sU0FBUyxJQUFJLEtBQUssTUFBTSxNQUFNLElBQUk7QUFDeEMsUUFBSSxVQUFVO0FBQ2QsUUFBSSxRQUFRLElBQUksSUFBSSxRQUFRLFFBQVEsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3JELFFBQUksWUFBWTtBQUNoQixRQUFJLEtBQUs7QUFDVCxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksT0FBTztBQUdYLFFBQUksT0FBTyxNQUFNO0FBQ2YsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksS0FBSyxTQUFTLElBQUk7QUFDakMsVUFBSSxPQUFPLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxJQUFJO0FBQ3ZDLFVBQUksT0FBTyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksSUFBSTtBQUN2QyxVQUFJLFVBQVU7QUFDZCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBQUEsSUFDWDtBQUdBLFVBQU0sWUFBWSxJQUFJLEtBQUssTUFBTSxNQUFNLElBQUk7QUFDM0MsUUFBSSxVQUFVO0FBQ2QsUUFBSSxRQUFRLEtBQUssWUFBWSxNQUFNLEtBQUssSUFBSSxNQUFNLFlBQVksTUFBTSxJQUFJLE1BQU0sR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQy9GLFFBQUksWUFBWTtBQUNoQixRQUFJLEtBQUs7QUFDVCxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksT0FBTztBQUdYLFFBQUksVUFBVTtBQUNkLFFBQUksUUFBUSxLQUFLLFlBQVksTUFBTSxLQUFLLElBQUksTUFBTSxJQUFJLE1BQU0sSUFBSSxPQUFPLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN4RixRQUFJLFlBQVk7QUFDaEIsUUFBSSxLQUFLO0FBR1QsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixRQUFJLFVBQVU7QUFDZCxRQUFJLE9BQU8sS0FBSyxZQUFZLEtBQUssS0FBSyxJQUFJLElBQUk7QUFDOUMsUUFBSSxPQUFPLEtBQUs7QUFDZCxVQUFJLGlCQUFpQixLQUFLLFlBQVksTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLFlBQVksTUFBTSxLQUFLLElBQUksSUFBSTtBQUFBLElBQ2hHLE9BQU87QUFDTCxVQUFJLE9BQU8sS0FBSyxZQUFZLEtBQUssS0FBSyxJQUFJLElBQUk7QUFBQSxJQUNoRDtBQUNBLFFBQUksT0FBTztBQUdYLFVBQU0sS0FBSyxLQUFLLElBQUk7QUFDcEIsVUFBTSxLQUFLLEtBQUssSUFBSTtBQUNwQixRQUFJLFFBQVE7QUFDVixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxJQUFJLElBQUksSUFBSSxPQUFPLE9BQU8sS0FBSyxJQUFJLE9BQU8sS0FBSyxFQUFFO0FBQ3pELFVBQUksT0FBTztBQUVYLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU87QUFDWCxZQUFNLFNBQVUsT0FBTyxLQUFNO0FBQzdCLFVBQUksU0FBUyxPQUFPLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxPQUFPLFNBQVMsR0FBRztBQUFBLElBQ2pFLE9BQU87QUFDTCxVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsSUFBSSxJQUFJLElBQUksS0FBSyxNQUFNLE9BQU8sSUFBSSxHQUFHLElBQUksS0FBSyxPQUFPLE9BQU8sSUFBSSxHQUFHLEtBQUssT0FBTyxHQUFHLElBQUksR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ25ILFVBQUksWUFBWSxVQUFVLFdBQVcsV0FBVyxJQUFJO0FBQ3BELFVBQUksS0FBSztBQUNULFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBRVgsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxLQUFLLEtBQUssS0FBSyxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUMvQyxVQUFJLEtBQUs7QUFBQSxJQUNYO0FBR0EsUUFBSSxTQUFTO0FBQ1gsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLEtBQUssQ0FBQyxJQUFJLE9BQU8sSUFBSTtBQUMzQixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxNQUFNLEVBQUU7QUFDdkIsWUFBSSxPQUFPLElBQUksTUFBTSxFQUFFO0FBQ3ZCLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBQ0EsUUFBSSxTQUFTO0FBQ1gsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksR0FBRyxDQUFDLElBQUksTUFBTSxJQUFJLE1BQU0sT0FBTyxHQUFHLE9BQU8sSUFBSSxLQUFLLEtBQUssSUFBSTtBQUNuRSxVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVksQ0FBQyxDQUFDO0FBQUEsSUFDcEI7QUFFQSxRQUFJLFFBQVE7QUFBQSxFQUNkO0FBRUEsV0FBUyxhQUNQLEtBQ0EsSUFDQSxJQUNBLEdBQ0EsSUFDQSxNQUNNO0FBQ04sVUFBTSxPQUFPLEdBQUcsT0FBTyxDQUFDLElBQUk7QUFDNUIsVUFBTSxPQUFPLEdBQUcsT0FBTyxDQUFDLElBQUk7QUFDNUIsVUFBTSxPQUFPLEdBQUcsT0FBTyxDQUFDLElBQUk7QUFFNUIsVUFBTSxjQUFjLEdBQUcsT0FBTyxDQUFDLElBQUk7QUFDbkMsVUFBTSxjQUFjLEdBQUcsT0FBTyxDQUFDLElBQUk7QUFDbkMsVUFBTSxZQUFZLEdBQUcsT0FBTyxDQUFDLElBQUk7QUFFakMsVUFBTSxNQUFNO0FBQ1osVUFBTSxPQUFPLEtBQUssSUFBSSxPQUFPLE1BQU0sR0FBRyxJQUFJLElBQUk7QUFFOUMsUUFBSSxLQUFLO0FBQ1QsUUFBSSxVQUFVLElBQUksS0FBSyxJQUFJLElBQUk7QUFDL0IsUUFBSSxPQUFPLElBQUk7QUFHZixVQUFNLFNBQVMsS0FBSyxHQUFHLElBQUksS0FBSyxJQUFJLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDckQsVUFBTSxTQUFTLElBQUksS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUN4QyxRQUFJLFlBQVksVUFBVSxXQUFXLFdBQVcsS0FBSyxJQUFJLE1BQU0sSUFBSSxDQUFDO0FBQ3BFLFFBQUksY0FBYztBQUNsQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxVQUFVO0FBQ2QsUUFBSSxVQUFVLENBQUMsU0FBUyxLQUFLLENBQUMsU0FBUyxLQUFLLFFBQVEsUUFBUSxDQUFDO0FBQzdELFFBQUksS0FBSztBQUNULFFBQUksT0FBTztBQUdYLFVBQU0sWUFBWSxLQUFLLE1BQU0sS0FBSyxHQUFHLElBQUksSUFBSSxDQUFDO0FBQzlDLFVBQU0sVUFBVSxJQUFJLEtBQUssTUFBTSxNQUFNLElBQUk7QUFDekMsVUFBTSxXQUFXLFVBQVUsV0FBVyxXQUFXLElBQUk7QUFFckQsYUFBUyxJQUFJLEdBQUcsSUFBSSxXQUFXLEtBQUs7QUFDbEMsWUFBTSxJQUFJLGNBQWMsSUFBSSxJQUFJLEtBQUssWUFBWTtBQUNqRCxZQUFNLFFBQVEsS0FBSyxDQUFDLEtBQUssS0FBSyxNQUFNLENBQUMsS0FBSyxLQUFLLE1BQU0sQ0FBQztBQUN0RCxVQUFJLEtBQUs7QUFDVCxVQUFJLFVBQVUsR0FBRyxDQUFDLFNBQVMsSUFBSTtBQUMvQixVQUFJLE9BQU8sUUFBUSxLQUFLLEtBQUssR0FBRztBQUVoQyxVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sR0FBRyxDQUFDO0FBQ2YsWUFBTSxXQUFXLEtBQUssS0FBSyxLQUFLLElBQUksS0FBSyxjQUFjLE9BQU87QUFDOUQsWUFBTSxRQUFRO0FBRWQsZUFBUyxJQUFJLEdBQUcsS0FBSyxPQUFPLEtBQUs7QUFDL0IsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxFQUFFLElBQUksSUFBSSxLQUFLLE1BQU0sTUFBTSxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxLQUFLLENBQUMsSUFBSSxXQUFXO0FBQ3pHLFlBQUksT0FBTyxDQUFDLE1BQU0sQ0FBQyxJQUFJLE9BQU87QUFBQSxNQUNoQztBQUVBLGVBQVMsSUFBSSxPQUFPLEtBQUssR0FBRyxLQUFLO0FBQy9CLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssRUFBRSxJQUFJLElBQUksS0FBSyxNQUFNLE1BQU0sSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxDQUFDLElBQUksV0FBVztBQUN6RyxZQUFJLE9BQU8sTUFBTSxDQUFDLElBQUksT0FBTztBQUFBLE1BQy9CO0FBQ0EsVUFBSSxVQUFVO0FBQ2QsVUFBSSxZQUFZLElBQUksTUFBTSxJQUFJLFdBQVcsVUFBVSxVQUFVLFdBQVcsR0FBRztBQUMzRSxVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUdYLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEdBQUcsRUFBRTtBQUNoQixVQUFJLE9BQU8sR0FBRyxDQUFDLFVBQVUsSUFBSTtBQUM3QixVQUFJLE9BQU87QUFDWCxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBR0EsUUFBSSxPQUFPLE1BQU07QUFDZixZQUFNLFFBQVEsSUFBSSxLQUFLLE1BQU0sTUFBTSxJQUFJLEtBQUssY0FBYyxPQUFPO0FBQ2pFLFlBQU0sUUFBUSxDQUFDLFNBQVMsT0FBTyxRQUFRO0FBQ3ZDLFlBQU0sVUFBVSxLQUFLLE1BQU0sS0FBSyxHQUFHLElBQUksSUFBSSxDQUFDO0FBQzVDLGVBQVMsSUFBSSxHQUFHLElBQUksU0FBUyxLQUFLO0FBQ2hDLGNBQU0sTUFBTSxLQUFLLENBQUMsS0FBSyxLQUFLLE1BQU0sQ0FBQyxLQUFLLEtBQUssTUFBTSxJQUFJLEtBQUssSUFBSSxHQUFHLFVBQVUsQ0FBQyxDQUFDO0FBQy9FLGNBQU0sT0FBTyxTQUFTLElBQUksTUFBTSxJQUFJLE9BQU87QUFDM0MsY0FBTSxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDM0IsY0FBTSxLQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUcsSUFBSSxPQUFPO0FBQzFDLGNBQU0sS0FBSyxRQUFRLEtBQUssTUFBTSxNQUFNLElBQUk7QUFDeEMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbEMsWUFBSSxZQUFZLElBQUksTUFBTSxJQUFJLFlBQVk7QUFDMUMsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBRUEsVUFBSSxhQUFhO0FBQ2YsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sR0FBRyxRQUFRLFFBQVEsSUFBSTtBQUNsQyxZQUFJLE9BQU8sSUFBSSxRQUFRLFFBQVEsR0FBRztBQUNsQyxZQUFJLE9BQU8sR0FBRyxRQUFRLFFBQVEsR0FBRztBQUNqQyxZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsSUFDRjtBQUdBLFFBQUksT0FBTyxNQUFNO0FBQ2YsWUFBTSxRQUFRLElBQUksS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUN2QyxZQUFNLFFBQVEsQ0FBQyxTQUFTLE9BQU8sUUFBUTtBQUN2QyxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksR0FBRyxPQUFPLE9BQU8sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN2QyxVQUFJLFlBQVksVUFBVSxXQUFXLFdBQVcsSUFBSTtBQUNwRCxVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUdYLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxLQUFLLFNBQVMsT0FBTyxJQUFJO0FBQy9CLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksR0FBRyxPQUFPLElBQUksQ0FBQyxLQUFLLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSyxLQUFLLE9BQU8sSUFBSSxHQUFHO0FBQ2pGLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFDQSxVQUFJLFdBQVc7QUFDYixZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxDQUFDLFFBQVEsS0FBSyxRQUFRLFFBQVEsR0FBRztBQUM1QyxZQUFJLE9BQU8sR0FBRyxLQUFLO0FBQ25CLFlBQUksT0FBTyxRQUFRLE1BQU0sUUFBUSxRQUFRLElBQUk7QUFDN0MsWUFBSSxPQUFPLEdBQUcsS0FBSztBQUNuQixZQUFJLE9BQU8sQ0FBQyxRQUFRLEtBQUssUUFBUSxRQUFRLElBQUk7QUFDN0MsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUFBLElBQ0Y7QUFHQSxVQUFNLFdBQVcsSUFBSSxLQUFLLElBQUksTUFBTSxNQUFNLElBQUk7QUFDOUMsUUFBSSxXQUFXLE1BQU07QUFDbkIsWUFBTSxVQUFVLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxXQUFXLENBQUMsQ0FBQztBQUNwRCxlQUFTLElBQUksR0FBRyxJQUFJLFNBQVMsS0FBSztBQUNoQyxjQUFNLE1BQU0sS0FBSyxVQUFVLEtBQUssT0FBTyxJQUFJO0FBQzNDLGNBQU0sS0FBSyxDQUFDLFNBQVMsT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxJQUFJLElBQUk7QUFDeEUsWUFBSSxZQUFZO0FBQ2hCLFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLE1BQU8sSUFBSSxLQUFLLEtBQU0sSUFBSTtBQUNoQyxjQUFJLFVBQVU7QUFDZCxjQUFJLFFBQVEsS0FBSyxLQUFLLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxLQUFLLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN6RixjQUFJLEtBQUs7QUFDVCxjQUFJLE9BQU87QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxRQUFJLFFBQVE7QUFBQSxFQUNkOzs7QUNwcEJBLE1BQU0sZUFBOEI7QUFBQSxJQUNsQyxlQUFlO0FBQUEsSUFDZixvQkFBb0IsQ0FBQztBQUFBLElBQ3JCLFdBQVc7QUFBQSxJQUNYLHNCQUFzQjtBQUFBLEVBQ3hCO0FBRUEsTUFBTSxnQkFBZ0I7QUFFdEIsTUFBTSxpQkFBTixNQUFxQjtBQUFBLElBQ1g7QUFBQSxJQUNBLFFBQVEsWUFBWSxFQUFFLFdBQVcsTUFBTSxXQUFXLE1BQU0sZ0JBQWdCLFlBQVksQ0FBQztBQUFBLElBQ3JGLGNBQWM7QUFBQSxJQUNkLGdCQUFnQjtBQUFBLElBRWhCLFNBQXNCO0FBQUEsSUFDdEIsU0FBUztBQUFBLElBQ1QsV0FBVztBQUFBLElBQ1gsVUFBVTtBQUFBLElBRVYsWUFBdUI7QUFBQSxJQUN2QixhQUFhO0FBQUEsSUFDYixZQUFZO0FBQUEsSUFDWixRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUE7QUFBQSxJQUNSLG1CQUFtQjtBQUFBLElBQ25CLGtCQUFrQjtBQUFBLElBQ2xCLG9CQUFtQztBQUFBLElBQ25DLGtCQUFrQixvQkFBSSxJQUFZO0FBQUEsSUFDbEMsa0JBQWlDO0FBQUEsSUFDakMsZUFBZTtBQUFBLElBRWYsWUFBd0IsQ0FBQztBQUFBLElBQ3pCLFVBQTRCLENBQUM7QUFBQSxJQUM3QixtQkFBbUQsb0JBQUksSUFBSTtBQUFBLElBQzNELHVCQUEwRCxvQkFBSSxJQUFJO0FBQUEsSUFDbEU7QUFBQSxJQUNBLG1CQUFvQztBQUFBLElBRXBDLE9BQXNCLEVBQUUsR0FBRyxhQUFhO0FBQUE7QUFBQSxJQUd4QyxnQkFBZ0IsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUN0RCxXQUFXLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDNUMsV0FBVyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ2xELFdBQVcsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUNsRCxZQUFZLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUNwRCxnQkFBZ0IsU0FBUyxlQUFlLG9CQUFvQjtBQUFBLElBQzVELFlBQVksU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDaEQsYUFBYSxTQUFTLGVBQWUsV0FBVztBQUFBLElBQ2hELGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3RELGVBQWUsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNwRCxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDbEQsU0FBUyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ2hELGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUNoRCxnQkFBZ0IsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUN0RCxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDaEQsWUFBWSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzlDLGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUNoRCxrQkFBa0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQzFELGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFFMUQsaUJBQWlCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDeEQsZ0JBQWdCLFNBQVMsZUFBZSxzQkFBc0I7QUFBQSxJQUM5RCxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFFaEQscUJBQXFCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUNoRSxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDOUMsY0FBYyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2xELFlBQVksU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFFaEQsb0JBQW9CLFNBQVMsZUFBZSxrQkFBa0I7QUFBQSxJQUM5RCxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFFMUQsY0FBYztBQUNaLFlBQU0sU0FBUyxTQUFTLGVBQWUsV0FBVztBQUNsRCxXQUFLLFdBQVcsSUFBSSxvQkFBb0IsTUFBTTtBQUc5QyxXQUFLLHdCQUF3QjtBQUFBLFFBQzNCLE1BQU0sRUFBRSxHQUFHLG1CQUFtQixRQUFRLEdBQUcsQ0FBQyxHQUFHLFFBQVEsQ0FBQyxJQUFJLElBQUksRUFBRSxHQUFHLE1BQU0sT0FBTztBQUFBLFFBQ2hGLEtBQUssRUFBRSxHQUFHLG1CQUFtQixPQUFPLEdBQUcsQ0FBQyxHQUFHLFFBQVEsQ0FBQyxJQUFJLElBQUksRUFBRSxHQUFHLE1BQU0sTUFBTTtBQUFBLFFBQzdFLFVBQVUsRUFBRSxHQUFHLG1CQUFtQixZQUFZLEdBQUcsQ0FBQyxHQUFHLFFBQVEsQ0FBQyxJQUFJLElBQUksRUFBRSxHQUFHLE1BQU0sT0FBTztBQUFBLE1BQzFGO0FBRUEsV0FBSyxVQUFVO0FBQ2YsV0FBSyxXQUFXO0FBQ2hCLFdBQUssWUFBWSxNQUFNO0FBQ3ZCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssWUFBWTtBQUNqQixXQUFLLGFBQWE7QUFFbEIsV0FBSyxVQUFVLFlBQVksSUFBSTtBQUMvQiw0QkFBc0IsQ0FBQyxPQUFPLEtBQUssS0FBSyxFQUFFLENBQUM7QUFBQSxJQUM3QztBQUFBLElBRUEsTUFBYyxjQUE2QjtBQUN6QyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU0sVUFBeUIsbUJBQW1CLFlBQVk7QUFDN0UsYUFBSyxPQUFPO0FBQUEsVUFDVixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxvQkFBb0IsTUFBTSxRQUFRLE9BQU8sa0JBQWtCLElBQUksT0FBTyxxQkFBcUIsQ0FBQztBQUFBLFVBQzVGLFdBQVcsT0FBTyxTQUFTLE9BQU8sU0FBUyxJQUFJLE9BQU8sWUFBWTtBQUFBLFVBQ2xFLHNCQUFzQixPQUFPLFNBQVMsT0FBTyxvQkFBb0IsSUFBSSxPQUFPLHVCQUF1QjtBQUFBLFFBQ3JHO0FBQ0EsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVBLE1BQWMsY0FBNkI7QUFDekMsVUFBSTtBQUNGLGNBQU0sVUFBVSxtQkFBbUIsS0FBSyxJQUFJO0FBQUEsTUFDOUMsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsSUFFUSxZQUFrQjtBQUN4QixXQUFLLE1BQ0YsS0FBSztBQUFBLFFBQ0osS0FBSztBQUFBLFFBQ0wsUUFBUTtBQUFBLFFBQ1IsTUFBTTtBQUFBLFFBQ04sT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLE1BQ1gsQ0FBQyxFQUNBLEtBQUssTUFBTTtBQUNWLGFBQUssY0FBYztBQUNuQixZQUFJLEtBQUssaUJBQWlCLENBQUMsS0FBSyxNQUFNLFFBQVEsR0FBRztBQUMvQyxlQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLFFBQ3JFO0FBQUEsTUFDRixDQUFDLEVBQ0EsTUFBTSxNQUFNO0FBQUEsTUFFYixDQUFDO0FBQ0gsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFVBQUksS0FBSyxjQUFlO0FBQ3hCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssTUFBTSxPQUFPO0FBQ2xCLFVBQUksS0FBSyxlQUFlLENBQUMsS0FBSyxNQUFNLFFBQVEsR0FBRztBQUM3QyxhQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ3JFO0FBQUEsSUFDRjtBQUFBLElBRVEsUUFBUSxLQUFtQjtBQUNqQyxVQUFJLENBQUMsS0FBSyxjQUFlLE1BQUssWUFBWTtBQUMxQyxVQUFJLEtBQUssYUFBYTtBQUNwQixhQUFLLE1BQU0sUUFBUSxLQUFLLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxNQUMxQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixXQUFLLFVBQVUsWUFBWSxLQUFLLE1BQU0sUUFBUSxJQUMxQyxxVEFDQTtBQUFBLElBQ047QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLGFBQU8saUJBQWlCLFVBQVUsTUFBTSxLQUFLLFNBQVMsT0FBTyxDQUFDO0FBRzlELFlBQU0saUJBQWlCLE1BQU0sS0FBSyxZQUFZO0FBQzlDLGFBQU8saUJBQWlCLGVBQWUsZ0JBQWdCLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFFckUsV0FBSyxXQUFXLGlCQUFpQixTQUFTLE1BQU07QUFDOUMsYUFBSyxZQUFZO0FBQ2pCLGFBQUssVUFBVSxLQUFLLFNBQVM7QUFBQSxNQUMvQixDQUFDO0FBRUQsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsYUFBSyxZQUFZO0FBQ2pCLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGFBQUssZUFBZTtBQUFBLE1BQ3RCLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLFlBQVk7QUFDakIsYUFBSyxRQUFRLE1BQU07QUFDbkIsYUFBSyxZQUFZLEtBQUssU0FBUztBQUFBLE1BQ2pDLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLFlBQVk7QUFDakIsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQixDQUFDO0FBRUQsV0FBSyxjQUFjLGlCQUFpQixTQUFTLE1BQU07QUFDakQsYUFBSyxZQUFZO0FBQ2pCLGFBQUssa0JBQWtCO0FBQUEsTUFDekIsQ0FBQztBQUdELGVBQVMsZUFBZSxhQUFhLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN0RSxhQUFLLG1CQUFtQixVQUFVLElBQUksUUFBUTtBQUM5QyxhQUFLLGVBQWU7QUFDcEIsYUFBSyxTQUFTO0FBQUEsTUFDaEIsQ0FBQztBQUNELGVBQVMsZUFBZSxXQUFXLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRSxhQUFLLG1CQUFtQixVQUFVLElBQUksUUFBUTtBQUM5QyxhQUFLLG9CQUFvQjtBQUFBLE1BQzNCLENBQUM7QUFDRCxlQUFTLGVBQWUsUUFBUSxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDakUsYUFBSyxtQkFBbUIsVUFBVSxJQUFJLFFBQVE7QUFDOUMsYUFBSyxZQUFZLEtBQUssU0FBUztBQUFBLE1BQ2pDLENBQUM7QUFHRCxlQUFTLGVBQWUsVUFBVSxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbkUsYUFBSyxrQkFBa0IsVUFBVSxJQUFJLFFBQVE7QUFDN0MsYUFBSyxTQUFTO0FBQ2QsYUFBSyxZQUFZLEtBQUssU0FBUztBQUFBLE1BQ2pDLENBQUM7QUFDRCxlQUFTLGVBQWUsV0FBVyxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDcEUsYUFBSyxrQkFBa0IsVUFBVSxJQUFJLFFBQVE7QUFDN0MsYUFBSyxTQUFTO0FBQ2QsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQixDQUFDO0FBR0QsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsWUFBSSxLQUFLLFdBQVcsU0FBUztBQUMzQixjQUFJLEVBQUUsUUFBUSxXQUFXLEVBQUUsUUFBUSxLQUFLO0FBQ3RDLGNBQUUsZUFBZTtBQUNqQixpQkFBSyxZQUFZO0FBQ2pCLGlCQUFLLFVBQVUsS0FBSyxTQUFTO0FBQUEsVUFDL0I7QUFDQTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFlBQUksRUFBRSxPQUFPLE9BQU8sRUFBRSxPQUFPLEtBQUs7QUFDaEMsZ0JBQU0sTUFBTSxPQUFPLEVBQUUsR0FBRyxJQUFJO0FBQzVCLGVBQUssYUFBYSxHQUFHO0FBQUEsUUFDdkIsV0FBVyxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVEsS0FBSztBQUM3QyxZQUFFLGVBQWU7QUFDakIsZUFBSyxvQkFBb0I7QUFBQSxRQUMzQixXQUFXLEVBQUUsSUFBSSxZQUFZLE1BQU0sS0FBSztBQUN0QyxlQUFLLGtCQUFrQjtBQUFBLFFBQ3pCLFdBQVcsRUFBRSxJQUFJLFlBQVksTUFBTSxLQUFLO0FBQ3RDLGVBQUssTUFBTSxXQUFXO0FBQ3RCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFdBQUssY0FBYyxZQUFZO0FBQy9CLFdBQUsscUJBQXFCLE1BQU07QUFFaEMsaUJBQVcsTUFBTSxjQUFjO0FBQzdCLGNBQU0sT0FBTyxTQUFTLGNBQWMsUUFBUTtBQUM1QyxhQUFLLE9BQU87QUFDWixhQUFLLFlBQVksaUJBQWlCLEdBQUcsT0FBTyxLQUFLLFlBQVksWUFBWSxFQUFFO0FBQzNFLGFBQUssUUFBUSxVQUFVLEdBQUc7QUFFMUIsY0FBTSxTQUFTLFNBQVMsY0FBYyxRQUFRO0FBQzlDLGVBQU8sWUFBWTtBQUNuQixlQUFPLFFBQVE7QUFDZixlQUFPLFNBQVM7QUFDaEIsYUFBSyxxQkFBcUIsSUFBSSxHQUFHLElBQUksTUFBTTtBQUUzQyxjQUFNLEtBQUssU0FBUyxjQUFjLElBQUk7QUFDdEMsV0FBRyxjQUFjLEdBQUc7QUFFcEIsY0FBTSxJQUFJLFNBQVMsY0FBYyxHQUFHO0FBQ3BDLFVBQUUsY0FBYyxHQUFHO0FBRW5CLGFBQUssT0FBTyxRQUFRLElBQUksQ0FBQztBQUN6QixhQUFLLGlCQUFpQixTQUFTLE1BQU07QUFDbkMsZUFBSyxZQUFZLEdBQUc7QUFDcEIsZUFBSyxZQUFZLEdBQUcsRUFBRTtBQUN0QixlQUFLLGNBQWMsaUJBQWlCLGlCQUFpQixFQUFFLFFBQVEsQ0FBQyxPQUFPO0FBQ3JFLGVBQUcsVUFBVSxPQUFPLFVBQVcsR0FBbUIsUUFBUSxZQUFZLEdBQUcsRUFBRTtBQUFBLFVBQzdFLENBQUM7QUFBQSxRQUNILENBQUM7QUFFRCxhQUFLLGNBQWMsWUFBWSxJQUFJO0FBQUEsTUFDckM7QUFBQSxJQUNGO0FBQUEsSUFFUSxzQkFBNEI7QUFDbEMsWUFBTSxRQUFxQixDQUFDLFFBQVEsT0FBTyxVQUFVO0FBQ3JELFlBQU0sT0FBTyxPQUFPLE1BQU0sUUFBUSxLQUFLLFNBQVMsSUFBSSxLQUFLLE1BQU0sTUFBTTtBQUNyRSxXQUFLLFlBQVksSUFBSTtBQUFBLElBQ3ZCO0FBQUEsSUFFQSxVQUFVLElBQXNCO0FBQzlCLFVBQUksTUFBTSxPQUFPLEtBQUssV0FBVztBQUMvQixhQUFLLFlBQVksRUFBRTtBQUFBLE1BQ3JCO0FBQ0EsV0FBSyxTQUFTO0FBQ2QsV0FBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQzFDLFdBQUssa0JBQWtCLFVBQVUsSUFBSSxRQUFRO0FBQzdDLFdBQUssbUJBQW1CLFVBQVUsSUFBSSxRQUFRO0FBQzlDLFdBQUssUUFBUSxPQUFPO0FBQ3BCLFdBQUssU0FBUyxlQUFlLFlBQVksS0FBSyxTQUFTLEVBQUUsV0FBVztBQUNwRSxXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRUEsWUFBWSxJQUFxQjtBQUMvQixXQUFLLFlBQVk7QUFDakIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssWUFBWTtBQUNqQixXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFDYixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLG9CQUFvQjtBQUN6QixXQUFLLGdCQUFnQixNQUFNO0FBQzNCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssWUFBWSx3QkFBd0IsRUFBRTtBQUMzQyxXQUFLLGVBQWU7QUFFcEIsWUFBTSxNQUFNLEtBQUsscUJBQXFCLEtBQUssU0FBUztBQUNwRCxXQUFLLFVBQVU7QUFBQSxRQUNiO0FBQUEsVUFDRSxZQUFZO0FBQUEsVUFDWixXQUFXO0FBQUEsVUFDWCxZQUFZLEtBQUssa0JBQWtCLEtBQUssU0FBUztBQUFBLFVBQ2pELFdBQVcsS0FBSztBQUFBLFVBQ2hCLGFBQWE7QUFBQSxVQUNiLGVBQWUsQ0FBQztBQUFBLFVBQ2hCLGFBQWE7QUFBQSxVQUNiLFlBQVk7QUFBQSxVQUNaLGNBQWM7QUFBQSxVQUNkLGFBQWE7QUFBQSxVQUNiLGVBQWU7QUFBQSxRQUNqQjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRVEscUJBQXFCLE1BQTRDO0FBQ3ZFLFlBQU0sU0FBUyxLQUFLLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxNQUFNO0FBQzNDLFVBQUksT0FBTyxXQUFXLEVBQUcsUUFBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQ3hDLFlBQU0sTUFBZ0MsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUM5QyxpQkFBVyxLQUFLLFFBQVE7QUFDdEIsWUFBSSxDQUFDLEtBQUssRUFBRSxPQUFPLENBQUM7QUFDcEIsWUFBSSxDQUFDLEtBQUssRUFBRSxPQUFPLENBQUM7QUFDcEIsWUFBSSxDQUFDLEtBQUssRUFBRSxPQUFPLENBQUM7QUFBQSxNQUN0QjtBQUNBLGFBQU87QUFBQSxRQUNMLEtBQUssTUFBTSxJQUFJLENBQUMsSUFBSSxPQUFPLE1BQU07QUFBQSxRQUNqQyxLQUFLLE1BQU0sSUFBSSxDQUFDLElBQUksT0FBTyxNQUFNO0FBQUEsUUFDakMsS0FBSyxNQUFNLElBQUksQ0FBQyxJQUFJLE9BQU8sTUFBTTtBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQWtCLE1BQTRDO0FBQ3BFLFlBQU0sT0FBaUMsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUMvQyxpQkFBVyxLQUFLLE1BQU07QUFDcEIsWUFBSSxFQUFFLE9BQVE7QUFDZCxhQUFLLENBQUMsSUFBSSxLQUFLLElBQUksS0FBSyxDQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsQ0FBQztBQUN2QyxhQUFLLENBQUMsSUFBSSxLQUFLLElBQUksS0FBSyxDQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsQ0FBQztBQUN2QyxhQUFLLENBQUMsSUFBSSxLQUFLLElBQUksS0FBSyxDQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsQ0FBQztBQUFBLE1BQ3pDO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVBLGFBQWEsT0FBcUI7QUFDaEMsWUFBTSxLQUFLLEtBQUssVUFBVSxLQUFLO0FBQy9CLFVBQUksQ0FBQyxNQUFNLEdBQUcsVUFBVSxHQUFHLFFBQVM7QUFFcEMsVUFBSSxHQUFHLFVBQVU7QUFDZixXQUFHLFdBQVc7QUFDZCxhQUFLLFFBQVEsUUFBUTtBQUFBLE1BQ3ZCLE9BQU87QUFDTCxjQUFNLG9CQUFvQixLQUFLLFVBQVUsT0FBTyxDQUFDLE1BQU0sRUFBRSxRQUFRO0FBQ2pFLFlBQUksa0JBQWtCLFVBQVUsR0FBRztBQUVqQyw0QkFBa0IsQ0FBQyxFQUFFLFdBQVc7QUFBQSxRQUNsQztBQUNBLFdBQUcsV0FBVztBQUNkLGFBQUssUUFBUSxRQUFRO0FBQ3JCLGtCQUFVLFVBQVUsRUFBRTtBQUFBLE1BQ3hCO0FBRUEsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVBLGFBQWEsT0FBcUI7QUFDaEMsWUFBTSxLQUFLLEtBQUssVUFBVSxLQUFLO0FBQy9CLFVBQUksQ0FBQyxNQUFNLEdBQUcsT0FBUTtBQUV0QixZQUFNLGtCQUFrQixLQUFLLFVBQVUsT0FBTyxDQUFDLE1BQU0sQ0FBQyxFQUFFLFVBQVUsQ0FBQyxFQUFFLE9BQU87QUFDNUUsVUFBSSxDQUFDLEdBQUcsV0FBVyxnQkFBZ0IsVUFBVSxHQUFHO0FBQzlDLGFBQUssZUFBZTtBQUNwQixhQUFLLFNBQVM7QUFDZDtBQUFBLE1BQ0Y7QUFFQSxTQUFHLFNBQVM7QUFDWixTQUFHLFdBQVc7QUFDZCxXQUFLLFFBQVEsTUFBTTtBQUNuQixnQkFBVSxVQUFVLEVBQUU7QUFDdEIsV0FBSyxlQUFlLFVBQVUsR0FBRyxJQUFJLGdCQUFnQixZQUFZLEtBQUssU0FBUyxFQUFFLFlBQVk7QUFDN0YsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVBLG9CQUE2QjtBQUMzQixVQUFJLENBQUMsS0FBSyxtQkFBbUIsS0FBSyxtQkFBbUIsR0FBRztBQUN0RCxhQUFLLGVBQWUsMEJBQTBCLEtBQUssZ0JBQWdCO0FBQ25FLGFBQUssU0FBUztBQUNkLGVBQU87QUFBQSxNQUNUO0FBRUEsVUFBSSxLQUFLLGlCQUFpQjtBQUN4QixZQUFJLEtBQUssU0FBUyxHQUFHO0FBQ25CLGVBQUssZ0JBQWdCO0FBQ3JCLGlCQUFPO0FBQUEsUUFDVDtBQUNBLGFBQUssU0FBUztBQUNkLGFBQUssa0JBQWtCO0FBQ3ZCLGFBQUssWUFBWSxLQUFLLElBQUksS0FBSyxZQUFZLElBQUksRUFBRTtBQUVqRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsTUFBTSxHQUFHLEtBQUs7QUFDM0QsZUFBSyxVQUFVLENBQUMsSUFBSSxtQkFBbUIsS0FBSyxXQUFXLEtBQUssWUFBWSxHQUFHLElBQUk7QUFDL0UsZUFBSyxVQUFVLENBQUMsRUFBRSxXQUFXO0FBQUEsUUFDL0I7QUFDQSxhQUFLLG1CQUFtQjtBQUN4QixhQUFLLFFBQVEsVUFBVTtBQUN2QixhQUFLLFNBQVMsZUFBZSxTQUFTO0FBQ3RDLGFBQUssZUFBZSwrQ0FBK0MsS0FBSyxTQUFTLE1BQU0sS0FBSyxLQUFLO0FBQ2pHLGFBQUssU0FBUztBQUNkLGVBQU87QUFBQSxNQUNUO0FBR0EsVUFBSSxZQUFZLEtBQUssVUFBVSxVQUFVLENBQUMsTUFBTSxFQUFFLE1BQU07QUFDeEQsVUFBSSxjQUFjLElBQUk7QUFDcEIsWUFBSSxXQUFXO0FBQ2YsaUJBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxVQUFVLFFBQVEsS0FBSztBQUM5QyxjQUFJLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBVTtBQUNoQyxnQkFBTSxPQUFPLEtBQUssVUFBVSxDQUFDLEVBQUUsT0FBTyxDQUFDLElBQUksS0FBSyxVQUFVLENBQUMsRUFBRSxPQUFPLENBQUMsSUFBSSxLQUFLLFVBQVUsQ0FBQyxFQUFFLE9BQU8sQ0FBQyxLQUFLO0FBQ3hHLGNBQUksTUFBTSxVQUFVO0FBQ2xCLHVCQUFXO0FBQ1gsd0JBQVk7QUFBQSxVQUNkO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLGNBQWMsR0FBSSxhQUFZLEtBQUssVUFBVSxTQUFTO0FBRTFELFdBQUssVUFBVSxTQUFTLElBQUksbUJBQW1CLEtBQUssV0FBVyxLQUFLLFlBQVksV0FBVyxJQUFJO0FBQy9GLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssUUFBUSxVQUFVO0FBQ3ZCLFdBQUssU0FBUyxlQUFlLFNBQVM7QUFDdEMsV0FBSyxlQUFlLDZCQUE2QixLQUFLLFVBQVUsU0FBUyxFQUFFLElBQUk7QUFDL0UsV0FBSyxTQUFTO0FBQ2QsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVBLHNCQUErQjtBQUM3QixVQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGFBQUssZUFBZTtBQUNwQixhQUFLLFFBQVEsU0FBUztBQUN0QixhQUFLLFNBQVM7QUFDZCxlQUFPO0FBQUEsTUFDVDtBQUVBLFlBQU0sVUFBVSxLQUFLLFVBQVUsT0FBTyxDQUFDLE1BQU0sRUFBRSxZQUFZLENBQUMsRUFBRSxVQUFVLENBQUMsRUFBRSxPQUFPO0FBQ2xGLFVBQUksUUFBUSxXQUFXLEdBQUc7QUFDeEIsYUFBSyxlQUFlO0FBQ3BCLGFBQUssU0FBUztBQUNkLGVBQU87QUFBQSxNQUNUO0FBRUEsWUFBTSxtQkFBbUIsUUFBUSxDQUFDLEVBQUUsV0FBVyxRQUFRLENBQUMsRUFBRTtBQUMxRCxVQUFJLG1CQUFtQixlQUFlO0FBQ3BDLGNBQU0sTUFBTSxZQUFZLEtBQUssU0FBUyxFQUFFO0FBQ3hDLGFBQUssZUFBZSxRQUFRLEdBQUcsWUFBWSxnQkFBZ0IsSUFBSSxhQUFhO0FBQzVFLGFBQUssUUFBUSxTQUFTO0FBQ3RCLGFBQUssU0FBUztBQUNkLGVBQU87QUFBQSxNQUNUO0FBR0EsWUFBTSxjQUFjLEtBQUssVUFBVSxTQUFTO0FBQzVDLFlBQU0sV0FBVyxLQUFLLFFBQVEsS0FBSyxRQUFRLFNBQVMsQ0FBQztBQUNyRCxVQUFJLFVBQVU7QUFDWixpQkFBUyxjQUFjO0FBQ3ZCLGlCQUFTLGdCQUFnQixDQUFDLFFBQVEsQ0FBQyxFQUFFLE1BQU0sUUFBUSxDQUFDLEVBQUUsSUFBSTtBQUFBLE1BQzVEO0FBR0EsV0FBSyxjQUFjO0FBQ25CLFVBQUksS0FBSyxtQkFBbUIsRUFBRyxNQUFLLG9CQUFvQjtBQUV4RCxZQUFNLFNBQVMsYUFBYSxLQUFLLFdBQVcsS0FBSyxZQUFZLFFBQVEsQ0FBQyxHQUFHLFFBQVEsQ0FBQyxHQUFHLEtBQUssU0FBUztBQUNuRyxXQUFLLFlBQVksT0FBTztBQUN4QixXQUFLLFlBQVksT0FBTztBQUN4QixXQUFLLGtCQUFrQixPQUFPO0FBQzlCLFdBQUssUUFBUSxLQUFLLElBQUksS0FBSyxPQUFPLHVCQUF1QixLQUFLLFdBQVcsS0FBSyxXQUFXLEtBQUssVUFBVSxDQUFDO0FBQ3pHLFdBQUssS0FBSyx3QkFBd0I7QUFDbEMsV0FBSyxLQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssS0FBSyxXQUFXLEtBQUssS0FBSztBQUc5RCxVQUFJLGVBQW9EO0FBQ3hELFlBQU0sTUFBTSxlQUFlLEtBQUssV0FBVyxLQUFLLFdBQVcsS0FBSyxTQUFTO0FBQ3pFLFVBQUksT0FBTyxDQUFDLEtBQUssZ0JBQWdCLElBQUksSUFBSSxTQUFTLEVBQUUsR0FBRztBQUNyRCxhQUFLLGdCQUFnQixJQUFJLElBQUksU0FBUyxFQUFFO0FBQ3hDLGFBQUssb0JBQW9CLElBQUksU0FBUztBQUN0QyxhQUFLLG1CQUFtQixJQUFJO0FBQzVCLHVCQUFlLEVBQUUsSUFBSSxJQUFJLFNBQVMsSUFBSSxNQUFNLElBQUksU0FBUyxLQUFLO0FBRTlELFlBQUksQ0FBQyxLQUFLLEtBQUssbUJBQW1CLFNBQVMsSUFBSSxTQUFTLEVBQUUsR0FBRztBQUMzRCxlQUFLLEtBQUssbUJBQW1CLEtBQUssSUFBSSxTQUFTLEVBQUU7QUFBQSxRQUNuRDtBQUNBLGFBQUssU0FBUztBQUNkLGFBQUssS0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEtBQUssV0FBVyxLQUFLLEtBQUs7QUFDOUQsYUFBSyxZQUFZO0FBQUEsTUFDbkI7QUFFQSxXQUFLLFFBQVEsS0FBSztBQUFBLFFBQ2hCLFlBQVksS0FBSztBQUFBLFFBQ2pCLFdBQVcsS0FBSyxxQkFBcUIsS0FBSyxTQUFTO0FBQUEsUUFDbkQsWUFBWSxLQUFLLGtCQUFrQixLQUFLLFNBQVM7QUFBQSxRQUNqRCxXQUFXLEtBQUs7QUFBQSxRQUNoQixhQUFhO0FBQUEsUUFDYixlQUFlLENBQUM7QUFBQSxRQUNoQixhQUFhLE9BQU87QUFBQSxRQUNwQixZQUFZLE9BQU87QUFBQSxRQUNuQixjQUFjLE9BQU87QUFBQSxRQUNyQixhQUFhLGNBQWMsTUFBTTtBQUFBLFFBQ2pDLGVBQWUsY0FBYyxRQUFRO0FBQUEsTUFDdkMsQ0FBQztBQUNELFdBQUssa0JBQWtCO0FBR3ZCLFVBQUksZ0JBQWdCLEtBQUs7QUFDdkIsYUFBSyxRQUFRLFdBQVc7QUFDeEIsYUFBSyxTQUFTLDBCQUEwQjtBQUN4QyxhQUFLLG1CQUFtQixJQUFJLFNBQVMsTUFBTSxJQUFJLFNBQVMsZ0JBQWdCLElBQUksU0FBUyxTQUFTLElBQUksUUFBUTtBQUMxRyxhQUFLLGVBQWUsdUJBQXVCLElBQUksU0FBUyxJQUFJO0FBQUEsTUFDOUQsV0FBVyxPQUFPLGlCQUFpQjtBQUNqQyxhQUFLLFFBQVEsU0FBUztBQUN0QixZQUFJLEtBQUssU0FBUyxHQUFHO0FBQ25CLGVBQUssZ0JBQWdCO0FBQUEsUUFDdkIsT0FBTztBQUNMLGVBQUssZUFBZSx3Q0FBd0MsS0FBSyxTQUFTO0FBQUEsUUFDNUU7QUFBQSxNQUNGLFdBQVcsT0FBTyxZQUFZO0FBQzVCLGFBQUssUUFBUSxTQUFTO0FBQ3RCLGFBQUssU0FBUyxlQUFlLFNBQVM7QUFDdEMsYUFBSyxlQUFlLE9BQU8sS0FBSyxVQUFVO0FBQUEsTUFDNUMsT0FBTztBQUNMLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGFBQUssU0FBUyxlQUFlLFlBQVksS0FBSyxTQUFTLEVBQUUsV0FBVztBQUNwRSxjQUFNLE9BQU8sT0FBTyxrQkFBa0IsSUFBSSxNQUFNO0FBQ2hELGFBQUssZUFBZSxZQUFZLEtBQUssVUFBVSxlQUFlLElBQUksR0FBRyxPQUFPLGNBQWM7QUFBQSxNQUM1RjtBQUVBLFdBQUssU0FBUztBQUNkLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxRQUFRLFNBQVM7QUFDdEIsV0FBSyxZQUFZLGNBQWMsaUJBQWlCLEtBQUssVUFBVSxLQUFLLFlBQVksS0FBSyxTQUFTLEVBQUUsVUFBVSx1Q0FBdUMsS0FBSyxTQUFTLDREQUE0RCxLQUFLLEtBQUs7QUFDck8sV0FBSyxrQkFBa0IsVUFBVSxPQUFPLFFBQVE7QUFDaEQsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVRLG1CQUFtQixNQUFjLFNBQWlCLFNBQWlCLFVBQTBCO0FBQ25HLFdBQUssVUFBVSxjQUFjO0FBQzdCLFdBQUssWUFBWSxjQUFjLEdBQUcsT0FBTyxXQUFNLE9BQU87QUFDdEQsWUFBTSxLQUFLLFlBQVksS0FBSyxTQUFTO0FBQ3JDLFdBQUssVUFBVSxZQUNiLHFDQUFxQyxLQUFLLFVBQVUsa0RBQ1IsS0FBSyxTQUFTLHVCQUMxQyxHQUFHLE9BQU8sQ0FBQyxFQUFFLFVBQVUsY0FBYyxTQUFTLE9BQU8sQ0FBQyxDQUFDLHFCQUFxQixHQUFHLE9BQU8sQ0FBQyxFQUFFLFVBQVUsY0FBYyxTQUFTLE9BQU8sQ0FBQyxDQUFDLHFCQUFxQixHQUFHLE9BQU8sQ0FBQyxFQUFFLFVBQVUsY0FBYyxTQUFTLE9BQU8sQ0FBQyxDQUFDLDBDQUMzTCxLQUFLLEtBQUs7QUFDaEQsV0FBSyxtQkFBbUIsVUFBVSxPQUFPLFFBQVE7QUFDakQsWUFBTSxNQUFNLEtBQUssV0FBVyxXQUFXLElBQUk7QUFDM0MsVUFBSSxLQUFLO0FBQ1AsMkJBQW1CLEtBQUssS0FBSyxXQUFXLE9BQU8sS0FBSyxXQUFXLFFBQVEsS0FBSyxXQUFXLFVBQVUsS0FBSyxRQUFRO0FBQUEsTUFDaEg7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsV0FBSyxjQUFjLFlBQVk7QUFDL0IsaUJBQVcsTUFBTSxjQUFjO0FBQzdCLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksY0FBYyxHQUFHLE9BQU8sS0FBSyxZQUFZLFlBQVksRUFBRTtBQUN2RSxjQUFNLFdBQVcsR0FBRyxVQUFVLEtBQUssQ0FBQyxNQUFNLEtBQUssS0FBSyxtQkFBbUIsU0FBUyxFQUFFLEVBQUUsQ0FBQztBQUNyRixZQUFJLFlBQVksR0FBRyxHQUFHLFVBQVUsR0FBRyxXQUFXLDJDQUEyQyxFQUFFO0FBQzNGLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxlQUFLLFlBQVk7QUFDakIsZUFBSyxRQUFRLFFBQVE7QUFDckIsZUFBSyxZQUFZLEdBQUcsRUFBRTtBQUFBLFFBQ3hCLENBQUM7QUFDRCxhQUFLLGNBQWMsWUFBWSxHQUFHO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxXQUFpQjtBQUN2QixZQUFNLFVBQVUsWUFBWSxLQUFLLFNBQVM7QUFDMUMsV0FBSyxrQkFBa0I7QUFHdkIsV0FBSyxTQUFTLGNBQWMsT0FBTyxLQUFLLFVBQVU7QUFDbEQsV0FBSyxTQUFTLGNBQWMsR0FBRyxLQUFLLFNBQVM7QUFDN0MsV0FBSyxTQUFTLE1BQU0sUUFBUSxHQUFHLEtBQUssU0FBUztBQUU3QyxXQUFLLFVBQVUsVUFBVSxPQUFPLFFBQVEsUUFBUTtBQUNoRCxVQUFJLEtBQUssWUFBWSxxQkFBcUI7QUFDeEMsYUFBSyxTQUFTLE1BQU0sa0JBQWtCO0FBQ3RDLGFBQUssVUFBVSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQ3ZDLFdBQVcsS0FBSyxZQUFZLG1CQUFtQjtBQUM3QyxhQUFLLFNBQVMsTUFBTSxrQkFBa0I7QUFDdEMsYUFBSyxVQUFVLFVBQVUsSUFBSSxNQUFNO0FBQUEsTUFDckMsT0FBTztBQUNMLGFBQUssU0FBUyxNQUFNLGtCQUFrQjtBQUFBLE1BQ3hDO0FBRUEsWUFBTSxrQkFBa0IsS0FBSyxVQUFVLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxNQUFNO0FBQzlELFlBQU0sa0JBQWtCLGdCQUFnQixPQUFPLENBQUMsS0FBSyxNQUFNLE1BQU0sRUFBRSxVQUFVLENBQUM7QUFDOUUsWUFBTSxrQkFBa0IsS0FBSyxVQUFVLE9BQU8sQ0FBQyxNQUFNLEVBQUUsWUFBWSxDQUFDLEVBQUUsVUFBVSxDQUFDLEVBQUUsT0FBTztBQUMxRixZQUFNLGVBQWUsZ0JBQWdCLE9BQU8sQ0FBQyxLQUFLLE1BQU0sTUFBTSxFQUFFLFVBQVUsQ0FBQztBQUUzRSxXQUFLLGNBQWMsY0FBYyxRQUFRO0FBQ3pDLFdBQUssVUFBVSxjQUFjLEdBQUcsZUFBZSxNQUFNLGFBQWE7QUFDbEUsV0FBSyxXQUFXLFVBQVUsT0FBTyxRQUFRLGtCQUFrQixhQUFhO0FBQ3hFLFdBQUssV0FBVyxjQUFjLE9BQU8sS0FBSyxLQUFLO0FBRy9DLFdBQUssY0FBYyxVQUFVLE9BQU8sVUFBVSxTQUFTO0FBQ3ZELFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsYUFBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLGFBQUssYUFBYSxZQUNoQixrSkFDNkYsS0FBSyxLQUFLO0FBQUEsTUFDM0csV0FBVyxLQUFLLFlBQVksbUJBQW1CO0FBQzdDLGFBQUssY0FBYyxVQUFVLElBQUksU0FBUztBQUMxQyxhQUFLLGFBQWEsWUFDaEIsaUhBQzJCLEtBQUssU0FBUztBQUFBLE1BQzdDLE9BQU87QUFDTCxhQUFLLGFBQWEsWUFDaEIsK0NBQ1MsUUFBUSxRQUFRO0FBQUEsTUFDN0I7QUFDQSxXQUFLLFlBQVksY0FBYyxLQUFLO0FBR3BDLFdBQUssT0FBTyxZQUFZO0FBQ3hCLFdBQUssaUJBQWlCLE1BQU07QUFFNUIsV0FBSyxVQUFVLFFBQVEsQ0FBQyxJQUFJLFFBQVE7QUFDbEMsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUNqQixZQUFJLEdBQUcsU0FBVSxNQUFLLFVBQVUsSUFBSSxVQUFVO0FBQzlDLFlBQUksR0FBRyxPQUFRLE1BQUssVUFBVSxJQUFJLFFBQVE7QUFDMUMsWUFBSSxHQUFHLFFBQVMsTUFBSyxVQUFVLElBQUksU0FBUztBQUM1QyxhQUFLLFFBQVEsUUFBUSxPQUFPLEdBQUc7QUFHL0IsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUNqQixhQUFLLFlBQ0gsMkJBQTJCLEdBQUcsSUFBSSxvQ0FDTCxHQUFHLEdBQUcsS0FBSyxHQUFHLEdBQUc7QUFHaEQsY0FBTSxVQUFVLFNBQVMsY0FBYyxLQUFLO0FBQzVDLGdCQUFRLFlBQVk7QUFFcEIsY0FBTSxTQUFTLFNBQVMsY0FBYyxRQUFRO0FBQzlDLGVBQU8sWUFBWTtBQUNuQixlQUFPLFFBQVE7QUFDZixlQUFPLFNBQVM7QUFDaEIsYUFBSyxpQkFBaUIsSUFBSSxHQUFHLElBQUksTUFBTTtBQUN2QyxnQkFBUSxZQUFZLE1BQU07QUFFMUIsWUFBSSxHQUFHLFVBQVU7QUFDZixnQkFBTSxTQUFTLFNBQVMsY0FBYyxNQUFNO0FBQzVDLGlCQUFPLFlBQVk7QUFDbkIsZ0JBQU0sT0FBTyxnQkFBZ0IsUUFBUSxFQUFFLElBQUk7QUFDM0MsaUJBQU8sY0FBYyxVQUFVLElBQUk7QUFDbkMsa0JBQVEsWUFBWSxNQUFNO0FBQUEsUUFDNUI7QUFFQSxjQUFNLFlBQVksU0FBUyxjQUFjLE1BQU07QUFDL0Msa0JBQVUsWUFBWSxhQUFhLEdBQUcsV0FBVyxJQUFJLFdBQVcsRUFBRTtBQUNsRSxrQkFBVSxjQUFjLEdBQUcsR0FBRyxRQUFRLElBQUksUUFBUSxZQUFZO0FBQzlELGdCQUFRLFlBQVksU0FBUztBQUc3QixjQUFNLGFBQWEsU0FBUyxjQUFjLEtBQUs7QUFDL0MsbUJBQVcsWUFBWTtBQUN2QixpQkFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsZ0JBQU0sT0FBTyxRQUFRLE9BQU8sQ0FBQztBQUM3QixnQkFBTSxNQUFNLEdBQUcsT0FBTyxDQUFDO0FBQ3ZCLGdCQUFNLFlBQVksTUFBTSxLQUFLO0FBQzdCLGdCQUFNLE1BQU0sU0FBUyxjQUFjLEtBQUs7QUFDeEMsY0FBSSxZQUFZO0FBQ2hCLGNBQUksWUFDRixpQ0FBaUMsS0FBSyxVQUFVLCtCQUErQixZQUFZLFlBQVksU0FBUyxLQUFLLEdBQUcscUZBRTFFLEdBQUcsZ0JBQWdCLFlBQVksWUFBWSxLQUFLLEtBQUssZ0RBQzFELEtBQUssU0FBUyxvQkFBb0IsS0FBSyxTQUFTLDREQUNuQyxLQUFLLGdCQUFnQixxQkFBcUIsS0FBSyxnQkFBZ0I7QUFFdkgscUJBQVcsWUFBWSxHQUFHO0FBQUEsUUFDNUI7QUFFQSxhQUFLLE9BQU8sTUFBTSxTQUFTLFVBQVU7QUFHckMsWUFBSSxHQUFHLFNBQVMsU0FBUyxHQUFHO0FBQzFCLGdCQUFNLEtBQUssU0FBUyxjQUFjLEtBQUs7QUFDdkMsYUFBRyxZQUFZO0FBQ2YsYUFBRyxjQUFjLEtBQUssR0FBRyxTQUFTLENBQUMsRUFBRSxJQUFJO0FBQ3pDLGFBQUcsUUFBUSxHQUFHLFNBQVMsQ0FBQyxFQUFFO0FBQzFCLGVBQUssWUFBWSxFQUFFO0FBQUEsUUFDckI7QUFHQSxjQUFNLE9BQU8sU0FBUyxjQUFjLEtBQUs7QUFDekMsYUFBSyxZQUFZO0FBRWpCLGNBQU0sT0FBTyxTQUFTLGNBQWMsTUFBTTtBQUMxQyxhQUFLLFlBQVk7QUFDakIsWUFBSSxHQUFHLFFBQVE7QUFDYixlQUFLLGNBQWM7QUFDbkIsZUFBSyxNQUFNLFFBQVE7QUFBQSxRQUNyQixXQUFXLEdBQUcsU0FBUztBQUNyQixlQUFLLGNBQWM7QUFDbkIsZUFBSyxNQUFNLFFBQVE7QUFBQSxRQUNyQixXQUFXLEdBQUcsVUFBVTtBQUN0QixlQUFLLGNBQWM7QUFDbkIsZUFBSyxNQUFNLFFBQVE7QUFBQSxRQUNyQixPQUFPO0FBQ0wsZUFBSyxjQUFjO0FBQUEsUUFDckI7QUFFQSxjQUFNLFVBQVUsU0FBUyxjQUFjLFFBQVE7QUFDL0MsZ0JBQVEsT0FBTztBQUNmLGdCQUFRLFlBQVk7QUFDcEIsZ0JBQVEsY0FBYyxHQUFHLFNBQVMsV0FBVztBQUM3QyxnQkFBUSxXQUFXLEdBQUc7QUFDdEIsZ0JBQVEsaUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQ3ZDLFlBQUUsZ0JBQWdCO0FBQ2xCLGVBQUssWUFBWTtBQUNqQixlQUFLLGFBQWEsR0FBRztBQUFBLFFBQ3ZCLENBQUM7QUFFRCxhQUFLLE9BQU8sTUFBTSxPQUFPO0FBQ3pCLGFBQUssWUFBWSxJQUFJO0FBRXJCLGFBQUssaUJBQWlCLFNBQVMsTUFBTTtBQUNuQyxlQUFLLFlBQVk7QUFDakIsZUFBSyxhQUFhLEdBQUc7QUFBQSxRQUN2QixDQUFDO0FBRUQsYUFBSyxPQUFPLFlBQVksSUFBSTtBQUFBLE1BQzlCLENBQUM7QUFHRCxZQUFNLHFCQUFxQixLQUFLLFVBQVUsT0FBTyxDQUFDLE1BQU0sQ0FBQyxFQUFFLFVBQVUsQ0FBQyxFQUFFLFFBQVEsRUFBRTtBQUNsRixVQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGFBQUssV0FBVyxjQUFjLGtFQUFrRSxLQUFLLEtBQUs7QUFDMUcsYUFBSyxjQUFjLFdBQVc7QUFDOUIsYUFBSyxjQUFjLFlBQVk7QUFDL0IsYUFBSyxjQUFjLGNBQWMsS0FBSyxRQUFRLElBQUksOEJBQThCO0FBQ2hGLGFBQUssV0FBVyxXQUFXO0FBQzNCLGFBQUssV0FBVyxjQUFjO0FBQUEsTUFDaEMsT0FBTztBQUNMLGFBQUssY0FBYyxZQUFZO0FBQy9CLGFBQUssY0FBYyxXQUFXLEtBQUssbUJBQW1CO0FBQ3RELGFBQUssY0FBYyxjQUNqQixLQUFLLG1CQUFtQixJQUNwQixrQkFBa0IsS0FBSyxnQkFBZ0IsT0FDdkM7QUFFTixZQUFJLGdCQUFnQixXQUFXLEdBQUc7QUFDaEMsZ0JBQU0sYUFBYSxlQUFlO0FBQ2xDLGVBQUssV0FBVyxXQUFXO0FBQzNCLGNBQUksWUFBWTtBQUNkLGlCQUFLLFdBQVcsY0FBYyxRQUFRLFFBQVEsWUFBWSxZQUFZLFlBQVksSUFBSSxhQUFhO0FBQ25HLGlCQUFLLFdBQVcsY0FBYywwQkFBMEIsWUFBWSxJQUFJLFFBQVEsWUFBWSxTQUFTLGFBQWE7QUFBQSxVQUNwSCxPQUFPO0FBQ0wsaUJBQUssV0FBVyxjQUNkLHFCQUFxQixJQUNqQixRQUFRLGtCQUFrQixnQkFBZ0IsS0FBSyxhQUFhLENBQUMsS0FDN0QsYUFBYSxLQUFLLGFBQWEsQ0FBQztBQUN0QyxpQkFBSyxXQUFXLGNBQWMsVUFBVSxhQUFhLGVBQWUsQ0FBQyxLQUFLLFlBQVksSUFBSSxhQUFhLElBQUksUUFBUSxZQUFZO0FBQUEsVUFDakk7QUFBQSxRQUNGLE9BQU87QUFDTCxlQUFLLFdBQVcsV0FBVztBQUMzQixlQUFLLFdBQVcsY0FBYyxxQkFBcUIsZ0JBQWdCLE1BQU07QUFDekUsZUFBSyxXQUFXLGNBQWMsY0FBYyxnQkFBZ0IsTUFBTSxlQUFlLGVBQWUsSUFBSSxhQUFhLElBQUksUUFBUSxZQUFZO0FBQUEsUUFDM0k7QUFBQSxNQUNGO0FBR0E7QUFBQSxRQUNFLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMO0FBQUEsUUFDQSxLQUFLO0FBQUEsUUFDTCxDQUFDLFFBQVE7QUFDUCxlQUFLLGtCQUFrQjtBQUN2QixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFlBQ0osS0FBSyxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsZUFBZSxLQUFLLGVBQWUsS0FDOUQsS0FBSyxRQUFRLEtBQUssUUFBUSxTQUFTLENBQUM7QUFDdEMsVUFBSSxXQUFXO0FBQ2IsY0FBTSxJQUFJLFFBQVE7QUFDbEIsYUFBSyxnQkFBZ0IsY0FDbkIsT0FBTyxVQUFVLFVBQVUsYUFBVSxFQUFFLENBQUMsRUFBRSxVQUFVLElBQUksVUFBVSxVQUFVLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLFVBQVUsSUFBSSxVQUFVLFVBQVUsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsVUFBVSxJQUFJLFVBQVUsVUFBVSxDQUFDLENBQUMsYUFBVSxVQUFVLFNBQVMsT0FDeE0sVUFBVSxnQkFBZ0IsZ0JBQVEsVUFBVSxhQUFhLEtBQUs7QUFBQSxNQUNuRTtBQUdBLFdBQUssd0JBQXdCO0FBQUEsSUFDL0I7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxpQkFBVyxNQUFNLEtBQUssV0FBVztBQUMvQixjQUFNLFNBQVMsS0FBSyxpQkFBaUIsSUFBSSxHQUFHLEVBQUU7QUFDOUMsWUFBSSxDQUFDLE9BQVE7QUFDYixjQUFNLE1BQU0sT0FBTyxXQUFXLElBQUk7QUFDbEMsWUFBSSxLQUFLO0FBQ1AsNkJBQW1CLEtBQUssT0FBTyxPQUFPLE9BQU8sUUFBUSxLQUFLLFdBQVcsSUFBSSxLQUFLLFFBQVE7QUFBQSxRQUN4RjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssV0FBVyxTQUFTO0FBQzNCLG1CQUFXLE1BQU0sY0FBYztBQUM3QixnQkFBTSxTQUFTLEtBQUsscUJBQXFCLElBQUksR0FBRyxFQUFFO0FBQ2xELGNBQUksQ0FBQyxPQUFRO0FBQ2IsZ0JBQU0sTUFBTSxPQUFPLFdBQVcsSUFBSTtBQUNsQyxjQUFJLEtBQUs7QUFDUDtBQUFBLGNBQ0U7QUFBQSxjQUNBLE9BQU87QUFBQSxjQUNQLE9BQU87QUFBQSxjQUNQLEdBQUc7QUFBQSxjQUNILEtBQUssc0JBQXNCLEdBQUcsRUFBRTtBQUFBLGNBQ2hDLEtBQUs7QUFBQSxZQUNQO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsVUFBSSxDQUFDLEtBQUssbUJBQW1CLFVBQVUsU0FBUyxRQUFRLEtBQUssS0FBSyxrQkFBa0I7QUFDbEYsY0FBTSxNQUFNLEtBQUssV0FBVyxXQUFXLElBQUk7QUFDM0MsWUFBSSxLQUFLO0FBQ1A7QUFBQSxZQUNFO0FBQUEsWUFDQSxLQUFLLFdBQVc7QUFBQSxZQUNoQixLQUFLLFdBQVc7QUFBQSxZQUNoQixLQUFLO0FBQUEsWUFDTCxLQUFLO0FBQUEsWUFDTCxLQUFLO0FBQUEsVUFDUDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsS0FBSyxJQUFrQjtBQUM3QixVQUFJLEtBQUssT0FBUTtBQUNqQixXQUFLLFlBQVk7QUFDakIsV0FBSyxTQUFTLE9BQU8sRUFBRTtBQUN2QixXQUFLLFNBQVMsT0FBTztBQUNyQixXQUFLLHdCQUF3QjtBQUFBLElBQy9CO0FBQUEsSUFFUSxLQUFLLEtBQW1CO0FBQzlCLFlBQU0sS0FBSyxLQUFLLEtBQUssTUFBTSxLQUFLLFdBQVcsS0FBTSxHQUFHO0FBQ3BELFdBQUssVUFBVTtBQUNmLFdBQUssS0FBSyxFQUFFO0FBQ1osNEJBQXNCLENBQUMsT0FBTyxLQUFLLEtBQUssRUFBRSxDQUFDO0FBQUEsSUFDN0M7QUFBQSxJQUVRLG1CQUFzQztBQUM1QyxZQUFNLFNBQVMsS0FBSyxVQUFVLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxNQUFNO0FBQ3JELFlBQU0sU0FBUyxPQUFPLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxPQUFPO0FBQzlDLFlBQU0sV0FBVyxPQUFPLE9BQU8sQ0FBQyxNQUFNLEVBQUUsUUFBUTtBQUNoRCxZQUFNLE1BQU0sS0FBSyxxQkFBcUIsS0FBSyxTQUFTO0FBQ3BELFlBQU0sU0FBUyxLQUFLLE9BQU8sSUFBSSxDQUFDLElBQUksSUFBSSxDQUFDLElBQUksSUFBSSxDQUFDLEtBQUssQ0FBQztBQUV4RCxhQUFPO0FBQUEsUUFDTCxRQUFRLEtBQUs7QUFBQSxRQUNiLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFlBQVksS0FBSztBQUFBLFFBQ2pCLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTyxLQUFLO0FBQUEsUUFDWixXQUFXLEtBQUs7QUFBQSxRQUNoQixVQUFVLE9BQU8sT0FBTyxDQUFDLEtBQUssTUFBTSxNQUFNLEVBQUUsVUFBVSxDQUFDO0FBQUEsUUFDdkQsY0FBYztBQUFBLFFBQ2QsZUFBZSxTQUFTO0FBQUEsUUFDeEIsYUFBYSxPQUFPO0FBQUEsUUFDcEIsaUJBQWlCLEtBQUs7QUFBQSxRQUN0QixtQkFBbUIsS0FBSztBQUFBLFFBQ3hCLFFBQVE7QUFBQSxVQUNOLFNBQVMsS0FBSztBQUFBLFVBQ2QsWUFBWSxLQUFLO0FBQUEsVUFDakIsV0FBVyxLQUFLO0FBQUEsVUFDaEIsVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsZUFBcUI7QUFDM0IsWUFBTSxPQUFPO0FBQ2IsWUFBTSxTQUFxQjtBQUFBLFFBQ3pCLElBQUksUUFBUTtBQUNWLGlCQUFPLEtBQUssaUJBQWlCO0FBQUEsUUFDL0I7QUFBQSxRQUNBLElBQUksU0FBaUI7QUFDbkIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxLQUFLLEVBQUU7QUFBQSxVQUNkO0FBQUEsUUFDRjtBQUFBLFFBQ0EsUUFBUTtBQUNOLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxTQUFTO0FBQ1AsZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLGNBQWMsSUFBZTtBQUMzQixlQUFLLFlBQVksRUFBRTtBQUFBLFFBQ3JCO0FBQUEsUUFDQSxVQUFVLElBQWdCO0FBQ3hCLGVBQUssVUFBVSxFQUFFO0FBQUEsUUFDbkI7QUFBQSxRQUNBLGFBQWEsT0FBZTtBQUMxQixlQUFLLGFBQWEsS0FBSztBQUFBLFFBQ3pCO0FBQUEsUUFDQSxhQUFhLE9BQWU7QUFDMUIsZUFBSyxhQUFhLEtBQUs7QUFBQSxRQUN6QjtBQUFBLFFBQ0Esc0JBQXNCO0FBQ3BCLGlCQUFPLEtBQUssb0JBQW9CO0FBQUEsUUFDbEM7QUFBQSxRQUNBLG9CQUFvQjtBQUNsQixpQkFBTyxLQUFLLGtCQUFrQjtBQUFBLFFBQ2hDO0FBQUEsTUFDRjtBQUNBLGFBQU8sT0FBTztBQUFBLElBQ2hCO0FBQUEsRUFDRjtBQUVBLFdBQVMsYUFBYSxTQUE2QjtBQUNqRCxXQUFPLEdBQUcsUUFBUSxDQUFDLEVBQUUsSUFBSSxNQUFNLFFBQVEsQ0FBQyxFQUFFLElBQUk7QUFBQSxFQUNoRDtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUk7QUFDRixZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCLFFBQVE7QUFBQSxJQUVSO0FBQ0EsUUFBSSxlQUFlO0FBQUEsRUFDckI7QUFFQSxPQUFLOyIsCiAgIm5hbWVzIjogW10KfQo=
