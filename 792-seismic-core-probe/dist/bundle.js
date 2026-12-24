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

  // ../tmp/pf-build-phaser-shim-2UQkpd/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-2UQkpd/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ProbeScene.ts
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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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

  // src/config/layers.ts
  var WORLD_WIDTH = 1400;
  var WORLD_HEIGHT = 4720;
  var SURFACE_Y = 175;
  var CORE_CENTER_Y = 4560;
  var EARTH_RADIUS_KM = 6371;
  var LAYERS = [
    {
      id: "surface",
      name: "SURFACE STATION",
      shortName: "Surface",
      yStart: 0,
      yEnd: SURFACE_Y,
      depthStartKm: 0,
      depthEndKm: 0,
      colorTop: 330781,
      colorBottom: 728896,
      accentColor: 3723519,
      ambientHeatPerSec: -28,
      pWaveSpeed: 420,
      sWaveSpeed: 260,
      blocksSWaves: false,
      refractionIndex: 1,
      subtitle: "Borehole Station Alpha \u2014 Repair, Bank Data & Upgrade"
    },
    {
      id: "crust",
      name: "CONTINENTAL CRUST",
      shortName: "Crust",
      yStart: SURFACE_Y,
      yEnd: 940,
      depthStartKm: 0,
      depthEndKm: 400,
      colorTop: 862290,
      colorBottom: 1459322,
      accentColor: 4576511,
      ambientHeatPerSec: 1.2,
      pWaveSpeed: 440,
      sWaveSpeed: 265,
      blocksSWaves: false,
      refractionIndex: 1.05,
      subtitle: "Cool Sapphire Strata \xB7 Active Fault Plates"
    },
    {
      id: "upper_mantle",
      name: "UPPER MANTLE",
      shortName: "Upper Mantle",
      yStart: 940,
      yEnd: 1880,
      depthStartKm: 400,
      depthEndKm: 1800,
      colorTop: 2497866,
      colorBottom: 7022620,
      accentColor: 16747576,
      ambientHeatPerSec: 3.4,
      pWaveSpeed: 510,
      sWaveSpeed: 300,
      blocksSWaves: false,
      refractionIndex: 1.22,
      subtitle: "Convection Currents \xB7 Rising Magma Pockets"
    },
    {
      id: "lower_mantle",
      name: "LOWER MANTLE",
      shortName: "Lower Mantle",
      yStart: 1880,
      yEnd: 2880,
      depthStartKm: 1800,
      depthEndKm: 2900,
      colorTop: 8003860,
      colorBottom: 12729358,
      accentColor: 16734751,
      ambientHeatPerSec: 6.2,
      pWaveSpeed: 590,
      sWaveSpeed: 335,
      blocksSWaves: false,
      refractionIndex: 1.4,
      subtitle: "High-Pressure Perovskite \xB7 Core-Mantle Boundary Ahead"
    },
    {
      id: "outer_core",
      name: "LIQUID OUTER CORE",
      shortName: "Outer Core",
      yStart: 2880,
      yEnd: 3920,
      depthStartKm: 2900,
      depthEndKm: 5150,
      colorTop: 14248712,
      colorBottom: 16757529,
      accentColor: 16766023,
      ambientHeatPerSec: 9.5,
      pWaveSpeed: 360,
      sWaveSpeed: 0,
      blocksSWaves: true,
      refractionIndex: 1.75,
      subtitle: "Molten Iron-Nickel \xB7 S-Wave Shadow Zone!"
    },
    {
      id: "inner_core",
      name: "SOLID INNER CORE",
      shortName: "Inner Core",
      yStart: 3920,
      yEnd: WORLD_HEIGHT,
      depthStartKm: 5150,
      depthEndKm: EARTH_RADIUS_KM,
      colorTop: 16764749,
      colorBottom: 16775391,
      accentColor: 16777215,
      ambientHeatPerSec: 13,
      pWaveSpeed: 640,
      sWaveSpeed: 290,
      blocksSWaves: false,
      refractionIndex: 1.3,
      subtitle: "White-Hot Crystalline Iron Core \xB7 6,371 km"
    }
  ];
  var UPGRADES = [
    {
      id: "cooling",
      name: "Cryo-Cooling Loop",
      desc: "Increases thermal capacity and slows deep-Earth heat buildup.",
      maxLevel: 4,
      costs: [60, 140, 260, 420]
    },
    {
      id: "pulse",
      name: "Seismic Resonator",
      desc: "Expands P/S-wave scan range and shatters thicker blocking rock.",
      maxLevel: 4,
      costs: [70, 150, 270, 440]
    },
    {
      id: "hull",
      name: "Diamond-Titanium Hull",
      desc: "Reinforces hull integrity against tectonic impacts and overheat.",
      maxLevel: 4,
      costs: [65, 145, 250, 410]
    },
    {
      id: "engine",
      name: "Ion Thruster Array",
      desc: "Boosts dive speed and lateral evasion around magma pockets.",
      maxLevel: 4,
      costs: [55, 130, 230, 380]
    }
  ];
  function getLayerAtY(y) {
    for (let i = LAYERS.length - 1; i >= 0; i--) {
      if (y >= LAYERS[i].yStart) return LAYERS[i];
    }
    return LAYERS[0];
  }
  function getDepthKmAtY(y) {
    if (y <= SURFACE_Y) return 0;
    const layer = getLayerAtY(y);
    if (layer.id === "surface") return 0;
    const spanY = Math.max(1, layer.yEnd - layer.yStart);
    const t = Math.max(0, Math.min(1, (y - layer.yStart) / spanY));
    return Math.round(layer.depthStartKm + t * (layer.depthEndKm - layer.depthStartKm));
  }
  function getShaftBoundsAtY(y) {
    const progress = Math.max(0, Math.min(1, (y - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y)));
    const halfWidth = 590 - progress * 170;
    const center = WORLD_WIDTH * 0.5;
    return {
      left: center - halfWidth,
      right: center + halfWidth
    };
  }
  function computeProbeStats(levels) {
    return {
      maxHull: 100 + levels.hull * 35,
      maxHeat: 100 + levels.cooling * 30,
      coolingRate: 1 + levels.cooling * 0.24,
      pulseRange: 250 + levels.pulse * 65,
      pulsePower: 1 + levels.pulse * 0.65,
      pulseCooldown: Math.max(0.45, 0.85 - levels.pulse * 0.1),
      moveSpeed: 295 + levels.engine * 48
    };
  }

  // src/systems/seismicWaves.ts
  var NUM_RAYS = 40;
  var SeismicWaveSystem = class {
    pulses = [];
    persistentShadows = [];
    clear() {
      this.pulses = [];
      this.persistentShadows = [];
    }
    emitPulse(x, y, maxRange, heavy) {
      const startLayer = getLayerAtY(y);
      const pRays = [];
      const sRays = [];
      const effectiveRange = heavy ? maxRange * 1.28 : maxRange;
      for (let i = 0; i < NUM_RAYS; i++) {
        const angle = i / NUM_RAYS * Math.PI * 2;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        pRays.push({
          x,
          y,
          vx: dx * startLayer.pWaveSpeed,
          vy: dy * startLayer.pWaveSpeed,
          dirX: dx,
          dirY: dy,
          alive: true,
          blockedByLiquid: false,
          refracted: false,
          lastLayerId: startLayer.id,
          trail: [{ x, y }]
        });
        sRays.push({
          x,
          y,
          vx: dx * startLayer.sWaveSpeed,
          vy: dy * startLayer.sWaveSpeed,
          dirX: dx,
          dirY: dy,
          alive: !startLayer.blocksSWaves,
          blockedByLiquid: startLayer.blocksSWaves,
          refracted: false,
          lastLayerId: startLayer.id,
          trail: [{ x, y }]
        });
      }
      const pulse = {
        originX: x,
        originY: y,
        heavy,
        maxRange: effectiveRange,
        elapsed: 0,
        duration: Math.max(0.85, effectiveRange / 360),
        pRays,
        sRays,
        shadowMarks: [],
        hitScanIds: /* @__PURE__ */ new Set(),
        hitAnomalyIds: /* @__PURE__ */ new Set(),
        hitBarrierIds: /* @__PURE__ */ new Set(),
        triggeredShadowEvent: false
      };
      if (startLayer.blocksSWaves) {
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * Math.PI * 2;
          const mark = {
            x: x + Math.cos(a) * 34,
            y: y + Math.sin(a) * 34,
            dirX: Math.cos(a),
            dirY: Math.sin(a),
            alpha: 0.9,
            length: 110
          };
          pulse.shadowMarks.push(mark);
          this.persistentShadows.push({ ...mark });
        }
        pulse.triggeredShadowEvent = true;
      }
      this.pulses.push(pulse);
      return pulse;
    }
    update(dt, anomalies, callbacks) {
      for (let i = this.persistentShadows.length - 1; i >= 0; i--) {
        this.persistentShadows[i].alpha -= dt * 0.22;
        if (this.persistentShadows[i].alpha <= 0) {
          this.persistentShadows.splice(i, 1);
        }
      }
      for (let pIdx = this.pulses.length - 1; pIdx >= 0; pIdx--) {
        const pulse = this.pulses[pIdx];
        pulse.elapsed += dt;
        if (pulse.elapsed >= pulse.duration) {
          this.pulses.splice(pIdx, 1);
          continue;
        }
        for (const ray of pulse.pRays) {
          if (!ray.alive) continue;
          const layer = getLayerAtY(ray.y);
          if (layer.id !== ray.lastLayerId) {
            const bend = (layer.refractionIndex - 1) * 0.22 * (ray.dirX >= 0 ? 1 : -1);
            const angle = Math.atan2(ray.dirY, ray.dirX) + bend;
            ray.dirX = Math.cos(angle);
            ray.dirY = Math.sin(angle);
            ray.lastLayerId = layer.id;
            ray.refracted = true;
          }
          for (const anom of anomalies) {
            const dx = ray.x - anom.x;
            const dy = ray.y - anom.y;
            const distSq = dx * dx + dy * dy;
            const r = anom.radius * 1.15;
            if (distSq < r * r && distSq > 4) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist;
              const ny = dy / dist;
              const cross = ray.dirX * ny - ray.dirY * nx;
              const turn = (cross >= 0 ? 1 : -1) * anom.refractionStrength * dt * 5.2;
              const a = Math.atan2(ray.dirY, ray.dirX) + turn;
              ray.dirX = Math.cos(a);
              ray.dirY = Math.sin(a);
              ray.refracted = true;
              if (!pulse.hitAnomalyIds.has(anom.id)) {
                pulse.hitAnomalyIds.add(anom.id);
                callbacks.onAnomalyRefract(anom, pulse);
              }
            }
          }
          const speed = layer.pWaveSpeed * (pulse.heavy ? 1.15 : 1);
          ray.x += ray.dirX * speed * dt;
          ray.y += ray.dirY * speed * dt;
          const distFromOrigin = Math.hypot(ray.x - pulse.originX, ray.y - pulse.originY);
          if (distFromOrigin > pulse.maxRange) {
            ray.alive = false;
          } else if (ray.trail.length < 10) {
            const last = ray.trail[ray.trail.length - 1];
            if (Math.hypot(ray.x - last.x, ray.y - last.y) > 22) {
              ray.trail.push({ x: ray.x, y: ray.y });
            }
          }
        }
        for (const ray of pulse.sRays) {
          if (!ray.alive) continue;
          const layer = getLayerAtY(ray.y);
          if (layer.blocksSWaves) {
            ray.alive = false;
            ray.blockedByLiquid = true;
            const mark = {
              x: ray.x,
              y: ray.y,
              dirX: ray.dirX,
              dirY: ray.dirY,
              alpha: 0.92,
              length: 190
            };
            pulse.shadowMarks.push(mark);
            this.persistentShadows.push({ ...mark });
            if (!pulse.triggeredShadowEvent) {
              pulse.triggeredShadowEvent = true;
              callbacks.onShadowZone(ray.x, ray.y, pulse);
            }
            continue;
          }
          for (const anom of anomalies) {
            const dx = ray.x - anom.x;
            const dy = ray.y - anom.y;
            const distSq = dx * dx + dy * dy;
            const r = anom.radius * 1.08;
            if (distSq < r * r && distSq > 4) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist;
              const ny = dy / dist;
              const cross = ray.dirX * ny - ray.dirY * nx;
              const turn = (cross >= 0 ? 1 : -1) * anom.refractionStrength * dt * 4.2;
              const a = Math.atan2(ray.dirY, ray.dirX) + turn;
              ray.dirX = Math.cos(a);
              ray.dirY = Math.sin(a);
              ray.refracted = true;
            }
          }
          const speed = layer.sWaveSpeed * (pulse.heavy ? 1.12 : 1);
          ray.x += ray.dirX * speed * dt;
          ray.y += ray.dirY * speed * dt;
          const distFromOrigin = Math.hypot(ray.x - pulse.originX, ray.y - pulse.originY);
          if (distFromOrigin > pulse.maxRange * 0.85) {
            ray.alive = false;
          }
        }
      }
    }
    render(g) {
      for (const s of this.persistentShadows) {
        const a = Math.max(0, Math.min(1, s.alpha));
        const ex = s.x + s.dirX * s.length;
        const ey = s.y + s.dirY * s.length;
        g.lineStyle(2.5, 12938239, a * 0.55);
        const segments = 5;
        for (let i = 0; i < segments; i += 2) {
          const t0 = i / segments;
          const t1 = (i + 1) / segments;
          g.beginPath();
          g.moveTo(s.x + (ex - s.x) * t0, s.y + (ey - s.y) * t0);
          g.lineTo(s.x + (ex - s.x) * t1, s.y + (ey - s.y) * t1);
          g.strokePath();
        }
        g.fillStyle(15048191, a * 0.85);
        g.fillCircle(s.x, s.y, 3.5);
      }
      for (const pulse of this.pulses) {
        const progress = pulse.elapsed / pulse.duration;
        const alpha = Math.max(0, 1 - progress * progress);
        if (pulse.heavy && progress < 0.5) {
          const r = progress * 2 * pulse.maxRange * 0.72;
          g.lineStyle(5, 16773286, (1 - progress * 2) * 0.85);
          g.strokeCircle(pulse.originX, pulse.originY, r);
        }
        const pColor = pulse.heavy ? 10418431 : 3728127;
        g.lineStyle(pulse.heavy ? 10 : 7, pColor, alpha * 0.24);
        g.beginPath();
        for (let i = 0; i <= pulse.pRays.length; i++) {
          const r = pulse.pRays[i % pulse.pRays.length];
          if (i === 0) g.moveTo(r.x, r.y);
          else g.lineTo(r.x, r.y);
        }
        g.strokePath();
        g.lineStyle(pulse.heavy ? 4.5 : 3.2, pColor, alpha * 0.96);
        g.beginPath();
        for (let i = 0; i <= pulse.pRays.length; i++) {
          const r = pulse.pRays[i % pulse.pRays.length];
          if (i === 0) g.moveTo(r.x, r.y);
          else g.lineTo(r.x, r.y);
        }
        g.strokePath();
        g.lineStyle(1.6, 16777215, alpha * 0.55);
        g.beginPath();
        for (let i = 0; i <= pulse.pRays.length; i++) {
          const r = pulse.pRays[i % pulse.pRays.length];
          if (i === 0) g.moveTo(r.x, r.y);
          else g.lineTo(r.x, r.y);
        }
        g.strokePath();
        for (const r of pulse.pRays) {
          if (r.refracted && r.trail.length > 1) {
            g.lineStyle(2, 8255999, alpha * 0.45);
            g.beginPath();
            g.moveTo(r.trail[0].x, r.trail[0].y);
            for (let j = 1; j < r.trail.length; j++) {
              g.lineTo(r.trail[j].x, r.trail[j].y);
            }
            g.lineTo(r.x, r.y);
            g.strokePath();
          }
        }
        g.lineStyle(pulse.heavy ? 4.2 : 3.2, 16751918, alpha * 0.94);
        for (let i = 0; i < pulse.sRays.length; i++) {
          const a = pulse.sRays[i];
          const b = pulse.sRays[(i + 1) % pulse.sRays.length];
          if (a.blockedByLiquid || b.blockedByLiquid) continue;
          const mx = (a.x + b.x) * 0.5;
          const my = (a.y + b.y) * 0.5;
          const wiggle = Math.sin(pulse.elapsed * 26 + i * 1.4) * 5;
          const nx = a.dirX * wiggle;
          const ny = a.dirY * wiggle;
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(mx + nx, my + ny);
          g.lineTo(b.x, b.y);
          g.strokePath();
        }
      }
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "seismic_core_probe_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bankedData: 0,
    maxDepthKm: 0,
    upgrades: {
      cooling: 0,
      pulse: 0,
      hull: 0,
      engine: 0
    },
    scannedIds: [],
    discoveredAnomalyIds: [],
    shadowZoneDiscovered: false
  };
  async function loadSurveySave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const u = raw.upgrades && typeof raw.upgrades === "object" ? raw.upgrades : DEFAULT_SAVE.upgrades;
    return {
      schemaVersion: 1,
      bankedData: Number.isFinite(raw.bankedData) ? Math.max(0, raw.bankedData) : 0,
      maxDepthKm: Number.isFinite(raw.maxDepthKm) ? Math.max(0, raw.maxDepthKm) : 0,
      upgrades: {
        cooling: Number.isFinite(u.cooling) ? Math.max(0, Math.min(4, u.cooling)) : 0,
        pulse: Number.isFinite(u.pulse) ? Math.max(0, Math.min(4, u.pulse)) : 0,
        hull: Number.isFinite(u.hull) ? Math.max(0, Math.min(4, u.hull)) : 0,
        engine: Number.isFinite(u.engine) ? Math.max(0, Math.min(4, u.engine)) : 0
      },
      scannedIds: Array.isArray(raw.scannedIds) ? raw.scannedIds.filter((s) => typeof s === "string") : [],
      discoveredAnomalyIds: Array.isArray(raw.discoveredAnomalyIds) ? raw.discoveredAnomalyIds.filter((s) => typeof s === "string") : [],
      shadowZoneDiscovered: Boolean(raw.shadowZoneDiscovered)
    };
  }
  async function persistSurveySave(data) {
    try {
      await saveState(SAVE_KEY, data);
    } catch {
    }
  }
  async function clearSurveySave() {
    try {
      await deleteState(SAVE_KEY);
    } catch {
    }
  }

  // src/systems/worldData.ts
  var CX = WORLD_WIDTH * 0.5;
  function createWorldLayout() {
    const scanNodes = [
      // CRUST (y: 175..940) — 5 nodes
      { id: "c1", layerId: "crust", x: CX - 140, y: 340, label: "Granite Fracture", dataValue: 35, scanned: false, scanProgress: 0, kind: "fault" },
      { id: "c2", layerId: "crust", x: CX + 210, y: 460, label: "Basalt Sill", dataValue: 40, scanned: false, scanProgress: 0, kind: "geode" },
      { id: "c3", layerId: "crust", x: CX - 260, y: 610, label: "Kola Thermal Vein", dataValue: 45, scanned: false, scanProgress: 0, kind: "fault" },
      { id: "c4", layerId: "crust", x: CX + 70, y: 740, label: "Moho Discontinuity", dataValue: 55, scanned: false, scanProgress: 0, kind: "geode" },
      { id: "c5", layerId: "crust", x: CX + 290, y: 865, label: "Subduction Seam", dataValue: 55, scanned: false, scanProgress: 0, kind: "fault" },
      // UPPER MANTLE (y: 940..1880) — 5 nodes
      { id: "um1", layerId: "upper_mantle", x: CX - 220, y: 1090, label: "Olivine Deposit", dataValue: 65, scanned: false, scanProgress: 0, kind: "geode" },
      { id: "um2", layerId: "upper_mantle", x: CX + 240, y: 1240, label: "Asthenosphere Shear", dataValue: 70, scanned: false, scanProgress: 0, kind: "fault" },
      { id: "um3", layerId: "upper_mantle", x: CX - 40, y: 1420, label: "Mantle Plume Root", dataValue: 75, scanned: false, scanProgress: 0, kind: "plume" },
      { id: "um4", layerId: "upper_mantle", x: CX - 300, y: 1610, label: "Spinel Transition", dataValue: 80, scanned: false, scanProgress: 0, kind: "geode" },
      { id: "um5", layerId: "upper_mantle", x: CX + 210, y: 1785, label: "660 km Boundary", dataValue: 85, scanned: false, scanProgress: 0, kind: "fault" },
      // LOWER MANTLE (y: 1880..2880) — 5 nodes
      { id: "lm1", layerId: "lower_mantle", x: CX - 190, y: 2040, label: "Bridgmanite Lens", dataValue: 95, scanned: false, scanProgress: 0, kind: "geode" },
      { id: "lm2", layerId: "lower_mantle", x: CX + 260, y: 2210, label: "Deep Slab Graveyard", dataValue: 100, scanned: false, scanProgress: 0, kind: "fault" },
      { id: "lm3", layerId: "lower_mantle", x: CX - 270, y: 2420, label: "Superplume Conduit", dataValue: 110, scanned: false, scanProgress: 0, kind: "plume" },
      { id: "lm4", layerId: "lower_mantle", x: CX + 40, y: 2640, label: "D'' Boundary Layer", dataValue: 120, scanned: false, scanProgress: 0, kind: "geode" },
      { id: "lm5", layerId: "lower_mantle", x: CX - 110, y: 2810, label: "Gutenberg Horizon", dataValue: 130, scanned: false, scanProgress: 0, kind: "shadow_marker" },
      // LIQUID OUTER CORE (y: 2880..3920) — 5 nodes
      { id: "oc1", layerId: "outer_core", x: CX + 170, y: 3040, label: "S-Wave Shadow Rim", dataValue: 140, scanned: false, scanProgress: 0, kind: "shadow_marker" },
      { id: "oc2", layerId: "outer_core", x: CX - 210, y: 3230, label: "Geodynamo Vortex", dataValue: 150, scanned: false, scanProgress: 0, kind: "plume" },
      { id: "oc3", layerId: "outer_core", x: CX + 45, y: 3440, label: "Molten Iron Eddy", dataValue: 160, scanned: false, scanProgress: 0, kind: "shadow_marker" },
      { id: "oc4", layerId: "outer_core", x: CX - 170, y: 3660, label: "Magnetic Flux Column", dataValue: 170, scanned: false, scanProgress: 0, kind: "plume" },
      { id: "oc5", layerId: "outer_core", x: CX + 190, y: 3845, label: "Lehmann Boundary", dataValue: 185, scanned: false, scanProgress: 0, kind: "shadow_marker" },
      // SOLID INNER CORE (y: 3920..4640) — 5 nodes
      { id: "ic1", layerId: "inner_core", x: CX - 150, y: 4070, label: "Iron-Nickel Dendrite", dataValue: 200, scanned: false, scanProgress: 0, kind: "crystal" },
      { id: "ic2", layerId: "inner_core", x: CX + 165, y: 4185, label: "Anisotropic Lattice", dataValue: 215, scanned: false, scanProgress: 0, kind: "crystal" },
      { id: "ic3", layerId: "inner_core", x: CX - 190, y: 4330, label: "Super-Rotation Axis", dataValue: 230, scanned: false, scanProgress: 0, kind: "crystal" },
      { id: "ic4", layerId: "inner_core", x: CX + 145, y: 4430, label: "Hexagonal Core Matrix", dataValue: 245, scanned: false, scanProgress: 0, kind: "crystal" },
      { id: "ic5", layerId: "inner_core", x: CX, y: 4545, label: "Planetary Center (6,371 km)", dataValue: 350, scanned: false, scanProgress: 0, kind: "crystal" }
    ];
    const anomalies = [
      { id: "a1", x: CX + 165, y: 560, radius: 66, refractionStrength: 0.48, discovered: false, dataValue: 45 },
      { id: "a2", x: CX - 110, y: 1290, radius: 74, refractionStrength: 0.62, discovered: false, dataValue: 75 },
      { id: "a3", x: CX + 135, y: 1680, radius: 78, refractionStrength: 0.68, discovered: false, dataValue: 90 },
      { id: "a4", x: CX - 75, y: 2310, radius: 86, refractionStrength: 0.78, discovered: false, dataValue: 115 },
      { id: "a5", x: CX + 140, y: 2710, radius: 84, refractionStrength: 0.85, discovered: false, dataValue: 130 },
      { id: "a6", x: CX - 65, y: 3340, radius: 88, refractionStrength: 0.92, discovered: false, dataValue: 155 },
      { id: "a7", x: CX + 65, y: 4265, radius: 80, refractionStrength: 0.88, discovered: false, dataValue: 195 }
    ];
    const magmaPockets = [
      { id: "m1", x: CX - 260, y: 800, radius: 68, heatRate: 18, phase: 0.4 },
      { id: "m2", x: CX + 170, y: 1120, radius: 78, heatRate: 24, phase: 1.2 },
      { id: "m3", x: CX - 200, y: 1490, radius: 84, heatRate: 28, phase: 2.1 },
      { id: "m4", x: CX + 280, y: 1620, radius: 76, heatRate: 28, phase: 3 },
      { id: "m5", x: CX + 90, y: 2070, radius: 92, heatRate: 34, phase: 0.8 },
      { id: "m6", x: CX - 220, y: 2530, radius: 94, heatRate: 36, phase: 1.9 },
      { id: "m7", x: CX + 240, y: 2740, radius: 86, heatRate: 38, phase: 2.6 },
      { id: "m8", x: CX - 130, y: 3110, radius: 95, heatRate: 42, phase: 0.2 },
      { id: "m9", x: CX + 205, y: 3530, radius: 98, heatRate: 44, phase: 1.5 },
      { id: "m10", x: CX - 190, y: 3780, radius: 90, heatRate: 45, phase: 2.8 },
      { id: "m11", x: CX + 40, y: 4120, radius: 86, heatRate: 48, phase: 0.9 },
      { id: "m12", x: CX - 80, y: 4390, radius: 82, heatRate: 50, phase: 2.2 }
    ];
    const tectonicPlates = [
      { id: "tp1", y: 410, x: CX - 160, minX: CX - 420, maxX: CX + 240, width: 240, height: 32, speed: 68, dir: 1, color: 1856910 },
      { id: "tp2", y: 690, x: CX + 180, minX: CX - 280, maxX: CX + 420, width: 250, height: 34, speed: 82, dir: -1, color: 2251929 },
      { id: "tp3", y: 1185, x: CX - 100, minX: CX - 410, maxX: CX + 220, width: 260, height: 36, speed: 95, dir: 1, color: 7221540 },
      { id: "tp4", y: 1550, x: CX + 120, minX: CX - 260, maxX: CX + 410, width: 270, height: 36, speed: 108, dir: -1, color: 8532768 },
      { id: "tp5", y: 2150, x: CX - 80, minX: CX - 380, maxX: CX + 220, width: 280, height: 38, speed: 122, dir: 1, color: 10893332 },
      { id: "tp6", y: 2590, x: CX + 110, minX: CX - 240, maxX: CX + 370, width: 270, height: 38, speed: 132, dir: -1, color: 12863506 }
    ];
    const rockBarriers = [
      { id: "rb1", x: CX, y: 515, hp: 1.5, maxHp: 1.5, destroyed: false, radius: 52 },
      { id: "rb2", x: CX - 140, y: 890, hp: 1.8, maxHp: 1.8, destroyed: false, radius: 54 },
      { id: "rb3", x: CX + 150, y: 920, hp: 1.8, maxHp: 1.8, destroyed: false, radius: 54 },
      { id: "rb4", x: CX + 40, y: 1360, hp: 2.2, maxHp: 2.2, destroyed: false, radius: 56 },
      { id: "rb5", x: CX - 180, y: 1840, hp: 2.6, maxHp: 2.6, destroyed: false, radius: 58 },
      { id: "rb6", x: CX + 140, y: 1860, hp: 2.6, maxHp: 2.6, destroyed: false, radius: 58 },
      { id: "rb7", x: CX - 40, y: 2370, hp: 3, maxHp: 3, destroyed: false, radius: 60 },
      { id: "rb8", x: CX + 160, y: 2845, hp: 3.2, maxHp: 3.2, destroyed: false, radius: 60 },
      { id: "rb9", x: CX - 145, y: 2845, hp: 3.2, maxHp: 3.2, destroyed: false, radius: 60 }
    ];
    const coolantPods = [
      { id: "cp1", x: CX + 270, y: 360, collected: false, respawnTimer: 0 },
      { id: "cp2", x: CX - 300, y: 760, collected: false, respawnTimer: 0 },
      { id: "cp3", x: CX + 10, y: 1030, collected: false, respawnTimer: 0 },
      { id: "cp4", x: CX - 280, y: 1390, collected: false, respawnTimer: 0 },
      { id: "cp5", x: CX + 290, y: 1740, collected: false, respawnTimer: 0 },
      { id: "cp6", x: CX - 260, y: 2010, collected: false, respawnTimer: 0 },
      { id: "cp7", x: CX + 230, y: 2440, collected: false, respawnTimer: 0 },
      { id: "cp8", x: CX - 15, y: 2770, collected: false, respawnTimer: 0 },
      { id: "cp9", x: CX - 240, y: 3060, collected: false, respawnTimer: 0 },
      { id: "cp10", x: CX + 235, y: 3320, collected: false, respawnTimer: 0 },
      { id: "cp11", x: CX - 30, y: 3620, collected: false, respawnTimer: 0 },
      { id: "cp12", x: CX + 180, y: 3980, collected: false, respawnTimer: 0 },
      { id: "cp13", x: CX - 165, y: 4230, collected: false, respawnTimer: 0 },
      { id: "cp14", x: CX + 115, y: 4475, collected: false, respawnTimer: 0 }
    ];
    return {
      scanNodes,
      anomalies,
      magmaPockets,
      tectonicPlates,
      rockBarriers,
      coolantPods
    };
  }

  // src/scenes/ProbeScene.ts
  var ProbeScene = class extends import_phaser.default.Scene {
    audio;
    hud;
    waves = new SeismicWaveSystem();
    layout;
    // Game state
    screen = "title";
    paused = false;
    upgradesOpen = false;
    victoryShown = false;
    probeX = WORLD_WIDTH * 0.5;
    probeY = SURFACE_Y + 35;
    probeVx = 0;
    probeVy = 0;
    probeAngle = 0;
    hull = 100;
    heat = 0;
    bankedData = 0;
    carriedData = 0;
    maxDepthKm = 0;
    upgrades = { cooling: 0, pulse: 0, hull: 0, engine: 0 };
    shadowZoneDiscovered = false;
    reeling = false;
    docked = true;
    wasDocked = true;
    lastLayerId = "surface";
    pulseCooldown = 0;
    damageInvuln = 0;
    heatWarnTimer = 0;
    simTime = 0;
    // Input state
    keys;
    chargingPulse = false;
    chargeTime = 0;
    pointerDragActive = false;
    dragStartX = 0;
    dragStartY = 0;
    dragVecX = 0;
    dragVecY = 0;
    pointerDownTime = 0;
    // Display objects
    bgGraphics;
    dynamicGraphics;
    waveGraphics;
    minimapGraphics;
    probeSprite;
    surfaceRigSprite;
    barrierSprites = /* @__PURE__ */ new Map();
    anomalySprites = /* @__PURE__ */ new Map();
    coolantSprites = /* @__PURE__ */ new Map();
    floatingTexts = [];
    shards = [];
    layerLabels = [];
    unsubscribeAutoSave = null;
    onResizeBound;
    constructor() {
      super({ key: "ProbeScene" });
    }
    init(data) {
      if (data?.audio) this.audio = data.audio;
      if (data?.hud) this.hud = data.hud;
      this.paused = false;
      this.upgradesOpen = false;
      this.chargingPulse = false;
      this.chargeTime = 0;
      this.pointerDragActive = false;
      this.dragVecX = 0;
      this.dragVecY = 0;
      this.floatingTexts = [];
      this.shards = [];
      this.layerLabels = [];
      this.barrierSprites.clear();
      this.anomalySprites.clear();
      this.coolantSprites.clear();
      this.waves.clear();
    }
    preload() {
      if (!this.textures.exists("probe")) {
        this.load.image("probe", "assets/sprites/probe.png");
      }
      if (!this.textures.exists("coolant_pod")) {
        this.load.image("coolant_pod", "assets/sprites/coolant_pod.png");
      }
      if (!this.textures.exists("surface_rig")) {
        this.load.image("surface_rig", "assets/sprites/surface_rig.png");
      }
      if (!this.textures.exists("anomaly_core")) {
        this.load.image("anomaly_core", "assets/sprites/anomaly_core.png");
      }
      if (!this.textures.exists("rock_barrier")) {
        this.load.spritesheet("rock_barrier", "assets/sprites/rock_barrier_2x1.png", {
          frameWidth: 512,
          frameHeight: 512
        });
      }
    }
    create() {
      this.layout = createWorldLayout();
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.cameras.main.setBackgroundColor("#050c1d");
      this.bgGraphics = this.add.graphics().setDepth(0);
      this.drawCutawayEarthBackdrop();
      this.surfaceRigSprite = this.add.image(WORLD_WIDTH * 0.5, SURFACE_Y - 76, "surface_rig").setScale(0.72).setDepth(4);
      this.dynamicGraphics = this.add.graphics().setDepth(5);
      for (const anom of this.layout.anomalies) {
        const sp = this.add.image(anom.x, anom.y, "anomaly_core").setScale(anom.radius * 1.45 / 256).setAlpha(0.28).setDepth(6);
        this.anomalySprites.set(anom.id, sp);
      }
      for (const rb of this.layout.rockBarriers) {
        const sp = this.add.sprite(rb.x, rb.y, "rock_barrier", 0).setScale(rb.radius * 2.5 / 512).setDepth(7);
        this.barrierSprites.set(rb.id, sp);
      }
      for (const pod of this.layout.coolantPods) {
        const sp = this.add.image(pod.x, pod.y, "coolant_pod").setScale(0.24).setDepth(7);
        this.coolantSprites.set(pod.id, sp);
      }
      this.probeSprite = this.add.image(this.probeX, this.probeY, "probe").setScale(0.32).setDepth(10);
      this.waveGraphics = this.add.graphics().setDepth(12);
      this.minimapGraphics = this.add.graphics().setScrollFactor(0).setDepth(20);
      this.cameras.main.startFollow(this.probeSprite, true, 0.12, 0.12);
      const kb = this.input.keyboard;
      this.keys = {
        up: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
        down: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
        left: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
        right: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
        w: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
        a: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
        s: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
        d: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
        space: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
        shift: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT),
        r: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R),
        u: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.U),
        m: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M)
      };
      kb.on("keydown-SPACE", () => {
        if (this.screen === "playing" && !this.upgradesOpen) {
          this.startPulseCharge();
        }
      });
      kb.on("keyup-SPACE", () => {
        if (this.chargingPulse) {
          this.releasePulseCharge();
        }
      });
      kb.on("keydown-R", () => {
        if (this.screen === "playing" && !this.upgradesOpen) {
          this.toggleReel();
        }
      });
      kb.on("keydown-U", () => {
        if (this.screen === "playing" && this.docked) {
          this.setUpgradesOpen(!this.upgradesOpen);
        }
      });
      kb.on("keydown-M", () => {
        const muted = this.audio.toggleMute();
        this.hud.setMutedLabel(muted);
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.upgradesOpen) return;
        this.audio.unlockAndStartBgm();
        this.pointerDragActive = true;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.dragVecX = 0;
        this.dragVecY = 0;
        this.pointerDownTime = this.simTime;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerDragActive || !pointer.isDown) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          const clamped = Math.min(1, dist / 75);
          this.dragVecX = dx / dist * clamped;
          this.dragVecY = dy / dist * clamped;
        } else {
          this.dragVecX = 0;
          this.dragVecY = 0;
        }
      });
      this.input.on("pointerup", () => {
        if (!this.pointerDragActive) return;
        const moved = Math.hypot(this.dragVecX, this.dragVecY) > 0.18;
        const held = this.simTime - this.pointerDownTime;
        this.pointerDragActive = false;
        this.dragVecX = 0;
        this.dragVecY = 0;
        if (!moved && this.screen === "playing" && !this.upgradesOpen) {
          this.fireSeismicPulse(held >= 0.35);
        }
      });
      this.onResizeBound = (gameSize) => this.applyViewportLayout(gameSize.width, gameSize.height);
      this.scale.on("resize", this.onResizeBound);
      this.applyViewportLayout(this.scale.width, this.scale.height);
      void this.hydrateSave();
      this.unsubscribeAutoSave = registerAutoSave(() => this.buildSaveData(), {
        intervalMs: 1e4,
        key: "seismic_core_probe_save_v1"
      });
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.hud.sync(this.getSnapshot());
    }
    applyViewportLayout(width, height) {
      const cam = this.cameras?.main;
      if (!cam) return;
      const minDim = Math.min(width, height);
      let zoom = 1;
      if (minDim < 440) {
        zoom = 0.68;
      } else if (width < 900) {
        zoom = 0.84;
      }
      cam.setZoom(zoom);
    }
    async hydrateSave() {
      const saved = await loadSurveySave();
      this.bankedData = saved.bankedData;
      this.maxDepthKm = saved.maxDepthKm;
      this.upgrades = { ...saved.upgrades };
      this.shadowZoneDiscovered = saved.shadowZoneDiscovered;
      const scannedSet = new Set(saved.scannedIds);
      for (const n of this.layout.scanNodes) {
        if (scannedSet.has(n.id)) {
          n.scanned = true;
          n.scanProgress = 1;
        }
      }
      const anomSet = new Set(saved.discoveredAnomalyIds);
      for (const a of this.layout.anomalies) {
        if (anomSet.has(a.id)) {
          a.discovered = true;
          const sp = this.anomalySprites.get(a.id);
          if (sp) sp.setAlpha(0.95);
        }
      }
      const stats = computeProbeStats(this.upgrades);
      this.hull = stats.maxHull;
      this.heat = 0;
      this.hud.sync(this.getSnapshot());
    }
    buildSaveData() {
      return {
        schemaVersion: 1,
        bankedData: this.bankedData,
        maxDepthKm: this.maxDepthKm,
        upgrades: { ...this.upgrades },
        scannedIds: this.layout.scanNodes.filter((n) => n.scanned).map((n) => n.id),
        discoveredAnomalyIds: this.layout.anomalies.filter((a) => a.discovered).map((a) => a.id),
        shadowZoneDiscovered: this.shadowZoneDiscovered
      };
    }
    // --- Public API for HUD & window.game ---
    startGame() {
      this.audio.unlockAndStartBgm();
      this.screen = "playing";
      this.upgradesOpen = false;
      this.reeling = false;
      this.hud.showToast("SEISMIC PROBE DEPLOYED \u2014 PRESS SPACE TO SCAN", "#7be8ff", 2800);
      this.fireSeismicPulse(false);
      this.hud.sync(this.getSnapshot());
    }
    redeployAtSurface() {
      this.audio.unlockAndStartBgm();
      const stats = computeProbeStats(this.upgrades);
      this.hull = stats.maxHull;
      this.heat = 0;
      this.carriedData = 0;
      this.probeX = WORLD_WIDTH * 0.5;
      this.probeY = SURFACE_Y + 35;
      this.probeVx = 0;
      this.probeVy = 0;
      this.reeling = false;
      this.docked = true;
      this.wasDocked = true;
      this.screen = "playing";
      this.upgradesOpen = false;
      this.hud.showToast("PROBE REDEPLOYED AT SURFACE STATION", "#7be8ff", 2200);
      this.hud.sync(this.getSnapshot());
    }
    async startNewSurvey() {
      this.audio.unlockAndStartBgm();
      await clearSurveySave();
      this.bankedData = DEFAULT_SAVE.bankedData;
      this.carriedData = 0;
      this.maxDepthKm = 0;
      this.upgrades = { ...DEFAULT_SAVE.upgrades };
      this.shadowZoneDiscovered = false;
      this.victoryShown = false;
      for (const n of this.layout.scanNodes) {
        n.scanned = false;
        n.scanProgress = 0;
      }
      for (const a of this.layout.anomalies) {
        a.discovered = false;
        const sp = this.anomalySprites.get(a.id);
        if (sp) sp.setAlpha(0.28);
      }
      for (const rb of this.layout.rockBarriers) {
        rb.hp = rb.maxHp;
        rb.destroyed = false;
        const sp = this.barrierSprites.get(rb.id);
        if (sp) {
          sp.setVisible(true);
          sp.setFrame(0);
        }
      }
      for (const pod of this.layout.coolantPods) {
        pod.collected = false;
        pod.respawnTimer = 0;
        const sp = this.coolantSprites.get(pod.id);
        if (sp) sp.setVisible(true);
      }
      this.redeployAtSurface();
    }
    keepExploring() {
      this.screen = "playing";
      this.hud.sync(this.getSnapshot());
    }
    toggleReel() {
      if (this.screen !== "playing" || this.upgradesOpen) return;
      if (this.docked) {
        this.setUpgradesOpen(true);
        return;
      }
      this.reeling = !this.reeling;
      if (this.reeling) {
        this.audio.playDock();
        this.hud.showToast("TETHER WINCH ENGAGED \u2014 ASCENDING TO SURFACE", "#63f5ff", 1800);
      }
      this.hud.sync(this.getSnapshot());
    }
    setUpgradesOpen(open) {
      if (this.screen !== "playing") return;
      this.upgradesOpen = open;
      if (open) {
        this.probeVx = 0;
        this.probeVy = 0;
        this.chargingPulse = false;
        this.chargeTime = 0;
      }
      this.hud.sync(this.getSnapshot());
    }
    buyUpgrade(id) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return;
      const lvl = this.upgrades[id];
      if (lvl >= def.maxLevel) return;
      const cost = def.costs[lvl];
      if (this.bankedData < cost) return;
      this.bankedData -= cost;
      this.upgrades[id] = lvl + 1;
      const stats = computeProbeStats(this.upgrades);
      this.hull = stats.maxHull;
      this.audio.playUpgrade();
      this.hud.showToast(`${def.name.toUpperCase()} UPGRADED TO LVL ${lvl + 1}`, "#ffd447", 2e3);
      void persistSurveySave(this.buildSaveData());
      this.hud.sync(this.getSnapshot());
    }
    startPulseCharge() {
      if (this.screen !== "playing" || this.upgradesOpen) return;
      this.audio.unlockAndStartBgm();
      this.chargingPulse = true;
      this.chargeTime = 0;
    }
    releasePulseCharge() {
      if (!this.chargingPulse) return;
      const heavy = this.chargeTime >= 0.32;
      this.chargingPulse = false;
      this.chargeTime = 0;
      this.fireSeismicPulse(heavy);
    }
    fireSeismicPulse(heavy) {
      if (this.screen !== "playing" || this.upgradesOpen) return;
      if (this.pulseCooldown > 0) return;
      const stats = computeProbeStats(this.upgrades);
      this.pulseCooldown = heavy ? stats.pulseCooldown * 1.25 : stats.pulseCooldown;
      this.waves.emitPulse(this.probeX, this.probeY, stats.pulseRange, heavy);
      this.audio.playPulse(heavy);
      if (heavy) {
        this.cameras.main.shake(170, 8e-3);
        this.heat = Math.min(stats.maxHeat, this.heat + 4.5);
      }
      const shatterRange = heavy ? stats.pulseRange * 0.72 : stats.pulseRange * 0.42;
      for (const rb of this.layout.rockBarriers) {
        if (rb.destroyed) continue;
        const d = Math.hypot(rb.x - this.probeX, rb.y - this.probeY);
        if (d <= shatterRange + rb.radius) {
          const dmg = heavy ? stats.pulsePower * 1.45 : stats.pulsePower * 0.5;
          rb.hp -= dmg;
          const sp = this.barrierSprites.get(rb.id);
          if (rb.hp <= 0) {
            rb.destroyed = true;
            if (sp) sp.setVisible(false);
            this.audio.playShatter();
            this.cameras.main.shake(210, 0.011);
            this.spawnShards(rb.x, rb.y, 16, 16747566);
            this.spawnFloatingText(rb.x, rb.y - 16, "ROCK SHATTERED!", "#ffbd4a");
          } else {
            if (sp) sp.setFrame(1);
            this.audio.playDamage();
            this.spawnShards(rb.x, rb.y, 7, 16751918);
            if (!heavy) {
              this.spawnFloatingText(rb.x, rb.y - 18, "HOLD SPACE TO SHATTER", "#ffd447");
            }
          }
        }
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
      this.renderDynamicWorld();
      this.hud.sync(this.getSnapshot());
    }
    getSnapshot() {
      const stats = computeProbeStats(this.upgrades);
      const layer = getLayerAtY(this.probeY);
      const depthKm = getDepthKmAtY(this.probeY);
      const scannedCount = this.layout.scanNodes.filter((n) => n.scanned).length;
      const totalScanCount = this.layout.scanNodes.length;
      const mapPercent = Math.round(scannedCount / Math.max(1, totalScanCount) * 100);
      return {
        screen: this.screen,
        score: this.bankedData + this.carriedData,
        lives: Math.max(0, Math.ceil(this.hull / 34)),
        depthKm,
        maxDepthKm: this.maxDepthKm,
        layerId: layer.id,
        layerName: layer.name,
        hull: Math.round(this.hull),
        maxHull: stats.maxHull,
        heat: Math.round(this.heat),
        maxHeat: stats.maxHeat,
        bankedData: this.bankedData,
        carriedData: this.carriedData,
        mapPercent,
        scannedCount,
        totalScanCount,
        reeling: this.reeling,
        docked: this.docked,
        upgradesOpen: this.upgradesOpen,
        upgrades: { ...this.upgrades },
        player: {
          x: Math.round(this.probeX),
          y: Math.round(this.probeY),
          vx: Math.round(this.probeVx),
          vy: Math.round(this.probeVy)
        }
      };
    }
    // --- Main Frame Loop ---
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
      this.renderDynamicWorld();
      this.hud.sync(this.getSnapshot());
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.screen === "title") {
        this.probeX = WORLD_WIDTH * 0.5 + Math.sin(this.simTime * 0.9) * 55;
        this.probeY = SURFACE_Y + 75 + Math.sin(this.simTime * 1.4) * 14;
        this.probeSprite.setPosition(this.probeX, this.probeY);
        this.probeSprite.setRotation(Math.sin(this.simTime * 0.9) * 0.08);
        if (Math.floor(this.simTime * 0.55) !== Math.floor((this.simTime - dt) * 0.55)) {
          this.waves.emitPulse(this.probeX, this.probeY, 260, false);
        }
        this.waves.update(dt, this.layout.anomalies, {
          onAnomalyRefract: () => {
          },
          onShadowZone: () => {
          }
        });
        this.updateTectonicPlates(dt);
        return;
      }
      if (this.screen !== "playing" || this.upgradesOpen) {
        this.updateTectonicPlates(dt);
        return;
      }
      const stats = computeProbeStats(this.upgrades);
      if (this.pulseCooldown > 0) this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
      if (this.damageInvuln > 0) this.damageInvuln = Math.max(0, this.damageInvuln - dt);
      if (this.heatWarnTimer > 0) this.heatWarnTimer = Math.max(0, this.heatWarnTimer - dt);
      if (this.chargingPulse) {
        this.chargeTime += dt;
        if (this.chargeTime >= 0.85) {
          this.releasePulseCharge();
        }
      }
      let ix = 0;
      let iy = 0;
      if (this.keys.left.isDown || this.keys.a.isDown) ix -= 1;
      if (this.keys.right.isDown || this.keys.d.isDown) ix += 1;
      if (this.keys.up.isDown || this.keys.w.isDown) iy -= 1;
      if (this.keys.down.isDown || this.keys.s.isDown) iy += 1;
      if (this.pointerDragActive) {
        ix += this.dragVecX;
        iy += this.dragVecY;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0] || 0) > 0.18) ix += pad.axes[0];
        if (Math.abs(pad.axes[1] || 0) > 0.18) iy += pad.axes[1];
        if (pad.buttons[0]?.pressed && this.pulseCooldown <= 0) {
          this.fireSeismicPulse(Boolean(pad.buttons[2]?.pressed));
        }
        if (pad.buttons[3]?.pressed && !this.reeling && !this.docked) {
          this.toggleReel();
        }
      }
      if (this.reeling && iy > 0.35) {
        this.reeling = false;
      }
      if (this.reeling) {
        const dx = WORLD_WIDTH * 0.5 - this.probeX;
        const dy = SURFACE_Y + 25 - this.probeY;
        const dist = Math.hypot(dx, dy);
        if (dist < 28) {
          this.reeling = false;
          this.probeVx = 0;
          this.probeVy = 0;
        } else {
          const reelSpeed = Math.max(520, stats.moveSpeed * 1.75);
          this.probeVx = dx / dist * reelSpeed;
          this.probeVy = dy / dist * reelSpeed;
        }
      } else {
        const mag = Math.hypot(ix, iy);
        if (mag > 1) {
          ix /= mag;
          iy /= mag;
        }
        const accel = 1150;
        this.probeVx += (ix * stats.moveSpeed - this.probeVx) * Math.min(1, accel * dt / stats.moveSpeed);
        this.probeVy += (iy * stats.moveSpeed - this.probeVy) * Math.min(1, accel * dt / stats.moveSpeed);
      }
      this.probeX += this.probeVx * dt;
      this.probeY += this.probeVy * dt;
      this.probeY = Math.max(SURFACE_Y + 18, Math.min(CORE_CENTER_Y, this.probeY));
      const bounds = getShaftBoundsAtY(this.probeY);
      this.probeX = Math.max(bounds.left + 32, Math.min(bounds.right - 32, this.probeX));
      const targetAngle = import_phaser.default.Math.Clamp(-this.probeVx * 9e-4, -0.35, 0.35);
      this.probeAngle += (targetAngle - this.probeAngle) * Math.min(1, dt * 10);
      this.probeSprite.setPosition(this.probeX, this.probeY);
      this.probeSprite.setRotation(this.probeAngle);
      const depthKm = getDepthKmAtY(this.probeY);
      if (depthKm > this.maxDepthKm) this.maxDepthKm = depthKm;
      const layer = getLayerAtY(this.probeY);
      if (layer.id !== this.lastLayerId) {
        this.lastLayerId = layer.id;
        if (layer.id !== "surface") {
          const toastColor = layer.id === "outer_core" ? "#ffd447" : layer.id === "inner_core" ? "#ffffff" : "#7be8ff";
          this.hud.showToast(`ENTERING ${layer.name} \u2014 ${layer.subtitle}`, toastColor, 3200);
        }
      }
      this.docked = this.probeY <= SURFACE_Y + 62 && Math.abs(this.probeX - WORLD_WIDTH * 0.5) < 165;
      if (this.docked) {
        this.hull = Math.min(stats.maxHull, this.hull + 95 * dt);
        this.heat = Math.max(0, this.heat - 75 * dt);
        if (!this.wasDocked) {
          this.audio.playDock();
          if (this.carriedData > 0) {
            const banked = this.carriedData;
            this.bankedData += banked;
            this.carriedData = 0;
            this.spawnFloatingText(this.probeX, this.probeY - 36, `BANKED +${banked} DATA`, "#ffd447");
            this.hud.showToast(`DOCKED: +${banked} DATA BANKED \xB7 HULL REPAIRED \xB7 PRESS U FOR UPGRADES`, "#ffd447", 3200);
            void persistSurveySave(this.buildSaveData());
          } else {
            this.hud.showToast("SURFACE STATION DOCKED \u2014 HULL & COOLANT RESTORED", "#7be8ff", 2e3);
          }
        }
      }
      this.wasDocked = this.docked;
      let heatDelta = layer.ambientHeatPerSec / stats.coolingRate;
      if (this.reeling) {
        heatDelta = Math.min(heatDelta, -8);
      }
      for (const mp of this.layout.magmaPockets) {
        const d = Math.hypot(this.probeX - mp.x, this.probeY - mp.y);
        if (d < mp.radius + 46) {
          const proximity = 1 - Math.max(0, (d - mp.radius * 0.4) / (mp.radius * 0.6 + 46));
          heatDelta += mp.heatRate * proximity / stats.coolingRate;
        }
      }
      this.heat = import_phaser.default.Math.Clamp(this.heat + heatDelta * dt, 0, stats.maxHeat);
      const heatRatio = this.heat / stats.maxHeat;
      if (heatRatio >= 0.82 && !this.docked && this.heatWarnTimer <= 0) {
        this.audio.playHeatWarn();
        this.heatWarnTimer = 1.3;
      }
      if (this.heat >= stats.maxHeat - 0.5 && !this.docked) {
        this.hull -= 14 * dt;
        if (this.damageInvuln <= 0) {
          this.audio.playDamage();
          this.cameras.main.shake(100, 5e-3);
          this.damageInvuln = 0.65;
        }
      }
      if (heatRatio > 0.72) {
        this.probeSprite.setTint(heatRatio > 0.9 ? 16729139 : 16755268);
      } else {
        this.probeSprite.clearTint();
      }
      this.updateTectonicPlates(dt);
      if (!this.reeling) {
        for (const tp of this.layout.tectonicPlates) {
          const halfW = tp.width * 0.5 + 22;
          const halfH = tp.height * 0.5 + 24;
          if (Math.abs(this.probeX - tp.x) < halfW && Math.abs(this.probeY - tp.y) < halfH) {
            if (this.probeY < tp.y) {
              this.probeY = tp.y - halfH;
              this.probeVy = -180;
            } else {
              this.probeY = tp.y + halfH;
              this.probeVy = 180;
            }
            this.applyHullDamage(16, "TECTONIC IMPACT!");
          }
        }
        for (const rb of this.layout.rockBarriers) {
          if (rb.destroyed) continue;
          const dx = this.probeX - rb.x;
          const dy = this.probeY - rb.y;
          const dist = Math.hypot(dx, dy);
          const minDist = rb.radius + 24;
          if (dist < minDist && dist > 0.01) {
            const nx = dx / dist;
            const ny = dy / dist;
            this.probeX = rb.x + nx * minDist;
            this.probeY = rb.y + ny * minDist;
            this.probeVx = nx * 130;
            this.probeVy = ny * 130;
          }
        }
      }
      for (const pod of this.layout.coolantPods) {
        const sp = this.coolantSprites.get(pod.id);
        if (pod.collected) {
          pod.respawnTimer -= dt;
          if (pod.respawnTimer <= 0) {
            pod.collected = false;
            if (sp) sp.setVisible(true);
          }
        } else {
          if (sp) {
            sp.y = pod.y + Math.sin(this.simTime * 2.8 + pod.x) * 6;
          }
          const d = Math.hypot(this.probeX - pod.x, this.probeY - pod.y);
          if (d < 46) {
            pod.collected = true;
            pod.respawnTimer = 38;
            if (sp) sp.setVisible(false);
            const ventAmount = stats.maxHeat * 0.44;
            this.heat = Math.max(0, this.heat - ventAmount);
            this.hull = Math.min(stats.maxHull, this.hull + stats.maxHull * 0.12);
            this.audio.playCoolant();
            this.spawnShards(pod.x, pod.y, 12, 6551039);
            this.spawnFloatingText(pod.x, pod.y - 18, "COOLANT -44% HEAT", "#63f5ff");
          }
        }
      }
      this.waves.update(dt, this.layout.anomalies, {
        onAnomalyRefract: (anom) => {
          this.audio.playRefract();
          const sp = this.anomalySprites.get(anom.id);
          if (sp) sp.setAlpha(0.95);
          if (!anom.discovered) {
            anom.discovered = true;
            this.carriedData += anom.dataValue;
            this.spawnFloatingText(anom.x, anom.y - 26, `DENSITY ANOMALY +${anom.dataValue}`, "#c56bff");
            this.hud.showToast("P-WAVE REFRACTION DETECTED \u2014 DENSITY ANOMALY MAPPED!", "#c56bff", 2500);
            void persistSurveySave(this.buildSaveData());
          }
        },
        onShadowZone: (sx, sy) => {
          this.audio.playShadowZone();
          this.spawnFloatingText(sx, sy - 16, "S-WAVE SHADOW ZONE!", "#e59dff");
          if (!this.shadowZoneDiscovered) {
            this.shadowZoneDiscovered = true;
            this.carriedData += 125;
            this.hud.showToast("LIQUID OUTER CORE CONFIRMED \u2014 S-WAVES BLOCKED (+125 DATA)", "#e59dff", 3800);
            void persistSurveySave(this.buildSaveData());
          }
        }
      });
      for (const pulse of this.waves.pulses) {
        for (const node of this.layout.scanNodes) {
          if (node.scanned || pulse.hitScanIds.has(node.id)) continue;
          for (let i = 0; i < pulse.pRays.length; i += 2) {
            const ray = pulse.pRays[i];
            if (!ray.alive) continue;
            if (Math.hypot(ray.x - node.x, ray.y - node.y) < 42) {
              pulse.hitScanIds.add(node.id);
              node.scanProgress = Math.min(1, node.scanProgress + (pulse.heavy ? 1 : 0.6));
              if (node.scanProgress >= 1) {
                node.scanned = true;
                this.carriedData += node.dataValue;
                this.audio.playScanComplete();
                this.spawnShards(node.x, node.y, 10, 6551039);
                this.spawnFloatingText(node.x, node.y - 22, `${node.label.toUpperCase()} +${node.dataValue}`, "#7be8ff");
                void persistSurveySave(this.buildSaveData());
                this.checkVictory();
              } else {
                this.audio.playRefract();
                this.spawnFloatingText(node.x, node.y - 18, "SCANNING 60% \u2014 PULSE AGAIN", "#9beeff");
              }
              break;
            }
          }
        }
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.text.y += ft.vy * dt;
        ft.text.setAlpha(Math.max(0, ft.life / ft.maxLife));
        if (ft.life <= 0) {
          ft.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const s = this.shards[i];
        s.life -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        if (s.life <= 0) {
          this.shards.splice(i, 1);
        }
      }
      if (this.hull <= 0) {
        this.hull = 0;
        this.screen = "gameover";
        this.reeling = false;
        this.chargingPulse = false;
        this.audio.playShatter();
        this.cameras.main.shake(320, 0.015);
        this.hud.sync(this.getSnapshot());
      }
    }
    updateTectonicPlates(dt) {
      for (const tp of this.layout.tectonicPlates) {
        tp.x += tp.dir * tp.speed * dt;
        if (tp.x >= tp.maxX) {
          tp.x = tp.maxX;
          tp.dir = -1;
        } else if (tp.x <= tp.minX) {
          tp.x = tp.minX;
          tp.dir = 1;
        }
      }
    }
    applyHullDamage(amount, msg) {
      if (this.damageInvuln > 0) return;
      this.hull = Math.max(0, this.hull - amount);
      this.damageInvuln = 0.65;
      this.audio.playDamage();
      this.cameras.main.shake(150, 9e-3);
      this.spawnFloatingText(this.probeX, this.probeY - 28, msg, "#ff5545");
    }
    checkVictory() {
      if (this.victoryShown) return;
      const allScanned = this.layout.scanNodes.every((n) => n.scanned);
      if (allScanned) {
        this.victoryShown = true;
        this.bankedData += this.carriedData;
        this.carriedData = 0;
        void persistSurveySave(this.buildSaveData());
        this.audio.playDock();
        this.screen = "victory";
        this.hud.sync(this.getSnapshot());
      }
    }
    spawnFloatingText(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#040a16",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(18);
      this.floatingTexts.push({ text, vy: -34, life: 1.5, maxLife: 1.5 });
    }
    spawnShards(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 170;
        this.shards.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 3 + Math.random() * 5,
          color,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9
        });
      }
    }
    // --- Vector Cutaway Earth Rendering ---
    drawCutawayEarthBackdrop() {
      const g = this.bgGraphics;
      g.clear();
      for (const layer of LAYERS) {
        const h = layer.yEnd - layer.yStart;
        g.fillGradientStyle(layer.colorTop, layer.colorTop, layer.colorBottom, layer.colorBottom, 1);
        g.fillRect(0, layer.yStart, WORLD_WIDTH, h);
      }
      g.fillStyle(12316415, 0.55);
      for (let i = 0; i < 42; i++) {
        const sx = i * 197 % WORLD_WIDTH;
        const sy = i * 73 % (SURFACE_Y - 30);
        g.fillCircle(sx, sy, i % 3 === 0 ? 1.8 : 1.1);
      }
      for (let y = SURFACE_Y + 60; y < WORLD_HEIGHT; y += 95) {
        const layer = getLayerAtY(y);
        g.lineStyle(1.5, layer.accentColor, layer.id === "inner_core" ? 0.32 : 0.14);
        g.beginPath();
        for (let x = 0; x <= WORLD_WIDTH; x += 70) {
          const curve = Math.pow((x - WORLD_WIDTH * 0.5) / 700, 2) * 34;
          if (x === 0) g.moveTo(x, y + curve);
          else g.lineTo(x, y + curve);
        }
        g.strokePath();
      }
      g.lineStyle(2, 16777215, 0.38);
      const cx = WORLD_WIDTH * 0.5;
      for (let r = 90; r <= 480; r += 85) {
        g.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = i / 6 * Math.PI * 2;
          const px = cx + Math.cos(a) * r;
          const py = CORE_CENTER_Y + Math.sin(a) * r * 0.72;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      }
      g.fillStyle(16777215, 0.5);
      g.fillCircle(cx, CORE_CENTER_Y, 125);
      g.fillStyle(16774584, 0.25);
      g.fillCircle(cx, CORE_CENTER_Y, 230);
      g.fillStyle(264469, 0.88);
      g.beginPath();
      g.moveTo(0, SURFACE_Y);
      for (let y = SURFACE_Y; y <= WORLD_HEIGHT; y += 80) {
        const b = getShaftBoundsAtY(y);
        g.lineTo(b.left, y);
      }
      g.lineTo(0, WORLD_HEIGHT);
      g.closePath();
      g.fillPath();
      g.beginPath();
      g.moveTo(WORLD_WIDTH, SURFACE_Y);
      for (let y = SURFACE_Y; y <= WORLD_HEIGHT; y += 80) {
        const b = getShaftBoundsAtY(y);
        g.lineTo(b.right, y);
      }
      g.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
      g.closePath();
      g.fillPath();
      for (let y = SURFACE_Y; y < WORLD_HEIGHT; y += 80) {
        const b0 = getShaftBoundsAtY(y);
        const b1 = getShaftBoundsAtY(Math.min(WORLD_HEIGHT, y + 80));
        const layer = getLayerAtY(y);
        g.lineStyle(3, layer.accentColor, 0.65);
        g.beginPath();
        g.moveTo(b0.left, y);
        g.lineTo(b1.left, Math.min(WORLD_HEIGHT, y + 80));
        g.strokePath();
        g.beginPath();
        g.moveTo(b0.right, y);
        g.lineTo(b1.right, Math.min(WORLD_HEIGHT, y + 80));
        g.strokePath();
      }
      for (const layer of LAYERS) {
        if (layer.id === "surface") continue;
        const b = getShaftBoundsAtY(layer.yStart);
        g.lineStyle(3, layer.accentColor, 0.78);
        g.beginPath();
        g.moveTo(b.left, layer.yStart);
        g.lineTo(b.right, layer.yStart);
        g.strokePath();
        const labelStr = layer.blocksSWaves ? `\u2501\u2501 ${layer.name} \xB7 ${layer.depthStartKm.toLocaleString()} KM \xB7 LIQUID PHASE (BLOCKS S-WAVES) \u2501\u2501` : `\u2501\u2501 ${layer.name} \xB7 ${layer.depthStartKm.toLocaleString()} KM \u2501\u2501`;
        const labelY = layer.id === "crust" ? layer.yStart + 58 : layer.yStart + 18;
        const txt = this.add.text(WORLD_WIDTH * 0.5, labelY, labelStr, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "13px",
          fontStyle: "bold",
          color: layer.id === "inner_core" ? "#1c1104" : "#eaf7ff",
          backgroundColor: layer.id === "inner_core" ? "rgba(255,248,220,0.72)" : "rgba(6,14,28,0.62)",
          padding: { x: 10, y: 3 }
        }).setOrigin(0.5).setDepth(3);
        this.layerLabels.push(txt);
      }
    }
    renderDynamicWorld() {
      const g = this.dynamicGraphics;
      g.clear();
      g.lineStyle(2, 3723519, 0.55);
      g.strokeRoundedRect(WORLD_WIDTH * 0.5 - 95, SURFACE_Y - 12, 190, 56, 10);
      if (this.reeling || this.probeY < SURFACE_Y + 260) {
        g.lineStyle(this.reeling ? 3.5 : 1.8, 6551039, this.reeling ? 0.9 : 0.4);
        g.beginPath();
        g.moveTo(WORLD_WIDTH * 0.5, SURFACE_Y + 4);
        g.lineTo(this.probeX, this.probeY - 22);
        g.strokePath();
      }
      for (const mp of this.layout.magmaPockets) {
        const pulse = 1 + Math.sin(this.simTime * 3.1 + mp.phase) * 0.08;
        const r = mp.radius * pulse;
        g.fillStyle(16729088, 0.16);
        g.fillCircle(mp.x, mp.y, r + 38);
        g.lineStyle(2, 16739098, 0.45);
        g.strokeCircle(mp.x, mp.y, r + 34);
        g.fillStyle(16726016, 0.52);
        g.fillCircle(mp.x, mp.y, r);
        g.fillStyle(16755234, 0.75);
        g.fillCircle(mp.x, mp.y, r * 0.58);
        g.fillStyle(16773280, 0.65);
        g.fillCircle(mp.x + Math.sin(this.simTime * 2 + mp.phase) * 8, mp.y - 6, r * 0.24);
      }
      for (const anom of this.layout.anomalies) {
        const pulse = 1 + Math.sin(this.simTime * 2.4 + anom.x) * 0.06;
        g.lineStyle(2, 12938239, anom.discovered ? 0.75 : 0.28);
        g.strokeCircle(anom.x, anom.y, anom.radius * pulse);
        if (anom.discovered) {
          g.lineStyle(1.4, 6551039, 0.42);
          g.strokeCircle(anom.x, anom.y, anom.radius * 1.24);
        }
      }
      for (const tp of this.layout.tectonicPlates) {
        g.lineStyle(2, 16777215, 0.12);
        g.beginPath();
        g.moveTo(tp.minX - tp.width * 0.45, tp.y);
        g.lineTo(tp.maxX + tp.width * 0.45, tp.y);
        g.strokePath();
        const rx = tp.x - tp.width * 0.5;
        const ry = tp.y - tp.height * 0.5;
        g.fillStyle(tp.color, 0.96);
        g.fillRoundedRect(rx, ry, tp.width, tp.height, 6);
        g.lineStyle(2.5, 330781, 0.95);
        g.strokeRoundedRect(rx, ry, tp.width, tp.height, 6);
        g.lineStyle(2, 16762980, 0.72);
        g.beginPath();
        g.moveTo(rx + 10, ry + 5);
        g.lineTo(rx + tp.width - 10, ry + 5);
        g.strokePath();
        const cx = tp.x;
        const dir = tp.dir;
        g.lineStyle(2.5, 16777215, 0.75);
        g.beginPath();
        g.moveTo(cx - dir * 8, tp.y - 6);
        g.lineTo(cx + dir * 6, tp.y);
        g.lineTo(cx - dir * 8, tp.y + 6);
        g.strokePath();
      }
      for (const node of this.layout.scanNodes) {
        const pulse = 1 + Math.sin(this.simTime * 3.8 + node.y * 0.02) * 0.14;
        if (node.scanned) {
          g.fillStyle(4978104, 0.22);
          g.fillCircle(node.x, node.y, 24);
          g.lineStyle(2.2, 4978104, 0.9);
          g.strokeCircle(node.x, node.y, 14);
          g.fillStyle(16777215, 0.95);
          g.fillCircle(node.x, node.y, 4.5);
        } else {
          const ringColor = node.kind === "shadow_marker" ? 15048191 : node.kind === "crystal" ? 16777215 : 4974847;
          g.lineStyle(2.2, ringColor, 0.78);
          g.strokeCircle(node.x, node.y, 16 * pulse);
          g.lineStyle(1.4, ringColor, 0.35);
          g.strokeCircle(node.x, node.y, 26 * pulse);
          if (node.scanProgress > 0) {
            g.lineStyle(3.5, 16766023, 0.95);
            g.beginPath();
            g.arc(node.x, node.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * node.scanProgress);
            g.strokePath();
          }
          g.fillStyle(ringColor, 0.85);
          g.fillCircle(node.x, node.y, 5);
        }
      }
      const speed = Math.hypot(this.probeVx, this.probeVy);
      if (speed > 30 || this.screen === "title") {
        const flameLen = 14 + Math.min(24, speed * 0.06) + Math.sin(this.simTime * 38) * 4;
        g.fillStyle(3728127, 0.75);
        g.fillTriangle(
          this.probeX - 9,
          this.probeY - 34,
          this.probeX + 9,
          this.probeY - 34,
          this.probeX,
          this.probeY - 34 - flameLen
        );
      }
      if (this.chargingPulse) {
        const pct = Math.min(1, this.chargeTime / 0.32);
        const col = pct >= 1 ? 16766023 : 3728127;
        g.lineStyle(3.5, col, 0.95);
        g.beginPath();
        g.arc(this.probeX, this.probeY, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        g.strokePath();
      }
      for (const s of this.shards) {
        g.fillStyle(s.color, Math.max(0, s.life / s.maxLife));
        g.fillRect(s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
      }
      this.waveGraphics.clear();
      this.waves.render(this.waveGraphics);
      this.renderMiniProfile();
    }
    renderMiniProfile() {
      const mg = this.minimapGraphics;
      mg.clear();
      if (this.screen !== "playing") return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const barW = 16;
      const barH = Math.min(260, vh - 160);
      if (barH < 80) return;
      const x = vw - barW - 16;
      const y = (vh - barH) * 0.5 + 14;
      mg.fillStyle(397346, 0.78);
      mg.fillRoundedRect(x - 6, y - 6, barW + 12, barH + 12, 8);
      mg.lineStyle(1.5, 3723519, 0.5);
      mg.strokeRoundedRect(x - 6, y - 6, barW + 12, barH + 12, 8);
      for (const layer of LAYERS) {
        if (layer.id === "surface") continue;
        const y0 = y + (layer.yStart - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y) * barH;
        const y1 = y + (layer.yEnd - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y) * barH;
        mg.fillStyle(layer.colorBottom, 0.9);
        mg.fillRect(x, y0, barW, Math.max(2, y1 - y0));
      }
      for (const node of this.layout.scanNodes) {
        const ny = y + (node.y - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y) * barH;
        mg.fillStyle(node.scanned ? 4978104 : 16777215, node.scanned ? 0.95 : 0.35);
        mg.fillCircle(x + barW * 0.5, ny, node.scanned ? 2.5 : 1.5);
      }
      const py = y + Math.max(0, Math.min(1, (this.probeY - SURFACE_Y) / (WORLD_HEIGHT - SURFACE_Y))) * barH;
      mg.fillStyle(16777215, 1);
      mg.fillTriangle(x - 8, py - 4, x - 8, py + 4, x - 1, py);
      mg.lineStyle(2, 3728127, 1);
      mg.beginPath();
      mg.moveTo(x - 1, py);
      mg.lineTo(x + barW + 1, py);
      mg.strokePath();
    }
  };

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

  // src/systems/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_deep_earth.mp3",
    pulse: "assets/audio/sfx_pulse.wav",
    pulse_heavy: "assets/audio/sfx_pulse_heavy.wav",
    refract: "assets/audio/sfx_refract.wav",
    shadow: "assets/audio/sfx_shadow.wav",
    coolant: "assets/audio/sfx_coolant.wav",
    shatter: "assets/audio/sfx_shatter.wav",
    heat_warn: "assets/audio/sfx_heat_warn.wav",
    dock: "assets/audio/sfx_dock.wav",
    upgrade: "assets/audio/sfx_upgrade.wav",
    damage: "assets/audio/sfx_damage.wav",
    scan_complete: "assets/audio/sfx_scan_complete.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "seismic_core_probe_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      try {
        await this.mgr.load(TRACKS);
        this.loaded = true;
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.mgr.unlock();
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    playPulse(heavy) {
      this.mgr.playSfx(heavy ? "pulse_heavy" : "pulse", {
        volume: heavy ? 0.72 : 0.56,
        jitter: 0.06,
        minGapMs: 120
      });
    }
    playRefract() {
      this.mgr.playSfx("refract", { volume: 0.52, jitter: 0.1, minGapMs: 180 });
    }
    playShadowZone() {
      this.mgr.playSfx("shadow", { volume: 0.62, minGapMs: 700 });
    }
    playCoolant() {
      this.mgr.playSfx("coolant", { volume: 0.65, jitter: 0.05, minGapMs: 150 });
    }
    playShatter() {
      this.mgr.playSfx("shatter", { volume: 0.72, jitter: 0.08, minGapMs: 140 });
    }
    playHeatWarn() {
      this.mgr.playSfx("heat_warn", { volume: 0.42, minGapMs: 1100 });
    }
    playDock() {
      this.mgr.playSfx("dock", { volume: 0.6, minGapMs: 400 });
    }
    playUpgrade() {
      this.mgr.playSfx("upgrade", { volume: 0.68, minGapMs: 120 });
    }
    playDamage() {
      this.mgr.playSfx("damage", { volume: 0.65, jitter: 0.08, minGapMs: 260 });
    }
    playScanComplete() {
      this.mgr.playSfx("scan_complete", { volume: 0.62, jitter: 0.05, minGapMs: 140 });
    }
  };

  // src/ui/hud.ts
  var HudController = class {
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudDepth = document.getElementById("hud-depth");
    hudLayer = document.getElementById("hud-layer");
    hullFill = document.getElementById("hull-fill");
    hullNum = document.getElementById("hull-num");
    heatFill = document.getElementById("heat-fill");
    heatNum = document.getElementById("heat-num");
    hudData = document.getElementById("hud-data");
    hudMap = document.getElementById("hud-map");
    btnUpgrades = document.getElementById("btn-upgrades");
    btnReel = document.getElementById("btn-reel");
    btnMute = document.getElementById("btn-mute");
    toastEl = document.getElementById("telemetry-toast");
    modalTitle = document.getElementById("modal-title");
    modalUpgrades = document.getElementById("modal-upgrades");
    modalGameover = document.getElementById("modal-gameover");
    modalVictory = document.getElementById("modal-victory");
    upgradeBankVal = document.getElementById("upgrade-bank-val");
    upgradeList = document.getElementById("upgrade-list");
    goDepth = document.getElementById("go-depth");
    goMap = document.getElementById("go-map");
    goData = document.getElementById("go-data");
    vicDepth = document.getElementById("vic-depth");
    vicData = document.getElementById("vic-data");
    vicNodes = document.getElementById("vic-nodes");
    toastTimer = null;
    lastScreen = "";
    lastUpgradesOpen = false;
    lastBankedForUpgrades = -1;
    lastUpgradeSignature = "";
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window || navigator.maxTouchPoints > 0;
      if (isCoarse) {
        document.body.classList.add("is-touch");
        const moveKey = document.getElementById("ctrl-move-key");
        const pulseKey = document.getElementById("ctrl-pulse-key");
        const reelKey = document.getElementById("ctrl-reel-key");
        if (moveKey) moveKey.textContent = "DRAG SCREEN";
        if (pulseKey) pulseKey.textContent = "PULSE BUTTON";
        if (reelKey) reelKey.textContent = "REEL BUTTON";
      }
      document.getElementById("btn-start").addEventListener("click", () => this.callbacks.onStart());
      this.btnReel.addEventListener("click", () => this.callbacks.onToggleReel());
      this.btnUpgrades.addEventListener("click", () => this.callbacks.onOpenUpgrades());
      document.getElementById("btn-close-upgrades").addEventListener("click", () => this.callbacks.onCloseUpgrades());
      document.getElementById("btn-redeploy").addEventListener("click", () => this.callbacks.onRedeploy());
      document.getElementById("btn-new-survey").addEventListener("click", () => this.callbacks.onNewSurvey());
      document.getElementById("btn-keep-exploring").addEventListener("click", () => this.callbacks.onKeepExploring());
      document.getElementById("btn-restart-victory").addEventListener("click", () => this.callbacks.onNewSurvey());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMutedLabel(muted);
      });
      const touchReel = document.getElementById("touch-reel");
      const touchPulse = document.getElementById("touch-pulse");
      touchReel.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.callbacks.onToggleReel();
      });
      touchPulse.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        touchPulse.classList.add("pressed");
        this.callbacks.onTouchPulseStart();
      });
      const endPulse = (e) => {
        e.stopPropagation();
        if (touchPulse.classList.contains("pressed")) {
          touchPulse.classList.remove("pressed");
          this.callbacks.onTouchPulseEnd();
        }
      };
      touchPulse.addEventListener("pointerup", endPulse);
      touchPulse.addEventListener("pointercancel", endPulse);
      touchPulse.addEventListener("pointerleave", endPulse);
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Muted" : "SFX On";
    }
    showToast(message, color = "#9beeff", durationMs = 2600) {
      this.toastEl.textContent = message;
      this.toastEl.style.color = color;
      this.toastEl.style.borderColor = color;
      this.toastEl.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    sync(state) {
      if (state.screen !== this.lastScreen) {
        this.lastScreen = state.screen;
        this.modalTitle.classList.toggle("hidden", state.screen !== "title");
        this.modalGameover.classList.toggle("hidden", state.screen !== "gameover");
        this.modalVictory.classList.toggle("hidden", state.screen !== "victory");
        const showHud = state.screen === "playing";
        this.hudTop.classList.toggle("hidden", !showHud);
        this.hudBottom.classList.toggle("hidden", !showHud);
        if (state.screen === "gameover") {
          this.goDepth.textContent = `${state.maxDepthKm.toLocaleString()} km`;
          this.goMap.textContent = `${state.mapPercent}%`;
          this.goData.textContent = `${state.bankedData}`;
        } else if (state.screen === "victory") {
          this.vicDepth.textContent = `${state.maxDepthKm.toLocaleString()} km`;
          this.vicData.textContent = `${state.bankedData + state.carriedData}`;
          this.vicNodes.textContent = `${state.scannedCount}/${state.totalScanCount}`;
        }
      }
      if (state.upgradesOpen !== this.lastUpgradesOpen) {
        this.lastUpgradesOpen = state.upgradesOpen;
        this.modalUpgrades.classList.toggle("hidden", !state.upgradesOpen);
      }
      if (state.screen !== "playing") return;
      this.hudDepth.textContent = `${state.depthKm.toLocaleString()} km`;
      this.hudLayer.textContent = state.layerName;
      const hullPct = Math.max(0, Math.min(100, Math.round(state.hull / state.maxHull * 100)));
      const heatPct = Math.max(0, Math.min(100, Math.round(state.heat / state.maxHeat * 100)));
      this.hullFill.style.width = `${hullPct}%`;
      this.hullFill.style.background = hullPct < 30 ? "linear-gradient(90deg, #ff3b30, #ff7a45)" : "linear-gradient(90deg, #21b8ff, #63f5ff)";
      this.hullNum.textContent = `${hullPct}%`;
      this.heatFill.style.width = `${heatPct}%`;
      this.heatNum.textContent = `${heatPct}%`;
      this.heatNum.style.color = heatPct >= 80 ? "#ff5545" : "#eef7ff";
      this.hudData.textContent = state.carriedData > 0 ? `${state.bankedData} (+${state.carriedData})` : `${state.bankedData}`;
      this.hudMap.textContent = `${state.mapPercent}%`;
      this.btnUpgrades.classList.toggle("hidden", !state.docked);
      this.btnReel.classList.toggle("active-reel", state.reeling);
      this.btnReel.textContent = state.reeling ? "Reeling..." : "Reel Up";
      if (state.upgradesOpen) {
        const sig = `${state.upgrades.cooling}-${state.upgrades.pulse}-${state.upgrades.hull}-${state.upgrades.engine}`;
        if (state.bankedData !== this.lastBankedForUpgrades || sig !== this.lastUpgradeSignature) {
          this.lastBankedForUpgrades = state.bankedData;
          this.lastUpgradeSignature = sig;
          this.renderUpgradeCards(state);
        }
      }
    }
    renderUpgradeCards(state) {
      this.upgradeBankVal.textContent = `DATA: ${state.bankedData}`;
      this.upgradeList.innerHTML = "";
      for (const def of UPGRADES) {
        const lvl = state.upgrades[def.id];
        const maxed = lvl >= def.maxLevel;
        const cost = maxed ? 0 : def.costs[lvl];
        const canAfford = !maxed && state.bankedData >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-item";
        const pipsHtml = Array.from(
          { length: def.maxLevel },
          (_, i) => `<div class="pip ${i < lvl ? "filled" : ""}"></div>`
        ).join("");
        card.innerHTML = `
        <div>
          <div class="upgrade-name">${def.name} <span style="color:#ffd447;font-size:12px;">LVL ${lvl}/${def.maxLevel}</span></div>
          <div class="upgrade-desc">${def.desc}</div>
        </div>
        <div class="upgrade-pips">${pipsHtml}</div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "upgrade-buy";
        btn.disabled = !canAfford;
        btn.textContent = maxed ? "MAXED OUT" : `UPGRADE \xB7 ${cost} DATA`;
        btn.addEventListener("click", () => this.callbacks.onBuyUpgrade(def.id));
        card.appendChild(btn);
        this.upgradeList.appendChild(card);
      }
    }
  };

  // src/main.ts
  async function waitForFonts() {
    if (!document.fonts?.ready) return;
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1500))
    ]);
  }
  async function bootstrap() {
    await waitForFonts();
    const audio = new GameAudio();
    void audio.preload();
    let sceneRef = null;
    const hud = new HudController({
      onStart: () => sceneRef?.startGame(),
      onToggleReel: () => sceneRef?.toggleReel(),
      onOpenUpgrades: () => sceneRef?.setUpgradesOpen(true),
      onCloseUpgrades: () => sceneRef?.setUpgradesOpen(false),
      onBuyUpgrade: (id) => sceneRef?.buyUpgrade(id),
      onToggleMute: () => audio.toggleMute(),
      onRedeploy: () => sceneRef?.redeployAtSurface(),
      onNewSurvey: () => {
        void sceneRef?.startNewSurvey();
      },
      onKeepExploring: () => sceneRef?.keepExploring(),
      onTouchPulseStart: () => sceneRef?.startPulseCharge(),
      onTouchPulseEnd: () => sceneRef?.releasePulseCharge()
    });
    hud.setMutedLabel(audio.isMuted());
    const probeScene = new ProbeScene();
    sceneRef = probeScene;
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050c1d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: []
    };
    const game = new import_phaser2.default.Game(config);
    game.scene.add("ProbeScene", probeScene, true, { audio, hud });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sceneRef?.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sceneRef?.setPaused(false);
        });
      }
    });
    const handle = {
      get state() {
        return sceneRef?.getSnapshot() ?? {
          screen: "title",
          score: 0,
          lives: 3,
          depthKm: 0,
          maxDepthKm: 0,
          layerId: "surface",
          layerName: "SURFACE STATION",
          hull: 100,
          maxHull: 100,
          heat: 0,
          maxHeat: 100,
          bankedData: 0,
          carriedData: 0,
          mapPercent: 0,
          scannedCount: 0,
          totalScanCount: 25,
          reeling: false,
          docked: true,
          upgradesOpen: false,
          upgrades: { cooling: 0, pulse: 0, hull: 0, engine: 0 },
          player: { x: 700, y: 210, vx: 0, vy: 0 }
        };
      },
      sim(seconds) {
        sceneRef?.sim(seconds);
      },
      pause() {
        sceneRef?.setPaused(true);
      },
      resume() {
        sceneRef?.setPaused(false);
      },
      startNewRun() {
        sceneRef?.startGame();
      },
      triggerPulse(heavy = false) {
        sceneRef?.fireSeismicPulse(heavy);
      },
      toggleReel() {
        sceneRef?.toggleReel();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTJVUWtwZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUHJvYmVTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9jb25maWcvbGF5ZXJzLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3NlaXNtaWNXYXZlcy50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3dvcmxkRGF0YS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS9odWQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgUHJvYmVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1Byb2JlU2NlbmUnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZCc7XG5pbXBvcnQgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIHdhaXRGb3JGb250cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKCFkb2N1bWVudC5mb250cz8ucmVhZHkpIHJldHVybjtcbiAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gd2luZG93LnNldFRpbWVvdXQocmVzb2x2ZSwgMTUwMCkpLFxuICBdKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCB3YWl0Rm9yRm9udHMoKTtcblxuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgbGV0IHNjZW5lUmVmOiBQcm9iZVNjZW5lIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHNjZW5lUmVmPy5zdGFydEdhbWUoKSxcbiAgICBvblRvZ2dsZVJlZWw6ICgpID0+IHNjZW5lUmVmPy50b2dnbGVSZWVsKCksXG4gICAgb25PcGVuVXBncmFkZXM6ICgpID0+IHNjZW5lUmVmPy5zZXRVcGdyYWRlc09wZW4odHJ1ZSksXG4gICAgb25DbG9zZVVwZ3JhZGVzOiAoKSA9PiBzY2VuZVJlZj8uc2V0VXBncmFkZXNPcGVuKGZhbHNlKSxcbiAgICBvbkJ1eVVwZ3JhZGU6IChpZCkgPT4gc2NlbmVSZWY/LmJ1eVVwZ3JhZGUoaWQpLFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgIG9uUmVkZXBsb3k6ICgpID0+IHNjZW5lUmVmPy5yZWRlcGxveUF0U3VyZmFjZSgpLFxuICAgIG9uTmV3U3VydmV5OiAoKSA9PiB7XG4gICAgICB2b2lkIHNjZW5lUmVmPy5zdGFydE5ld1N1cnZleSgpO1xuICAgIH0sXG4gICAgb25LZWVwRXhwbG9yaW5nOiAoKSA9PiBzY2VuZVJlZj8ua2VlcEV4cGxvcmluZygpLFxuICAgIG9uVG91Y2hQdWxzZVN0YXJ0OiAoKSA9PiBzY2VuZVJlZj8uc3RhcnRQdWxzZUNoYXJnZSgpLFxuICAgIG9uVG91Y2hQdWxzZUVuZDogKCkgPT4gc2NlbmVSZWY/LnJlbGVhc2VQdWxzZUNoYXJnZSgpLFxuICB9KTtcbiAgaHVkLnNldE11dGVkTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBjb25zdCBwcm9iZVNjZW5lID0gbmV3IFByb2JlU2NlbmUoKTtcbiAgc2NlbmVSZWYgPSBwcm9iZVNjZW5lO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTBjMWQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiAgZ2FtZS5zY2VuZS5hZGQoJ1Byb2JlU2NlbmUnLCBwcm9iZVNjZW5lLCB0cnVlLCB7IGF1ZGlvLCBodWQgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzY2VuZVJlZj8uc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHNjZW5lUmVmPy5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBoYW5kbGUgZm9yIGF1dG9tYXRlZCB2ZXJpZmljYXRpb24gJiBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gKFxuICAgICAgICBzY2VuZVJlZj8uZ2V0U25hcHNob3QoKSA/PyB7XG4gICAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICAgIHNjb3JlOiAwLFxuICAgICAgICAgIGxpdmVzOiAzLFxuICAgICAgICAgIGRlcHRoS206IDAsXG4gICAgICAgICAgbWF4RGVwdGhLbTogMCxcbiAgICAgICAgICBsYXllcklkOiAnc3VyZmFjZScsXG4gICAgICAgICAgbGF5ZXJOYW1lOiAnU1VSRkFDRSBTVEFUSU9OJyxcbiAgICAgICAgICBodWxsOiAxMDAsXG4gICAgICAgICAgbWF4SHVsbDogMTAwLFxuICAgICAgICAgIGhlYXQ6IDAsXG4gICAgICAgICAgbWF4SGVhdDogMTAwLFxuICAgICAgICAgIGJhbmtlZERhdGE6IDAsXG4gICAgICAgICAgY2FycmllZERhdGE6IDAsXG4gICAgICAgICAgbWFwUGVyY2VudDogMCxcbiAgICAgICAgICBzY2FubmVkQ291bnQ6IDAsXG4gICAgICAgICAgdG90YWxTY2FuQ291bnQ6IDI1LFxuICAgICAgICAgIHJlZWxpbmc6IGZhbHNlLFxuICAgICAgICAgIGRvY2tlZDogdHJ1ZSxcbiAgICAgICAgICB1cGdyYWRlc09wZW46IGZhbHNlLFxuICAgICAgICAgIHVwZ3JhZGVzOiB7IGNvb2xpbmc6IDAsIHB1bHNlOiAwLCBodWxsOiAwLCBlbmdpbmU6IDAgfSxcbiAgICAgICAgICBwbGF5ZXI6IHsgeDogNzAwLCB5OiAyMTAsIHZ4OiAwLCB2eTogMCB9LFxuICAgICAgICB9XG4gICAgICApO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgc2NlbmVSZWY/LnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmVSZWY/LnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lUmVmPy5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnROZXdSdW4oKSB7XG4gICAgICBzY2VuZVJlZj8uc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyUHVsc2UoaGVhdnkgPSBmYWxzZSkge1xuICAgICAgc2NlbmVSZWY/LmZpcmVTZWlzbWljUHVsc2UoaGVhdnkpO1xuICAgIH0sXG4gICAgdG9nZ2xlUmVlbCgpIHtcbiAgICAgIHNjZW5lUmVmPy50b2dnbGVSZWVsKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBjb21wdXRlUHJvYmVTdGF0cyxcbiAgQ09SRV9DRU5URVJfWSxcbiAgZ2V0RGVwdGhLbUF0WSxcbiAgZ2V0TGF5ZXJBdFksXG4gIGdldFNoYWZ0Qm91bmRzQXRZLFxuICBMQVlFUlMsXG4gIFNVUkZBQ0VfWSxcbiAgVVBHUkFERVMsXG4gIFdPUkxEX0hFSUdIVCxcbiAgV09STERfV0lEVEgsXG59IGZyb20gJy4uL2NvbmZpZy9sYXllcnMnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBTZWlzbWljV2F2ZVN5c3RlbSB9IGZyb20gJy4uL3N5c3RlbXMvc2Vpc21pY1dhdmVzJztcbmltcG9ydCB7IGNsZWFyU3VydmV5U2F2ZSwgREVGQVVMVF9TQVZFLCBsb2FkU3VydmV5U2F2ZSwgcGVyc2lzdFN1cnZleVNhdmUgfSBmcm9tICcuLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHsgY3JlYXRlV29ybGRMYXlvdXQsIFdvcmxkTGF5b3V0IH0gZnJvbSAnLi4vc3lzdGVtcy93b3JsZERhdGEnO1xuaW1wb3J0IHtcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExheWVySWQsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgVXBncmFkZUlkLFxuICBVcGdyYWRlTGV2ZWxzLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi4vdWkvaHVkJztcblxuaW50ZXJmYWNlIEZsb2F0aW5nVGV4dCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNoYXJkUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFByb2JlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogR2FtZUF1ZGlvO1xuICBwcml2YXRlIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgd2F2ZXMgPSBuZXcgU2Vpc21pY1dhdmVTeXN0ZW0oKTtcbiAgcHJpdmF0ZSBsYXlvdXQhOiBXb3JsZExheW91dDtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdXBncmFkZXNPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgdmljdG9yeVNob3duID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBwcm9iZVggPSBXT1JMRF9XSURUSCAqIDAuNTtcbiAgcHJpdmF0ZSBwcm9iZVkgPSBTVVJGQUNFX1kgKyAzNTtcbiAgcHJpdmF0ZSBwcm9iZVZ4ID0gMDtcbiAgcHJpdmF0ZSBwcm9iZVZ5ID0gMDtcbiAgcHJpdmF0ZSBwcm9iZUFuZ2xlID0gMDtcblxuICBwcml2YXRlIGh1bGwgPSAxMDA7XG4gIHByaXZhdGUgaGVhdCA9IDA7XG4gIHByaXZhdGUgYmFua2VkRGF0YSA9IDA7XG4gIHByaXZhdGUgY2FycmllZERhdGEgPSAwO1xuICBwcml2YXRlIG1heERlcHRoS20gPSAwO1xuICBwcml2YXRlIHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzID0geyBjb29saW5nOiAwLCBwdWxzZTogMCwgaHVsbDogMCwgZW5naW5lOiAwIH07XG4gIHByaXZhdGUgc2hhZG93Wm9uZURpc2NvdmVyZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHJlZWxpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkb2NrZWQgPSB0cnVlO1xuICBwcml2YXRlIHdhc0RvY2tlZCA9IHRydWU7XG4gIHByaXZhdGUgbGFzdExheWVySWQ6IExheWVySWQgPSAnc3VyZmFjZSc7XG4gIHByaXZhdGUgcHVsc2VDb29sZG93biA9IDA7XG4gIHByaXZhdGUgZGFtYWdlSW52dWxuID0gMDtcbiAgcHJpdmF0ZSBoZWF0V2FyblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcblxuICAvLyBJbnB1dCBzdGF0ZVxuICBwcml2YXRlIGtleXMhOiB7XG4gICAgdXA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZG93bjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc2hpZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB1OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIG06IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgY2hhcmdpbmdQdWxzZSA9IGZhbHNlO1xuICBwcml2YXRlIGNoYXJnZVRpbWUgPSAwO1xuICBwcml2YXRlIHBvaW50ZXJEcmFnQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ1ZlY1ggPSAwO1xuICBwcml2YXRlIGRyYWdWZWNZID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blRpbWUgPSAwO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHluYW1pY0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhdmVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtaW5pbWFwR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJvYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3VyZmFjZVJpZ1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiYXJyaWVyU3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlPigpO1xuICBwcml2YXRlIGFub21hbHlTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBjb29sYW50U3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgZmxvYXRpbmdUZXh0czogRmxvYXRpbmdUZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBzaGFyZHM6IFNoYXJkUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGxheWVyTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnUHJvYmVTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE/OiB7IGF1ZGlvPzogR2FtZUF1ZGlvOyBodWQ/OiBIdWRDb250cm9sbGVyIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uYXVkaW8pIHRoaXMuYXVkaW8gPSBkYXRhLmF1ZGlvO1xuICAgIGlmIChkYXRhPy5odWQpIHRoaXMuaHVkID0gZGF0YS5odWQ7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnVwZ3JhZGVzT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuY2hhcmdpbmdQdWxzZSA9IGZhbHNlO1xuICAgIHRoaXMuY2hhcmdlVGltZSA9IDA7XG4gICAgdGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1ZlY1ggPSAwO1xuICAgIHRoaXMuZHJhZ1ZlY1kgPSAwO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cyA9IFtdO1xuICAgIHRoaXMuc2hhcmRzID0gW107XG4gICAgdGhpcy5sYXllckxhYmVscyA9IFtdO1xuICAgIHRoaXMuYmFycmllclNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmFub21hbHlTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5jb29sYW50U3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMud2F2ZXMuY2xlYXIoKTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncHJvYmUnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZScsICdhc3NldHMvc3ByaXRlcy9wcm9iZS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnY29vbGFudF9wb2QnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdjb29sYW50X3BvZCcsICdhc3NldHMvc3ByaXRlcy9jb29sYW50X3BvZC5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3VyZmFjZV9yaWcnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdzdXJmYWNlX3JpZycsICdhc3NldHMvc3ByaXRlcy9zdXJmYWNlX3JpZy5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnYW5vbWFseV9jb3JlJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnYW5vbWFseV9jb3JlJywgJ2Fzc2V0cy9zcHJpdGVzL2Fub21hbHlfY29yZS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncm9ja19iYXJyaWVyJykpIHtcbiAgICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgncm9ja19iYXJyaWVyJywgJ2Fzc2V0cy9zcHJpdGVzL3JvY2tfYmFycmllcl8yeDEucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQgPSBjcmVhdGVXb3JsZExheW91dCgpO1xuXG4gICAgLy8gU2V0dXAgd29ybGQgYm91bmRzICYgY2FtZXJhXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzA1MGMxZCcpO1xuXG4gICAgLy8gU3RhdGljIGN1dGF3YXkgRWFydGggYmFja2Ryb3AgZ3JhcGhpY3NcbiAgICB0aGlzLmJnR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZHJhd0N1dGF3YXlFYXJ0aEJhY2tkcm9wKCk7XG5cbiAgICAvLyBTdXJmYWNlIHN0YXRpb24gcmlnXG4gICAgdGhpcy5zdXJmYWNlUmlnU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShXT1JMRF9XSURUSCAqIDAuNSwgU1VSRkFDRV9ZIC0gNzYsICdzdXJmYWNlX3JpZycpXG4gICAgICAuc2V0U2NhbGUoMC43MilcbiAgICAgIC5zZXREZXB0aCg0KTtcblxuICAgIC8vIER5bmFtaWMgaGF6YXJkcyAvIHRlY3RvbmljIHBsYXRlcyAvIG1hZ21hIC8gc2NhbiBub2RlcyAvIHBhcnRpY2xlc1xuICAgIHRoaXMuZHluYW1pY0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIFNwcml0ZXMgZm9yIGRlbnNpdHkgYW5vbWFsaWVzXG4gICAgZm9yIChjb25zdCBhbm9tIG9mIHRoaXMubGF5b3V0LmFub21hbGllcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoYW5vbS54LCBhbm9tLnksICdhbm9tYWx5X2NvcmUnKVxuICAgICAgICAuc2V0U2NhbGUoKGFub20ucmFkaXVzICogMS40NSkgLyAyNTYpXG4gICAgICAgIC5zZXRBbHBoYSgwLjI4KVxuICAgICAgICAuc2V0RGVwdGgoNik7XG4gICAgICB0aGlzLmFub21hbHlTcHJpdGVzLnNldChhbm9tLmlkLCBzcCk7XG4gICAgfVxuXG4gICAgLy8gU3ByaXRlcyBmb3IgZnJhY3R1cmVhYmxlIHJvY2sgYmFycmllcnNcbiAgICBmb3IgKGNvbnN0IHJiIG9mIHRoaXMubGF5b3V0LnJvY2tCYXJyaWVycykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKHJiLngsIHJiLnksICdyb2NrX2JhcnJpZXInLCAwKVxuICAgICAgICAuc2V0U2NhbGUoKHJiLnJhZGl1cyAqIDIuNSkgLyA1MTIpXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMuYmFycmllclNwcml0ZXMuc2V0KHJiLmlkLCBzcCk7XG4gICAgfVxuXG4gICAgLy8gU3ByaXRlcyBmb3IgY29vbGFudCBwb2RzXG4gICAgZm9yIChjb25zdCBwb2Qgb2YgdGhpcy5sYXlvdXQuY29vbGFudFBvZHMpIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHBvZC54LCBwb2QueSwgJ2Nvb2xhbnRfcG9kJylcbiAgICAgICAgLnNldFNjYWxlKDAuMjQpXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMuY29vbGFudFNwcml0ZXMuc2V0KHBvZC5pZCwgc3ApO1xuICAgIH1cblxuICAgIC8vIFNlaXNtaWMgcHJvYmUgcGxheWVyIHNwcml0ZVxuICAgIHRoaXMucHJvYmVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSwgJ3Byb2JlJylcbiAgICAgIC5zZXRTY2FsZSgwLjMyKVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIC8vIFNlaXNtaWMgd2F2ZSB2ZWN0b3IgcmVuZGVyZXIgKFAtd2F2ZXMsIFMtd2F2ZXMsIHNoYWRvdyB6b25lcylcbiAgICB0aGlzLndhdmVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gUmlnaHQtZWRnZSBjdXRhd2F5IG1pbmktZGVwdGggcmFkYXIgZml4ZWQgdG8gc2NyZWVuXG4gICAgdGhpcy5taW5pbWFwR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCgyMCk7XG5cbiAgICAvLyBDYW1lcmEgZm9sbG93XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc3RhcnRGb2xsb3codGhpcy5wcm9iZVNwcml0ZSwgdHJ1ZSwgMC4xMiwgMC4xMik7XG5cbiAgICAvLyBLZXlib2FyZCBiaW5kaW5nc1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZCE7XG4gICAgdGhpcy5rZXlzID0ge1xuICAgICAgdXA6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVVApLFxuICAgICAgZG93bjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgIGxlZnQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTEVGVCksXG4gICAgICByaWdodDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SSUdIVCksXG4gICAgICB3OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgYToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgIHM6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICBkOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgc3BhY2U6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgc2hpZnQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU0hJRlQpLFxuICAgICAgcjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKSxcbiAgICAgIHU6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVSksXG4gICAgICBtOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk0pLFxuICAgIH07XG5cbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnVwZ3JhZGVzT3Blbikge1xuICAgICAgICB0aGlzLnN0YXJ0UHVsc2VDaGFyZ2UoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5dXAtU1BBQ0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5jaGFyZ2luZ1B1bHNlKSB7XG4gICAgICAgIHRoaXMucmVsZWFzZVB1bHNlQ2hhcmdlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnVwZ3JhZGVzT3Blbikge1xuICAgICAgICB0aGlzLnRvZ2dsZVJlZWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1VJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5kb2NrZWQpIHtcbiAgICAgICAgdGhpcy5zZXRVcGdyYWRlc09wZW4oIXRoaXMudXBncmFkZXNPcGVuKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1NJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuaHVkLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9pbnRlciBkcmFnIHN0ZWVyaW5nICYgdGFwLXRvLXB1bHNlIG9uIGNhbnZhc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVwZ3JhZGVzT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmRyYWdWZWNYID0gMDtcbiAgICAgIHRoaXMuZHJhZ1ZlY1kgPSAwO1xuICAgICAgdGhpcy5wb2ludGVyRG93blRpbWUgPSB0aGlzLnNpbVRpbWU7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJEcmFnQWN0aXZlIHx8ICFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA+IDEwKSB7XG4gICAgICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbigxLCBkaXN0IC8gNzUpO1xuICAgICAgICB0aGlzLmRyYWdWZWNYID0gKGR4IC8gZGlzdCkgKiBjbGFtcGVkO1xuICAgICAgICB0aGlzLmRyYWdWZWNZID0gKGR5IC8gZGlzdCkgKiBjbGFtcGVkO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kcmFnVmVjWCA9IDA7XG4gICAgICAgIHRoaXMuZHJhZ1ZlY1kgPSAwO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJEcmFnQWN0aXZlKSByZXR1cm47XG4gICAgICBjb25zdCBtb3ZlZCA9IE1hdGguaHlwb3QodGhpcy5kcmFnVmVjWCwgdGhpcy5kcmFnVmVjWSkgPiAwLjE4O1xuICAgICAgY29uc3QgaGVsZCA9IHRoaXMuc2ltVGltZSAtIHRoaXMucG9pbnRlckRvd25UaW1lO1xuICAgICAgdGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnVmVjWCA9IDA7XG4gICAgICB0aGlzLmRyYWdWZWNZID0gMDtcbiAgICAgIGlmICghbW92ZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy51cGdyYWRlc09wZW4pIHtcbiAgICAgICAgdGhpcy5maXJlU2Vpc21pY1B1bHNlKGhlbGQgPj0gMC4zNSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGNhbWVyYSB6b29tIG9uIHJlc2l6ZVxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdGhpcy5hcHBseVZpZXdwb3J0TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgdGhpcy5hcHBseVZpZXdwb3J0TGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3MgYXN5bmNocm9ub3VzbHlcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIC8vIFBlcmlvZGljICYgdGFiLWNsb3NlIGF1dG9zYXZlXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLmJ1aWxkU2F2ZURhdGEoKSwge1xuICAgICAgaW50ZXJ2YWxNczogMTAwMDAsXG4gICAgICBrZXk6ICdzZWlzbWljX2NvcmVfcHJvYmVfc2F2ZV92MScsXG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5odWQuc3luYyh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVZpZXdwb3J0TGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzPy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgLy8gS2VlcCBhIGdlbmVyb3VzIGN1dGF3YXkgdmlldyBhY3Jvc3MgZGVza3RvcCAoMTI4MHg3MjApLCBlZGl0b3IgcGFuZSAoODIwcHgpLCBhbmQgcGhvbmUgKDg0NHgzOTAgLyAzOTB4ODQ0KVxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHdpZHRoLCBoZWlnaHQpO1xuICAgIGxldCB6b29tID0gMS4wO1xuICAgIGlmIChtaW5EaW0gPCA0NDApIHtcbiAgICAgIHpvb20gPSAwLjY4O1xuICAgIH0gZWxzZSBpZiAod2lkdGggPCA5MDApIHtcbiAgICAgIHpvb20gPSAwLjg0O1xuICAgIH1cbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3VydmV5U2F2ZSgpO1xuICAgIHRoaXMuYmFua2VkRGF0YSA9IHNhdmVkLmJhbmtlZERhdGE7XG4gICAgdGhpcy5tYXhEZXB0aEttID0gc2F2ZWQubWF4RGVwdGhLbTtcbiAgICB0aGlzLnVwZ3JhZGVzID0geyAuLi5zYXZlZC51cGdyYWRlcyB9O1xuICAgIHRoaXMuc2hhZG93Wm9uZURpc2NvdmVyZWQgPSBzYXZlZC5zaGFkb3dab25lRGlzY292ZXJlZDtcblxuICAgIGNvbnN0IHNjYW5uZWRTZXQgPSBuZXcgU2V0KHNhdmVkLnNjYW5uZWRJZHMpO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLmxheW91dC5zY2FuTm9kZXMpIHtcbiAgICAgIGlmIChzY2FubmVkU2V0LmhhcyhuLmlkKSkge1xuICAgICAgICBuLnNjYW5uZWQgPSB0cnVlO1xuICAgICAgICBuLnNjYW5Qcm9ncmVzcyA9IDE7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IGFub21TZXQgPSBuZXcgU2V0KHNhdmVkLmRpc2NvdmVyZWRBbm9tYWx5SWRzKTtcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5sYXlvdXQuYW5vbWFsaWVzKSB7XG4gICAgICBpZiAoYW5vbVNldC5oYXMoYS5pZCkpIHtcbiAgICAgICAgYS5kaXNjb3ZlcmVkID0gdHJ1ZTtcbiAgICAgICAgY29uc3Qgc3AgPSB0aGlzLmFub21hbHlTcHJpdGVzLmdldChhLmlkKTtcbiAgICAgICAgaWYgKHNwKSBzcC5zZXRBbHBoYSgwLjk1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzdGF0cyA9IGNvbXB1dGVQcm9iZVN0YXRzKHRoaXMudXBncmFkZXMpO1xuICAgIHRoaXMuaHVsbCA9IHN0YXRzLm1heEh1bGw7XG4gICAgdGhpcy5oZWF0ID0gMDtcbiAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZURhdGEoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgYmFua2VkRGF0YTogdGhpcy5iYW5rZWREYXRhLFxuICAgICAgbWF4RGVwdGhLbTogdGhpcy5tYXhEZXB0aEttLFxuICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgICAgc2Nhbm5lZElkczogdGhpcy5sYXlvdXQuc2Nhbk5vZGVzLmZpbHRlcigobikgPT4gbi5zY2FubmVkKS5tYXAoKG4pID0+IG4uaWQpLFxuICAgICAgZGlzY292ZXJlZEFub21hbHlJZHM6IHRoaXMubGF5b3V0LmFub21hbGllcy5maWx0ZXIoKGEpID0+IGEuZGlzY292ZXJlZCkubWFwKChhKSA9PiBhLmlkKSxcbiAgICAgIHNoYWRvd1pvbmVEaXNjb3ZlcmVkOiB0aGlzLnNoYWRvd1pvbmVEaXNjb3ZlcmVkLFxuICAgIH07XG4gIH1cblxuICAvLyAtLS0gUHVibGljIEFQSSBmb3IgSFVEICYgd2luZG93LmdhbWUgLS0tXG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51cGdyYWRlc09wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnJlZWxpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ1NFSVNNSUMgUFJPQkUgREVQTE9ZRUQgXHUyMDE0IFBSRVNTIFNQQUNFIFRPIFNDQU4nLCAnIzdiZThmZicsIDI4MDApO1xuICAgIC8vIEZpcmUgYW4gaW5pdGlhbCB3ZWxjb21pbmcgc29uYXIgcGluZyBhdCB0aGUgc3VyZmFjZVxuICAgIHRoaXMuZmlyZVNlaXNtaWNQdWxzZShmYWxzZSk7XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHJlZGVwbG95QXRTdXJmYWNlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBzdGF0cyA9IGNvbXB1dGVQcm9iZVN0YXRzKHRoaXMudXBncmFkZXMpO1xuICAgIHRoaXMuaHVsbCA9IHN0YXRzLm1heEh1bGw7XG4gICAgdGhpcy5oZWF0ID0gMDtcbiAgICB0aGlzLmNhcnJpZWREYXRhID0gMDtcbiAgICB0aGlzLnByb2JlWCA9IFdPUkxEX1dJRFRIICogMC41O1xuICAgIHRoaXMucHJvYmVZID0gU1VSRkFDRV9ZICsgMzU7XG4gICAgdGhpcy5wcm9iZVZ4ID0gMDtcbiAgICB0aGlzLnByb2JlVnkgPSAwO1xuICAgIHRoaXMucmVlbGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLndhc0RvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51cGdyYWRlc09wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ1BST0JFIFJFREVQTE9ZRUQgQVQgU1VSRkFDRSBTVEFUSU9OJywgJyM3YmU4ZmYnLCAyMjAwKTtcbiAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgc3RhcnROZXdTdXJ2ZXkoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF3YWl0IGNsZWFyU3VydmV5U2F2ZSgpO1xuICAgIHRoaXMuYmFua2VkRGF0YSA9IERFRkFVTFRfU0FWRS5iYW5rZWREYXRhO1xuICAgIHRoaXMuY2FycmllZERhdGEgPSAwO1xuICAgIHRoaXMubWF4RGVwdGhLbSA9IDA7XG4gICAgdGhpcy51cGdyYWRlcyA9IHsgLi4uREVGQVVMVF9TQVZFLnVwZ3JhZGVzIH07XG4gICAgdGhpcy5zaGFkb3dab25lRGlzY292ZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMudmljdG9yeVNob3duID0gZmFsc2U7XG5cbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5sYXlvdXQuc2Nhbk5vZGVzKSB7XG4gICAgICBuLnNjYW5uZWQgPSBmYWxzZTtcbiAgICAgIG4uc2NhblByb2dyZXNzID0gMDtcbiAgICB9XG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMubGF5b3V0LmFub21hbGllcykge1xuICAgICAgYS5kaXNjb3ZlcmVkID0gZmFsc2U7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYW5vbWFseVNwcml0ZXMuZ2V0KGEuaWQpO1xuICAgICAgaWYgKHNwKSBzcC5zZXRBbHBoYSgwLjI4KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCByYiBvZiB0aGlzLmxheW91dC5yb2NrQmFycmllcnMpIHtcbiAgICAgIHJiLmhwID0gcmIubWF4SHA7XG4gICAgICByYi5kZXN0cm95ZWQgPSBmYWxzZTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5iYXJyaWVyU3ByaXRlcy5nZXQocmIuaWQpO1xuICAgICAgaWYgKHNwKSB7XG4gICAgICAgIHNwLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHNwLnNldEZyYW1lKDApO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IHBvZCBvZiB0aGlzLmxheW91dC5jb29sYW50UG9kcykge1xuICAgICAgcG9kLmNvbGxlY3RlZCA9IGZhbHNlO1xuICAgICAgcG9kLnJlc3Bhd25UaW1lciA9IDA7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuY29vbGFudFNwcml0ZXMuZ2V0KHBvZC5pZCk7XG4gICAgICBpZiAoc3ApIHNwLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWRlcGxveUF0U3VyZmFjZSgpO1xuICB9XG5cbiAgcHVibGljIGtlZXBFeHBsb3JpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVJlZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy51cGdyYWRlc09wZW4pIHJldHVybjtcbiAgICBpZiAodGhpcy5kb2NrZWQpIHtcbiAgICAgIHRoaXMuc2V0VXBncmFkZXNPcGVuKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnJlZWxpbmcgPSAhdGhpcy5yZWVsaW5nO1xuICAgIGlmICh0aGlzLnJlZWxpbmcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURvY2soKTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnVEVUSEVSIFdJTkNIIEVOR0FHRUQgXHUyMDE0IEFTQ0VORElORyBUTyBTVVJGQUNFJywgJyM2M2Y1ZmYnLCAxODAwKTtcbiAgICB9XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHNldFVwZ3JhZGVzT3BlbihvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnVwZ3JhZGVzT3BlbiA9IG9wZW47XG4gICAgaWYgKG9wZW4pIHtcbiAgICAgIHRoaXMucHJvYmVWeCA9IDA7XG4gICAgICB0aGlzLnByb2JlVnkgPSAwO1xuICAgICAgdGhpcy5jaGFyZ2luZ1B1bHNlID0gZmFsc2U7XG4gICAgICB0aGlzLmNoYXJnZVRpbWUgPSAwO1xuICAgIH1cbiAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgYnV5VXBncmFkZShpZDogVXBncmFkZUlkKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gVVBHUkFERVMuZmluZCgodSkgPT4gdS5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgY29uc3QgbHZsID0gdGhpcy51cGdyYWRlc1tpZF07XG4gICAgaWYgKGx2bCA+PSBkZWYubWF4TGV2ZWwpIHJldHVybjtcbiAgICBjb25zdCBjb3N0ID0gZGVmLmNvc3RzW2x2bF07XG4gICAgaWYgKHRoaXMuYmFua2VkRGF0YSA8IGNvc3QpIHJldHVybjtcblxuICAgIHRoaXMuYmFua2VkRGF0YSAtPSBjb3N0O1xuICAgIHRoaXMudXBncmFkZXNbaWRdID0gbHZsICsgMTtcbiAgICBjb25zdCBzdGF0cyA9IGNvbXB1dGVQcm9iZVN0YXRzKHRoaXMudXBncmFkZXMpO1xuICAgIHRoaXMuaHVsbCA9IHN0YXRzLm1heEh1bGw7XG4gICAgdGhpcy5hdWRpby5wbGF5VXBncmFkZSgpO1xuICAgIHRoaXMuaHVkLnNob3dUb2FzdChgJHtkZWYubmFtZS50b1VwcGVyQ2FzZSgpfSBVUEdSQURFRCBUTyBMVkwgJHtsdmwgKyAxfWAsICcjZmZkNDQ3JywgMjAwMCk7XG4gICAgdm9pZCBwZXJzaXN0U3VydmV5U2F2ZSh0aGlzLmJ1aWxkU2F2ZURhdGEoKSk7XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0UHVsc2VDaGFyZ2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy51cGdyYWRlc09wZW4pIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5jaGFyZ2luZ1B1bHNlID0gdHJ1ZTtcbiAgICB0aGlzLmNoYXJnZVRpbWUgPSAwO1xuICB9XG5cbiAgcHVibGljIHJlbGVhc2VQdWxzZUNoYXJnZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2hhcmdpbmdQdWxzZSkgcmV0dXJuO1xuICAgIGNvbnN0IGhlYXZ5ID0gdGhpcy5jaGFyZ2VUaW1lID49IDAuMzI7XG4gICAgdGhpcy5jaGFyZ2luZ1B1bHNlID0gZmFsc2U7XG4gICAgdGhpcy5jaGFyZ2VUaW1lID0gMDtcbiAgICB0aGlzLmZpcmVTZWlzbWljUHVsc2UoaGVhdnkpO1xuICB9XG5cbiAgcHVibGljIGZpcmVTZWlzbWljUHVsc2UoaGVhdnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVwZ3JhZGVzT3BlbikgcmV0dXJuO1xuICAgIGlmICh0aGlzLnB1bHNlQ29vbGRvd24gPiAwKSByZXR1cm47XG5cbiAgICBjb25zdCBzdGF0cyA9IGNvbXB1dGVQcm9iZVN0YXRzKHRoaXMudXBncmFkZXMpO1xuICAgIHRoaXMucHVsc2VDb29sZG93biA9IGhlYXZ5ID8gc3RhdHMucHVsc2VDb29sZG93biAqIDEuMjUgOiBzdGF0cy5wdWxzZUNvb2xkb3duO1xuICAgIHRoaXMud2F2ZXMuZW1pdFB1bHNlKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSwgc3RhdHMucHVsc2VSYW5nZSwgaGVhdnkpO1xuICAgIHRoaXMuYXVkaW8ucGxheVB1bHNlKGhlYXZ5KTtcblxuICAgIGlmIChoZWF2eSkge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTcwLCAwLjAwOCk7XG4gICAgICAvLyBIZWF2eSBwdWxzZSBhZGRzIGEgdGlueSBidXJzdCBvZiB0aGVybWFsIGxvYWRcbiAgICAgIHRoaXMuaGVhdCA9IE1hdGgubWluKHN0YXRzLm1heEhlYXQsIHRoaXMuaGVhdCArIDQuNSk7XG4gICAgfVxuXG4gICAgLy8gSW1tZWRpYXRlIHJvY2stc2hhdHRlciAmIHNjYW4gY2hlY2sgaW5zaWRlIHNob2Nrd2F2ZSByYWRpdXNcbiAgICBjb25zdCBzaGF0dGVyUmFuZ2UgPSBoZWF2eSA/IHN0YXRzLnB1bHNlUmFuZ2UgKiAwLjcyIDogc3RhdHMucHVsc2VSYW5nZSAqIDAuNDI7XG4gICAgZm9yIChjb25zdCByYiBvZiB0aGlzLmxheW91dC5yb2NrQmFycmllcnMpIHtcbiAgICAgIGlmIChyYi5kZXN0cm95ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocmIueCAtIHRoaXMucHJvYmVYLCByYi55IC0gdGhpcy5wcm9iZVkpO1xuICAgICAgaWYgKGQgPD0gc2hhdHRlclJhbmdlICsgcmIucmFkaXVzKSB7XG4gICAgICAgIGNvbnN0IGRtZyA9IGhlYXZ5ID8gc3RhdHMucHVsc2VQb3dlciAqIDEuNDUgOiBzdGF0cy5wdWxzZVBvd2VyICogMC41O1xuICAgICAgICByYi5ocCAtPSBkbWc7XG4gICAgICAgIGNvbnN0IHNwID0gdGhpcy5iYXJyaWVyU3ByaXRlcy5nZXQocmIuaWQpO1xuICAgICAgICBpZiAocmIuaHAgPD0gMCkge1xuICAgICAgICAgIHJiLmRlc3Ryb3llZCA9IHRydWU7XG4gICAgICAgICAgaWYgKHNwKSBzcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTaGF0dGVyKCk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjEwLCAwLjAxMSk7XG4gICAgICAgICAgdGhpcy5zcGF3blNoYXJkcyhyYi54LCByYi55LCAxNiwgMHhmZjhjMmUpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocmIueCwgcmIueSAtIDE2LCAnUk9DSyBTSEFUVEVSRUQhJywgJyNmZmJkNGEnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc3ApIHNwLnNldEZyYW1lKDEpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheURhbWFnZSgpO1xuICAgICAgICAgIHRoaXMuc3Bhd25TaGFyZHMocmIueCwgcmIueSwgNywgMHhmZjlkMmUpO1xuICAgICAgICAgIGlmICghaGVhdnkpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocmIueCwgcmIueSAtIDE4LCAnSE9MRCBTUEFDRSBUTyBTSEFUVEVSJywgJyNmZmQ0NDcnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckR5bmFtaWNXb3JsZCgpO1xuICAgIHRoaXMuaHVkLnN5bmModGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc3RhdHMgPSBjb21wdXRlUHJvYmVTdGF0cyh0aGlzLnVwZ3JhZGVzKTtcbiAgICBjb25zdCBsYXllciA9IGdldExheWVyQXRZKHRoaXMucHJvYmVZKTtcbiAgICBjb25zdCBkZXB0aEttID0gZ2V0RGVwdGhLbUF0WSh0aGlzLnByb2JlWSk7XG4gICAgY29uc3Qgc2Nhbm5lZENvdW50ID0gdGhpcy5sYXlvdXQuc2Nhbk5vZGVzLmZpbHRlcigobikgPT4gbi5zY2FubmVkKS5sZW5ndGg7XG4gICAgY29uc3QgdG90YWxTY2FuQ291bnQgPSB0aGlzLmxheW91dC5zY2FuTm9kZXMubGVuZ3RoO1xuICAgIGNvbnN0IG1hcFBlcmNlbnQgPSBNYXRoLnJvdW5kKChzY2FubmVkQ291bnQgLyBNYXRoLm1heCgxLCB0b3RhbFNjYW5Db3VudCkpICogMTAwKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuYmFua2VkRGF0YSArIHRoaXMuY2FycmllZERhdGEsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMuaHVsbCAvIDM0KSksXG4gICAgICBkZXB0aEttLFxuICAgICAgbWF4RGVwdGhLbTogdGhpcy5tYXhEZXB0aEttLFxuICAgICAgbGF5ZXJJZDogbGF5ZXIuaWQsXG4gICAgICBsYXllck5hbWU6IGxheWVyLm5hbWUsXG4gICAgICBodWxsOiBNYXRoLnJvdW5kKHRoaXMuaHVsbCksXG4gICAgICBtYXhIdWxsOiBzdGF0cy5tYXhIdWxsLFxuICAgICAgaGVhdDogTWF0aC5yb3VuZCh0aGlzLmhlYXQpLFxuICAgICAgbWF4SGVhdDogc3RhdHMubWF4SGVhdCxcbiAgICAgIGJhbmtlZERhdGE6IHRoaXMuYmFua2VkRGF0YSxcbiAgICAgIGNhcnJpZWREYXRhOiB0aGlzLmNhcnJpZWREYXRhLFxuICAgICAgbWFwUGVyY2VudCxcbiAgICAgIHNjYW5uZWRDb3VudCxcbiAgICAgIHRvdGFsU2NhbkNvdW50LFxuICAgICAgcmVlbGluZzogdGhpcy5yZWVsaW5nLFxuICAgICAgZG9ja2VkOiB0aGlzLmRvY2tlZCxcbiAgICAgIHVwZ3JhZGVzT3BlbjogdGhpcy51cGdyYWRlc09wZW4sXG4gICAgICB1cGdyYWRlczogeyAuLi50aGlzLnVwZ3JhZGVzIH0sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnByb2JlWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wcm9iZVkpLFxuICAgICAgICB2eDogTWF0aC5yb3VuZCh0aGlzLnByb2JlVngpLFxuICAgICAgICB2eTogTWF0aC5yb3VuZCh0aGlzLnByb2JlVnkpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgLy8gLS0tIE1haW4gRnJhbWUgTG9vcCAtLS1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLnJlbmRlckR5bmFtaWNXb3JsZCgpO1xuICAgIHRoaXMuaHVkLnN5bmModGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBsaXZlLXdvcmxkIGlkbGUgYW5pbWF0aW9uIHdoaWxlIG9uIFRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5wcm9iZVggPSBXT1JMRF9XSURUSCAqIDAuNSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuOSkgKiA1NTtcbiAgICAgIHRoaXMucHJvYmVZID0gU1VSRkFDRV9ZICsgNzUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxLjQpICogMTQ7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSk7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuOSkgKiAwLjA4KTtcbiAgICAgIGlmIChNYXRoLmZsb29yKHRoaXMuc2ltVGltZSAqIDAuNTUpICE9PSBNYXRoLmZsb29yKCh0aGlzLnNpbVRpbWUgLSBkdCkgKiAwLjU1KSkge1xuICAgICAgICB0aGlzLndhdmVzLmVtaXRQdWxzZSh0aGlzLnByb2JlWCwgdGhpcy5wcm9iZVksIDI2MCwgZmFsc2UpO1xuICAgICAgfVxuICAgICAgdGhpcy53YXZlcy51cGRhdGUoZHQsIHRoaXMubGF5b3V0LmFub21hbGllcywge1xuICAgICAgICBvbkFub21hbHlSZWZyYWN0OiAoKSA9PiB7fSxcbiAgICAgICAgb25TaGFkb3dab25lOiAoKSA9PiB7fSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy51cGRhdGVUZWN0b25pY1BsYXRlcyhkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy51cGdyYWRlc09wZW4pIHtcbiAgICAgIHRoaXMudXBkYXRlVGVjdG9uaWNQbGF0ZXMoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXRzID0gY29tcHV0ZVByb2JlU3RhdHModGhpcy51cGdyYWRlcyk7XG4gICAgaWYgKHRoaXMucHVsc2VDb29sZG93biA+IDApIHRoaXMucHVsc2VDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMucHVsc2VDb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5kYW1hZ2VJbnZ1bG4gPiAwKSB0aGlzLmRhbWFnZUludnVsbiA9IE1hdGgubWF4KDAsIHRoaXMuZGFtYWdlSW52dWxuIC0gZHQpO1xuICAgIGlmICh0aGlzLmhlYXRXYXJuVGltZXIgPiAwKSB0aGlzLmhlYXRXYXJuVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmhlYXRXYXJuVGltZXIgLSBkdCk7XG5cbiAgICBpZiAodGhpcy5jaGFyZ2luZ1B1bHNlKSB7XG4gICAgICB0aGlzLmNoYXJnZVRpbWUgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5jaGFyZ2VUaW1lID49IDAuODUpIHtcbiAgICAgICAgLy8gQXV0by1kaXNjaGFyZ2UgYXQgZnVsbCBjaGFyZ2VcbiAgICAgICAgdGhpcy5yZWxlYXNlUHVsc2VDaGFyZ2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxLiBHYXRoZXIgbW92ZW1lbnQgaW5wdXQgKEtleWJvYXJkICsgVG91Y2ggRHJhZyArIEhhcmR3YXJlIEdhbWVwYWQpXG4gICAgbGV0IGl4ID0gMDtcbiAgICBsZXQgaXkgPSAwO1xuICAgIGlmICh0aGlzLmtleXMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duKSBpeCAtPSAxO1xuICAgIGlmICh0aGlzLmtleXMucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cy5kLmlzRG93bikgaXggKz0gMTtcbiAgICBpZiAodGhpcy5rZXlzLnVwLmlzRG93biB8fCB0aGlzLmtleXMudy5pc0Rvd24pIGl5IC09IDE7XG4gICAgaWYgKHRoaXMua2V5cy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMucy5pc0Rvd24pIGl5ICs9IDE7XG5cbiAgICBpZiAodGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSkge1xuICAgICAgaXggKz0gdGhpcy5kcmFnVmVjWDtcbiAgICAgIGl5ICs9IHRoaXMuZHJhZ1ZlY1k7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSB8fCAwKSA+IDAuMTgpIGl4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdIHx8IDApID4gMC4xOCkgaXkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgJiYgdGhpcy5wdWxzZUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5maXJlU2Vpc21pY1B1bHNlKEJvb2xlYW4ocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpKTtcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1szXT8ucHJlc3NlZCAmJiAhdGhpcy5yZWVsaW5nICYmICF0aGlzLmRvY2tlZCkge1xuICAgICAgICB0aGlzLnRvZ2dsZVJlZWwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDYW5jZWwgcmVlbCBpZiBwbGF5ZXIgYWN0aXZlbHkgcHVzaGVzIGRvd25cbiAgICBpZiAodGhpcy5yZWVsaW5nICYmIGl5ID4gMC4zNSkge1xuICAgICAgdGhpcy5yZWVsaW5nID0gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucmVlbGluZykge1xuICAgICAgY29uc3QgZHggPSBXT1JMRF9XSURUSCAqIDAuNSAtIHRoaXMucHJvYmVYO1xuICAgICAgY29uc3QgZHkgPSBTVVJGQUNFX1kgKyAyNSAtIHRoaXMucHJvYmVZO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDwgMjgpIHtcbiAgICAgICAgdGhpcy5yZWVsaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMucHJvYmVWeCA9IDA7XG4gICAgICAgIHRoaXMucHJvYmVWeSA9IDA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCByZWVsU3BlZWQgPSBNYXRoLm1heCg1MjAsIHN0YXRzLm1vdmVTcGVlZCAqIDEuNzUpO1xuICAgICAgICB0aGlzLnByb2JlVnggPSAoZHggLyBkaXN0KSAqIHJlZWxTcGVlZDtcbiAgICAgICAgdGhpcy5wcm9iZVZ5ID0gKGR5IC8gZGlzdCkgKiByZWVsU3BlZWQ7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG1hZyA9IE1hdGguaHlwb3QoaXgsIGl5KTtcbiAgICAgIGlmIChtYWcgPiAxKSB7XG4gICAgICAgIGl4IC89IG1hZztcbiAgICAgICAgaXkgLz0gbWFnO1xuICAgICAgfVxuICAgICAgY29uc3QgYWNjZWwgPSAxMTUwO1xuICAgICAgdGhpcy5wcm9iZVZ4ICs9IChpeCAqIHN0YXRzLm1vdmVTcGVlZCAtIHRoaXMucHJvYmVWeCkgKiBNYXRoLm1pbigxLCBhY2NlbCAqIGR0IC8gc3RhdHMubW92ZVNwZWVkKTtcbiAgICAgIHRoaXMucHJvYmVWeSArPSAoaXkgKiBzdGF0cy5tb3ZlU3BlZWQgLSB0aGlzLnByb2JlVnkpICogTWF0aC5taW4oMSwgYWNjZWwgKiBkdCAvIHN0YXRzLm1vdmVTcGVlZCk7XG4gICAgfVxuXG4gICAgLy8gSW50ZWdyYXRlIHBvc2l0aW9uXG4gICAgdGhpcy5wcm9iZVggKz0gdGhpcy5wcm9iZVZ4ICogZHQ7XG4gICAgdGhpcy5wcm9iZVkgKz0gdGhpcy5wcm9iZVZ5ICogZHQ7XG5cbiAgICAvLyBDbGFtcCB0byBjdXRhd2F5IEVhcnRoIHNoYWZ0IGJvdW5kc1xuICAgIHRoaXMucHJvYmVZID0gTWF0aC5tYXgoU1VSRkFDRV9ZICsgMTgsIE1hdGgubWluKENPUkVfQ0VOVEVSX1ksIHRoaXMucHJvYmVZKSk7XG4gICAgY29uc3QgYm91bmRzID0gZ2V0U2hhZnRCb3VuZHNBdFkodGhpcy5wcm9iZVkpO1xuICAgIHRoaXMucHJvYmVYID0gTWF0aC5tYXgoYm91bmRzLmxlZnQgKyAzMiwgTWF0aC5taW4oYm91bmRzLnJpZ2h0IC0gMzIsIHRoaXMucHJvYmVYKSk7XG5cbiAgICAvLyBWaXN1YWwgcHJvYmUgdGlsdFxuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gUGhhc2VyLk1hdGguQ2xhbXAoLXRoaXMucHJvYmVWeCAqIDAuMDAwOSwgLTAuMzUsIDAuMzUpO1xuICAgIHRoaXMucHJvYmVBbmdsZSArPSAodGFyZ2V0QW5nbGUgLSB0aGlzLnByb2JlQW5nbGUpICogTWF0aC5taW4oMSwgZHQgKiAxMCk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnByb2JlWCwgdGhpcy5wcm9iZVkpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0Um90YXRpb24odGhpcy5wcm9iZUFuZ2xlKTtcblxuICAgIC8vIDIuIERlcHRoICYgTGF5ZXIgVHJhY2tpbmdcbiAgICBjb25zdCBkZXB0aEttID0gZ2V0RGVwdGhLbUF0WSh0aGlzLnByb2JlWSk7XG4gICAgaWYgKGRlcHRoS20gPiB0aGlzLm1heERlcHRoS20pIHRoaXMubWF4RGVwdGhLbSA9IGRlcHRoS207XG5cbiAgICBjb25zdCBsYXllciA9IGdldExheWVyQXRZKHRoaXMucHJvYmVZKTtcbiAgICBpZiAobGF5ZXIuaWQgIT09IHRoaXMubGFzdExheWVySWQpIHtcbiAgICAgIHRoaXMubGFzdExheWVySWQgPSBsYXllci5pZDtcbiAgICAgIGlmIChsYXllci5pZCAhPT0gJ3N1cmZhY2UnKSB7XG4gICAgICAgIGNvbnN0IHRvYXN0Q29sb3IgPVxuICAgICAgICAgIGxheWVyLmlkID09PSAnb3V0ZXJfY29yZSdcbiAgICAgICAgICAgID8gJyNmZmQ0NDcnXG4gICAgICAgICAgICA6IGxheWVyLmlkID09PSAnaW5uZXJfY29yZSdcbiAgICAgICAgICAgICAgPyAnI2ZmZmZmZidcbiAgICAgICAgICAgICAgOiAnIzdiZThmZic7XG4gICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChgRU5URVJJTkcgJHtsYXllci5uYW1lfSBcdTIwMTQgJHtsYXllci5zdWJ0aXRsZX1gLCB0b2FzdENvbG9yLCAzMjAwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBTdXJmYWNlIFN0YXRpb24gRG9ja2luZyAoUmVwYWlyICsgVmVudCBIZWF0ICsgQmFuayBEYXRhKVxuICAgIHRoaXMuZG9ja2VkID0gdGhpcy5wcm9iZVkgPD0gU1VSRkFDRV9ZICsgNjIgJiYgTWF0aC5hYnModGhpcy5wcm9iZVggLSBXT1JMRF9XSURUSCAqIDAuNSkgPCAxNjU7XG4gICAgaWYgKHRoaXMuZG9ja2VkKSB7XG4gICAgICB0aGlzLmh1bGwgPSBNYXRoLm1pbihzdGF0cy5tYXhIdWxsLCB0aGlzLmh1bGwgKyA5NSAqIGR0KTtcbiAgICAgIHRoaXMuaGVhdCA9IE1hdGgubWF4KDAsIHRoaXMuaGVhdCAtIDc1ICogZHQpO1xuICAgICAgaWYgKCF0aGlzLndhc0RvY2tlZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlEb2NrKCk7XG4gICAgICAgIGlmICh0aGlzLmNhcnJpZWREYXRhID4gMCkge1xuICAgICAgICAgIGNvbnN0IGJhbmtlZCA9IHRoaXMuY2FycmllZERhdGE7XG4gICAgICAgICAgdGhpcy5iYW5rZWREYXRhICs9IGJhbmtlZDtcbiAgICAgICAgICB0aGlzLmNhcnJpZWREYXRhID0gMDtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSAtIDM2LCBgQkFOS0VEICske2JhbmtlZH0gREFUQWAsICcjZmZkNDQ3Jyk7XG4gICAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGBET0NLRUQ6ICske2JhbmtlZH0gREFUQSBCQU5LRUQgXHUwMEI3IEhVTEwgUkVQQUlSRUQgXHUwMEI3IFBSRVNTIFUgRk9SIFVQR1JBREVTYCwgJyNmZmQ0NDcnLCAzMjAwKTtcbiAgICAgICAgICB2b2lkIHBlcnNpc3RTdXJ2ZXlTYXZlKHRoaXMuYnVpbGRTYXZlRGF0YSgpKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ1NVUkZBQ0UgU1RBVElPTiBET0NLRUQgXHUyMDE0IEhVTEwgJiBDT09MQU5UIFJFU1RPUkVEJywgJyM3YmU4ZmYnLCAyMDAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLndhc0RvY2tlZCA9IHRoaXMuZG9ja2VkO1xuXG4gICAgLy8gNC4gVGhlcm1hbCAmIE1hZ21hIFBvY2tldCBTaW11bGF0aW9uXG4gICAgbGV0IGhlYXREZWx0YSA9IGxheWVyLmFtYmllbnRIZWF0UGVyU2VjIC8gc3RhdHMuY29vbGluZ1JhdGU7XG4gICAgaWYgKHRoaXMucmVlbGluZykge1xuICAgICAgLy8gRW1lcmdlbmN5IHdpbmNoIHZlbnRzIGhlYXQgZ2VudGx5IHdoaWxlIGFzY2VuZGluZ1xuICAgICAgaGVhdERlbHRhID0gTWF0aC5taW4oaGVhdERlbHRhLCAtOCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBtcCBvZiB0aGlzLmxheW91dC5tYWdtYVBvY2tldHMpIHtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHRoaXMucHJvYmVYIC0gbXAueCwgdGhpcy5wcm9iZVkgLSBtcC55KTtcbiAgICAgIGlmIChkIDwgbXAucmFkaXVzICsgNDYpIHtcbiAgICAgICAgY29uc3QgcHJveGltaXR5ID0gMSAtIE1hdGgubWF4KDAsIChkIC0gbXAucmFkaXVzICogMC40KSAvIChtcC5yYWRpdXMgKiAwLjYgKyA0NikpO1xuICAgICAgICBoZWF0RGVsdGEgKz0gKG1wLmhlYXRSYXRlICogcHJveGltaXR5KSAvIHN0YXRzLmNvb2xpbmdSYXRlO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaGVhdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuaGVhdCArIGhlYXREZWx0YSAqIGR0LCAwLCBzdGF0cy5tYXhIZWF0KTtcblxuICAgIGNvbnN0IGhlYXRSYXRpbyA9IHRoaXMuaGVhdCAvIHN0YXRzLm1heEhlYXQ7XG4gICAgaWYgKGhlYXRSYXRpbyA+PSAwLjgyICYmICF0aGlzLmRvY2tlZCAmJiB0aGlzLmhlYXRXYXJuVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5SGVhdFdhcm4oKTtcbiAgICAgIHRoaXMuaGVhdFdhcm5UaW1lciA9IDEuMztcbiAgICB9XG5cbiAgICBpZiAodGhpcy5oZWF0ID49IHN0YXRzLm1heEhlYXQgLSAwLjUgJiYgIXRoaXMuZG9ja2VkKSB7XG4gICAgICAvLyBPdmVyaGVhdGluZyBkYW1hZ2VzIGh1bGxcbiAgICAgIHRoaXMuaHVsbCAtPSAxNCAqIGR0O1xuICAgICAgaWYgKHRoaXMuZGFtYWdlSW52dWxuIDw9IDApIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RGFtYWdlKCk7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEwMCwgMC4wMDUpO1xuICAgICAgICB0aGlzLmRhbWFnZUludnVsbiA9IDAuNjU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUHJvYmUgb3ZlcmhlYXQgdmlzdWFsIHRpbnRcbiAgICBpZiAoaGVhdFJhdGlvID4gMC43Mikge1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRUaW50KGhlYXRSYXRpbyA+IDAuOSA/IDB4ZmY0NDMzIDogMHhmZmFhNDQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLmNsZWFyVGludCgpO1xuICAgIH1cblxuICAgIC8vIDUuIE1vdmluZyBUZWN0b25pYyBQbGF0ZXMgJiBDb2xsaXNpb25cbiAgICB0aGlzLnVwZGF0ZVRlY3RvbmljUGxhdGVzKGR0KTtcbiAgICBpZiAoIXRoaXMucmVlbGluZykge1xuICAgICAgZm9yIChjb25zdCB0cCBvZiB0aGlzLmxheW91dC50ZWN0b25pY1BsYXRlcykge1xuICAgICAgICBjb25zdCBoYWxmVyA9IHRwLndpZHRoICogMC41ICsgMjI7XG4gICAgICAgIGNvbnN0IGhhbGZIID0gdHAuaGVpZ2h0ICogMC41ICsgMjQ7XG4gICAgICAgIGlmIChNYXRoLmFicyh0aGlzLnByb2JlWCAtIHRwLngpIDwgaGFsZlcgJiYgTWF0aC5hYnModGhpcy5wcm9iZVkgLSB0cC55KSA8IGhhbGZIKSB7XG4gICAgICAgICAgLy8gUHVzaCBwcm9iZSBvdXQgdmVydGljYWxseSBvciBob3Jpem9udGFsbHlcbiAgICAgICAgICBpZiAodGhpcy5wcm9iZVkgPCB0cC55KSB7XG4gICAgICAgICAgICB0aGlzLnByb2JlWSA9IHRwLnkgLSBoYWxmSDtcbiAgICAgICAgICAgIHRoaXMucHJvYmVWeSA9IC0xODA7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMucHJvYmVZID0gdHAueSArIGhhbGZIO1xuICAgICAgICAgICAgdGhpcy5wcm9iZVZ5ID0gMTgwO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmFwcGx5SHVsbERhbWFnZSgxNiwgJ1RFQ1RPTklDIElNUEFDVCEnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSb2NrIGJhcnJpZXIgc29saWQgY29sbGlzaW9uXG4gICAgICBmb3IgKGNvbnN0IHJiIG9mIHRoaXMubGF5b3V0LnJvY2tCYXJyaWVycykge1xuICAgICAgICBpZiAocmIuZGVzdHJveWVkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZHggPSB0aGlzLnByb2JlWCAtIHJiLng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGhpcy5wcm9iZVkgLSByYi55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBjb25zdCBtaW5EaXN0ID0gcmIucmFkaXVzICsgMjQ7XG4gICAgICAgIGlmIChkaXN0IDwgbWluRGlzdCAmJiBkaXN0ID4gMC4wMSkge1xuICAgICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICAgIHRoaXMucHJvYmVYID0gcmIueCArIG54ICogbWluRGlzdDtcbiAgICAgICAgICB0aGlzLnByb2JlWSA9IHJiLnkgKyBueSAqIG1pbkRpc3Q7XG4gICAgICAgICAgdGhpcy5wcm9iZVZ4ID0gbnggKiAxMzA7XG4gICAgICAgICAgdGhpcy5wcm9iZVZ5ID0gbnkgKiAxMzA7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBDb29sYW50IFBvZCBQaWNrdXBzICYgUmVzcGF3blxuICAgIGZvciAoY29uc3QgcG9kIG9mIHRoaXMubGF5b3V0LmNvb2xhbnRQb2RzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuY29vbGFudFNwcml0ZXMuZ2V0KHBvZC5pZCk7XG4gICAgICBpZiAocG9kLmNvbGxlY3RlZCkge1xuICAgICAgICBwb2QucmVzcGF3blRpbWVyIC09IGR0O1xuICAgICAgICBpZiAocG9kLnJlc3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgICAgcG9kLmNvbGxlY3RlZCA9IGZhbHNlO1xuICAgICAgICAgIGlmIChzcCkgc3Auc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKHNwKSB7XG4gICAgICAgICAgc3AueSA9IHBvZC55ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi44ICsgcG9kLngpICogNjtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh0aGlzLnByb2JlWCAtIHBvZC54LCB0aGlzLnByb2JlWSAtIHBvZC55KTtcbiAgICAgICAgaWYgKGQgPCA0Nikge1xuICAgICAgICAgIHBvZC5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgIHBvZC5yZXNwYXduVGltZXIgPSAzODtcbiAgICAgICAgICBpZiAoc3ApIHNwLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIGNvbnN0IHZlbnRBbW91bnQgPSBzdGF0cy5tYXhIZWF0ICogMC40NDtcbiAgICAgICAgICB0aGlzLmhlYXQgPSBNYXRoLm1heCgwLCB0aGlzLmhlYXQgLSB2ZW50QW1vdW50KTtcbiAgICAgICAgICB0aGlzLmh1bGwgPSBNYXRoLm1pbihzdGF0cy5tYXhIdWxsLCB0aGlzLmh1bGwgKyBzdGF0cy5tYXhIdWxsICogMC4xMik7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q29vbGFudCgpO1xuICAgICAgICAgIHRoaXMuc3Bhd25TaGFyZHMocG9kLngsIHBvZC55LCAxMiwgMHg2M2Y1ZmYpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocG9kLngsIHBvZC55IC0gMTgsICdDT09MQU5UIC00NCUgSEVBVCcsICcjNjNmNWZmJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBVcGRhdGUgU2Vpc21pYyBXYXZlcyAmIENoZWNrIEdlb2xvZ2ljYWwgU2NhbiBIaXRzXG4gICAgdGhpcy53YXZlcy51cGRhdGUoZHQsIHRoaXMubGF5b3V0LmFub21hbGllcywge1xuICAgICAgb25Bbm9tYWx5UmVmcmFjdDogKGFub20pID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UmVmcmFjdCgpO1xuICAgICAgICBjb25zdCBzcCA9IHRoaXMuYW5vbWFseVNwcml0ZXMuZ2V0KGFub20uaWQpO1xuICAgICAgICBpZiAoc3ApIHNwLnNldEFscGhhKDAuOTUpO1xuICAgICAgICBpZiAoIWFub20uZGlzY292ZXJlZCkge1xuICAgICAgICAgIGFub20uZGlzY292ZXJlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5jYXJyaWVkRGF0YSArPSBhbm9tLmRhdGFWYWx1ZTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGFub20ueCwgYW5vbS55IC0gMjYsIGBERU5TSVRZIEFOT01BTFkgKyR7YW5vbS5kYXRhVmFsdWV9YCwgJyNjNTZiZmYnKTtcbiAgICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ1AtV0FWRSBSRUZSQUNUSU9OIERFVEVDVEVEIFx1MjAxNCBERU5TSVRZIEFOT01BTFkgTUFQUEVEIScsICcjYzU2YmZmJywgMjUwMCk7XG4gICAgICAgICAgdm9pZCBwZXJzaXN0U3VydmV5U2F2ZSh0aGlzLmJ1aWxkU2F2ZURhdGEoKSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBvblNoYWRvd1pvbmU6IChzeCwgc3kpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2hhZG93Wm9uZSgpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN4LCBzeSAtIDE2LCAnUy1XQVZFIFNIQURPVyBaT05FIScsICcjZTU5ZGZmJyk7XG4gICAgICAgIGlmICghdGhpcy5zaGFkb3dab25lRGlzY292ZXJlZCkge1xuICAgICAgICAgIHRoaXMuc2hhZG93Wm9uZURpc2NvdmVyZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuY2FycmllZERhdGEgKz0gMTI1O1xuICAgICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnTElRVUlEIE9VVEVSIENPUkUgQ09ORklSTUVEIFx1MjAxNCBTLVdBVkVTIEJMT0NLRUQgKCsxMjUgREFUQSknLCAnI2U1OWRmZicsIDM4MDApO1xuICAgICAgICAgIHZvaWQgcGVyc2lzdFN1cnZleVNhdmUodGhpcy5idWlsZFNhdmVEYXRhKCkpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gQ2hlY2sgaWYgYWN0aXZlIFAtd2F2ZSBvciBTLXdhdmUgZnJvbnRzIGludGVyc2VjdCB1bm1hcHBlZCBTY2FuIE5vZGVzXG4gICAgZm9yIChjb25zdCBwdWxzZSBvZiB0aGlzLndhdmVzLnB1bHNlcykge1xuICAgICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMubGF5b3V0LnNjYW5Ob2Rlcykge1xuICAgICAgICBpZiAobm9kZS5zY2FubmVkIHx8IHB1bHNlLmhpdFNjYW5JZHMuaGFzKG5vZGUuaWQpKSBjb250aW51ZTtcbiAgICAgICAgLy8gU2FtcGxlIGV2ZXJ5IDJuZCBQLXJheSBmb3IgZmFzdCBpbnRlcnNlY3Rpb25cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdWxzZS5wUmF5cy5sZW5ndGg7IGkgKz0gMikge1xuICAgICAgICAgIGNvbnN0IHJheSA9IHB1bHNlLnBSYXlzW2ldO1xuICAgICAgICAgIGlmICghcmF5LmFsaXZlKSBjb250aW51ZTtcbiAgICAgICAgICBpZiAoTWF0aC5oeXBvdChyYXkueCAtIG5vZGUueCwgcmF5LnkgLSBub2RlLnkpIDwgNDIpIHtcbiAgICAgICAgICAgIHB1bHNlLmhpdFNjYW5JZHMuYWRkKG5vZGUuaWQpO1xuICAgICAgICAgICAgbm9kZS5zY2FuUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBub2RlLnNjYW5Qcm9ncmVzcyArIChwdWxzZS5oZWF2eSA/IDEuMCA6IDAuNikpO1xuICAgICAgICAgICAgaWYgKG5vZGUuc2NhblByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICAgICAgbm9kZS5zY2FubmVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgdGhpcy5jYXJyaWVkRGF0YSArPSBub2RlLmRhdGFWYWx1ZTtcbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2NhbkNvbXBsZXRlKCk7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25TaGFyZHMobm9kZS54LCBub2RlLnksIDEwLCAweDYzZjVmZik7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobm9kZS54LCBub2RlLnkgLSAyMiwgYCR7bm9kZS5sYWJlbC50b1VwcGVyQ2FzZSgpfSArJHtub2RlLmRhdGFWYWx1ZX1gLCAnIzdiZThmZicpO1xuICAgICAgICAgICAgICB2b2lkIHBlcnNpc3RTdXJ2ZXlTYXZlKHRoaXMuYnVpbGRTYXZlRGF0YSgpKTtcbiAgICAgICAgICAgICAgdGhpcy5jaGVja1ZpY3RvcnkoKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVJlZnJhY3QoKTtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChub2RlLngsIG5vZGUueSAtIDE4LCAnU0NBTk5JTkcgNjAlIFx1MjAxNCBQVUxTRSBBR0FJTicsICcjOWJlZWZmJyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA4LiBVcGRhdGUgRmxvYXRpbmcgVGV4dHMgJiBTaGFyZHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmdCA9IHRoaXMuZmxvYXRpbmdUZXh0c1tpXTtcbiAgICAgIGZ0LmxpZmUgLT0gZHQ7XG4gICAgICBmdC50ZXh0LnkgKz0gZnQudnkgKiBkdDtcbiAgICAgIGZ0LnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgZnQubGlmZSAvIGZ0Lm1heExpZmUpKTtcbiAgICAgIGlmIChmdC5saWZlIDw9IDApIHtcbiAgICAgICAgZnQudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hhcmRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zaGFyZHNbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnggKj0gMC45NDtcbiAgICAgIHMudnkgKj0gMC45NDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNoYXJkcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOS4gSHVsbCBCcmVhY2ggQ2hlY2tcbiAgICBpZiAodGhpcy5odWxsIDw9IDApIHtcbiAgICAgIHRoaXMuaHVsbCA9IDA7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnJlZWxpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuY2hhcmdpbmdQdWxzZSA9IGZhbHNlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2hhdHRlcigpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMzIwLCAwLjAxNSk7XG4gICAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUZWN0b25pY1BsYXRlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0cCBvZiB0aGlzLmxheW91dC50ZWN0b25pY1BsYXRlcykge1xuICAgICAgdHAueCArPSB0cC5kaXIgKiB0cC5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHRwLnggPj0gdHAubWF4WCkge1xuICAgICAgICB0cC54ID0gdHAubWF4WDtcbiAgICAgICAgdHAuZGlyID0gLTE7XG4gICAgICB9IGVsc2UgaWYgKHRwLnggPD0gdHAubWluWCkge1xuICAgICAgICB0cC54ID0gdHAubWluWDtcbiAgICAgICAgdHAuZGlyID0gMTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5SHVsbERhbWFnZShhbW91bnQ6IG51bWJlciwgbXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kYW1hZ2VJbnZ1bG4gPiAwKSByZXR1cm47XG4gICAgdGhpcy5odWxsID0gTWF0aC5tYXgoMCwgdGhpcy5odWxsIC0gYW1vdW50KTtcbiAgICB0aGlzLmRhbWFnZUludnVsbiA9IDAuNjU7XG4gICAgdGhpcy5hdWRpby5wbGF5RGFtYWdlKCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTUwLCAwLjAwOSk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnByb2JlWCwgdGhpcy5wcm9iZVkgLSAyOCwgbXNnLCAnI2ZmNTU0NScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1ZpY3RvcnkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudmljdG9yeVNob3duKSByZXR1cm47XG4gICAgY29uc3QgYWxsU2Nhbm5lZCA9IHRoaXMubGF5b3V0LnNjYW5Ob2Rlcy5ldmVyeSgobikgPT4gbi5zY2FubmVkKTtcbiAgICBpZiAoYWxsU2Nhbm5lZCkge1xuICAgICAgdGhpcy52aWN0b3J5U2hvd24gPSB0cnVlO1xuICAgICAgdGhpcy5iYW5rZWREYXRhICs9IHRoaXMuY2FycmllZERhdGE7XG4gICAgICB0aGlzLmNhcnJpZWREYXRhID0gMDtcbiAgICAgIHZvaWQgcGVyc2lzdFN1cnZleVNhdmUodGhpcy5idWlsZFNhdmVEYXRhKCkpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RG9jaygpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWw6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwNDBhMTYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wdXNoKHsgdGV4dCwgdnk6IC0zNCwgbGlmZTogMS41LCBtYXhMaWZlOiAxLjUgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU2hhcmRzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMTcwO1xuICAgICAgdGhpcy5zaGFyZHMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkLFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBsaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLSBWZWN0b3IgQ3V0YXdheSBFYXJ0aCBSZW5kZXJpbmcgLS0tXG5cbiAgcHJpdmF0ZSBkcmF3Q3V0YXdheUVhcnRoQmFja2Ryb3AoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYmdHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyAxLiBMYXllciBncmFkaWVudCBiYW5kc1xuICAgIGZvciAoY29uc3QgbGF5ZXIgb2YgTEFZRVJTKSB7XG4gICAgICBjb25zdCBoID0gbGF5ZXIueUVuZCAtIGxheWVyLnlTdGFydDtcbiAgICAgIGcuZmlsbEdyYWRpZW50U3R5bGUobGF5ZXIuY29sb3JUb3AsIGxheWVyLmNvbG9yVG9wLCBsYXllci5jb2xvckJvdHRvbSwgbGF5ZXIuY29sb3JCb3R0b20sIDEpO1xuICAgICAgZy5maWxsUmVjdCgwLCBsYXllci55U3RhcnQsIFdPUkxEX1dJRFRILCBoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBTdWJ0bGUgc3RhcnJ5IHNreSBhYm92ZSBzdXJmYWNlXG4gICAgZy5maWxsU3R5bGUoMHhiYmVlZmYsIDAuNTUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgY29uc3Qgc3ggPSAoKGkgKiAxOTcpICUgV09STERfV0lEVEgpO1xuICAgICAgY29uc3Qgc3kgPSAoKGkgKiA3MykgJSAoU1VSRkFDRV9ZIC0gMzApKTtcbiAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIChpICUgMyA9PT0gMCkgPyAxLjggOiAxLjEpO1xuICAgIH1cblxuICAgIC8vIDMuIEN1cnZlZCBnZW9sb2dpY2FsIHN0cmF0aWZpY2F0aW9uIGNvbnRvdXIgbGluZXMgYWNyb3NzIHRoZSBjdXRhd2F5XG4gICAgZm9yIChsZXQgeSA9IFNVUkZBQ0VfWSArIDYwOyB5IDwgV09STERfSEVJR0hUOyB5ICs9IDk1KSB7XG4gICAgICBjb25zdCBsYXllciA9IGdldExheWVyQXRZKHkpO1xuICAgICAgZy5saW5lU3R5bGUoMS41LCBsYXllci5hY2NlbnRDb2xvciwgbGF5ZXIuaWQgPT09ICdpbm5lcl9jb3JlJyA/IDAuMzIgOiAwLjE0KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSBXT1JMRF9XSURUSDsgeCArPSA3MCkge1xuICAgICAgICBjb25zdCBjdXJ2ZSA9IE1hdGgucG93KCh4IC0gV09STERfV0lEVEggKiAwLjUpIC8gNzAwLCAyKSAqIDM0O1xuICAgICAgICBpZiAoeCA9PT0gMCkgZy5tb3ZlVG8oeCwgeSArIGN1cnZlKTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyh4LCB5ICsgY3VydmUpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gNC4gSW5uZXIgY29yZSBjcnlzdGFsbGluZSBoZXhhZ29uYWwgbGF0dGljZSBnbG93IGF0IGJvdHRvbVxuICAgIGcubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjM4KTtcbiAgICBjb25zdCBjeCA9IFdPUkxEX1dJRFRIICogMC41O1xuICAgIGZvciAobGV0IHIgPSA5MDsgciA8PSA0ODA7IHIgKz0gODUpIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpIC8gNikgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKGEpICogcjtcbiAgICAgICAgY29uc3QgcHkgPSBDT1JFX0NFTlRFUl9ZICsgTWF0aC5zaW4oYSkgKiByICogMC43MjtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICAvLyBCbGluZGluZyB3aGl0ZS1ob3QgY2VudGVyIGdsb3dcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC41KTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIENPUkVfQ0VOVEVSX1ksIDEyNSk7XG4gICAgZy5maWxsU3R5bGUoMHhmZmY1YjgsIDAuMjUpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgQ09SRV9DRU5URVJfWSwgMjMwKTtcblxuICAgIC8vIDUuIEN1dGF3YXkgU2hhZnQgT3V0ZXIgUm9jayBXYWxscyAoYm9sZCBkYXJrIHZlY3RvciBmcmFtaW5nIGxlZnQgJiByaWdodClcbiAgICBnLmZpbGxTdHlsZSgweDA0MDkxNSwgMC44OCk7XG4gICAgLy8gTGVmdCBjdXRhd2F5IHdhbGxcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDAsIFNVUkZBQ0VfWSk7XG4gICAgZm9yIChsZXQgeSA9IFNVUkZBQ0VfWTsgeSA8PSBXT1JMRF9IRUlHSFQ7IHkgKz0gODApIHtcbiAgICAgIGNvbnN0IGIgPSBnZXRTaGFmdEJvdW5kc0F0WSh5KTtcbiAgICAgIGcubGluZVRvKGIubGVmdCwgeSk7XG4gICAgfVxuICAgIGcubGluZVRvKDAsIFdPUkxEX0hFSUdIVCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBSaWdodCBjdXRhd2F5IHdhbGxcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKFdPUkxEX1dJRFRILCBTVVJGQUNFX1kpO1xuICAgIGZvciAobGV0IHkgPSBTVVJGQUNFX1k7IHkgPD0gV09STERfSEVJR0hUOyB5ICs9IDgwKSB7XG4gICAgICBjb25zdCBiID0gZ2V0U2hhZnRCb3VuZHNBdFkoeSk7XG4gICAgICBnLmxpbmVUbyhiLnJpZ2h0LCB5KTtcbiAgICB9XG4gICAgZy5saW5lVG8oV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBHbG93aW5nIHZlY3RvciBib3JkZXIgYWxvbmcgbGVmdCAmIHJpZ2h0IGN1dGF3YXkgZWRnZXNcbiAgICBmb3IgKGxldCB5ID0gU1VSRkFDRV9ZOyB5IDwgV09STERfSEVJR0hUOyB5ICs9IDgwKSB7XG4gICAgICBjb25zdCBiMCA9IGdldFNoYWZ0Qm91bmRzQXRZKHkpO1xuICAgICAgY29uc3QgYjEgPSBnZXRTaGFmdEJvdW5kc0F0WShNYXRoLm1pbihXT1JMRF9IRUlHSFQsIHkgKyA4MCkpO1xuICAgICAgY29uc3QgbGF5ZXIgPSBnZXRMYXllckF0WSh5KTtcbiAgICAgIGcubGluZVN0eWxlKDMsIGxheWVyLmFjY2VudENvbG9yLCAwLjY1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhiMC5sZWZ0LCB5KTtcbiAgICAgIGcubGluZVRvKGIxLmxlZnQsIE1hdGgubWluKFdPUkxEX0hFSUdIVCwgeSArIDgwKSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhiMC5yaWdodCwgeSk7XG4gICAgICBnLmxpbmVUbyhiMS5yaWdodCwgTWF0aC5taW4oV09STERfSEVJR0hULCB5ICsgODApKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDYuIEJvbGQgTGF5ZXIgQm91bmRhcnkgSG9yaXpvbiBMaW5lcyAmIERpZWdldGljIERlcHRoIExhYmVsc1xuICAgIGZvciAoY29uc3QgbGF5ZXIgb2YgTEFZRVJTKSB7XG4gICAgICBpZiAobGF5ZXIuaWQgPT09ICdzdXJmYWNlJykgY29udGludWU7XG4gICAgICBjb25zdCBiID0gZ2V0U2hhZnRCb3VuZHNBdFkobGF5ZXIueVN0YXJ0KTtcbiAgICAgIGcubGluZVN0eWxlKDMsIGxheWVyLmFjY2VudENvbG9yLCAwLjc4KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhiLmxlZnQsIGxheWVyLnlTdGFydCk7XG4gICAgICBnLmxpbmVUbyhiLnJpZ2h0LCBsYXllci55U3RhcnQpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGNvbnN0IGxhYmVsU3RyID0gbGF5ZXIuYmxvY2tzU1dhdmVzXG4gICAgICAgID8gYFx1MjUwMVx1MjUwMSAke2xheWVyLm5hbWV9IFx1MDBCNyAke2xheWVyLmRlcHRoU3RhcnRLbS50b0xvY2FsZVN0cmluZygpfSBLTSBcdTAwQjcgTElRVUlEIFBIQVNFIChCTE9DS1MgUy1XQVZFUykgXHUyNTAxXHUyNTAxYFxuICAgICAgICA6IGBcdTI1MDFcdTI1MDEgJHtsYXllci5uYW1lfSBcdTAwQjcgJHtsYXllci5kZXB0aFN0YXJ0S20udG9Mb2NhbGVTdHJpbmcoKX0gS00gXHUyNTAxXHUyNTAxYDtcblxuICAgICAgY29uc3QgbGFiZWxZID0gbGF5ZXIuaWQgPT09ICdjcnVzdCcgPyBsYXllci55U3RhcnQgKyA1OCA6IGxheWVyLnlTdGFydCArIDE4O1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoV09STERfV0lEVEggKiAwLjUsIGxhYmVsWSwgbGFiZWxTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogbGF5ZXIuaWQgPT09ICdpbm5lcl9jb3JlJyA/ICcjMWMxMTA0JyA6ICcjZWFmN2ZmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IGxheWVyLmlkID09PSAnaW5uZXJfY29yZScgPyAncmdiYSgyNTUsMjQ4LDIyMCwwLjcyKScgOiAncmdiYSg2LDE0LDI4LDAuNjIpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiAzIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMyk7XG4gICAgICB0aGlzLmxheWVyTGFiZWxzLnB1c2godHh0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckR5bmFtaWNXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5keW5hbWljR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gU3VyZmFjZSBTdGF0aW9uIGRvY2tpbmcgYmF5IGdsb3cgJiB0ZXRoZXIgY2FibGVcbiAgICBnLmxpbmVTdHlsZSgyLCAweDM4ZDBmZiwgMC41NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChXT1JMRF9XSURUSCAqIDAuNSAtIDk1LCBTVVJGQUNFX1kgLSAxMiwgMTkwLCA1NiwgMTApO1xuICAgIGlmICh0aGlzLnJlZWxpbmcgfHwgdGhpcy5wcm9iZVkgPCBTVVJGQUNFX1kgKyAyNjApIHtcbiAgICAgIGcubGluZVN0eWxlKHRoaXMucmVlbGluZyA/IDMuNSA6IDEuOCwgMHg2M2Y1ZmYsIHRoaXMucmVlbGluZyA/IDAuOSA6IDAuNCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oV09STERfV0lEVEggKiAwLjUsIFNVUkZBQ0VfWSArIDQpO1xuICAgICAgZy5saW5lVG8odGhpcy5wcm9iZVgsIHRoaXMucHJvYmVZIC0gMjIpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gU3VwZXJoZWF0ZWQgTWFnbWEgUG9ja2V0c1xuICAgIGZvciAoY29uc3QgbXAgb2YgdGhpcy5sYXlvdXQubWFnbWFQb2NrZXRzKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjEgKyBtcC5waGFzZSkgKiAwLjA4O1xuICAgICAgY29uc3QgciA9IG1wLnJhZGl1cyAqIHB1bHNlO1xuICAgICAgLy8gT3V0ZXIgdGhlcm1hbCBkYW5nZXIgYXVyYVxuICAgICAgZy5maWxsU3R5bGUoMHhmZjQ0MDAsIDAuMTYpO1xuICAgICAgZy5maWxsQ2lyY2xlKG1wLngsIG1wLnksIHIgKyAzOCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmNmIxYSwgMC40NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShtcC54LCBtcC55LCByICsgMzQpO1xuICAgICAgLy8gTW9sdGVuIGNvcmVcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmYzODAwLCAwLjUyKTtcbiAgICAgIGcuZmlsbENpcmNsZShtcC54LCBtcC55LCByKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZhYTIyLCAwLjc1KTtcbiAgICAgIGcuZmlsbENpcmNsZShtcC54LCBtcC55LCByICogMC41OCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZjBhMCwgMC42NSk7XG4gICAgICBnLmZpbGxDaXJjbGUobXAueCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIgKyBtcC5waGFzZSkgKiA4LCBtcC55IC0gNiwgciAqIDAuMjQpO1xuICAgIH1cblxuICAgIC8vIDMuIERlbnNpdHkgQW5vbWFseSBMZW5zaW5nIFJpbmdzXG4gICAgZm9yIChjb25zdCBhbm9tIG9mIHRoaXMubGF5b3V0LmFub21hbGllcykge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi40ICsgYW5vbS54KSAqIDAuMDY7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGM1NmJmZiwgYW5vbS5kaXNjb3ZlcmVkID8gMC43NSA6IDAuMjgpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoYW5vbS54LCBhbm9tLnksIGFub20ucmFkaXVzICogcHVsc2UpO1xuICAgICAgaWYgKGFub20uZGlzY292ZXJlZCkge1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjQsIDB4NjNmNWZmLCAwLjQyKTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUoYW5vbS54LCBhbm9tLnksIGFub20ucmFkaXVzICogMS4yNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gTW92aW5nIFRlY3RvbmljIFBsYXRlc1xuICAgIGZvciAoY29uc3QgdHAgb2YgdGhpcy5sYXlvdXQudGVjdG9uaWNQbGF0ZXMpIHtcbiAgICAgIC8vIFN1YnRsZSBmYXVsdCByYWlsXG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC4xMik7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8odHAubWluWCAtIHRwLndpZHRoICogMC40NSwgdHAueSk7XG4gICAgICBnLmxpbmVUbyh0cC5tYXhYICsgdHAud2lkdGggKiAwLjQ1LCB0cC55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBTb2xpZCBzbGFiXG4gICAgICBjb25zdCByeCA9IHRwLnggLSB0cC53aWR0aCAqIDAuNTtcbiAgICAgIGNvbnN0IHJ5ID0gdHAueSAtIHRwLmhlaWdodCAqIDAuNTtcbiAgICAgIGcuZmlsbFN0eWxlKHRwLmNvbG9yLCAwLjk2KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJ4LCByeSwgdHAud2lkdGgsIHRwLmhlaWdodCwgNik7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MDUwYzFkLCAwLjk1KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocngsIHJ5LCB0cC53aWR0aCwgdHAuaGVpZ2h0LCA2KTtcbiAgICAgIC8vIEdsb3dpbmcgdG9wIGhpZ2hsaWdodCAmIGRpcmVjdGlvbiBjaGV2cm9uXG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmYzg2NCwgMC43Mik7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocnggKyAxMCwgcnkgKyA1KTtcbiAgICAgIGcubGluZVRvKHJ4ICsgdHAud2lkdGggLSAxMCwgcnkgKyA1KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBNb3ZlbWVudCBjaGV2cm9uXG4gICAgICBjb25zdCBjeCA9IHRwLng7XG4gICAgICBjb25zdCBkaXIgPSB0cC5kaXI7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjc1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhjeCAtIGRpciAqIDgsIHRwLnkgLSA2KTtcbiAgICAgIGcubGluZVRvKGN4ICsgZGlyICogNiwgdHAueSk7XG4gICAgICBnLmxpbmVUbyhjeCAtIGRpciAqIDgsIHRwLnkgKyA2KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDUuIEdlb2xvZ2ljYWwgU2NhbiBOb2RlcyAoMjUgYWNyb3NzIHRoZSA1IGxheWVycylcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5sYXlvdXQuc2Nhbk5vZGVzKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjggKyBub2RlLnkgKiAwLjAyKSAqIDAuMTQ7XG4gICAgICBpZiAobm9kZS5zY2FubmVkKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4NGJmNWI4LCAwLjIyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKG5vZGUueCwgbm9kZS55LCAyNCk7XG4gICAgICAgIGcubGluZVN0eWxlKDIuMiwgMHg0YmY1YjgsIDAuOSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKG5vZGUueCwgbm9kZS55LCAxNCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKG5vZGUueCwgbm9kZS55LCA0LjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcmluZ0NvbG9yID0gbm9kZS5raW5kID09PSAnc2hhZG93X21hcmtlcicgPyAweGU1OWRmZiA6IG5vZGUua2luZCA9PT0gJ2NyeXN0YWwnID8gMHhmZmZmZmYgOiAweDRiZThmZjtcbiAgICAgICAgZy5saW5lU3R5bGUoMi4yLCByaW5nQ29sb3IsIDAuNzgpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShub2RlLngsIG5vZGUueSwgMTYgKiBwdWxzZSk7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNCwgcmluZ0NvbG9yLCAwLjM1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUobm9kZS54LCBub2RlLnksIDI2ICogcHVsc2UpO1xuICAgICAgICAvLyBQcm9ncmVzcyBhcmMgaWYgcGFydGlhbGx5IHNjYW5uZWRcbiAgICAgICAgaWYgKG5vZGUuc2NhblByb2dyZXNzID4gMCkge1xuICAgICAgICAgIGcubGluZVN0eWxlKDMuNSwgMHhmZmQ0NDcsIDAuOTUpO1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5hcmMobm9kZS54LCBub2RlLnksIDIwLCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogbm9kZS5zY2FuUHJvZ3Jlc3MpO1xuICAgICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG4gICAgICAgIGcuZmlsbFN0eWxlKHJpbmdDb2xvciwgMC44NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShub2RlLngsIG5vZGUueSwgNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gUHJvYmUgVGhydXN0ZXIgUGx1bWUgJiBDaGFyZ2UgUmluZ1xuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLnByb2JlVngsIHRoaXMucHJvYmVWeSk7XG4gICAgaWYgKHNwZWVkID4gMzAgfHwgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGZsYW1lTGVuID0gMTQgKyBNYXRoLm1pbigyNCwgc3BlZWQgKiAwLjA2KSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDM4KSAqIDQ7XG4gICAgICBnLmZpbGxTdHlsZSgweDM4ZTJmZiwgMC43NSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShcbiAgICAgICAgdGhpcy5wcm9iZVggLSA5LFxuICAgICAgICB0aGlzLnByb2JlWSAtIDM0LFxuICAgICAgICB0aGlzLnByb2JlWCArIDksXG4gICAgICAgIHRoaXMucHJvYmVZIC0gMzQsXG4gICAgICAgIHRoaXMucHJvYmVYLFxuICAgICAgICB0aGlzLnByb2JlWSAtIDM0IC0gZmxhbWVMZW5cbiAgICAgICk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2hhcmdpbmdQdWxzZSkge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMSwgdGhpcy5jaGFyZ2VUaW1lIC8gMC4zMik7XG4gICAgICBjb25zdCBjb2wgPSBwY3QgPj0gMSA/IDB4ZmZkNDQ3IDogMHgzOGUyZmY7XG4gICAgICBnLmxpbmVTdHlsZSgzLjUsIGNvbCwgMC45NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmModGhpcy5wcm9iZVgsIHRoaXMucHJvYmVZLCA0NCwgLU1hdGguUEkgLyAyLCAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHBjdCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyA3LiBTaGF0dGVyICYgQ29vbGFudCBTaGFyZHNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaGFyZHMpIHtcbiAgICAgIGcuZmlsbFN0eWxlKHMuY29sb3IsIE1hdGgubWF4KDAsIHMubGlmZSAvIHMubWF4TGlmZSkpO1xuICAgICAgZy5maWxsUmVjdChzLnggLSBzLnNpemUgKiAwLjUsIHMueSAtIHMuc2l6ZSAqIDAuNSwgcy5zaXplLCBzLnNpemUpO1xuICAgIH1cblxuICAgIC8vIDguIFJlbmRlciBTZWlzbWljIFAtd2F2ZXMsIFMtd2F2ZXMgJiBTaGFkb3cgWm9uZXNcbiAgICB0aGlzLndhdmVHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMud2F2ZXMucmVuZGVyKHRoaXMud2F2ZUdyYXBoaWNzKTtcblxuICAgIC8vIDkuIFJlbmRlciBSaWdodC1FZGdlIEN1dGF3YXkgTWluaS1Qcm9maWxlXG4gICAgdGhpcy5yZW5kZXJNaW5pUHJvZmlsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNaW5pUHJvZmlsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtZyA9IHRoaXMubWluaW1hcEdyYXBoaWNzO1xuICAgIG1nLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGJhclcgPSAxNjtcbiAgICBjb25zdCBiYXJIID0gTWF0aC5taW4oMjYwLCB2aCAtIDE2MCk7XG4gICAgaWYgKGJhckggPCA4MCkgcmV0dXJuO1xuXG4gICAgY29uc3QgeCA9IHZ3IC0gYmFyVyAtIDE2O1xuICAgIGNvbnN0IHkgPSAodmggLSBiYXJIKSAqIDAuNSArIDE0O1xuXG4gICAgLy8gQmFja2luZyBwbGF0ZVxuICAgIG1nLmZpbGxTdHlsZSgweDA2MTAyMiwgMC43OCk7XG4gICAgbWcuZmlsbFJvdW5kZWRSZWN0KHggLSA2LCB5IC0gNiwgYmFyVyArIDEyLCBiYXJIICsgMTIsIDgpO1xuICAgIG1nLmxpbmVTdHlsZSgxLjUsIDB4MzhkMGZmLCAwLjUpO1xuICAgIG1nLnN0cm9rZVJvdW5kZWRSZWN0KHggLSA2LCB5IC0gNiwgYmFyVyArIDEyLCBiYXJIICsgMTIsIDgpO1xuXG4gICAgLy8gTGF5ZXIgY29sb3Igc2xpY2VzXG4gICAgZm9yIChjb25zdCBsYXllciBvZiBMQVlFUlMpIHtcbiAgICAgIGlmIChsYXllci5pZCA9PT0gJ3N1cmZhY2UnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHkwID0geSArICgobGF5ZXIueVN0YXJ0IC0gU1VSRkFDRV9ZKSAvIChXT1JMRF9IRUlHSFQgLSBTVVJGQUNFX1kpKSAqIGJhckg7XG4gICAgICBjb25zdCB5MSA9IHkgKyAoKGxheWVyLnlFbmQgLSBTVVJGQUNFX1kpIC8gKFdPUkxEX0hFSUdIVCAtIFNVUkZBQ0VfWSkpICogYmFySDtcbiAgICAgIG1nLmZpbGxTdHlsZShsYXllci5jb2xvckJvdHRvbSwgMC45KTtcbiAgICAgIG1nLmZpbGxSZWN0KHgsIHkwLCBiYXJXLCBNYXRoLm1heCgyLCB5MSAtIHkwKSk7XG4gICAgfVxuXG4gICAgLy8gU2NhbiBub2RlIHBpcHMgb24gcHJvZmlsZVxuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLmxheW91dC5zY2FuTm9kZXMpIHtcbiAgICAgIGNvbnN0IG55ID0geSArICgobm9kZS55IC0gU1VSRkFDRV9ZKSAvIChXT1JMRF9IRUlHSFQgLSBTVVJGQUNFX1kpKSAqIGJhckg7XG4gICAgICBtZy5maWxsU3R5bGUobm9kZS5zY2FubmVkID8gMHg0YmY1YjggOiAweGZmZmZmZiwgbm9kZS5zY2FubmVkID8gMC45NSA6IDAuMzUpO1xuICAgICAgbWcuZmlsbENpcmNsZSh4ICsgYmFyVyAqIDAuNSwgbnksIG5vZGUuc2Nhbm5lZCA/IDIuNSA6IDEuNSk7XG4gICAgfVxuXG4gICAgLy8gUHJvYmUgY3VycmVudCBkZXB0aCBpbmRpY2F0b3JcbiAgICBjb25zdCBweSA9IHkgKyBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAodGhpcy5wcm9iZVkgLSBTVVJGQUNFX1kpIC8gKFdPUkxEX0hFSUdIVCAtIFNVUkZBQ0VfWSkpKSAqIGJhckg7XG4gICAgbWcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICBtZy5maWxsVHJpYW5nbGUoeCAtIDgsIHB5IC0gNCwgeCAtIDgsIHB5ICsgNCwgeCAtIDEsIHB5KTtcbiAgICBtZy5saW5lU3R5bGUoMiwgMHgzOGUyZmYsIDEpO1xuICAgIG1nLmJlZ2luUGF0aCgpO1xuICAgIG1nLm1vdmVUbyh4IC0gMSwgcHkpO1xuICAgIG1nLmxpbmVUbyh4ICsgYmFyVyArIDEsIHB5KTtcbiAgICBtZy5zdHJva2VQYXRoKCk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMYXllckRlZiwgUHJvYmVTdGF0cywgVXBncmFkZURlZiwgVXBncmFkZUxldmVscyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMTQwMDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSA0NzIwO1xuZXhwb3J0IGNvbnN0IFNVUkZBQ0VfWSA9IDE3NTtcbmV4cG9ydCBjb25zdCBDT1JFX0NFTlRFUl9ZID0gNDU2MDtcbmV4cG9ydCBjb25zdCBFQVJUSF9SQURJVVNfS00gPSA2MzcxO1xuXG5leHBvcnQgY29uc3QgTEFZRVJTOiBMYXllckRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdzdXJmYWNlJyxcbiAgICBuYW1lOiAnU1VSRkFDRSBTVEFUSU9OJyxcbiAgICBzaG9ydE5hbWU6ICdTdXJmYWNlJyxcbiAgICB5U3RhcnQ6IDAsXG4gICAgeUVuZDogU1VSRkFDRV9ZLFxuICAgIGRlcHRoU3RhcnRLbTogMCxcbiAgICBkZXB0aEVuZEttOiAwLFxuICAgIGNvbG9yVG9wOiAweDA1MGMxZCxcbiAgICBjb2xvckJvdHRvbTogMHgwYjFmNDAsXG4gICAgYWNjZW50Q29sb3I6IDB4MzhkMGZmLFxuICAgIGFtYmllbnRIZWF0UGVyU2VjOiAtMjgsXG4gICAgcFdhdmVTcGVlZDogNDIwLFxuICAgIHNXYXZlU3BlZWQ6IDI2MCxcbiAgICBibG9ja3NTV2F2ZXM6IGZhbHNlLFxuICAgIHJlZnJhY3Rpb25JbmRleDogMS4wLFxuICAgIHN1YnRpdGxlOiAnQm9yZWhvbGUgU3RhdGlvbiBBbHBoYSBcdTIwMTQgUmVwYWlyLCBCYW5rIERhdGEgJiBVcGdyYWRlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3J1c3QnLFxuICAgIG5hbWU6ICdDT05USU5FTlRBTCBDUlVTVCcsXG4gICAgc2hvcnROYW1lOiAnQ3J1c3QnLFxuICAgIHlTdGFydDogU1VSRkFDRV9ZLFxuICAgIHlFbmQ6IDk0MCxcbiAgICBkZXB0aFN0YXJ0S206IDAsXG4gICAgZGVwdGhFbmRLbTogNDAwLFxuICAgIGNvbG9yVG9wOiAweDBkMjg1MixcbiAgICBjb2xvckJvdHRvbTogMHgxNjQ0N2EsXG4gICAgYWNjZW50Q29sb3I6IDB4NDVkNGZmLFxuICAgIGFtYmllbnRIZWF0UGVyU2VjOiAxLjIsXG4gICAgcFdhdmVTcGVlZDogNDQwLFxuICAgIHNXYXZlU3BlZWQ6IDI2NSxcbiAgICBibG9ja3NTV2F2ZXM6IGZhbHNlLFxuICAgIHJlZnJhY3Rpb25JbmRleDogMS4wNSxcbiAgICBzdWJ0aXRsZTogJ0Nvb2wgU2FwcGhpcmUgU3RyYXRhIFx1MDBCNyBBY3RpdmUgRmF1bHQgUGxhdGVzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndXBwZXJfbWFudGxlJyxcbiAgICBuYW1lOiAnVVBQRVIgTUFOVExFJyxcbiAgICBzaG9ydE5hbWU6ICdVcHBlciBNYW50bGUnLFxuICAgIHlTdGFydDogOTQwLFxuICAgIHlFbmQ6IDE4ODAsXG4gICAgZGVwdGhTdGFydEttOiA0MDAsXG4gICAgZGVwdGhFbmRLbTogMTgwMCxcbiAgICBjb2xvclRvcDogMHgyNjFkNGEsXG4gICAgY29sb3JCb3R0b206IDB4NmIyODFjLFxuICAgIGFjY2VudENvbG9yOiAweGZmOGMzOCxcbiAgICBhbWJpZW50SGVhdFBlclNlYzogMy40LFxuICAgIHBXYXZlU3BlZWQ6IDUxMCxcbiAgICBzV2F2ZVNwZWVkOiAzMDAsXG4gICAgYmxvY2tzU1dhdmVzOiBmYWxzZSxcbiAgICByZWZyYWN0aW9uSW5kZXg6IDEuMjIsXG4gICAgc3VidGl0bGU6ICdDb252ZWN0aW9uIEN1cnJlbnRzIFx1MDBCNyBSaXNpbmcgTWFnbWEgUG9ja2V0cycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvd2VyX21hbnRsZScsXG4gICAgbmFtZTogJ0xPV0VSIE1BTlRMRScsXG4gICAgc2hvcnROYW1lOiAnTG93ZXIgTWFudGxlJyxcbiAgICB5U3RhcnQ6IDE4ODAsXG4gICAgeUVuZDogMjg4MCxcbiAgICBkZXB0aFN0YXJ0S206IDE4MDAsXG4gICAgZGVwdGhFbmRLbTogMjkwMCxcbiAgICBjb2xvclRvcDogMHg3YTIxMTQsXG4gICAgY29sb3JCb3R0b206IDB4YzIzYzBlLFxuICAgIGFjY2VudENvbG9yOiAweGZmNWExZixcbiAgICBhbWJpZW50SGVhdFBlclNlYzogNi4yLFxuICAgIHBXYXZlU3BlZWQ6IDU5MCxcbiAgICBzV2F2ZVNwZWVkOiAzMzUsXG4gICAgYmxvY2tzU1dhdmVzOiBmYWxzZSxcbiAgICByZWZyYWN0aW9uSW5kZXg6IDEuNCxcbiAgICBzdWJ0aXRsZTogJ0hpZ2gtUHJlc3N1cmUgUGVyb3Zza2l0ZSBcdTAwQjcgQ29yZS1NYW50bGUgQm91bmRhcnkgQWhlYWQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvdXRlcl9jb3JlJyxcbiAgICBuYW1lOiAnTElRVUlEIE9VVEVSIENPUkUnLFxuICAgIHNob3J0TmFtZTogJ091dGVyIENvcmUnLFxuICAgIHlTdGFydDogMjg4MCxcbiAgICB5RW5kOiAzOTIwLFxuICAgIGRlcHRoU3RhcnRLbTogMjkwMCxcbiAgICBkZXB0aEVuZEttOiA1MTUwLFxuICAgIGNvbG9yVG9wOiAweGQ5NmIwOCxcbiAgICBjb2xvckJvdHRvbTogMHhmZmIzMTksXG4gICAgYWNjZW50Q29sb3I6IDB4ZmZkNDQ3LFxuICAgIGFtYmllbnRIZWF0UGVyU2VjOiA5LjUsXG4gICAgcFdhdmVTcGVlZDogMzYwLFxuICAgIHNXYXZlU3BlZWQ6IDAsXG4gICAgYmxvY2tzU1dhdmVzOiB0cnVlLFxuICAgIHJlZnJhY3Rpb25JbmRleDogMS43NSxcbiAgICBzdWJ0aXRsZTogJ01vbHRlbiBJcm9uLU5pY2tlbCBcdTAwQjcgUy1XYXZlIFNoYWRvdyBab25lIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2lubmVyX2NvcmUnLFxuICAgIG5hbWU6ICdTT0xJRCBJTk5FUiBDT1JFJyxcbiAgICBzaG9ydE5hbWU6ICdJbm5lciBDb3JlJyxcbiAgICB5U3RhcnQ6IDM5MjAsXG4gICAgeUVuZDogV09STERfSEVJR0hULFxuICAgIGRlcHRoU3RhcnRLbTogNTE1MCxcbiAgICBkZXB0aEVuZEttOiBFQVJUSF9SQURJVVNfS00sXG4gICAgY29sb3JUb3A6IDB4ZmZjZjRkLFxuICAgIGNvbG9yQm90dG9tOiAweGZmZjhkZixcbiAgICBhY2NlbnRDb2xvcjogMHhmZmZmZmYsXG4gICAgYW1iaWVudEhlYXRQZXJTZWM6IDEzLjAsXG4gICAgcFdhdmVTcGVlZDogNjQwLFxuICAgIHNXYXZlU3BlZWQ6IDI5MCxcbiAgICBibG9ja3NTV2F2ZXM6IGZhbHNlLFxuICAgIHJlZnJhY3Rpb25JbmRleDogMS4zLFxuICAgIHN1YnRpdGxlOiAnV2hpdGUtSG90IENyeXN0YWxsaW5lIElyb24gQ29yZSBcdTAwQjcgNiwzNzEga20nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFVQR1JBREVTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2Nvb2xpbmcnLFxuICAgIG5hbWU6ICdDcnlvLUNvb2xpbmcgTG9vcCcsXG4gICAgZGVzYzogJ0luY3JlYXNlcyB0aGVybWFsIGNhcGFjaXR5IGFuZCBzbG93cyBkZWVwLUVhcnRoIGhlYXQgYnVpbGR1cC4nLFxuICAgIG1heExldmVsOiA0LFxuICAgIGNvc3RzOiBbNjAsIDE0MCwgMjYwLCA0MjBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwdWxzZScsXG4gICAgbmFtZTogJ1NlaXNtaWMgUmVzb25hdG9yJyxcbiAgICBkZXNjOiAnRXhwYW5kcyBQL1Mtd2F2ZSBzY2FuIHJhbmdlIGFuZCBzaGF0dGVycyB0aGlja2VyIGJsb2NraW5nIHJvY2suJyxcbiAgICBtYXhMZXZlbDogNCxcbiAgICBjb3N0czogWzcwLCAxNTAsIDI3MCwgNDQwXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaHVsbCcsXG4gICAgbmFtZTogJ0RpYW1vbmQtVGl0YW5pdW0gSHVsbCcsXG4gICAgZGVzYzogJ1JlaW5mb3JjZXMgaHVsbCBpbnRlZ3JpdHkgYWdhaW5zdCB0ZWN0b25pYyBpbXBhY3RzIGFuZCBvdmVyaGVhdC4nLFxuICAgIG1heExldmVsOiA0LFxuICAgIGNvc3RzOiBbNjUsIDE0NSwgMjUwLCA0MTBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbmdpbmUnLFxuICAgIG5hbWU6ICdJb24gVGhydXN0ZXIgQXJyYXknLFxuICAgIGRlc2M6ICdCb29zdHMgZGl2ZSBzcGVlZCBhbmQgbGF0ZXJhbCBldmFzaW9uIGFyb3VuZCBtYWdtYSBwb2NrZXRzLicsXG4gICAgbWF4TGV2ZWw6IDQsXG4gICAgY29zdHM6IFs1NSwgMTMwLCAyMzAsIDM4MF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TGF5ZXJBdFkoeTogbnVtYmVyKTogTGF5ZXJEZWYge1xuICBmb3IgKGxldCBpID0gTEFZRVJTLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgaWYgKHkgPj0gTEFZRVJTW2ldLnlTdGFydCkgcmV0dXJuIExBWUVSU1tpXTtcbiAgfVxuICByZXR1cm4gTEFZRVJTWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RGVwdGhLbUF0WSh5OiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAoeSA8PSBTVVJGQUNFX1kpIHJldHVybiAwO1xuICBjb25zdCBsYXllciA9IGdldExheWVyQXRZKHkpO1xuICBpZiAobGF5ZXIuaWQgPT09ICdzdXJmYWNlJykgcmV0dXJuIDA7XG4gIGNvbnN0IHNwYW5ZID0gTWF0aC5tYXgoMSwgbGF5ZXIueUVuZCAtIGxheWVyLnlTdGFydCk7XG4gIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoeSAtIGxheWVyLnlTdGFydCkgLyBzcGFuWSkpO1xuICByZXR1cm4gTWF0aC5yb3VuZChsYXllci5kZXB0aFN0YXJ0S20gKyB0ICogKGxheWVyLmRlcHRoRW5kS20gLSBsYXllci5kZXB0aFN0YXJ0S20pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNoYWZ0Qm91bmRzQXRZKHk6IG51bWJlcik6IHsgbGVmdDogbnVtYmVyOyByaWdodDogbnVtYmVyIH0ge1xuICAvLyBTdWJ0bGUgY3V0YXdheSBFYXJ0aCBmdW5uZWw6IHdpZGUgaW4gY3J1c3QvbWFudGxlLCBzbGlnaHRseSBjdXJ2aW5nIGlud2FyZCB0b3dhcmQgdGhlIGlubmVyIGNvcmVcbiAgY29uc3QgcHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoeSAtIFNVUkZBQ0VfWSkgLyAoV09STERfSEVJR0hUIC0gU1VSRkFDRV9ZKSkpO1xuICBjb25zdCBoYWxmV2lkdGggPSA1OTAgLSBwcm9ncmVzcyAqIDE3MDtcbiAgY29uc3QgY2VudGVyID0gV09STERfV0lEVEggKiAwLjU7XG4gIHJldHVybiB7XG4gICAgbGVmdDogY2VudGVyIC0gaGFsZldpZHRoLFxuICAgIHJpZ2h0OiBjZW50ZXIgKyBoYWxmV2lkdGgsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUHJvYmVTdGF0cyhsZXZlbHM6IFVwZ3JhZGVMZXZlbHMpOiBQcm9iZVN0YXRzIHtcbiAgcmV0dXJuIHtcbiAgICBtYXhIdWxsOiAxMDAgKyBsZXZlbHMuaHVsbCAqIDM1LFxuICAgIG1heEhlYXQ6IDEwMCArIGxldmVscy5jb29saW5nICogMzAsXG4gICAgY29vbGluZ1JhdGU6IDEgKyBsZXZlbHMuY29vbGluZyAqIDAuMjQsXG4gICAgcHVsc2VSYW5nZTogMjUwICsgbGV2ZWxzLnB1bHNlICogNjUsXG4gICAgcHVsc2VQb3dlcjogMSArIGxldmVscy5wdWxzZSAqIDAuNjUsXG4gICAgcHVsc2VDb29sZG93bjogTWF0aC5tYXgoMC40NSwgMC44NSAtIGxldmVscy5wdWxzZSAqIDAuMSksXG4gICAgbW92ZVNwZWVkOiAyOTUgKyBsZXZlbHMuZW5naW5lICogNDgsXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZ2V0TGF5ZXJBdFkgfSBmcm9tICcuLi9jb25maWcvbGF5ZXJzJztcbmltcG9ydCB7IERlbnNpdHlBbm9tYWx5U3RhdGUsIExheWVySWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2F2ZVJheSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBkaXJYOiBudW1iZXI7XG4gIGRpclk6IG51bWJlcjtcbiAgYWxpdmU6IGJvb2xlYW47XG4gIGJsb2NrZWRCeUxpcXVpZDogYm9vbGVhbjtcbiAgcmVmcmFjdGVkOiBib29sZWFuO1xuICBsYXN0TGF5ZXJJZDogTGF5ZXJJZDtcbiAgdHJhaWw6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNoYWRvd01hcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgZGlyWDogbnVtYmVyO1xuICBkaXJZOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxlbmd0aDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNlaXNtaWNQdWxzZVdhdmUge1xuICBvcmlnaW5YOiBudW1iZXI7XG4gIG9yaWdpblk6IG51bWJlcjtcbiAgaGVhdnk6IGJvb2xlYW47XG4gIG1heFJhbmdlOiBudW1iZXI7XG4gIGVsYXBzZWQ6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgcFJheXM6IFdhdmVSYXlbXTtcbiAgc1JheXM6IFdhdmVSYXlbXTtcbiAgc2hhZG93TWFya3M6IFNoYWRvd01hcmtbXTtcbiAgaGl0U2NhbklkczogU2V0PHN0cmluZz47XG4gIGhpdEFub21hbHlJZHM6IFNldDxzdHJpbmc+O1xuICBoaXRCYXJyaWVySWRzOiBTZXQ8c3RyaW5nPjtcbiAgdHJpZ2dlcmVkU2hhZG93RXZlbnQ6IGJvb2xlYW47XG59XG5cbmNvbnN0IE5VTV9SQVlTID0gNDA7XG5cbmV4cG9ydCBjbGFzcyBTZWlzbWljV2F2ZVN5c3RlbSB7XG4gIHB1YmxpYyBwdWxzZXM6IFNlaXNtaWNQdWxzZVdhdmVbXSA9IFtdO1xuICBwcml2YXRlIHBlcnNpc3RlbnRTaGFkb3dzOiBTaGFkb3dNYXJrW10gPSBbXTtcblxuICBjbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlcyA9IFtdO1xuICAgIHRoaXMucGVyc2lzdGVudFNoYWRvd3MgPSBbXTtcbiAgfVxuXG4gIGVtaXRQdWxzZSh4OiBudW1iZXIsIHk6IG51bWJlciwgbWF4UmFuZ2U6IG51bWJlciwgaGVhdnk6IGJvb2xlYW4pOiBTZWlzbWljUHVsc2VXYXZlIHtcbiAgICBjb25zdCBzdGFydExheWVyID0gZ2V0TGF5ZXJBdFkoeSk7XG4gICAgY29uc3QgcFJheXM6IFdhdmVSYXlbXSA9IFtdO1xuICAgIGNvbnN0IHNSYXlzOiBXYXZlUmF5W10gPSBbXTtcbiAgICBjb25zdCBlZmZlY3RpdmVSYW5nZSA9IGhlYXZ5ID8gbWF4UmFuZ2UgKiAxLjI4IDogbWF4UmFuZ2U7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE5VTV9SQVlTOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKGkgLyBOVU1fUkFZUykgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGR4ID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgICAgY29uc3QgZHkgPSBNYXRoLnNpbihhbmdsZSk7XG4gICAgICBwUmF5cy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IGR4ICogc3RhcnRMYXllci5wV2F2ZVNwZWVkLFxuICAgICAgICB2eTogZHkgKiBzdGFydExheWVyLnBXYXZlU3BlZWQsXG4gICAgICAgIGRpclg6IGR4LFxuICAgICAgICBkaXJZOiBkeSxcbiAgICAgICAgYWxpdmU6IHRydWUsXG4gICAgICAgIGJsb2NrZWRCeUxpcXVpZDogZmFsc2UsXG4gICAgICAgIHJlZnJhY3RlZDogZmFsc2UsXG4gICAgICAgIGxhc3RMYXllcklkOiBzdGFydExheWVyLmlkLFxuICAgICAgICB0cmFpbDogW3sgeCwgeSB9XSxcbiAgICAgIH0pO1xuICAgICAgc1JheXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBkeCAqIHN0YXJ0TGF5ZXIuc1dhdmVTcGVlZCxcbiAgICAgICAgdnk6IGR5ICogc3RhcnRMYXllci5zV2F2ZVNwZWVkLFxuICAgICAgICBkaXJYOiBkeCxcbiAgICAgICAgZGlyWTogZHksXG4gICAgICAgIGFsaXZlOiAhc3RhcnRMYXllci5ibG9ja3NTV2F2ZXMsXG4gICAgICAgIGJsb2NrZWRCeUxpcXVpZDogc3RhcnRMYXllci5ibG9ja3NTV2F2ZXMsXG4gICAgICAgIHJlZnJhY3RlZDogZmFsc2UsXG4gICAgICAgIGxhc3RMYXllcklkOiBzdGFydExheWVyLmlkLFxuICAgICAgICB0cmFpbDogW3sgeCwgeSB9XSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHB1bHNlOiBTZWlzbWljUHVsc2VXYXZlID0ge1xuICAgICAgb3JpZ2luWDogeCxcbiAgICAgIG9yaWdpblk6IHksXG4gICAgICBoZWF2eSxcbiAgICAgIG1heFJhbmdlOiBlZmZlY3RpdmVSYW5nZSxcbiAgICAgIGVsYXBzZWQ6IDAsXG4gICAgICBkdXJhdGlvbjogTWF0aC5tYXgoMC44NSwgZWZmZWN0aXZlUmFuZ2UgLyAzNjApLFxuICAgICAgcFJheXMsXG4gICAgICBzUmF5cyxcbiAgICAgIHNoYWRvd01hcmtzOiBbXSxcbiAgICAgIGhpdFNjYW5JZHM6IG5ldyBTZXQoKSxcbiAgICAgIGhpdEFub21hbHlJZHM6IG5ldyBTZXQoKSxcbiAgICAgIGhpdEJhcnJpZXJJZHM6IG5ldyBTZXQoKSxcbiAgICAgIHRyaWdnZXJlZFNoYWRvd0V2ZW50OiBmYWxzZSxcbiAgICB9O1xuXG4gICAgLy8gSWYgZmlyZWQgaW5zaWRlIExpcXVpZCBPdXRlciBDb3JlLCBpbW1lZGlhdGVseSBzaG93IFMtd2F2ZSBibG9ja2FnZSBidXJzdFxuICAgIGlmIChzdGFydExheWVyLmJsb2Nrc1NXYXZlcykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAvIDE2KSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCBtYXJrOiBTaGFkb3dNYXJrID0ge1xuICAgICAgICAgIHg6IHggKyBNYXRoLmNvcyhhKSAqIDM0LFxuICAgICAgICAgIHk6IHkgKyBNYXRoLnNpbihhKSAqIDM0LFxuICAgICAgICAgIGRpclg6IE1hdGguY29zKGEpLFxuICAgICAgICAgIGRpclk6IE1hdGguc2luKGEpLFxuICAgICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgICAgbGVuZ3RoOiAxMTAsXG4gICAgICAgIH07XG4gICAgICAgIHB1bHNlLnNoYWRvd01hcmtzLnB1c2gobWFyayk7XG4gICAgICAgIHRoaXMucGVyc2lzdGVudFNoYWRvd3MucHVzaCh7IC4uLm1hcmsgfSk7XG4gICAgICB9XG4gICAgICBwdWxzZS50cmlnZ2VyZWRTaGFkb3dFdmVudCA9IHRydWU7XG4gICAgfVxuXG4gICAgdGhpcy5wdWxzZXMucHVzaChwdWxzZSk7XG4gICAgcmV0dXJuIHB1bHNlO1xuICB9XG5cbiAgdXBkYXRlKFxuICAgIGR0OiBudW1iZXIsXG4gICAgYW5vbWFsaWVzOiBEZW5zaXR5QW5vbWFseVN0YXRlW10sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBvbkFub21hbHlSZWZyYWN0OiAoYW5vbWFseTogRGVuc2l0eUFub21hbHlTdGF0ZSwgcHVsc2U6IFNlaXNtaWNQdWxzZVdhdmUpID0+IHZvaWQ7XG4gICAgICBvblNoYWRvd1pvbmU6ICh4OiBudW1iZXIsIHk6IG51bWJlciwgcHVsc2U6IFNlaXNtaWNQdWxzZVdhdmUpID0+IHZvaWQ7XG4gICAgfVxuICApOiB2b2lkIHtcbiAgICAvLyBGYWRlIHBlcnNpc3RlbnQgc2hhZG93IHJheXMgZ2VudGx5XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGVyc2lzdGVudFNoYWRvd3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMucGVyc2lzdGVudFNoYWRvd3NbaV0uYWxwaGEgLT0gZHQgKiAwLjIyO1xuICAgICAgaWYgKHRoaXMucGVyc2lzdGVudFNoYWRvd3NbaV0uYWxwaGEgPD0gMCkge1xuICAgICAgICB0aGlzLnBlcnNpc3RlbnRTaGFkb3dzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBwSWR4ID0gdGhpcy5wdWxzZXMubGVuZ3RoIC0gMTsgcElkeCA+PSAwOyBwSWR4LS0pIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gdGhpcy5wdWxzZXNbcElkeF07XG4gICAgICBwdWxzZS5lbGFwc2VkICs9IGR0O1xuXG4gICAgICBpZiAocHVsc2UuZWxhcHNlZCA+PSBwdWxzZS5kdXJhdGlvbikge1xuICAgICAgICB0aGlzLnB1bHNlcy5zcGxpY2UocElkeCwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBBZHZhbmNlIFAtd2F2ZXMgKHRyYXZlbCB0aHJvdWdoIHNvbGlkICYgbGlxdWlkLCBiZW5kIG9uIGJvdW5kYXJpZXMgJiBkZW5zaXR5IGFub21hbGllcylcbiAgICAgIGZvciAoY29uc3QgcmF5IG9mIHB1bHNlLnBSYXlzKSB7XG4gICAgICAgIGlmICghcmF5LmFsaXZlKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgbGF5ZXIgPSBnZXRMYXllckF0WShyYXkueSk7XG4gICAgICAgIGlmIChsYXllci5pZCAhPT0gcmF5Lmxhc3RMYXllcklkKSB7XG4gICAgICAgICAgLy8gU25lbGwtbGlrZSB2aXN1YWwgcmVmcmFjdGlvbiBhY3Jvc3MgZ2VvbG9naWNhbCBib3VuZGFyeVxuICAgICAgICAgIGNvbnN0IGJlbmQgPSAobGF5ZXIucmVmcmFjdGlvbkluZGV4IC0gMS4wKSAqIDAuMjIgKiAocmF5LmRpclggPj0gMCA/IDEgOiAtMSk7XG4gICAgICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHJheS5kaXJZLCByYXkuZGlyWCkgKyBiZW5kO1xuICAgICAgICAgIHJheS5kaXJYID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgICAgICAgIHJheS5kaXJZID0gTWF0aC5zaW4oYW5nbGUpO1xuICAgICAgICAgIHJheS5sYXN0TGF5ZXJJZCA9IGxheWVyLmlkO1xuICAgICAgICAgIHJheS5yZWZyYWN0ZWQgPSB0cnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRGVuc2l0eSBhbm9tYWx5IGxlbnNpbmdcbiAgICAgICAgZm9yIChjb25zdCBhbm9tIG9mIGFub21hbGllcykge1xuICAgICAgICAgIGNvbnN0IGR4ID0gcmF5LnggLSBhbm9tLng7XG4gICAgICAgICAgY29uc3QgZHkgPSByYXkueSAtIGFub20ueTtcbiAgICAgICAgICBjb25zdCBkaXN0U3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgICAgICBjb25zdCByID0gYW5vbS5yYWRpdXMgKiAxLjE1O1xuICAgICAgICAgIGlmIChkaXN0U3EgPCByICogciAmJiBkaXN0U3EgPiA0KSB7XG4gICAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KGRpc3RTcSk7XG4gICAgICAgICAgICAvLyBCZW5kIHdhdmUgdGFuZ2VudGlhbGx5IGFyb3VuZCBoaWdoLWRlbnNpdHkgYW5vbWFseSBsZW5zXG4gICAgICAgICAgICBjb25zdCBueCA9IGR4IC8gZGlzdDtcbiAgICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICAgICAgY29uc3QgY3Jvc3MgPSByYXkuZGlyWCAqIG55IC0gcmF5LmRpclkgKiBueDtcbiAgICAgICAgICAgIGNvbnN0IHR1cm4gPSAoY3Jvc3MgPj0gMCA/IDEgOiAtMSkgKiBhbm9tLnJlZnJhY3Rpb25TdHJlbmd0aCAqIGR0ICogNS4yO1xuICAgICAgICAgICAgY29uc3QgYSA9IE1hdGguYXRhbjIocmF5LmRpclksIHJheS5kaXJYKSArIHR1cm47XG4gICAgICAgICAgICByYXkuZGlyWCA9IE1hdGguY29zKGEpO1xuICAgICAgICAgICAgcmF5LmRpclkgPSBNYXRoLnNpbihhKTtcbiAgICAgICAgICAgIHJheS5yZWZyYWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgaWYgKCFwdWxzZS5oaXRBbm9tYWx5SWRzLmhhcyhhbm9tLmlkKSkge1xuICAgICAgICAgICAgICBwdWxzZS5oaXRBbm9tYWx5SWRzLmFkZChhbm9tLmlkKTtcbiAgICAgICAgICAgICAgY2FsbGJhY2tzLm9uQW5vbWFseVJlZnJhY3QoYW5vbSwgcHVsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHNwZWVkID0gbGF5ZXIucFdhdmVTcGVlZCAqIChwdWxzZS5oZWF2eSA/IDEuMTUgOiAxLjApO1xuICAgICAgICByYXkueCArPSByYXkuZGlyWCAqIHNwZWVkICogZHQ7XG4gICAgICAgIHJheS55ICs9IHJheS5kaXJZICogc3BlZWQgKiBkdDtcblxuICAgICAgICBjb25zdCBkaXN0RnJvbU9yaWdpbiA9IE1hdGguaHlwb3QocmF5LnggLSBwdWxzZS5vcmlnaW5YLCByYXkueSAtIHB1bHNlLm9yaWdpblkpO1xuICAgICAgICBpZiAoZGlzdEZyb21PcmlnaW4gPiBwdWxzZS5tYXhSYW5nZSkge1xuICAgICAgICAgIHJheS5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICB9IGVsc2UgaWYgKHJheS50cmFpbC5sZW5ndGggPCAxMCkge1xuICAgICAgICAgIGNvbnN0IGxhc3QgPSByYXkudHJhaWxbcmF5LnRyYWlsLmxlbmd0aCAtIDFdO1xuICAgICAgICAgIGlmIChNYXRoLmh5cG90KHJheS54IC0gbGFzdC54LCByYXkueSAtIGxhc3QueSkgPiAyMikge1xuICAgICAgICAgICAgcmF5LnRyYWlsLnB1c2goeyB4OiByYXkueCwgeTogcmF5LnkgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEFkdmFuY2UgUy13YXZlcyAoc29saWQgb25seTsgYmxvY2tlZCBhdCBMaXF1aWQgT3V0ZXIgQ29yZSBjYXN0aW5nIFMtd2F2ZSBzaGFkb3cgem9uZSEpXG4gICAgICBmb3IgKGNvbnN0IHJheSBvZiBwdWxzZS5zUmF5cykge1xuICAgICAgICBpZiAoIXJheS5hbGl2ZSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGxheWVyID0gZ2V0TGF5ZXJBdFkocmF5LnkpO1xuICAgICAgICBpZiAobGF5ZXIuYmxvY2tzU1dhdmVzKSB7XG4gICAgICAgICAgcmF5LmFsaXZlID0gZmFsc2U7XG4gICAgICAgICAgcmF5LmJsb2NrZWRCeUxpcXVpZCA9IHRydWU7XG4gICAgICAgICAgY29uc3QgbWFyazogU2hhZG93TWFyayA9IHtcbiAgICAgICAgICAgIHg6IHJheS54LFxuICAgICAgICAgICAgeTogcmF5LnksXG4gICAgICAgICAgICBkaXJYOiByYXkuZGlyWCxcbiAgICAgICAgICAgIGRpclk6IHJheS5kaXJZLFxuICAgICAgICAgICAgYWxwaGE6IDAuOTIsXG4gICAgICAgICAgICBsZW5ndGg6IDE5MCxcbiAgICAgICAgICB9O1xuICAgICAgICAgIHB1bHNlLnNoYWRvd01hcmtzLnB1c2gobWFyayk7XG4gICAgICAgICAgdGhpcy5wZXJzaXN0ZW50U2hhZG93cy5wdXNoKHsgLi4ubWFyayB9KTtcbiAgICAgICAgICBpZiAoIXB1bHNlLnRyaWdnZXJlZFNoYWRvd0V2ZW50KSB7XG4gICAgICAgICAgICBwdWxzZS50cmlnZ2VyZWRTaGFkb3dFdmVudCA9IHRydWU7XG4gICAgICAgICAgICBjYWxsYmFja3Mub25TaGFkb3dab25lKHJheS54LCByYXkueSwgcHVsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGZvciAoY29uc3QgYW5vbSBvZiBhbm9tYWxpZXMpIHtcbiAgICAgICAgICBjb25zdCBkeCA9IHJheS54IC0gYW5vbS54O1xuICAgICAgICAgIGNvbnN0IGR5ID0gcmF5LnkgLSBhbm9tLnk7XG4gICAgICAgICAgY29uc3QgZGlzdFNxID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgICAgICAgY29uc3QgciA9IGFub20ucmFkaXVzICogMS4wODtcbiAgICAgICAgICBpZiAoZGlzdFNxIDwgciAqIHIgJiYgZGlzdFNxID4gNCkge1xuICAgICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpO1xuICAgICAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgICAgICBjb25zdCBueSA9IGR5IC8gZGlzdDtcbiAgICAgICAgICAgIGNvbnN0IGNyb3NzID0gcmF5LmRpclggKiBueSAtIHJheS5kaXJZICogbng7XG4gICAgICAgICAgICBjb25zdCB0dXJuID0gKGNyb3NzID49IDAgPyAxIDogLTEpICogYW5vbS5yZWZyYWN0aW9uU3RyZW5ndGggKiBkdCAqIDQuMjtcbiAgICAgICAgICAgIGNvbnN0IGEgPSBNYXRoLmF0YW4yKHJheS5kaXJZLCByYXkuZGlyWCkgKyB0dXJuO1xuICAgICAgICAgICAgcmF5LmRpclggPSBNYXRoLmNvcyhhKTtcbiAgICAgICAgICAgIHJheS5kaXJZID0gTWF0aC5zaW4oYSk7XG4gICAgICAgICAgICByYXkucmVmcmFjdGVkID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBzcGVlZCA9IGxheWVyLnNXYXZlU3BlZWQgKiAocHVsc2UuaGVhdnkgPyAxLjEyIDogMS4wKTtcbiAgICAgICAgcmF5LnggKz0gcmF5LmRpclggKiBzcGVlZCAqIGR0O1xuICAgICAgICByYXkueSArPSByYXkuZGlyWSAqIHNwZWVkICogZHQ7XG5cbiAgICAgICAgY29uc3QgZGlzdEZyb21PcmlnaW4gPSBNYXRoLmh5cG90KHJheS54IC0gcHVsc2Uub3JpZ2luWCwgcmF5LnkgLSBwdWxzZS5vcmlnaW5ZKTtcbiAgICAgICAgaWYgKGRpc3RGcm9tT3JpZ2luID4gcHVsc2UubWF4UmFuZ2UgKiAwLjg1KSB7XG4gICAgICAgICAgcmF5LmFsaXZlID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZW5kZXIoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzKTogdm9pZCB7XG4gICAgLy8gRHJhdyBwZXJzaXN0ZW50IFMtd2F2ZSBzaGFkb3cgem9uZSBiZWFtcyBmaXJzdFxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnBlcnNpc3RlbnRTaGFkb3dzKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcy5hbHBoYSkpO1xuICAgICAgY29uc3QgZXggPSBzLnggKyBzLmRpclggKiBzLmxlbmd0aDtcbiAgICAgIGNvbnN0IGV5ID0gcy55ICsgcy5kaXJZICogcy5sZW5ndGg7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4YzU2YmZmLCBhICogMC41NSk7XG4gICAgICAvLyBEYXNoZWQgc2hhZG93IHJheVxuICAgICAgY29uc3Qgc2VnbWVudHMgPSA1O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdtZW50czsgaSArPSAyKSB7XG4gICAgICAgIGNvbnN0IHQwID0gaSAvIHNlZ21lbnRzO1xuICAgICAgICBjb25zdCB0MSA9IChpICsgMSkgLyBzZWdtZW50cztcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocy54ICsgKGV4IC0gcy54KSAqIHQwLCBzLnkgKyAoZXkgLSBzLnkpICogdDApO1xuICAgICAgICBnLmxpbmVUbyhzLnggKyAoZXggLSBzLngpICogdDEsIHMueSArIChleSAtIHMueSkgKiB0MSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgICAgLy8gU21hbGwgZGlhbW9uZCBhYnNvcnB0aW9uIGdseXBoIGF0IHRoZSBsaXF1aWQgYm91bmRhcnlcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZTU5ZGZmLCBhICogMC44NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocy54LCBzLnksIDMuNSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBwdWxzZSBvZiB0aGlzLnB1bHNlcykge1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSBwdWxzZS5lbGFwc2VkIC8gcHVsc2UuZHVyYXRpb247XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwcm9ncmVzcyAqIHByb2dyZXNzKTtcblxuICAgICAgLy8gRXhwYW5kaW5nIG9yaWdpbiBzaG9jayByaW5nIGZvciBoZWF2eSBzaGF0dGVyIHB1bHNlXG4gICAgICBpZiAocHVsc2UuaGVhdnkgJiYgcHJvZ3Jlc3MgPCAwLjUpIHtcbiAgICAgICAgY29uc3QgciA9IHByb2dyZXNzICogMiAqIHB1bHNlLm1heFJhbmdlICogMC43MjtcbiAgICAgICAgZy5saW5lU3R5bGUoNSwgMHhmZmYwYTYsICgxIC0gcHJvZ3Jlc3MgKiAyKSAqIDAuODUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShwdWxzZS5vcmlnaW5YLCBwdWxzZS5vcmlnaW5ZLCByKTtcbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBQLXdhdmVmcm9udCAoZ2xvd2luZyBjeWFuLXdoaXRlIHJlZnJhY3RpbmcgcG9seWdvbilcbiAgICAgIGNvbnN0IHBDb2xvciA9IHB1bHNlLmhlYXZ5ID8gMHg5ZWY4ZmYgOiAweDM4ZTJmZjtcbiAgICAgIGcubGluZVN0eWxlKHB1bHNlLmhlYXZ5ID8gMTAgOiA3LCBwQ29sb3IsIGFscGhhICogMC4yNCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gcHVsc2UucFJheXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgciA9IHB1bHNlLnBSYXlzW2kgJSBwdWxzZS5wUmF5cy5sZW5ndGhdO1xuICAgICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oci54LCByLnkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHIueCwgci55KTtcbiAgICAgIH1cbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBnLmxpbmVTdHlsZShwdWxzZS5oZWF2eSA/IDQuNSA6IDMuMiwgcENvbG9yLCBhbHBoYSAqIDAuOTYpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHB1bHNlLnBSYXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHIgPSBwdWxzZS5wUmF5c1tpICUgcHVsc2UucFJheXMubGVuZ3RoXTtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHIueCwgci55KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyhyLngsIHIueSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gU2Vjb25kYXJ5IGNyaXNwIG91dGVyIFAtd2F2ZSBoYWxvXG4gICAgICBnLmxpbmVTdHlsZSgxLjYsIDB4ZmZmZmZmLCBhbHBoYSAqIDAuNTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHB1bHNlLnBSYXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHIgPSBwdWxzZS5wUmF5c1tpICUgcHVsc2UucFJheXMubGVuZ3RoXTtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHIueCwgci55KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyhyLngsIHIueSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gSGlnaGxpZ2h0IHJlZnJhY3RlZCBQLXdhdmUgdHJhamVjdG9yaWVzXG4gICAgICBmb3IgKGNvbnN0IHIgb2YgcHVsc2UucFJheXMpIHtcbiAgICAgICAgaWYgKHIucmVmcmFjdGVkICYmIHIudHJhaWwubGVuZ3RoID4gMSkge1xuICAgICAgICAgIGcubGluZVN0eWxlKDIsIDB4N2RmOWZmLCBhbHBoYSAqIDAuNDUpO1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5tb3ZlVG8oci50cmFpbFswXS54LCByLnRyYWlsWzBdLnkpO1xuICAgICAgICAgIGZvciAobGV0IGogPSAxOyBqIDwgci50cmFpbC5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgZy5saW5lVG8oci50cmFpbFtqXS54LCByLnRyYWlsW2pdLnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBnLmxpbmVUbyhyLngsIHIueSk7XG4gICAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBTLXdhdmVmcm9udCAoYW1iZXItb3JhbmdlIHRyYW5zdmVyc2Ugd2F2ZSwgYnJva2VuIHdoZXJlIGxpcXVpZCBibG9ja3MgaXQhKVxuICAgICAgZy5saW5lU3R5bGUocHVsc2UuaGVhdnkgPyA0LjIgOiAzLjIsIDB4ZmY5ZDJlLCBhbHBoYSAqIDAuOTQpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdWxzZS5zUmF5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gcHVsc2Uuc1JheXNbaV07XG4gICAgICAgIGNvbnN0IGIgPSBwdWxzZS5zUmF5c1soaSArIDEpICUgcHVsc2Uuc1JheXMubGVuZ3RoXTtcbiAgICAgICAgaWYgKGEuYmxvY2tlZEJ5TGlxdWlkIHx8IGIuYmxvY2tlZEJ5TGlxdWlkKSBjb250aW51ZTtcbiAgICAgICAgLy8gU3VidGxlIHNoZWFyIHdpZ2dsZSBhbG9uZyBzZWdtZW50IG1pZHBvaW50XG4gICAgICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgICAgIGNvbnN0IG15ID0gKGEueSArIGIueSkgKiAwLjU7XG4gICAgICAgIGNvbnN0IHdpZ2dsZSA9IE1hdGguc2luKHB1bHNlLmVsYXBzZWQgKiAyNiArIGkgKiAxLjQpICogNTtcbiAgICAgICAgY29uc3QgbnggPSBhLmRpclggKiB3aWdnbGU7XG4gICAgICAgIGNvbnN0IG55ID0gYS5kaXJZICogd2lnZ2xlO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhhLngsIGEueSk7XG4gICAgICAgIGcubGluZVRvKG14ICsgbngsIG15ICsgbnkpO1xuICAgICAgICBnLmxpbmVUbyhiLngsIGIueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGRlbGV0ZVN0YXRlLCBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3NlaXNtaWNfY29yZV9wcm9iZV9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJhbmtlZERhdGE6IDAsXG4gIG1heERlcHRoS206IDAsXG4gIHVwZ3JhZGVzOiB7XG4gICAgY29vbGluZzogMCxcbiAgICBwdWxzZTogMCxcbiAgICBodWxsOiAwLFxuICAgIGVuZ2luZTogMCxcbiAgfSxcbiAgc2Nhbm5lZElkczogW10sXG4gIGRpc2NvdmVyZWRBbm9tYWx5SWRzOiBbXSxcbiAgc2hhZG93Wm9uZURpc2NvdmVyZWQ6IGZhbHNlLFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdXJ2ZXlTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCB1ID0gcmF3LnVwZ3JhZGVzICYmIHR5cGVvZiByYXcudXBncmFkZXMgPT09ICdvYmplY3QnID8gcmF3LnVwZ3JhZGVzIDogREVGQVVMVF9TQVZFLnVwZ3JhZGVzO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmFua2VkRGF0YTogTnVtYmVyLmlzRmluaXRlKHJhdy5iYW5rZWREYXRhKSA/IE1hdGgubWF4KDAsIHJhdy5iYW5rZWREYXRhISkgOiAwLFxuICAgIG1heERlcHRoS206IE51bWJlci5pc0Zpbml0ZShyYXcubWF4RGVwdGhLbSkgPyBNYXRoLm1heCgwLCByYXcubWF4RGVwdGhLbSEpIDogMCxcbiAgICB1cGdyYWRlczoge1xuICAgICAgY29vbGluZzogTnVtYmVyLmlzRmluaXRlKHUuY29vbGluZykgPyBNYXRoLm1heCgwLCBNYXRoLm1pbig0LCB1LmNvb2xpbmcpKSA6IDAsXG4gICAgICBwdWxzZTogTnVtYmVyLmlzRmluaXRlKHUucHVsc2UpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNCwgdS5wdWxzZSkpIDogMCxcbiAgICAgIGh1bGw6IE51bWJlci5pc0Zpbml0ZSh1Lmh1bGwpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNCwgdS5odWxsKSkgOiAwLFxuICAgICAgZW5naW5lOiBOdW1iZXIuaXNGaW5pdGUodS5lbmdpbmUpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNCwgdS5lbmdpbmUpKSA6IDAsXG4gICAgfSxcbiAgICBzY2FubmVkSWRzOiBBcnJheS5pc0FycmF5KHJhdy5zY2FubmVkSWRzKSA/IHJhdy5zY2FubmVkSWRzLmZpbHRlcigocykgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKSA6IFtdLFxuICAgIGRpc2NvdmVyZWRBbm9tYWx5SWRzOiBBcnJheS5pc0FycmF5KHJhdy5kaXNjb3ZlcmVkQW5vbWFseUlkcylcbiAgICAgID8gcmF3LmRpc2NvdmVyZWRBbm9tYWx5SWRzLmZpbHRlcigocykgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBzaGFkb3dab25lRGlzY292ZXJlZDogQm9vbGVhbihyYXcuc2hhZG93Wm9uZURpc2NvdmVyZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFN1cnZleVNhdmUoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgc3RvcmFnZSBxdW90YSAvIHNhbmRib3ggZmFsbGJhY2sgZXJyb3JzXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGNsZWFyU3VydmV5U2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ29vbGFudFBvZFN0YXRlLFxuICBEZW5zaXR5QW5vbWFseVN0YXRlLFxuICBNYWdtYVBvY2tldFN0YXRlLFxuICBSb2NrQmFycmllclN0YXRlLFxuICBTY2FuTm9kZVN0YXRlLFxuICBUZWN0b25pY1BsYXRlU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFdPUkxEX1dJRFRIIH0gZnJvbSAnLi4vY29uZmlnL2xheWVycyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV29ybGRMYXlvdXQge1xuICBzY2FuTm9kZXM6IFNjYW5Ob2RlU3RhdGVbXTtcbiAgYW5vbWFsaWVzOiBEZW5zaXR5QW5vbWFseVN0YXRlW107XG4gIG1hZ21hUG9ja2V0czogTWFnbWFQb2NrZXRTdGF0ZVtdO1xuICB0ZWN0b25pY1BsYXRlczogVGVjdG9uaWNQbGF0ZVN0YXRlW107XG4gIHJvY2tCYXJyaWVyczogUm9ja0JhcnJpZXJTdGF0ZVtdO1xuICBjb29sYW50UG9kczogQ29vbGFudFBvZFN0YXRlW107XG59XG5cbmNvbnN0IENYID0gV09STERfV0lEVEggKiAwLjU7IC8vIDcwMFxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlV29ybGRMYXlvdXQoKTogV29ybGRMYXlvdXQge1xuICBjb25zdCBzY2FuTm9kZXM6IFNjYW5Ob2RlU3RhdGVbXSA9IFtcbiAgICAvLyBDUlVTVCAoeTogMTc1Li45NDApIFx1MjAxNCA1IG5vZGVzXG4gICAgeyBpZDogJ2MxJywgbGF5ZXJJZDogJ2NydXN0JywgeDogQ1ggLSAxNDAsIHk6IDM0MCwgbGFiZWw6ICdHcmFuaXRlIEZyYWN0dXJlJywgZGF0YVZhbHVlOiAzNSwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2ZhdWx0JyB9LFxuICAgIHsgaWQ6ICdjMicsIGxheWVySWQ6ICdjcnVzdCcsIHg6IENYICsgMjEwLCB5OiA0NjAsIGxhYmVsOiAnQmFzYWx0IFNpbGwnLCBkYXRhVmFsdWU6IDQwLCBzY2FubmVkOiBmYWxzZSwgc2NhblByb2dyZXNzOiAwLCBraW5kOiAnZ2VvZGUnIH0sXG4gICAgeyBpZDogJ2MzJywgbGF5ZXJJZDogJ2NydXN0JywgeDogQ1ggLSAyNjAsIHk6IDYxMCwgbGFiZWw6ICdLb2xhIFRoZXJtYWwgVmVpbicsIGRhdGFWYWx1ZTogNDUsIHNjYW5uZWQ6IGZhbHNlLCBzY2FuUHJvZ3Jlc3M6IDAsIGtpbmQ6ICdmYXVsdCcgfSxcbiAgICB7IGlkOiAnYzQnLCBsYXllcklkOiAnY3J1c3QnLCB4OiBDWCArIDcwLCB5OiA3NDAsIGxhYmVsOiAnTW9obyBEaXNjb250aW51aXR5JywgZGF0YVZhbHVlOiA1NSwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2dlb2RlJyB9LFxuICAgIHsgaWQ6ICdjNScsIGxheWVySWQ6ICdjcnVzdCcsIHg6IENYICsgMjkwLCB5OiA4NjUsIGxhYmVsOiAnU3ViZHVjdGlvbiBTZWFtJywgZGF0YVZhbHVlOiA1NSwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2ZhdWx0JyB9LFxuXG4gICAgLy8gVVBQRVIgTUFOVExFICh5OiA5NDAuLjE4ODApIFx1MjAxNCA1IG5vZGVzXG4gICAgeyBpZDogJ3VtMScsIGxheWVySWQ6ICd1cHBlcl9tYW50bGUnLCB4OiBDWCAtIDIyMCwgeTogMTA5MCwgbGFiZWw6ICdPbGl2aW5lIERlcG9zaXQnLCBkYXRhVmFsdWU6IDY1LCBzY2FubmVkOiBmYWxzZSwgc2NhblByb2dyZXNzOiAwLCBraW5kOiAnZ2VvZGUnIH0sXG4gICAgeyBpZDogJ3VtMicsIGxheWVySWQ6ICd1cHBlcl9tYW50bGUnLCB4OiBDWCArIDI0MCwgeTogMTI0MCwgbGFiZWw6ICdBc3RoZW5vc3BoZXJlIFNoZWFyJywgZGF0YVZhbHVlOiA3MCwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2ZhdWx0JyB9LFxuICAgIHsgaWQ6ICd1bTMnLCBsYXllcklkOiAndXBwZXJfbWFudGxlJywgeDogQ1ggLSA0MCwgeTogMTQyMCwgbGFiZWw6ICdNYW50bGUgUGx1bWUgUm9vdCcsIGRhdGFWYWx1ZTogNzUsIHNjYW5uZWQ6IGZhbHNlLCBzY2FuUHJvZ3Jlc3M6IDAsIGtpbmQ6ICdwbHVtZScgfSxcbiAgICB7IGlkOiAndW00JywgbGF5ZXJJZDogJ3VwcGVyX21hbnRsZScsIHg6IENYIC0gMzAwLCB5OiAxNjEwLCBsYWJlbDogJ1NwaW5lbCBUcmFuc2l0aW9uJywgZGF0YVZhbHVlOiA4MCwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2dlb2RlJyB9LFxuICAgIHsgaWQ6ICd1bTUnLCBsYXllcklkOiAndXBwZXJfbWFudGxlJywgeDogQ1ggKyAyMTAsIHk6IDE3ODUsIGxhYmVsOiAnNjYwIGttIEJvdW5kYXJ5JywgZGF0YVZhbHVlOiA4NSwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2ZhdWx0JyB9LFxuXG4gICAgLy8gTE9XRVIgTUFOVExFICh5OiAxODgwLi4yODgwKSBcdTIwMTQgNSBub2Rlc1xuICAgIHsgaWQ6ICdsbTEnLCBsYXllcklkOiAnbG93ZXJfbWFudGxlJywgeDogQ1ggLSAxOTAsIHk6IDIwNDAsIGxhYmVsOiAnQnJpZGdtYW5pdGUgTGVucycsIGRhdGFWYWx1ZTogOTUsIHNjYW5uZWQ6IGZhbHNlLCBzY2FuUHJvZ3Jlc3M6IDAsIGtpbmQ6ICdnZW9kZScgfSxcbiAgICB7IGlkOiAnbG0yJywgbGF5ZXJJZDogJ2xvd2VyX21hbnRsZScsIHg6IENYICsgMjYwLCB5OiAyMjEwLCBsYWJlbDogJ0RlZXAgU2xhYiBHcmF2ZXlhcmQnLCBkYXRhVmFsdWU6IDEwMCwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2ZhdWx0JyB9LFxuICAgIHsgaWQ6ICdsbTMnLCBsYXllcklkOiAnbG93ZXJfbWFudGxlJywgeDogQ1ggLSAyNzAsIHk6IDI0MjAsIGxhYmVsOiAnU3VwZXJwbHVtZSBDb25kdWl0JywgZGF0YVZhbHVlOiAxMTAsIHNjYW5uZWQ6IGZhbHNlLCBzY2FuUHJvZ3Jlc3M6IDAsIGtpbmQ6ICdwbHVtZScgfSxcbiAgICB7IGlkOiAnbG00JywgbGF5ZXJJZDogJ2xvd2VyX21hbnRsZScsIHg6IENYICsgNDAsIHk6IDI2NDAsIGxhYmVsOiBcIkQnJyBCb3VuZGFyeSBMYXllclwiLCBkYXRhVmFsdWU6IDEyMCwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2dlb2RlJyB9LFxuICAgIHsgaWQ6ICdsbTUnLCBsYXllcklkOiAnbG93ZXJfbWFudGxlJywgeDogQ1ggLSAxMTAsIHk6IDI4MTAsIGxhYmVsOiAnR3V0ZW5iZXJnIEhvcml6b24nLCBkYXRhVmFsdWU6IDEzMCwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ3NoYWRvd19tYXJrZXInIH0sXG5cbiAgICAvLyBMSVFVSUQgT1VURVIgQ09SRSAoeTogMjg4MC4uMzkyMCkgXHUyMDE0IDUgbm9kZXNcbiAgICB7IGlkOiAnb2MxJywgbGF5ZXJJZDogJ291dGVyX2NvcmUnLCB4OiBDWCArIDE3MCwgeTogMzA0MCwgbGFiZWw6ICdTLVdhdmUgU2hhZG93IFJpbScsIGRhdGFWYWx1ZTogMTQwLCBzY2FubmVkOiBmYWxzZSwgc2NhblByb2dyZXNzOiAwLCBraW5kOiAnc2hhZG93X21hcmtlcicgfSxcbiAgICB7IGlkOiAnb2MyJywgbGF5ZXJJZDogJ291dGVyX2NvcmUnLCB4OiBDWCAtIDIxMCwgeTogMzIzMCwgbGFiZWw6ICdHZW9keW5hbW8gVm9ydGV4JywgZGF0YVZhbHVlOiAxNTAsIHNjYW5uZWQ6IGZhbHNlLCBzY2FuUHJvZ3Jlc3M6IDAsIGtpbmQ6ICdwbHVtZScgfSxcbiAgICB7IGlkOiAnb2MzJywgbGF5ZXJJZDogJ291dGVyX2NvcmUnLCB4OiBDWCArIDQ1LCB5OiAzNDQwLCBsYWJlbDogJ01vbHRlbiBJcm9uIEVkZHknLCBkYXRhVmFsdWU6IDE2MCwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ3NoYWRvd19tYXJrZXInIH0sXG4gICAgeyBpZDogJ29jNCcsIGxheWVySWQ6ICdvdXRlcl9jb3JlJywgeDogQ1ggLSAxNzAsIHk6IDM2NjAsIGxhYmVsOiAnTWFnbmV0aWMgRmx1eCBDb2x1bW4nLCBkYXRhVmFsdWU6IDE3MCwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ3BsdW1lJyB9LFxuICAgIHsgaWQ6ICdvYzUnLCBsYXllcklkOiAnb3V0ZXJfY29yZScsIHg6IENYICsgMTkwLCB5OiAzODQ1LCBsYWJlbDogJ0xlaG1hbm4gQm91bmRhcnknLCBkYXRhVmFsdWU6IDE4NSwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ3NoYWRvd19tYXJrZXInIH0sXG5cbiAgICAvLyBTT0xJRCBJTk5FUiBDT1JFICh5OiAzOTIwLi40NjQwKSBcdTIwMTQgNSBub2Rlc1xuICAgIHsgaWQ6ICdpYzEnLCBsYXllcklkOiAnaW5uZXJfY29yZScsIHg6IENYIC0gMTUwLCB5OiA0MDcwLCBsYWJlbDogJ0lyb24tTmlja2VsIERlbmRyaXRlJywgZGF0YVZhbHVlOiAyMDAsIHNjYW5uZWQ6IGZhbHNlLCBzY2FuUHJvZ3Jlc3M6IDAsIGtpbmQ6ICdjcnlzdGFsJyB9LFxuICAgIHsgaWQ6ICdpYzInLCBsYXllcklkOiAnaW5uZXJfY29yZScsIHg6IENYICsgMTY1LCB5OiA0MTg1LCBsYWJlbDogJ0FuaXNvdHJvcGljIExhdHRpY2UnLCBkYXRhVmFsdWU6IDIxNSwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2NyeXN0YWwnIH0sXG4gICAgeyBpZDogJ2ljMycsIGxheWVySWQ6ICdpbm5lcl9jb3JlJywgeDogQ1ggLSAxOTAsIHk6IDQzMzAsIGxhYmVsOiAnU3VwZXItUm90YXRpb24gQXhpcycsIGRhdGFWYWx1ZTogMjMwLCBzY2FubmVkOiBmYWxzZSwgc2NhblByb2dyZXNzOiAwLCBraW5kOiAnY3J5c3RhbCcgfSxcbiAgICB7IGlkOiAnaWM0JywgbGF5ZXJJZDogJ2lubmVyX2NvcmUnLCB4OiBDWCArIDE0NSwgeTogNDQzMCwgbGFiZWw6ICdIZXhhZ29uYWwgQ29yZSBNYXRyaXgnLCBkYXRhVmFsdWU6IDI0NSwgc2Nhbm5lZDogZmFsc2UsIHNjYW5Qcm9ncmVzczogMCwga2luZDogJ2NyeXN0YWwnIH0sXG4gICAgeyBpZDogJ2ljNScsIGxheWVySWQ6ICdpbm5lcl9jb3JlJywgeDogQ1gsIHk6IDQ1NDUsIGxhYmVsOiAnUGxhbmV0YXJ5IENlbnRlciAoNiwzNzEga20pJywgZGF0YVZhbHVlOiAzNTAsIHNjYW5uZWQ6IGZhbHNlLCBzY2FuUHJvZ3Jlc3M6IDAsIGtpbmQ6ICdjcnlzdGFsJyB9LFxuICBdO1xuXG4gIGNvbnN0IGFub21hbGllczogRGVuc2l0eUFub21hbHlTdGF0ZVtdID0gW1xuICAgIHsgaWQ6ICdhMScsIHg6IENYICsgMTY1LCB5OiA1NjAsIHJhZGl1czogNjYsIHJlZnJhY3Rpb25TdHJlbmd0aDogMC40OCwgZGlzY292ZXJlZDogZmFsc2UsIGRhdGFWYWx1ZTogNDUgfSxcbiAgICB7IGlkOiAnYTInLCB4OiBDWCAtIDExMCwgeTogMTI5MCwgcmFkaXVzOiA3NCwgcmVmcmFjdGlvblN0cmVuZ3RoOiAwLjYyLCBkaXNjb3ZlcmVkOiBmYWxzZSwgZGF0YVZhbHVlOiA3NSB9LFxuICAgIHsgaWQ6ICdhMycsIHg6IENYICsgMTM1LCB5OiAxNjgwLCByYWRpdXM6IDc4LCByZWZyYWN0aW9uU3RyZW5ndGg6IDAuNjgsIGRpc2NvdmVyZWQ6IGZhbHNlLCBkYXRhVmFsdWU6IDkwIH0sXG4gICAgeyBpZDogJ2E0JywgeDogQ1ggLSA3NSwgeTogMjMxMCwgcmFkaXVzOiA4NiwgcmVmcmFjdGlvblN0cmVuZ3RoOiAwLjc4LCBkaXNjb3ZlcmVkOiBmYWxzZSwgZGF0YVZhbHVlOiAxMTUgfSxcbiAgICB7IGlkOiAnYTUnLCB4OiBDWCArIDE0MCwgeTogMjcxMCwgcmFkaXVzOiA4NCwgcmVmcmFjdGlvblN0cmVuZ3RoOiAwLjg1LCBkaXNjb3ZlcmVkOiBmYWxzZSwgZGF0YVZhbHVlOiAxMzAgfSxcbiAgICB7IGlkOiAnYTYnLCB4OiBDWCAtIDY1LCB5OiAzMzQwLCByYWRpdXM6IDg4LCByZWZyYWN0aW9uU3RyZW5ndGg6IDAuOTIsIGRpc2NvdmVyZWQ6IGZhbHNlLCBkYXRhVmFsdWU6IDE1NSB9LFxuICAgIHsgaWQ6ICdhNycsIHg6IENYICsgNjUsIHk6IDQyNjUsIHJhZGl1czogODAsIHJlZnJhY3Rpb25TdHJlbmd0aDogMC44OCwgZGlzY292ZXJlZDogZmFsc2UsIGRhdGFWYWx1ZTogMTk1IH0sXG4gIF07XG5cbiAgY29uc3QgbWFnbWFQb2NrZXRzOiBNYWdtYVBvY2tldFN0YXRlW10gPSBbXG4gICAgeyBpZDogJ20xJywgeDogQ1ggLSAyNjAsIHk6IDgwMCwgcmFkaXVzOiA2OCwgaGVhdFJhdGU6IDE4LCBwaGFzZTogMC40IH0sXG4gICAgeyBpZDogJ20yJywgeDogQ1ggKyAxNzAsIHk6IDExMjAsIHJhZGl1czogNzgsIGhlYXRSYXRlOiAyNCwgcGhhc2U6IDEuMiB9LFxuICAgIHsgaWQ6ICdtMycsIHg6IENYIC0gMjAwLCB5OiAxNDkwLCByYWRpdXM6IDg0LCBoZWF0UmF0ZTogMjgsIHBoYXNlOiAyLjEgfSxcbiAgICB7IGlkOiAnbTQnLCB4OiBDWCArIDI4MCwgeTogMTYyMCwgcmFkaXVzOiA3NiwgaGVhdFJhdGU6IDI4LCBwaGFzZTogMy4wIH0sXG4gICAgeyBpZDogJ201JywgeDogQ1ggKyA5MCwgeTogMjA3MCwgcmFkaXVzOiA5MiwgaGVhdFJhdGU6IDM0LCBwaGFzZTogMC44IH0sXG4gICAgeyBpZDogJ202JywgeDogQ1ggLSAyMjAsIHk6IDI1MzAsIHJhZGl1czogOTQsIGhlYXRSYXRlOiAzNiwgcGhhc2U6IDEuOSB9LFxuICAgIHsgaWQ6ICdtNycsIHg6IENYICsgMjQwLCB5OiAyNzQwLCByYWRpdXM6IDg2LCBoZWF0UmF0ZTogMzgsIHBoYXNlOiAyLjYgfSxcbiAgICB7IGlkOiAnbTgnLCB4OiBDWCAtIDEzMCwgeTogMzExMCwgcmFkaXVzOiA5NSwgaGVhdFJhdGU6IDQyLCBwaGFzZTogMC4yIH0sXG4gICAgeyBpZDogJ205JywgeDogQ1ggKyAyMDUsIHk6IDM1MzAsIHJhZGl1czogOTgsIGhlYXRSYXRlOiA0NCwgcGhhc2U6IDEuNSB9LFxuICAgIHsgaWQ6ICdtMTAnLCB4OiBDWCAtIDE5MCwgeTogMzc4MCwgcmFkaXVzOiA5MCwgaGVhdFJhdGU6IDQ1LCBwaGFzZTogMi44IH0sXG4gICAgeyBpZDogJ20xMScsIHg6IENYICsgNDAsIHk6IDQxMjAsIHJhZGl1czogODYsIGhlYXRSYXRlOiA0OCwgcGhhc2U6IDAuOSB9LFxuICAgIHsgaWQ6ICdtMTInLCB4OiBDWCAtIDgwLCB5OiA0MzkwLCByYWRpdXM6IDgyLCBoZWF0UmF0ZTogNTAsIHBoYXNlOiAyLjIgfSxcbiAgXTtcblxuICBjb25zdCB0ZWN0b25pY1BsYXRlczogVGVjdG9uaWNQbGF0ZVN0YXRlW10gPSBbXG4gICAgeyBpZDogJ3RwMScsIHk6IDQxMCwgeDogQ1ggLSAxNjAsIG1pblg6IENYIC0gNDIwLCBtYXhYOiBDWCArIDI0MCwgd2lkdGg6IDI0MCwgaGVpZ2h0OiAzMiwgc3BlZWQ6IDY4LCBkaXI6IDEsIGNvbG9yOiAweDFjNTU4ZSB9LFxuICAgIHsgaWQ6ICd0cDInLCB5OiA2OTAsIHg6IENYICsgMTgwLCBtaW5YOiBDWCAtIDI4MCwgbWF4WDogQ1ggKyA0MjAsIHdpZHRoOiAyNTAsIGhlaWdodDogMzQsIHNwZWVkOiA4MiwgZGlyOiAtMSwgY29sb3I6IDB4MjI1Yzk5IH0sXG4gICAgeyBpZDogJ3RwMycsIHk6IDExODUsIHg6IENYIC0gMTAwLCBtaW5YOiBDWCAtIDQxMCwgbWF4WDogQ1ggKyAyMjAsIHdpZHRoOiAyNjAsIGhlaWdodDogMzYsIHNwZWVkOiA5NSwgZGlyOiAxLCBjb2xvcjogMHg2ZTMxMjQgfSxcbiAgICB7IGlkOiAndHA0JywgeTogMTU1MCwgeDogQ1ggKyAxMjAsIG1pblg6IENYIC0gMjYwLCBtYXhYOiBDWCArIDQxMCwgd2lkdGg6IDI3MCwgaGVpZ2h0OiAzNiwgc3BlZWQ6IDEwOCwgZGlyOiAtMSwgY29sb3I6IDB4ODIzMzIwIH0sXG4gICAgeyBpZDogJ3RwNScsIHk6IDIxNTAsIHg6IENYIC0gODAsIG1pblg6IENYIC0gMzgwLCBtYXhYOiBDWCArIDIyMCwgd2lkdGg6IDI4MCwgaGVpZ2h0OiAzOCwgc3BlZWQ6IDEyMiwgZGlyOiAxLCBjb2xvcjogMHhhNjM4MTQgfSxcbiAgICB7IGlkOiAndHA2JywgeTogMjU5MCwgeDogQ1ggKyAxMTAsIG1pblg6IENYIC0gMjQwLCBtYXhYOiBDWCArIDM3MCwgd2lkdGg6IDI3MCwgaGVpZ2h0OiAzOCwgc3BlZWQ6IDEzMiwgZGlyOiAtMSwgY29sb3I6IDB4YzQ0ODEyIH0sXG4gIF07XG5cbiAgY29uc3Qgcm9ja0JhcnJpZXJzOiBSb2NrQmFycmllclN0YXRlW10gPSBbXG4gICAgeyBpZDogJ3JiMScsIHg6IENYLCB5OiA1MTUsIGhwOiAxLjUsIG1heEhwOiAxLjUsIGRlc3Ryb3llZDogZmFsc2UsIHJhZGl1czogNTIgfSxcbiAgICB7IGlkOiAncmIyJywgeDogQ1ggLSAxNDAsIHk6IDg5MCwgaHA6IDEuOCwgbWF4SHA6IDEuOCwgZGVzdHJveWVkOiBmYWxzZSwgcmFkaXVzOiA1NCB9LFxuICAgIHsgaWQ6ICdyYjMnLCB4OiBDWCArIDE1MCwgeTogOTIwLCBocDogMS44LCBtYXhIcDogMS44LCBkZXN0cm95ZWQ6IGZhbHNlLCByYWRpdXM6IDU0IH0sXG4gICAgeyBpZDogJ3JiNCcsIHg6IENYICsgNDAsIHk6IDEzNjAsIGhwOiAyLjIsIG1heEhwOiAyLjIsIGRlc3Ryb3llZDogZmFsc2UsIHJhZGl1czogNTYgfSxcbiAgICB7IGlkOiAncmI1JywgeDogQ1ggLSAxODAsIHk6IDE4NDAsIGhwOiAyLjYsIG1heEhwOiAyLjYsIGRlc3Ryb3llZDogZmFsc2UsIHJhZGl1czogNTggfSxcbiAgICB7IGlkOiAncmI2JywgeDogQ1ggKyAxNDAsIHk6IDE4NjAsIGhwOiAyLjYsIG1heEhwOiAyLjYsIGRlc3Ryb3llZDogZmFsc2UsIHJhZGl1czogNTggfSxcbiAgICB7IGlkOiAncmI3JywgeDogQ1ggLSA0MCwgeTogMjM3MCwgaHA6IDMuMCwgbWF4SHA6IDMuMCwgZGVzdHJveWVkOiBmYWxzZSwgcmFkaXVzOiA2MCB9LFxuICAgIHsgaWQ6ICdyYjgnLCB4OiBDWCArIDE2MCwgeTogMjg0NSwgaHA6IDMuMiwgbWF4SHA6IDMuMiwgZGVzdHJveWVkOiBmYWxzZSwgcmFkaXVzOiA2MCB9LFxuICAgIHsgaWQ6ICdyYjknLCB4OiBDWCAtIDE0NSwgeTogMjg0NSwgaHA6IDMuMiwgbWF4SHA6IDMuMiwgZGVzdHJveWVkOiBmYWxzZSwgcmFkaXVzOiA2MCB9LFxuICBdO1xuXG4gIGNvbnN0IGNvb2xhbnRQb2RzOiBDb29sYW50UG9kU3RhdGVbXSA9IFtcbiAgICB7IGlkOiAnY3AxJywgeDogQ1ggKyAyNzAsIHk6IDM2MCwgY29sbGVjdGVkOiBmYWxzZSwgcmVzcGF3blRpbWVyOiAwIH0sXG4gICAgeyBpZDogJ2NwMicsIHg6IENYIC0gMzAwLCB5OiA3NjAsIGNvbGxlY3RlZDogZmFsc2UsIHJlc3Bhd25UaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdjcDMnLCB4OiBDWCArIDEwLCB5OiAxMDMwLCBjb2xsZWN0ZWQ6IGZhbHNlLCByZXNwYXduVGltZXI6IDAgfSxcbiAgICB7IGlkOiAnY3A0JywgeDogQ1ggLSAyODAsIHk6IDEzOTAsIGNvbGxlY3RlZDogZmFsc2UsIHJlc3Bhd25UaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdjcDUnLCB4OiBDWCArIDI5MCwgeTogMTc0MCwgY29sbGVjdGVkOiBmYWxzZSwgcmVzcGF3blRpbWVyOiAwIH0sXG4gICAgeyBpZDogJ2NwNicsIHg6IENYIC0gMjYwLCB5OiAyMDEwLCBjb2xsZWN0ZWQ6IGZhbHNlLCByZXNwYXduVGltZXI6IDAgfSxcbiAgICB7IGlkOiAnY3A3JywgeDogQ1ggKyAyMzAsIHk6IDI0NDAsIGNvbGxlY3RlZDogZmFsc2UsIHJlc3Bhd25UaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdjcDgnLCB4OiBDWCAtIDE1LCB5OiAyNzcwLCBjb2xsZWN0ZWQ6IGZhbHNlLCByZXNwYXduVGltZXI6IDAgfSxcbiAgICB7IGlkOiAnY3A5JywgeDogQ1ggLSAyNDAsIHk6IDMwNjAsIGNvbGxlY3RlZDogZmFsc2UsIHJlc3Bhd25UaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdjcDEwJywgeDogQ1ggKyAyMzUsIHk6IDMzMjAsIGNvbGxlY3RlZDogZmFsc2UsIHJlc3Bhd25UaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdjcDExJywgeDogQ1ggLSAzMCwgeTogMzYyMCwgY29sbGVjdGVkOiBmYWxzZSwgcmVzcGF3blRpbWVyOiAwIH0sXG4gICAgeyBpZDogJ2NwMTInLCB4OiBDWCArIDE4MCwgeTogMzk4MCwgY29sbGVjdGVkOiBmYWxzZSwgcmVzcGF3blRpbWVyOiAwIH0sXG4gICAgeyBpZDogJ2NwMTMnLCB4OiBDWCAtIDE2NSwgeTogNDIzMCwgY29sbGVjdGVkOiBmYWxzZSwgcmVzcGF3blRpbWVyOiAwIH0sXG4gICAgeyBpZDogJ2NwMTQnLCB4OiBDWCArIDExNSwgeTogNDQ3NSwgY29sbGVjdGVkOiBmYWxzZSwgcmVzcGF3blRpbWVyOiAwIH0sXG4gIF07XG5cbiAgcmV0dXJuIHtcbiAgICBzY2FuTm9kZXMsXG4gICAgYW5vbWFsaWVzLFxuICAgIG1hZ21hUG9ja2V0cyxcbiAgICB0ZWN0b25pY1BsYXRlcyxcbiAgICByb2NrQmFycmllcnMsXG4gICAgY29vbGFudFBvZHMsXG4gIH07XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2RlZXBfZWFydGgubXAzJyxcbiAgcHVsc2U6ICdhc3NldHMvYXVkaW8vc2Z4X3B1bHNlLndhdicsXG4gIHB1bHNlX2hlYXZ5OiAnYXNzZXRzL2F1ZGlvL3NmeF9wdWxzZV9oZWF2eS53YXYnLFxuICByZWZyYWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9yZWZyYWN0LndhdicsXG4gIHNoYWRvdzogJ2Fzc2V0cy9hdWRpby9zZnhfc2hhZG93LndhdicsXG4gIGNvb2xhbnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2Nvb2xhbnQud2F2JyxcbiAgc2hhdHRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfc2hhdHRlci53YXYnLFxuICBoZWF0X3dhcm46ICdhc3NldHMvYXVkaW8vc2Z4X2hlYXRfd2Fybi53YXYnLFxuICBkb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9kb2NrLndhdicsXG4gIHVwZ3JhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3VwZ3JhZGUud2F2JyxcbiAgZGFtYWdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9kYW1hZ2Uud2F2JyxcbiAgc2Nhbl9jb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfc2Nhbl9jb21wbGV0ZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjYyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzZWlzbWljX2NvcmVfcHJvYmVfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoVFJBQ0tTKTtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIGRlY29kZSBjYW4gZmFpbCBpbiBoZWFkbGVzcy9vZmZsaW5lIGNvbnRleHRzOyBmYWlsIGdyYWNlZnVsbHkuXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHBsYXlQdWxzZShoZWF2eTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoaGVhdnkgPyAncHVsc2VfaGVhdnknIDogJ3B1bHNlJywge1xuICAgICAgdm9sdW1lOiBoZWF2eSA/IDAuNzIgOiAwLjU2LFxuICAgICAgaml0dGVyOiAwLjA2LFxuICAgICAgbWluR2FwTXM6IDEyMCxcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlSZWZyYWN0KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3JlZnJhY3QnLCB7IHZvbHVtZTogMC41Miwgaml0dGVyOiAwLjEsIG1pbkdhcE1zOiAxODAgfSk7XG4gIH1cblxuICBwbGF5U2hhZG93Wm9uZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzaGFkb3cnLCB7IHZvbHVtZTogMC42MiwgbWluR2FwTXM6IDcwMCB9KTtcbiAgfVxuXG4gIHBsYXlDb29sYW50KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2Nvb2xhbnQnLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA1LCBtaW5HYXBNczogMTUwIH0pO1xuICB9XG5cbiAgcGxheVNoYXR0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc2hhdHRlcicsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiAxNDAgfSk7XG4gIH1cblxuICBwbGF5SGVhdFdhcm4oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnaGVhdF93YXJuJywgeyB2b2x1bWU6IDAuNDIsIG1pbkdhcE1zOiAxMTAwIH0pO1xuICB9XG5cbiAgcGxheURvY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZG9jaycsIHsgdm9sdW1lOiAwLjYsIG1pbkdhcE1zOiA0MDAgfSk7XG4gIH1cblxuICBwbGF5VXBncmFkZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd1cGdyYWRlJywgeyB2b2x1bWU6IDAuNjgsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5RGFtYWdlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2RhbWFnZScsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiAyNjAgfSk7XG4gIH1cblxuICBwbGF5U2NhbkNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NjYW5fY29tcGxldGUnLCB7IHZvbHVtZTogMC42Miwgaml0dGVyOiAwLjA1LCBtaW5HYXBNczogMTQwIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgVVBHUkFERVMgfSBmcm9tICcuLi9jb25maWcvbGF5ZXJzJztcbmltcG9ydCB7IEdhbWVTdGF0ZVNuYXBzaG90LCBVcGdyYWRlSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVSZWVsOiAoKSA9PiB2b2lkO1xuICBvbk9wZW5VcGdyYWRlczogKCkgPT4gdm9pZDtcbiAgb25DbG9zZVVwZ3JhZGVzOiAoKSA9PiB2b2lkO1xuICBvbkJ1eVVwZ3JhZGU6IChpZDogVXBncmFkZUlkKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uUmVkZXBsb3k6ICgpID0+IHZvaWQ7XG4gIG9uTmV3U3VydmV5OiAoKSA9PiB2b2lkO1xuICBvbktlZXBFeHBsb3Jpbmc6ICgpID0+IHZvaWQ7XG4gIG9uVG91Y2hQdWxzZVN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblRvdWNoUHVsc2VFbmQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBodWREZXB0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGVwdGgnKSE7XG4gIHByaXZhdGUgaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykhO1xuICBwcml2YXRlIGh1bGxGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1bGwtZmlsbCcpITtcbiAgcHJpdmF0ZSBodWxsTnVtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1bGwtbnVtJykhO1xuICBwcml2YXRlIGhlYXRGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlYXQtZmlsbCcpITtcbiAgcHJpdmF0ZSBoZWF0TnVtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlYXQtbnVtJykhO1xuICBwcml2YXRlIGh1ZERhdGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRhdGEnKSE7XG4gIHByaXZhdGUgaHVkTWFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tYXAnKSE7XG4gIHByaXZhdGUgYnRuVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVwZ3JhZGVzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGVtZXRyeS10b2FzdCcpITtcblxuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgbW9kYWxVcGdyYWRlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC11cGdyYWRlcycpITtcbiAgcHJpdmF0ZSBtb2RhbEdhbWVvdmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWdhbWVvdmVyJykhO1xuICBwcml2YXRlIG1vZGFsVmljdG9yeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC12aWN0b3J5JykhO1xuXG4gIHByaXZhdGUgdXBncmFkZUJhbmtWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1iYW5rLXZhbCcpITtcbiAgcHJpdmF0ZSB1cGdyYWRlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLWxpc3QnKSE7XG5cbiAgcHJpdmF0ZSBnb0RlcHRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWRlcHRoJykhO1xuICBwcml2YXRlIGdvTWFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLW1hcCcpITtcbiAgcHJpdmF0ZSBnb0RhdGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tZGF0YScpITtcblxuICBwcml2YXRlIHZpY0RlcHRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy1kZXB0aCcpITtcbiAgcHJpdmF0ZSB2aWNEYXRhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy1kYXRhJykhO1xuICBwcml2YXRlIHZpY05vZGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy1ub2RlcycpITtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RTY3JlZW4gPSAnJztcbiAgcHJpdmF0ZSBsYXN0VXBncmFkZXNPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEJhbmtlZEZvclVwZ3JhZGVzID0gLTE7XG4gIHByaXZhdGUgbGFzdFVwZ3JhZGVTaWduYXR1cmUgPSAnJztcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuXG4gICAgLy8gRGV0ZWN0IGNvYXJzZSBwb2ludGVyIC8gdG91Y2ggZGV2aWNlcyBmb3IgYWRhcHRpdmUgY29weSAmIHRvdWNoIGJ1dHRvbnNcbiAgICBjb25zdCBpc0NvYXJzZSA9XG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHxcbiAgICAgICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyB8fFxuICAgICAgbmF2aWdhdG9yLm1heFRvdWNoUG9pbnRzID4gMDtcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LmFkZCgnaXMtdG91Y2gnKTtcbiAgICAgIGNvbnN0IG1vdmVLZXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3RybC1tb3ZlLWtleScpO1xuICAgICAgY29uc3QgcHVsc2VLZXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3RybC1wdWxzZS1rZXknKTtcbiAgICAgIGNvbnN0IHJlZWxLZXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3RybC1yZWVsLWtleScpO1xuICAgICAgaWYgKG1vdmVLZXkpIG1vdmVLZXkudGV4dENvbnRlbnQgPSAnRFJBRyBTQ1JFRU4nO1xuICAgICAgaWYgKHB1bHNlS2V5KSBwdWxzZUtleS50ZXh0Q29udGVudCA9ICdQVUxTRSBCVVRUT04nO1xuICAgICAgaWYgKHJlZWxLZXkpIHJlZWxLZXkudGV4dENvbnRlbnQgPSAnUkVFTCBCVVRUT04nO1xuICAgIH1cblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuUmVlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlUmVlbCgpKTtcbiAgICB0aGlzLmJ0blVwZ3JhZGVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25PcGVuVXBncmFkZXMoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS11cGdyYWRlcycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQ2xvc2VVcGdyYWRlcygpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlZGVwbG95JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZWRlcGxveSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5ldy1zdXJ2ZXknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbk5ld1N1cnZleSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWtlZXAtZXhwbG9yaW5nJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25LZWVwRXhwbG9yaW5nKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC12aWN0b3J5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25OZXdTdXJ2ZXkoKSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlZExhYmVsKG11dGVkKTtcbiAgICB9KTtcblxuICAgIC8vIFRvdWNoIGNvbnRyb2xzXG4gICAgY29uc3QgdG91Y2hSZWVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvdWNoLXJlZWwnKSE7XG4gICAgY29uc3QgdG91Y2hQdWxzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3VjaC1wdWxzZScpITtcblxuICAgIHRvdWNoUmVlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVSZWVsKCk7XG4gICAgfSk7XG5cbiAgICB0b3VjaFB1bHNlLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0b3VjaFB1bHNlLmNsYXNzTGlzdC5hZGQoJ3ByZXNzZWQnKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG91Y2hQdWxzZVN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmRQdWxzZSA9IChlOiBFdmVudCkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGlmICh0b3VjaFB1bHNlLmNsYXNzTGlzdC5jb250YWlucygncHJlc3NlZCcpKSB7XG4gICAgICAgIHRvdWNoUHVsc2UuY2xhc3NMaXN0LnJlbW92ZSgncHJlc3NlZCcpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRvdWNoUHVsc2VFbmQoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRvdWNoUHVsc2UuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kUHVsc2UpO1xuICAgIHRvdWNoUHVsc2UuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZFB1bHNlKTtcbiAgICB0b3VjaFB1bHNlLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsIGVuZFB1bHNlKTtcbiAgfVxuXG4gIHNldE11dGVkTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU0ZYIE9uJztcbiAgfVxuXG4gIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIGNvbG9yID0gJyM5YmVlZmYnLCBkdXJhdGlvbk1zID0gMjYwMCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEVsLnN0eWxlLmNvbG9yID0gY29sb3I7XG4gICAgdGhpcy50b2FzdEVsLnN0eWxlLmJvcmRlckNvbG9yID0gY29sb3I7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgc3luYyhzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBUb2dnbGUgc2NyZWVuIG1vZGFscyBvbmx5IHdoZW4gc2NyZWVuIGNoYW5nZXNcbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSB0aGlzLmxhc3RTY3JlZW4pIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHN0YXRlLnNjcmVlbjtcbiAgICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgICAgdGhpcy5tb2RhbEdhbWVvdmVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG4gICAgICB0aGlzLm1vZGFsVmljdG9yeS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICd2aWN0b3J5Jyk7XG4gICAgICBjb25zdCBzaG93SHVkID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0h1ZCk7XG4gICAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0h1ZCk7XG5cbiAgICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5nb0RlcHRoLnRleHRDb250ZW50ID0gYCR7c3RhdGUubWF4RGVwdGhLbS50b0xvY2FsZVN0cmluZygpfSBrbWA7XG4gICAgICAgIHRoaXMuZ29NYXAudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5tYXBQZXJjZW50fSVgO1xuICAgICAgICB0aGlzLmdvRGF0YS50ZXh0Q29udGVudCA9IGAke3N0YXRlLmJhbmtlZERhdGF9YDtcbiAgICAgIH0gZWxzZSBpZiAoc3RhdGUuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy52aWNEZXB0aC50ZXh0Q29udGVudCA9IGAke3N0YXRlLm1heERlcHRoS20udG9Mb2NhbGVTdHJpbmcoKX0ga21gO1xuICAgICAgICB0aGlzLnZpY0RhdGEudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5iYW5rZWREYXRhICsgc3RhdGUuY2FycmllZERhdGF9YDtcbiAgICAgICAgdGhpcy52aWNOb2Rlcy50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNjYW5uZWRDb3VudH0vJHtzdGF0ZS50b3RhbFNjYW5Db3VudH1gO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzdGF0ZS51cGdyYWRlc09wZW4gIT09IHRoaXMubGFzdFVwZ3JhZGVzT3Blbikge1xuICAgICAgdGhpcy5sYXN0VXBncmFkZXNPcGVuID0gc3RhdGUudXBncmFkZXNPcGVuO1xuICAgICAgdGhpcy5tb2RhbFVwZ3JhZGVzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdGF0ZS51cGdyYWRlc09wZW4pO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5odWREZXB0aC50ZXh0Q29udGVudCA9IGAke3N0YXRlLmRlcHRoS20udG9Mb2NhbGVTdHJpbmcoKX0ga21gO1xuICAgIHRoaXMuaHVkTGF5ZXIudGV4dENvbnRlbnQgPSBzdGF0ZS5sYXllck5hbWU7XG5cbiAgICBjb25zdCBodWxsUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChzdGF0ZS5odWxsIC8gc3RhdGUubWF4SHVsbCkgKiAxMDApKSk7XG4gICAgY29uc3QgaGVhdFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgoc3RhdGUuaGVhdCAvIHN0YXRlLm1heEhlYXQpICogMTAwKSkpO1xuXG4gICAgdGhpcy5odWxsRmlsbC5zdHlsZS53aWR0aCA9IGAke2h1bGxQY3R9JWA7XG4gICAgdGhpcy5odWxsRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIGh1bGxQY3QgPCAzMFxuICAgICAgICA/ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjNiMzAsICNmZjdhNDUpJ1xuICAgICAgICA6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMyMWI4ZmYsICM2M2Y1ZmYpJztcbiAgICB0aGlzLmh1bGxOdW0udGV4dENvbnRlbnQgPSBgJHtodWxsUGN0fSVgO1xuXG4gICAgdGhpcy5oZWF0RmlsbC5zdHlsZS53aWR0aCA9IGAke2hlYXRQY3R9JWA7XG4gICAgdGhpcy5oZWF0TnVtLnRleHRDb250ZW50ID0gYCR7aGVhdFBjdH0lYDtcbiAgICB0aGlzLmhlYXROdW0uc3R5bGUuY29sb3IgPSBoZWF0UGN0ID49IDgwID8gJyNmZjU1NDUnIDogJyNlZWY3ZmYnO1xuXG4gICAgdGhpcy5odWREYXRhLnRleHRDb250ZW50ID1cbiAgICAgIHN0YXRlLmNhcnJpZWREYXRhID4gMFxuICAgICAgICA/IGAke3N0YXRlLmJhbmtlZERhdGF9ICgrJHtzdGF0ZS5jYXJyaWVkRGF0YX0pYFxuICAgICAgICA6IGAke3N0YXRlLmJhbmtlZERhdGF9YDtcbiAgICB0aGlzLmh1ZE1hcC50ZXh0Q29udGVudCA9IGAke3N0YXRlLm1hcFBlcmNlbnR9JWA7XG5cbiAgICB0aGlzLmJ0blVwZ3JhZGVzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdGF0ZS5kb2NrZWQpO1xuICAgIHRoaXMuYnRuUmVlbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtcmVlbCcsIHN0YXRlLnJlZWxpbmcpO1xuICAgIHRoaXMuYnRuUmVlbC50ZXh0Q29udGVudCA9IHN0YXRlLnJlZWxpbmcgPyAnUmVlbGluZy4uLicgOiAnUmVlbCBVcCc7XG5cbiAgICBpZiAoc3RhdGUudXBncmFkZXNPcGVuKSB7XG4gICAgICBjb25zdCBzaWcgPSBgJHtzdGF0ZS51cGdyYWRlcy5jb29saW5nfS0ke3N0YXRlLnVwZ3JhZGVzLnB1bHNlfS0ke3N0YXRlLnVwZ3JhZGVzLmh1bGx9LSR7c3RhdGUudXBncmFkZXMuZW5naW5lfWA7XG4gICAgICBpZiAoc3RhdGUuYmFua2VkRGF0YSAhPT0gdGhpcy5sYXN0QmFua2VkRm9yVXBncmFkZXMgfHwgc2lnICE9PSB0aGlzLmxhc3RVcGdyYWRlU2lnbmF0dXJlKSB7XG4gICAgICAgIHRoaXMubGFzdEJhbmtlZEZvclVwZ3JhZGVzID0gc3RhdGUuYmFua2VkRGF0YTtcbiAgICAgICAgdGhpcy5sYXN0VXBncmFkZVNpZ25hdHVyZSA9IHNpZztcbiAgICAgICAgdGhpcy5yZW5kZXJVcGdyYWRlQ2FyZHMoc3RhdGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVXBncmFkZUNhcmRzKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMudXBncmFkZUJhbmtWYWwudGV4dENvbnRlbnQgPSBgREFUQTogJHtzdGF0ZS5iYW5rZWREYXRhfWA7XG4gICAgdGhpcy51cGdyYWRlTGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgZGVmIG9mIFVQR1JBREVTKSB7XG4gICAgICBjb25zdCBsdmwgPSBzdGF0ZS51cGdyYWRlc1tkZWYuaWRdO1xuICAgICAgY29uc3QgbWF4ZWQgPSBsdmwgPj0gZGVmLm1heExldmVsO1xuICAgICAgY29uc3QgY29zdCA9IG1heGVkID8gMCA6IGRlZi5jb3N0c1tsdmxdO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gIW1heGVkICYmIHN0YXRlLmJhbmtlZERhdGEgPj0gY29zdDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1pdGVtJztcblxuICAgICAgY29uc3QgcGlwc0h0bWwgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBkZWYubWF4TGV2ZWwgfSwgKF8sIGkpID0+XG4gICAgICAgIGA8ZGl2IGNsYXNzPVwicGlwICR7aSA8IGx2bCA/ICdmaWxsZWQnIDogJyd9XCI+PC9kaXY+YFxuICAgICAgKS5qb2luKCcnKTtcblxuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtbmFtZVwiPiR7ZGVmLm5hbWV9IDxzcGFuIHN0eWxlPVwiY29sb3I6I2ZmZDQ0Nztmb250LXNpemU6MTJweDtcIj5MVkwgJHtsdmx9LyR7ZGVmLm1heExldmVsfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1kZXNjXCI+JHtkZWYuZGVzY308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLXBpcHNcIj4ke3BpcHNIdG1sfTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICd1cGdyYWRlLWJ1eSc7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gbWF4ZWQgPyAnTUFYRUQgT1VUJyA6IGBVUEdSQURFIFx1MDBCNyAke2Nvc3R9IERBVEFgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25CdXlVcGdyYWRlKGRlZi5pZCkpO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChidG4pO1xuXG4gICAgICB0aGlzLnVwZ3JhZGVMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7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TUFDekcsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxvQkFBb0IsTUFBTSxZQUFZLE9BQU8sV0FBVyxHQUFHO0FBQUEsTUFDekcsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLFFBQVEsSUFBSSxvQkFBb0IsTUFBTSxZQUFZLE9BQU8sV0FBVyxJQUFJO0FBQUEsTUFDekcsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxvQkFBb0IsTUFBTSxZQUFZLE9BQU8sV0FBVyxJQUFJO0FBQUEsTUFDMUcsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLFFBQVEsSUFBSSxvQkFBb0IsTUFBTSxZQUFZLE9BQU8sV0FBVyxJQUFJO0FBQUEsTUFDekcsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLFFBQVEsSUFBSSxvQkFBb0IsTUFBTSxZQUFZLE9BQU8sV0FBVyxJQUFJO0FBQUEsSUFDM0c7QUFFQSxVQUFNLGVBQW1DO0FBQUEsTUFDdkMsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxLQUFLLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdEUsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdkUsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdkUsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxFQUFJO0FBQUEsTUFDdkUsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdEUsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdkUsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdkUsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdkUsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdkUsRUFBRSxJQUFJLE9BQU8sR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDeEUsRUFBRSxJQUFJLE9BQU8sR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDdkUsRUFBRSxJQUFJLE9BQU8sR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLFFBQVEsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQUEsSUFDekU7QUFFQSxVQUFNLGlCQUF1QztBQUFBLE1BQzNDLEVBQUUsSUFBSSxPQUFPLEdBQUcsS0FBSyxHQUFHLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxPQUFPLEtBQUssUUFBUSxJQUFJLE9BQU8sSUFBSSxLQUFLLEdBQUcsT0FBTyxRQUFTO0FBQUEsTUFDN0gsRUFBRSxJQUFJLE9BQU8sR0FBRyxLQUFLLEdBQUcsS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLE9BQU8sS0FBSyxRQUFRLElBQUksT0FBTyxJQUFJLEtBQUssSUFBSSxPQUFPLFFBQVM7QUFBQSxNQUM5SCxFQUFFLElBQUksT0FBTyxHQUFHLE1BQU0sR0FBRyxLQUFLLEtBQUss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
