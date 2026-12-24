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

  // ../tmp/pf-build-phaser-shim-AOnq8R/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-AOnq8R/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var TARGET_DAYS = 365;
  var SECONDS_PER_DAY_1X = 3;
  var GAUGE_BOUNDS = {
    o2: { safeMin: 40, safeMax: 65, warnMin: 25, warnMax: 80 },
    co2: { safeMin: 32, safeMax: 58, warnMin: 18, warnMax: 74 },
    n2: { safeMin: 35, safeMax: 65, warnMin: 20, warnMax: 80 }
  };
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function classifyZone(value, bounds) {
    if (value >= bounds.safeMin && value <= bounds.safeMax) return "ok";
    if (value >= bounds.warnMin && value <= bounds.warnMax) return "warn";
    return "crit";
  }
  function getSeason(day) {
    const d = (day - 1) % 365;
    if (d < 91) return "Spring";
    if (d < 182) return "Summer";
    if (d < 273) return "Autumn";
    return "Winter";
  }
  var BiosphereSim = class extends eventemitter3_default {
    state;
    nextLeakDay = 18;
    leakIdSeq = 1;
    critTimerDays = 0;
    hadImbalance = { o2: false, co2: false, n2: false };
    rngSeed = 1337;
    constructor() {
      super();
      this.state = this.createInitialState("title");
    }
    rand() {
      this.rngSeed = this.rngSeed * 1664525 + 1013904223 >>> 0;
      return this.rngSeed / 4294967295;
    }
    createInitialState(screen) {
      return {
        screen,
        day: 1,
        dayProgress: 0.22,
        season: "Spring",
        speed: 1,
        o2: 52,
        co2: 46,
        n2: 50,
        producers: 52,
        algae: 22,
        microbes: 50,
        moisture: 55,
        detritus: 44,
        grazers: 3,
        grazeBoostDays: 0,
        controls: {
          light: 50,
          condensation: 50,
          grazePace: 1
        },
        fracture: null,
        daylight: 0.72,
        plantHealth: 0.92,
        condensationRate: 0.5,
        zones: {
          o2: "ok",
          co2: "ok",
          n2: "ok"
        },
        leaksPatched: 0,
        stabilisations: 0,
        collapse: null
      };
    }
    start() {
      this.reset("playing");
    }
    reset(screen = "playing") {
      this.rngSeed = 1337 + Math.floor(Math.random() * 1e4);
      this.nextLeakDay = 16 + Math.floor(this.rand() * 8);
      this.critTimerDays = 0;
      this.hadImbalance = { o2: false, co2: false, n2: false };
      this.state = this.createInitialState(screen);
      this.emit("state-changed", this.state);
    }
    setSpeed(speed) {
      this.state.speed = speed;
      this.emit("state-changed", this.state);
    }
    setControl(key, value) {
      if (key === "light" || key === "condensation") {
        this.state.controls[key] = clamp(Math.round(value), 0, 100);
      } else if (key === "grazePace") {
        this.state.controls.grazePace = clamp(value, 0.4, 1.8);
      }
      this.emit("state-changed", this.state);
    }
    nudgeGrazers() {
      if (this.state.screen !== "playing") return;
      this.state.grazeBoostDays = Math.min(3.5, this.state.grazeBoostDays + 2.2);
      const trimmed = Math.min(4.5, Math.max(0, this.state.producers - 15) * 0.08 + 1.5);
      this.state.producers = clamp(this.state.producers - trimmed, 5, 100);
      this.state.algae = clamp(this.state.algae - Math.min(6, this.state.algae * 0.22), 2, 100);
      this.state.co2 = clamp(this.state.co2 + 1.6, 0, 100);
      this.state.detritus = clamp(this.state.detritus + 2.4, 0, 100);
      this.emit("grazers-nudged");
      this.emit("state-changed", this.state);
    }
    patchLeak() {
      if (!this.state.fracture || this.state.screen !== "playing") return false;
      this.state.fracture = null;
      this.state.leaksPatched += 1;
      this.nextLeakDay = this.state.day + 28 + Math.floor(this.rand() * 17);
      this.emit("leak-patched");
      this.emit("state-changed", this.state);
      return true;
    }
    spawnFracture() {
      if (this.state.fracture) return;
      const side = this.rand() < 0.5 ? -1 : 1;
      const angle = side * (0.42 + this.rand() * 0.48);
      this.state.fracture = {
        id: this.leakIdSeq++,
        angle,
        severity: 0.75 + this.rand() * 0.25,
        ageDays: 0
      };
      this.emit("leak-spawned");
      this.emit("state-changed", this.state);
    }
    /** Advance simulation by real seconds (respecting speed multiplier unless ignoreSpeed is true) */
    step(realSeconds, ignoreSpeed = false) {
      const s = this.state;
      if (s.screen === "title") {
        s.dayProgress = (s.dayProgress + realSeconds * 0.03) % 1;
        s.daylight = 0.6 + 0.25 * Math.sin(s.dayProgress * Math.PI * 2);
        return;
      }
      if (s.screen !== "playing") return;
      const mult = ignoreSpeed ? 1 : s.speed;
      if (mult <= 0 || realSeconds <= 0) return;
      const totalSimDays = realSeconds * mult / SECONDS_PER_DAY_1X;
      const maxStep = 0.08;
      let remaining = totalSimDays;
      while (remaining > 1e-6 && s.screen === "playing") {
        const dt = Math.min(remaining, maxStep);
        this.stepSimDays(dt);
        remaining -= dt;
      }
      this.emit("state-changed", s);
    }
    stepSimDays(dt) {
      const s = this.state;
      const prevZones = { ...s.zones };
      s.dayProgress += dt;
      while (s.dayProgress >= 1) {
        s.dayProgress -= 1;
        s.day += 1;
        s.season = getSeason(s.day);
        if (s.day >= TARGET_DAYS) {
          s.day = TARGET_DAYS;
          s.screen = "victory";
          this.emit("victory");
          return;
        }
      }
      const yearPhase = (s.day + s.dayProgress - 1) / 365 * Math.PI * 2;
      const seasonalSun = 1 + 0.22 * Math.sin(yearPhase - 0.35);
      const diurnal = Math.max(0, Math.sin(s.dayProgress * Math.PI * 1.42));
      const lampSetting = s.controls.light / 50;
      const effectiveLight = clamp(
        (0.28 + 0.72 * diurnal) * seasonalSun * (0.35 + 0.78 * lampSetting),
        0.08,
        2.1
      );
      s.daylight = clamp(effectiveLight * 0.68, 0.12, 1);
      const condSetting = s.controls.condensation / 50;
      const evaporation = (0.65 + 0.55 * effectiveLight) * 7.5;
      const condensationReturn = (0.35 + 0.85 * condSetting) * 7.5;
      s.moisture = clamp(s.moisture + (condensationReturn - evaporation) * dt * 0.75, 4, 98);
      s.condensationRate = clamp(0.18 + condSetting * 0.42 + s.moisture / 100 * 0.25, 0.1, 1);
      const hydrationFactor = s.moisture < 35 ? clamp(s.moisture / 35, 0.15, 1) : s.moisture > 78 ? clamp(1 - (s.moisture - 78) / 45, 0.45, 1) : 1;
      const co2Factor = clamp(s.co2 / 44, 0.12, 1.55);
      const n2Factor = clamp(s.n2 / 48, 0.15, 1.55);
      const producerMass = (s.producers + s.algae * 0.42) / 60;
      const photosynthesis = 7.4 * effectiveLight * hydrationFactor * co2Factor * n2Factor * producerMass;
      if (s.grazeBoostDays > 0) {
        s.grazeBoostDays = Math.max(0, s.grazeBoostDays - dt);
      }
      const boostMult = s.grazeBoostDays > 0 ? 1.85 : 1;
      const grazeActivity = s.controls.grazePace * boostMult;
      const foodAvail = clamp((s.producers + s.algae * 0.6) / 52, 0.25, 1.6);
      const snailRespiration = 4.4 * grazeActivity * clamp(s.o2 / 48, 0.2, 1.35);
      const grazingEat = 5.4 * grazeActivity * foodAvail;
      const microbeEnv = s.moisture < 28 ? clamp(s.moisture / 28, 0.2, 1) : s.moisture > 80 ? clamp(1 - (s.moisture - 80) / 30, 0.25, 1) : 1;
      const decompRate = 4.8 * (s.microbes / 50) * microbeEnv * clamp(s.detritus / 42, 0.2, 1.6);
      if (!s.fracture && s.day >= this.nextLeakDay) {
        this.spawnFracture();
      }
      let leakO2Drain = 0;
      if (s.fracture) {
        s.fracture.ageDays += dt;
        leakO2Drain = 6.8 * s.fracture.severity;
      }
      const dO2 = (photosynthesis * 1.02 - snailRespiration * 0.96 - decompRate * 0.56 - leakO2Drain) * dt;
      const dCO2 = (snailRespiration * 0.94 + decompRate * 0.64 - photosynthesis * 0.98) * dt;
      const dN2 = (decompRate * 1.12 - photosynthesis * 0.72) * dt;
      const senescence = 0.018 * s.producers + (1 - hydrationFactor) * 3.8;
      const dProducers = (photosynthesis * 0.86 - grazingEat * 0.78 - senescence) * dt;
      const algaeBloomDrive = Math.max(0, (s.n2 - 54) / 26) * effectiveLight * 5.2 + Math.max(0, (s.moisture - 72) / 25) * 2.4;
      const algaeTrim = grazingEat * 0.55 + 1.1;
      const dAlgae = (algaeBloomDrive - algaeTrim) * dt;
      const dDetritus = (grazingEat * 0.58 + senescence * 0.85 - decompRate * 0.96) * dt;
      const targetMicrobes = clamp(32 + s.detritus * 0.45 * microbeEnv, 14, 92);
      const dMicrobes = (targetMicrobes - s.microbes) * 0.35 * dt;
      s.o2 = clamp(s.o2 + dO2, 0, 100);
      s.co2 = clamp(s.co2 + dCO2, 0, 100);
      s.n2 = clamp(s.n2 + dN2, 0, 100);
      s.producers = clamp(s.producers + dProducers, 0, 100);
      s.algae = clamp(s.algae + dAlgae, 2, 100);
      s.detritus = clamp(s.detritus + dDetritus, 5, 100);
      s.microbes = clamp(s.microbes + dMicrobes, 8, 100);
      const healthTarget = clamp(
        hydrationFactor * (s.co2 < 15 ? 0.45 : 1) * (s.n2 < 18 ? 0.55 : 1) * (s.producers > 85 ? 0.78 : 1),
        0.15,
        1
      );
      s.plantHealth += (healthTarget - s.plantHealth) * Math.min(1, dt * 1.4);
      s.grazers = s.controls.grazePace > 1.3 ? 4 : s.controls.grazePace < 0.75 ? 2 : 3;
      const metrics = ["o2", "co2", "n2"];
      for (const m of metrics) {
        const nextZone = classifyZone(s[m], GAUGE_BOUNDS[m]);
        s.zones[m] = nextZone;
        if (nextZone === "warn" || nextZone === "crit") {
          this.hadImbalance[m] = true;
          if (prevZones[m] !== "crit" && nextZone === "crit") {
            this.emit("warning-entered", m);
          }
        } else if (nextZone === "ok" && this.hadImbalance[m]) {
          this.hadImbalance[m] = false;
          s.stabilisations += 1;
          this.emit("equilibrium-restored", m);
        }
      }
      const collapse = this.checkCollapse(dt);
      if (collapse) {
        s.collapse = collapse;
        s.screen = "gameover";
        this.emit("game-over", collapse);
      }
    }
    checkCollapse(dt) {
      const s = this.state;
      if (s.o2 <= 8) {
        return {
          title: "Oxygen Crash (Hypoxia)",
          reason: "O\u2082 fell to lethal levels.",
          detail: "Without enough oxygen, the snails and aerobic soil microbes suffocated. Patch glass leaks quickly and raise the sunlamp to boost photosynthesis."
        };
      }
      if (s.o2 >= 94) {
        return {
          title: "Hyperoxic Burnout",
          reason: "O\u2082 built up to extreme levels.",
          detail: "Unchecked photosynthesis flooded the sealed dome with oxygen while starving carbon. Lower the sunlamp and nudge grazers to restore balance."
        };
      }
      if (s.co2 >= 88) {
        return {
          title: "Toxic CO\u2082 Spike",
          reason: "CO\u2082 climbed to suffocating acidity.",
          detail: "Respiration outpaced photosynthesis, turning the sealed air acidic. Increase sunlamp light and calm grazing so plants can draw down CO\u2082."
        };
      }
      if (s.co2 <= 6) {
        return {
          title: "Carbon Starvation",
          reason: "CO\u2082 was completely depleted.",
          detail: "Overgrown plants consumed every trace of carbon dioxide, halting photosynthesis. Nudge snail grazers and dim the sunlamp when CO\u2082 dips."
        };
      }
      if (s.n2 <= 7) {
        return {
          title: "Nitrogen Famine",
          reason: "Usable nitrogen ran dry.",
          detail: "Plants depleted soil nutrients faster than microbes could recycle waste. Keep moisture balanced and nudge grazers to feed the soil loop."
        };
      }
      if (s.n2 >= 92) {
        return {
          title: "Nitrogen / Algae Toxicity",
          reason: "Excess nitrogen triggered a toxic bloom.",
          detail: "Runaway nutrients fueled a choking pond algae bloom that poisoned the dome. Nudge grazers to clear algae and moderate condensation."
        };
      }
      if (s.producers <= 6) {
        return {
          title: "Flora Extinction",
          reason: "All plants withered inside the dome.",
          detail: "Without producers to capture sunlight, the closed biosphere could no longer renew oxygen. Keep moisture steady and avoid over-grazing."
        };
      }
      const critCount = (s.zones.o2 === "crit" ? 1 : 0) + (s.zones.co2 === "crit" ? 1 : 0) + (s.zones.n2 === "crit" ? 1 : 0);
      if (critCount >= 2) {
        this.critTimerDays += dt;
        if (this.critTimerDays >= 6.5) {
          return {
            title: "Cascading Loop Collapse",
            reason: "Multiple gas & nutrient loops failed together.",
            detail: "In a sealed biosphere, one runaway imbalance quickly cascades into the others. Watch the ring gauges and adjust light, condensation, and grazing early."
          };
        }
      } else {
        this.critTimerDays = Math.max(0, this.critTimerDays - dt * 0.5);
      }
      return null;
    }
  };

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
  var AudioController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "biosphere_bottle_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/ambient_bgm.mp3",
        click: "assets/audio/sfx_click.wav",
        patch: "assets/audio/sfx_patch.wav",
        graze: "assets/audio/sfx_graze.wav",
        equilibrium: "assets/audio/sfx_equilibrium.wav",
        warning: "assets/audio/sfx_warning.wav",
        leak: "assets/audio/sfx_leak.wav",
        victory: "assets/audio/sfx_victory.wav",
        collapse: "assets/audio/sfx_collapse.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key, opts) {
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.72,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/TerrariumScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var TerrariumScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    // Layout geometry
    cx = 640;
    cy = 380;
    domeR = 220;
    // Static / layered display objects
    bgImage;
    skyGlowGfx;
    lampGfx;
    backGlassGfx;
    substrateGfx;
    waterGfx;
    microbesGfx;
    floraGfx;
    frontGlassGfx;
    dropletsGfx;
    particlesGfx;
    fractureGfx;
    corkSprite;
    mossRockSprite;
    fernSprites = [];
    snails = [];
    // Interactive hit zone for micro-fracture patching
    fractureHitZone;
    // Dynamic simulation VFX pools
    droplets = [];
    microbes = [];
    particles = [];
    animTime = 0;
    patchFlashTimer = 0;
    lastPatchPos = { x: 0, y: 0 };
    // Bound listeners for clean shutdown
    onResizeBound;
    onGrazersNudgedBound;
    onLeakPatchedBound;
    constructor() {
      super({ key: "TerrariumScene" });
    }
    bindSystems(sim, audio) {
      this.sim = sim;
      this.audio = audio;
    }
    preload() {
      this.load.image("conservatory_bg", "assets/backgrounds/conservatory_bg.png");
      this.load.image("snail", "assets/sprites/snail.png");
      this.load.image("fern", "assets/sprites/fern.png");
      this.load.image("moss_rock", "assets/sprites/moss_rock.png");
      this.load.image("cork_seal", "assets/sprites/cork_seal.png");
    }
    create() {
      this.animTime = 0;
      this.patchFlashTimer = 0;
      this.particles = [];
      this.droplets = [];
      this.microbes = [];
      this.fernSprites = [];
      this.snails = [];
      this.bgImage = this.add.image(0, 0, "conservatory_bg").setDepth(0);
      this.skyGlowGfx = this.add.graphics().setDepth(2);
      this.lampGfx = this.add.graphics().setDepth(3);
      this.backGlassGfx = this.add.graphics().setDepth(5);
      this.substrateGfx = this.add.graphics().setDepth(8);
      this.waterGfx = this.add.graphics().setDepth(9);
      this.microbesGfx = this.add.graphics().setDepth(10);
      this.floraGfx = this.add.graphics().setDepth(11);
      this.mossRockSprite = this.add.image(0, 0, "moss_rock").setOrigin(0.5, 0.85).setDepth(12);
      for (let i = 0; i < 3; i++) {
        const f = this.add.image(0, 0, "fern").setOrigin(0.5, 0.92).setDepth(13 + i * 0.1);
        if (i === 1) f.setFlipX(true);
        this.fernSprites.push(f);
      }
      const initialXs = [-0.48, -0.14, 0.16, -0.32];
      for (let i = 0; i < 4; i++) {
        const sp = this.add.image(0, 0, "snail").setOrigin(0.5, 0.88).setDepth(16 + i * 0.1);
        sp.setInteractive({ useHandCursor: true });
        sp.on("pointerdown", () => {
          if (this.sim?.state.screen === "playing") {
            this.audio?.unlockAndStartBgm();
            this.sim.nudgeGrazers();
          }
        });
        this.snails.push({
          sprite: sp,
          nx: initialXs[i],
          dir: i % 2 === 0 ? 1 : -1,
          speed: 0.045 + i * 8e-3,
          bobPhase: i * 1.7,
          munchTimer: 0
        });
      }
      this.corkSprite = this.add.image(0, 0, "cork_seal").setOrigin(0.5, 0.65).setDepth(18);
      this.dropletsGfx = this.add.graphics().setDepth(20);
      this.frontGlassGfx = this.add.graphics().setDepth(22);
      this.particlesGfx = this.add.graphics().setDepth(24);
      this.fractureGfx = this.add.graphics().setDepth(26);
      this.fractureHitZone = this.add.zone(0, 0, 74, 74).setDepth(30).setInteractive({ useHandCursor: true });
      this.fractureHitZone.on("pointerdown", () => {
        if (this.sim?.state.fracture && this.sim.state.screen === "playing") {
          this.audio?.unlockAndStartBgm();
          this.lastPatchPos = { x: this.fractureHitZone.x, y: this.fractureHitZone.y };
          if (this.sim.patchLeak()) {
            this.spawnPatchBurst(this.lastPatchPos.x, this.lastPatchPos.y);
          }
        }
      });
      for (let i = 0; i < 28; i++) {
        this.microbes.push({
          nx: -0.74 + i * 37 % 100 / 100 * 0.94,
          ny: 0.12 + i * 53 % 100 / 100 * 0.56,
          phase: i * 0.63,
          size: 2.2 + i % 3 * 1.1
        });
      }
      for (let i = 0; i < 16; i++) {
        this.droplets.push({
          angle: -1.08 + i / 15 * 2.16,
          yOffset: i % 4 * 6,
          vy: 0,
          radius: 2 + i % 3 * 0.9,
          sliding: false,
          alpha: 0.55
        });
      }
      this.onGrazersNudgedBound = () => {
        for (const sn of this.snails) {
          sn.munchTimer = 1.6;
          if (sn.sprite.visible) {
            this.spawnMunchParticles(sn.sprite.x, sn.sprite.y - 16);
          }
        }
      };
      this.onLeakPatchedBound = () => {
        this.patchFlashTimer = 0.7;
      };
      if (this.sim) {
        this.sim.on("grazers-nudged", this.onGrazersNudgedBound);
        this.sim.on("leak-patched", this.onLeakPatchedBound);
      }
      this.layoutScene();
      this.onResizeBound = () => this.layoutScene();
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.sim && this.onGrazersNudgedBound) {
          this.sim.off("grazers-nudged", this.onGrazersNudgedBound);
        }
        if (this.sim && this.onLeakPatchedBound) {
          this.sim.off("leak-patched", this.onLeakPatchedBound);
        }
      });
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const sideAllowance = w < 720 ? 350 : w < 960 ? 420 : 490;
      const availW = Math.max(180, w - sideAllowance);
      const availH = Math.max(200, h - 135);
      this.domeR = Math.min(availW * 0.48, availH * 0.44, 245);
      this.cx = w * 0.5;
      this.cy = h * 0.56;
      const neckY = this.cy - this.domeR * 1.03;
      const corkScale = this.domeR * 0.42 / 252;
      this.corkSprite.setPosition(this.cx, neckY).setScale(corkScale);
      const soilY = this.getSoilY(0.02);
      const rockScale = this.domeR * 0.34 / 248;
      this.mossRockSprite.setPosition(this.cx + this.domeR * 0.02, soilY + this.domeR * 0.05).setScale(rockScale).setDepth(14.5);
    }
    getSoilY(nx) {
      const base = this.cy + this.domeR * 0.26;
      const hill = Math.sin((nx + 0.8) * 2.4) * this.domeR * 0.06;
      const pondDip = nx > 0.14 ? Math.min(1, (nx - 0.14) / 0.35) * this.domeR * 0.18 : 0;
      return base - hill + pondDip;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.animTime += dt;
      if (this.sim) {
        this.sim.step(dt);
      }
      const s = this.sim?.state;
      if (!s) return;
      this.updateSnails(dt, s.grazers, s.grazeBoostDays > 0);
      this.updateDroplets(dt, s.condensationRate, s.moisture);
      this.updateParticles(dt, s.o2, s.fracture !== null);
      if (this.patchFlashTimer > 0) {
        this.patchFlashTimer = Math.max(0, this.patchFlashTimer - dt);
      }
      this.drawSkyAndLamp(s.daylight, s.controls.light / 100, s.dayProgress);
      this.drawDomeBack(s.daylight, s.co2, s.moisture);
      this.drawSubstrateAndPond(s.algae, s.moisture);
      this.drawMicrobes(s.microbes);
      this.drawFlora(s.producers, s.plantHealth, s.daylight);
      this.drawDroplets();
      this.drawDomeFront(s.moisture);
      this.drawParticles();
      this.drawFracture(s.fracture);
    }
    updateSnails(dt, activeCount, boosted) {
      const snailScale = this.domeR * 0.18 / 246;
      const speedMult = boosted ? 2.4 : 1;
      for (let i = 0; i < this.snails.length; i++) {
        const sn = this.snails[i];
        const visible = i < activeCount;
        sn.sprite.setVisible(visible);
        if (!visible) continue;
        if (sn.munchTimer > 0) sn.munchTimer = Math.max(0, sn.munchTimer - dt);
        sn.nx += sn.dir * sn.speed * speedMult * dt;
        if (sn.nx > 0.16) {
          sn.nx = 0.16;
          sn.dir = -1;
        } else if (sn.nx < -0.66) {
          sn.nx = -0.66;
          sn.dir = 1;
        }
        const x = this.cx + sn.nx * this.domeR;
        const y = this.getSoilY(sn.nx) + 4;
        const munchHop = sn.munchTimer > 0 ? Math.abs(Math.sin(this.animTime * 14 + sn.bobPhase)) * 4 : 0;
        const squish = 1 + Math.sin(this.animTime * (boosted ? 9 : 3.5) + sn.bobPhase) * 0.04;
        sn.sprite.setPosition(x, y - munchHop);
        sn.sprite.setScale(snailScale * squish, snailScale / squish);
        sn.sprite.setFlipX(sn.dir < 0);
      }
    }
    updateDroplets(dt, condensationRate, moisture) {
      const targetCount = Math.floor(8 + condensationRate * 18);
      while (this.droplets.length < targetCount) {
        this.droplets.push({
          angle: -1.15 + Math.random() * 2.3,
          yOffset: 0,
          vy: 0,
          radius: 1.8 + Math.random() * 1.4,
          sliding: false,
          alpha: 0.2
        });
      }
      for (let i = 0; i < this.droplets.length; i++) {
        const d = this.droplets[i];
        if (!d.sliding) {
          d.alpha = Math.min(0.75, d.alpha + dt * (0.3 + condensationRate * 0.5));
          d.radius += dt * (0.25 + condensationRate * 0.65);
          if (d.radius > 3.6 + (moisture > 65 ? 0 : 0.7)) {
            d.sliding = true;
            d.vy = 14 + Math.random() * 18;
          }
        } else {
          d.vy += 45 * dt;
          d.yOffset += d.vy * dt;
          const maxDrop = this.domeR * 0.72;
          if (d.yOffset > maxDrop) {
            d.angle = -1.12 + Math.random() * 2.24;
            d.yOffset = 0;
            d.vy = 0;
            d.radius = 1.6 + Math.random() * 1;
            d.sliding = false;
            d.alpha = 0.15;
          }
        }
      }
    }
    updateParticles(dt, o2, hasLeak) {
      if (this.particles.length < 36 && Math.random() < dt * (2.5 + o2 / 100 * 5)) {
        const fromPond = Math.random() < 0.45;
        const nx = fromPond ? 0.25 + Math.random() * 0.45 : -0.62 + Math.random() * 0.75;
        const sx = this.cx + nx * this.domeR;
        const sy = this.getSoilY(nx) - 6;
        this.particles.push({
          x: sx,
          y: sy,
          vx: (Math.random() - 0.5) * 10,
          vy: -16 - Math.random() * 16,
          life: 0,
          maxLife: 1.6 + Math.random() * 1.2,
          color: fromPond ? 13169919 : 14286820,
          radius: 2 + Math.random() * 1.6
        });
      }
      const frac = this.sim?.state.fracture;
      if (hasLeak && frac && Math.random() < dt * 26) {
        const pos = this.getFractureWorldPos(frac.angle);
        const outDirX = Math.sin(frac.angle);
        const outDirY = -Math.cos(frac.angle);
        this.particles.push({
          x: pos.x + (Math.random() - 0.5) * 6,
          y: pos.y + (Math.random() - 0.5) * 6,
          vx: outDirX * (55 + Math.random() * 45) + (Math.random() - 0.5) * 20,
          vy: outDirY * (55 + Math.random() * 45) - 10,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.35,
          color: 11465471,
          radius: 2.4 + Math.random() * 2
        });
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    spawnMunchParticles(x, y) {
      for (let i = 0; i < 6; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 42,
          vy: -25 - Math.random() * 35,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.3,
          color: i % 2 === 0 ? 8118408 : 16770180,
          radius: 2.8
        });
      }
    }
    spawnPatchBurst(x, y) {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        const spd = 45 + Math.random() * 55;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.25,
          color: i % 2 === 0 ? 6482070 : 16774064,
          radius: 3.4
        });
      }
    }
    drawSkyAndLamp(daylight, lampNorm, dayProgress) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.skyGlowGfx.clear();
      const nightAlpha = import_phaser.default.Math.Clamp((0.65 - daylight) * 0.52, 0, 0.34);
      if (nightAlpha > 0.01) {
        this.skyGlowGfx.fillStyle(1779784, nightAlpha);
        this.skyGlowGfx.fillRect(0, 0, w, h);
      }
      this.lampGfx.clear();
      const lampAlpha = 0.06 + lampNorm * 0.22 * (0.55 + daylight * 0.45);
      const topY = Math.max(0, this.cy - this.domeR * 1.65);
      this.lampGfx.fillStyle(16770971, lampAlpha);
      this.lampGfx.beginPath();
      this.lampGfx.moveTo(this.cx - this.domeR * 0.28, topY);
      this.lampGfx.lineTo(this.cx + this.domeR * 0.28, topY);
      this.lampGfx.lineTo(this.cx + this.domeR * 1.12, this.cy + this.domeR * 0.45);
      this.lampGfx.lineTo(this.cx - this.domeR * 1.12, this.cy + this.domeR * 0.45);
      this.lampGfx.closePath();
      this.lampGfx.fillPath();
      const orbitAngle = -Math.PI * 0.85 + dayProgress * Math.PI * 0.7;
      const ox = this.cx + Math.cos(orbitAngle) * this.domeR * 1.24;
      const oy = this.cy + Math.sin(orbitAngle) * this.domeR * 1.12;
      const isDay = dayProgress < 0.65;
      this.lampGfx.fillStyle(isDay ? 16766826 : 13359359, 0.72);
      this.lampGfx.fillCircle(ox, oy, isDay ? 12 : 9);
    }
    drawDomeBack(daylight, co2, moisture) {
      const g = this.backGlassGfx;
      g.clear();
      const r = this.domeR;
      g.fillStyle(3811868, 0.26);
      g.fillEllipse(this.cx, this.cy + r * 0.82, r * 2.08, r * 0.26);
      g.fillStyle(8148019, 1);
      g.fillRoundedRect(this.cx - r * 0.98, this.cy + r * 0.64, r * 1.96, r * 0.2, 14);
      g.fillStyle(10120003, 1);
      g.fillRoundedRect(this.cx - r * 0.94, this.cy + r * 0.64, r * 1.88, r * 0.08, 10);
      g.lineStyle(3, 4533530, 0.9);
      g.strokeRoundedRect(this.cx - r * 0.98, this.cy + r * 0.64, r * 1.96, r * 0.2, 14);
      const airColor = co2 > 70 ? 14275256 : daylight > 0.45 ? 15923956 : 12571878;
      const airAlpha = 0.34 + moisture / 100 * 0.14;
      g.fillStyle(airColor, airAlpha);
      this.traceDomePath(g, r);
      g.fillPath();
    }
    traceDomePath(g, r) {
      const baseY = this.cy + r * 0.64;
      const neckHalfW = r * 0.22;
      const neckTopY = this.cy - r * 0.98;
      g.beginPath();
      g.moveTo(this.cx - r * 0.92, baseY);
      g.lineTo(this.cx - r * 0.92, this.cy + r * 0.02);
      g.arc(this.cx, this.cy + r * 0.02, r * 0.92, Math.PI, Math.PI * 1.42, false);
      g.lineTo(this.cx - neckHalfW, neckTopY);
      g.lineTo(this.cx + neckHalfW, neckTopY);
      g.arc(this.cx, this.cy + r * 0.02, r * 0.92, Math.PI * 1.58, Math.PI * 2, false);
      g.lineTo(this.cx + r * 0.92, baseY);
      g.closePath();
    }
    drawSubstrateAndPond(algae, moisture) {
      const g = this.substrateGfx;
      g.clear();
      const r = this.domeR;
      const leftX = this.cx - r * 0.9;
      const rightX = this.cx + r * 0.9;
      const baseY = this.cy + r * 0.63;
      g.fillStyle(11049866, 1);
      g.fillRoundedRect(leftX, baseY - r * 0.14, r * 1.8, r * 0.14, { tl: 4, tr: 4, bl: 10, br: 10 });
      g.fillStyle(8155234, 0.65);
      for (let i = 0; i < 16; i++) {
        const px = leftX + 12 + i / 15 * (r * 1.8 - 24);
        const py = baseY - r * 0.07 + (i % 3 - 1) * 4;
        g.fillEllipse(px, py, 10 + i % 3 * 3, 6);
      }
      g.fillStyle(3815221, 0.92);
      g.fillRect(leftX, baseY - r * 0.21, r * 1.8, r * 0.075);
      const soilColor = moisture < 30 ? 8150337 : moisture > 72 ? 4534046 : 6111273;
      g.fillStyle(soilColor, 1);
      g.beginPath();
      g.moveTo(leftX, baseY - r * 0.2);
      const steps = 22;
      for (let i = 0; i <= steps; i++) {
        const nx = -0.9 + i / steps * 1.8;
        g.lineTo(this.cx + nx * r, this.getSoilY(nx));
      }
      g.lineTo(rightX, baseY - r * 0.2);
      g.closePath();
      g.fillPath();
      g.lineStyle(5, 6069328, 0.85);
      g.beginPath();
      for (let i = 0; i <= 14; i++) {
        const nx = -0.88 + i / 14 * 1.04;
        const sx = this.cx + nx * r;
        const sy = this.getSoilY(nx);
        if (i === 0) g.moveTo(sx, sy);
        else g.lineTo(sx, sy);
      }
      g.strokePath();
      const wg = this.waterGfx;
      wg.clear();
      const pondLeft = this.cx + r * 0.14;
      const pondRight = this.cx + r * 0.9;
      const waterLevelY = this.cy + r * 0.3 + (1 - moisture / 100) * r * 0.08;
      const pondBottomY = baseY - r * 0.2;
      const algaeT = import_phaser.default.Math.Clamp((algae - 15) / 70, 0, 1);
      const waterColor = import_phaser.default.Display.Color.Interpolate.ColorWithColor(
        import_phaser.default.Display.Color.ValueToColor(4568790),
        import_phaser.default.Display.Color.ValueToColor(4168774),
        100,
        Math.round(algaeT * 100)
      );
      const wHex = import_phaser.default.Display.Color.GetColor(waterColor.r, waterColor.g, waterColor.b);
      wg.fillStyle(wHex, 0.82);
      wg.beginPath();
      wg.moveTo(pondLeft, waterLevelY);
      for (let i = 0; i <= 8; i++) {
        const px = pondLeft + i / 8 * (pondRight - pondLeft);
        const wave = Math.sin(this.animTime * 2.6 + i * 0.9) * 2.2;
        wg.lineTo(px, waterLevelY + wave);
      }
      wg.lineTo(pondRight, pondBottomY);
      wg.lineTo(pondLeft + r * 0.08, pondBottomY);
      wg.closePath();
      wg.fillPath();
      if (algae > 24) {
        const cloudCount = Math.floor((algae - 18) / 10);
        wg.fillStyle(6539611, 0.42 + algaeT * 0.35);
        for (let i = 0; i < cloudCount; i++) {
          const ax = pondLeft + r * 0.12 + i * 29 % 100 / 100 * (r * 0.56);
          const ay = waterLevelY + 10 + i * 19 % 100 / 100 * (pondBottomY - waterLevelY - 16);
          const drift = Math.sin(this.animTime * 1.4 + i) * 4;
          wg.fillEllipse(ax + drift, ay, 14 + algaeT * 12, 6 + algaeT * 4);
        }
      }
      wg.lineStyle(2, 14678783, 0.75);
      wg.beginPath();
      wg.moveTo(pondLeft + 6, waterLevelY);
      wg.lineTo(pondRight - 8, waterLevelY);
      wg.strokePath();
    }
    drawMicrobes(microbesLevel) {
      const g = this.microbesGfx;
      g.clear();
      const r = this.domeR;
      const baseY = this.cy + r * 0.63 - r * 0.21;
      const activeDots = Math.floor(microbesLevel / 100 * this.microbes.length);
      for (let i = 0; i < activeDots; i++) {
        const m = this.microbes[i];
        const x = this.cx + m.nx * r;
        const topY = this.getSoilY(m.nx) + 6;
        const y = topY + m.ny * Math.max(12, baseY - topY);
        const pulse = 0.45 + 0.55 * Math.sin(this.animTime * 3.1 + m.phase);
        g.fillStyle(8975042, 0.28 * pulse);
        g.fillCircle(x, y, m.size * 2.1);
        g.fillStyle(16377227, 0.85 * pulse);
        g.fillCircle(x, y, m.size);
      }
    }
    drawFlora(producers, plantHealth, daylight) {
      const r = this.domeR;
      const growth = import_phaser.default.Math.Clamp(0.45 + producers / 100 * 0.92, 0.35, 1.38);
      const wiltTint = plantHealth < 0.62 ? import_phaser.default.Display.Color.Interpolate.ColorWithColor(
        import_phaser.default.Display.Color.ValueToColor(16777215),
        import_phaser.default.Display.Color.ValueToColor(13218920),
        100,
        Math.round((1 - plantHealth / 0.62) * 100)
      ) : null;
      const tintHex = wiltTint ? import_phaser.default.Display.Color.GetColor(wiltTint.r, wiltTint.g, wiltTint.b) : 16777215;
      const placements = [
        { nx: -0.56, scaleMult: 0.95, swayOff: 0 },
        { nx: -0.02, scaleMult: 1.12, swayOff: 1.4 },
        { nx: -0.34, scaleMult: 0.78, swayOff: 2.7 }
      ];
      const baseScale = r * 0.56 / 246;
      for (let i = 0; i < this.fernSprites.length; i++) {
        const sp = this.fernSprites[i];
        const p = placements[i];
        const sx = this.cx + p.nx * r;
        const sy = this.getSoilY(p.nx) + 6;
        const sway = Math.sin(this.animTime * (1.2 + daylight * 0.7) + p.swayOff) * 0.045;
        const droop = (1 - plantHealth) * 0.16 * (i === 1 ? 1 : -1);
        sp.setPosition(sx, sy);
        sp.setScale(baseScale * p.scaleMult * growth);
        sp.setRotation(sway + droop);
        if (wiltTint) {
          sp.setTint(tintHex);
        } else {
          sp.clearTint();
        }
      }
      const g = this.floraGfx;
      g.clear();
      if (producers > 58) {
        const extraShoots = Math.floor((producers - 55) / 7);
        for (let i = 0; i < extraShoots; i++) {
          const nx = -0.72 + i / Math.max(1, extraShoots) * 0.84;
          const bx = this.cx + nx * r;
          const by = this.getSoilY(nx) + 2;
          const h = (18 + i % 3 * 12) * growth;
          const sway = Math.sin(this.animTime * 1.8 + i) * 6;
          g.lineStyle(3, 3898696, 0.9);
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx + sway, by - h);
          g.strokePath();
          g.fillStyle(plantHealth < 0.6 ? 10203213 : 5092707, 0.95);
          g.fillEllipse(bx + sway - 5, by - h, 10, 6);
          g.fillEllipse(bx + sway + 5, by - h + 3, 10, 6);
        }
      }
    }
    drawDroplets() {
      const g = this.dropletsGfx;
      g.clear();
      const r = this.domeR * 0.89;
      const arcCy = this.cy + this.domeR * 0.02;
      for (const d of this.droplets) {
        const ax = this.cx + Math.sin(d.angle) * r;
        const ay = arcCy - Math.cos(d.angle) * r + d.yOffset;
        if (ay > this.cy + this.domeR * 0.36) continue;
        g.fillStyle(14678271, d.alpha);
        g.fillEllipse(ax, ay, d.radius * 1.7, d.radius * (d.sliding ? 2.6 : 1.9));
        g.fillStyle(16777215, d.alpha * 0.9);
        g.fillCircle(ax - d.radius * 0.3, ay - d.radius * 0.35, d.radius * 0.42);
      }
    }
    drawDomeFront(moisture) {
      const g = this.frontGlassGfx;
      g.clear();
      const r = this.domeR;
      if (moisture > 70) {
        g.fillStyle(16777215, (moisture - 70) / 30 * 0.15);
        this.traceDomePath(g, r * 0.98);
        g.fillPath();
      }
      g.lineStyle(4, 5073781, 0.72);
      this.traceDomePath(g, r);
      g.strokePath();
      g.lineStyle(2, 16777215, 0.55);
      this.traceDomePath(g, r * 0.975);
      g.strokePath();
      g.lineStyle(7, 16777215, 0.42);
      g.beginPath();
      g.arc(this.cx, this.cy + r * 0.02, r * 0.82, Math.PI * 1.12, Math.PI * 1.36, false);
      g.strokePath();
      g.lineStyle(3.5, 16777215, 0.32);
      g.beginPath();
      g.arc(this.cx, this.cy + r * 0.02, r * 0.83, Math.PI * 1.67, Math.PI * 1.84, false);
      g.strokePath();
      const neckHalfW = r * 0.24;
      const neckTopY = this.cy - r * 0.99;
      g.fillStyle(14216946, 0.65);
      g.fillRoundedRect(this.cx - neckHalfW, neckTopY - 4, neckHalfW * 2, 12, 6);
      g.lineStyle(2.5, 5073781, 0.8);
      g.strokeRoundedRect(this.cx - neckHalfW, neckTopY - 4, neckHalfW * 2, 12, 6);
    }
    drawParticles() {
      const g = this.particlesGfx;
      g.clear();
      for (const p of this.particles) {
        const alpha = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, alpha * 0.85);
        g.fillCircle(p.x, p.y, p.radius * (0.6 + alpha * 0.5));
      }
    }
    getFractureWorldPos(angle) {
      const r = this.domeR * 0.91;
      const arcCy = this.cy + this.domeR * 0.02;
      return {
        x: this.cx + Math.sin(angle) * r,
        y: arcCy - Math.cos(angle) * r
      };
    }
    drawFracture(fracture) {
      const g = this.fractureGfx;
      g.clear();
      if (this.patchFlashTimer > 0) {
        const a = this.patchFlashTimer / 0.7;
        g.fillStyle(5431433, a * 0.55);
        g.fillCircle(this.lastPatchPos.x, this.lastPatchPos.y, 26 * (1.4 - a * 0.4));
      }
      if (!fracture) {
        this.fractureHitZone.setPosition(this.cx, this.cy);
        if (this.fractureHitZone.input?.enabled) {
          this.fractureHitZone.disableInteractive();
        }
        return;
      }
      const pos = this.getFractureWorldPos(fracture.angle);
      this.fractureHitZone.setPosition(pos.x, pos.y);
      if (!this.fractureHitZone.input?.enabled) {
        this.fractureHitZone.setInteractive({ useHandCursor: true });
      }
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 8);
      g.lineStyle(3.5, 15222856, 0.55 + pulse * 0.45);
      g.strokeCircle(pos.x, pos.y, 22 + pulse * 9);
      g.fillStyle(16739179, 0.16 + pulse * 0.14);
      g.fillCircle(pos.x, pos.y, 20);
      g.lineStyle(3, 16777215, 0.95);
      g.beginPath();
      g.moveTo(pos.x - 13, pos.y - 10);
      g.lineTo(pos.x - 3, pos.y - 2);
      g.lineTo(pos.x + 2, pos.y + 4);
      g.lineTo(pos.x + 14, pos.y + 11);
      g.moveTo(pos.x - 3, pos.y - 2);
      g.lineTo(pos.x + 8, pos.y - 11);
      g.moveTo(pos.x + 2, pos.y + 4);
      g.lineTo(pos.x - 9, pos.y + 12);
      g.strokePath();
      g.lineStyle(1.6, 2900557, 0.85);
      g.beginPath();
      g.moveTo(pos.x - 12, pos.y - 9);
      g.lineTo(pos.x - 2, pos.y - 1);
      g.lineTo(pos.x + 3, pos.y + 5);
      g.lineTo(pos.x + 13, pos.y + 12);
      g.strokePath();
    }
  };

  // src/ui/HudController.ts
  var RING_RADIUS = 24;
  var RING_CIRC = 2 * Math.PI * RING_RADIUS;
  function zoneLabel(z) {
    if (z === "ok") return "Balanced";
    if (z === "warn") return "Warning";
    return "Critical!";
  }
  function zoneStroke(z) {
    if (z === "ok") return "#34a862";
    if (z === "warn") return "#d9822b";
    return "#d14343";
  }
  var HudController = class {
    sim;
    audio;
    // DOM references
    hudRoot = document.getElementById("hud-root");
    titleOverlay = document.getElementById("title-overlay");
    guideOverlay = document.getElementById("guide-overlay");
    endOverlay = document.getElementById("end-overlay");
    eqPulse = document.getElementById("eq-pulse");
    toastEl = document.getElementById("status-toast");
    tooltipEl = document.getElementById("tooltip-box");
    dayEl = document.getElementById("hud-day");
    seasonEl = document.getElementById("hud-season");
    cycleIconEl = document.getElementById("hud-cycle-icon");
    cycleMarkerEl = document.getElementById("hud-cycle-marker");
    sliderLight = document.getElementById("slider-light");
    sliderCond = document.getElementById("slider-cond");
    lblLight = document.getElementById("lbl-light");
    lblCond = document.getElementById("lbl-cond");
    lblGraze = document.getElementById("lbl-graze");
    btnGrazeNudge = document.getElementById("btn-graze-nudge");
    btnMute = document.getElementById("btn-mute");
    speedBtns = Array.from(document.querySelectorAll(".speed-btn"));
    modeChips = Array.from(document.querySelectorAll(".mode-chip"));
    toastTimeout = null;
    pulseTimeout = null;
    lastRenderMs = 0;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.initRingGaugeSvgs();
      this.bindControls();
      this.bindTooltips();
      this.bindSimEvents();
      this.updateMuteIcon();
      this.render(this.sim.state, true);
    }
    initRingGaugeSvgs() {
      const configs = [
        { id: "svg-o2", bounds: GAUGE_BOUNDS.o2, label: "O\u2082" },
        { id: "svg-co2", bounds: GAUGE_BOUNDS.co2, label: "CO\u2082" },
        { id: "svg-n2", bounds: GAUGE_BOUNDS.n2, label: "N\u2082" }
      ];
      for (const cfg of configs) {
        const svg = document.getElementById(cfg.id);
        if (!svg) continue;
        const safeStart = cfg.bounds.safeMin / 100 * RING_CIRC;
        const safeLen = (cfg.bounds.safeMax - cfg.bounds.safeMin) / 100 * RING_CIRC;
        svg.innerHTML = `
        <circle cx="32" cy="32" r="${RING_RADIUS}" fill="none" stroke="rgba(59,45,34,0.12)" stroke-width="7" />
        <circle cx="32" cy="32" r="${RING_RADIUS}" fill="none" stroke="rgba(52,168,98,0.28)" stroke-width="7"
          stroke-dasharray="${safeLen.toFixed(2)} ${RING_CIRC.toFixed(2)}"
          stroke-dashoffset="${(-safeStart).toFixed(2)}"
          transform="rotate(-90 32 32)" />
        <circle class="ring-progress" cx="32" cy="32" r="${RING_RADIUS}" fill="none" stroke="#34a862" stroke-width="5.5"
          stroke-linecap="round"
          stroke-dasharray="${RING_CIRC.toFixed(2)}"
          stroke-dashoffset="${(RING_CIRC * 0.5).toFixed(2)}"
          transform="rotate(-90 32 32)" />
        <text x="32" y="36" text-anchor="middle" font-family="LilitaOne, sans-serif" font-size="13" fill="#3b2d22">${cfg.label}</text>
      `;
      }
    }
    bindControls() {
      const btnStart = document.getElementById("btn-start");
      const btnRestart = document.getElementById("btn-restart");
      const btnGuide = document.getElementById("btn-guide");
      const btnGuideClose = document.getElementById("btn-guide-close");
      btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.start();
      });
      btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.reset("playing");
      });
      btnGuide.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.guideOverlay.classList.remove("hidden");
      });
      btnGuideClose.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.guideOverlay.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      for (const btn of this.speedBtns) {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click", { volume: 0.45 });
          const spd = Number(btn.dataset.speed);
          this.sim.setSpeed(spd);
        });
      }
      this.sliderLight.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setControl("light", Number(this.sliderLight.value));
      });
      document.getElementById("btn-light-dec").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click", { volume: 0.45 });
        this.sim.setControl("light", this.sim.state.controls.light - 10);
      });
      document.getElementById("btn-light-inc").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click", { volume: 0.45 });
        this.sim.setControl("light", this.sim.state.controls.light + 10);
      });
      this.sliderCond.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setControl("condensation", Number(this.sliderCond.value));
      });
      document.getElementById("btn-cond-dec").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click", { volume: 0.45 });
        this.sim.setControl("condensation", this.sim.state.controls.condensation - 10);
      });
      document.getElementById("btn-cond-inc").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click", { volume: 0.45 });
        this.sim.setControl("condensation", this.sim.state.controls.condensation + 10);
      });
      this.btnGrazeNudge.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.nudgeGrazers();
      });
      for (const chip of this.modeChips) {
        chip.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click", { volume: 0.45 });
          this.sim.setControl("grazePace", Number(chip.dataset.graze));
        });
      }
      this.toastEl.addEventListener("click", () => {
        if (this.sim.state.fracture && this.sim.state.screen === "playing") {
          this.audio.unlockAndStartBgm();
          this.sim.patchLeak();
        }
      });
    }
    bindTooltips() {
      const elements = document.querySelectorAll("[data-tip]");
      elements.forEach((el) => {
        const show = (ev) => {
          const tip = el.dataset.tip;
          if (!tip) return;
          this.tooltipEl.textContent = tip;
          this.tooltipEl.classList.add("show");
          this.positionTooltip(ev.clientX, ev.clientY);
        };
        const move = (ev) => {
          if (this.tooltipEl.classList.contains("show")) {
            this.positionTooltip(ev.clientX, ev.clientY);
          }
        };
        const hide = () => {
          this.tooltipEl.classList.remove("show");
        };
        el.addEventListener("mouseenter", show);
        el.addEventListener("mousemove", move);
        el.addEventListener("mouseleave", hide);
      });
    }
    positionTooltip(x, y) {
      const pad = 14;
      const rect = this.tooltipEl.getBoundingClientRect();
      let left = x + pad;
      let top = y + pad;
      if (left + rect.width > window.innerWidth - 10) {
        left = Math.max(10, x - rect.width - pad);
      }
      if (top + rect.height > window.innerHeight - 10) {
        top = Math.max(10, y - rect.height - pad);
      }
      this.tooltipEl.style.left = `${left}px`;
      this.tooltipEl.style.top = `${top}px`;
    }
    bindSimEvents() {
      this.sim.on("state-changed", (state) => {
        const now = performance.now();
        if (state.screen !== "playing" || now - this.lastRenderMs > 50) {
          this.lastRenderMs = now;
          this.render(state, false);
        }
      });
      this.sim.on("equilibrium-restored", (metric) => {
        this.audio.playSfx("equilibrium", { volume: 0.78 });
        this.triggerEquilibriumPulse();
        const label = metric === "o2" ? "O\u2082" : metric === "co2" ? "CO\u2082" : "N\u2082";
        this.showToast(`\u2728 Equilibrium Restored! ${label} back in safe zone`, "eq", 2600);
      });
      this.sim.on("leak-spawned", () => {
        this.audio.playSfx("leak", { volume: 0.8 });
        this.showToast("\u26A0\uFE0F Micro-Fracture Leak! Tap the glowing crack on the glass to patch O\u2082", "leak", 0);
      });
      this.sim.on("leak-patched", () => {
        this.audio.playSfx("patch", { volume: 0.8 });
        this.showToast("\u{1FA79} Glass Sealed! Oxygen leak stopped", "eq", 2200);
      });
      this.sim.on("grazers-nudged", () => {
        this.audio.playSfx("graze", { volume: 0.72 });
      });
      this.sim.on("warning-entered", (metric) => {
        this.audio.playSfx("warning", { volume: 0.65 });
        const label = metric === "o2" ? "O\u2082" : metric === "co2" ? "CO\u2082" : "N\u2082";
        if (!this.sim.state.fracture) {
          this.showToast(`\u26A0\uFE0F ${label} Critical! Adjust dome controls to stabilize`, "info", 2800);
        }
      });
      this.sim.on("game-over", (collapse) => {
        this.audio.playSfx("collapse", { volume: 0.85 });
        this.showEndModal(false, collapse);
      });
      this.sim.on("victory", () => {
        this.audio.playSfx("victory", { volume: 0.85 });
        this.triggerEquilibriumPulse();
        this.showEndModal(true, null);
      });
    }
    triggerEquilibriumPulse() {
      this.eqPulse.classList.remove("active");
      void this.eqPulse.offsetWidth;
      this.eqPulse.classList.add("active");
      if (this.pulseTimeout !== null) window.clearTimeout(this.pulseTimeout);
      this.pulseTimeout = window.setTimeout(() => {
        this.eqPulse.classList.remove("active");
      }, 1400);
    }
    showToast(msg, kind, durationMs) {
      this.toastEl.textContent = msg;
      this.toastEl.className = `status-toast visible ${kind}`;
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
        this.toastTimeout = null;
      }
      if (durationMs > 0) {
        this.toastTimeout = window.setTimeout(() => {
          if (this.sim.state.fracture) {
            this.showToast("\u26A0\uFE0F Micro-Fracture Leak! Tap the glowing crack on the glass to patch O\u2082", "leak", 0);
          } else {
            this.toastEl.classList.remove("visible");
          }
        }, durationMs);
      }
    }
    showEndModal(victory, collapse) {
      const s = this.sim.state;
      const eyebrow = document.getElementById("end-eyebrow");
      const title = document.getElementById("end-title");
      const desc = document.getElementById("end-desc");
      if (victory) {
        eyebrow.textContent = "365 Days Sealed!";
        title.textContent = "Biosphere Mastered!";
        desc.textContent = "Your sealed glass dome thrived through all four seasons without opening the lid once. Earth\u2019s living equilibrium, bottled!";
      } else if (collapse) {
        eyebrow.textContent = `Collapsed on Day ${s.day}`;
        title.textContent = collapse.title;
        desc.textContent = `${collapse.reason} ${collapse.detail}`;
      }
      document.getElementById("stat-days").textContent = String(s.day);
      document.getElementById("stat-leaks").textContent = String(s.leaksPatched);
      document.getElementById("stat-eq").textContent = String(s.stabilisations);
      this.endOverlay.classList.remove("hidden");
    }
    updateMuteIcon() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    render(s, force) {
      const isTitle = s.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudRoot.classList.toggle("hidden-hud", isTitle);
      if (s.screen === "playing") {
        this.endOverlay.classList.add("hidden");
      }
      this.dayEl.textContent = `Day ${s.day}`;
      this.seasonEl.textContent = s.season;
      this.cycleIconEl.textContent = s.dayProgress < 0.65 ? "\u2600\uFE0F" : "\u{1F319}";
      this.cycleMarkerEl.style.left = `${(s.dayProgress * 100).toFixed(1)}%`;
      for (const btn of this.speedBtns) {
        btn.classList.toggle("active", Number(btn.dataset.speed) === s.speed);
      }
      this.updateRing("o2", s.o2, s.zones.o2);
      this.updateRing("co2", s.co2, s.zones.co2);
      this.updateRing("n2", s.n2, s.zones.n2);
      this.updateStock("plants", s.producers, s.plantHealth < 0.55 ? "#c49b38" : "#3fa662");
      this.updateStock("microbes", s.microbes, "#c99634");
      this.updateStock("moisture", s.moisture, "#3194b8");
      this.updateStock("algae", s.algae, s.algae > 60 ? "#d14343" : "#5fb567");
      if (force || document.activeElement !== this.sliderLight) {
        this.sliderLight.value = String(s.controls.light);
      }
      if (force || document.activeElement !== this.sliderCond) {
        this.sliderCond.value = String(s.controls.condensation);
      }
      this.lblLight.textContent = `${s.controls.light}%`;
      this.lblCond.textContent = `${s.controls.condensation}%`;
      const paceText = s.grazeBoostDays > 0 ? "Grazing!" : s.controls.grazePace < 0.75 ? "Calm" : s.controls.grazePace > 1.3 ? "Active" : "Balanced";
      this.lblGraze.textContent = paceText;
      this.btnGrazeNudge.classList.toggle("active-grazing", s.grazeBoostDays > 0);
      this.btnGrazeNudge.textContent = s.grazeBoostDays > 0 ? "\u{1F40C} Grazers Munching\u2026" : "\u{1F40C} Nudge Grazers";
      for (const chip of this.modeChips) {
        const val = Number(chip.dataset.graze);
        chip.classList.toggle("active", Math.abs(val - s.controls.grazePace) < 0.12);
      }
    }
    updateRing(key, value, zone) {
      const row = document.getElementById(`gauge-${key}`);
      const valEl = document.getElementById(`val-${key}`);
      const stEl = document.getElementById(`st-${key}`);
      const svg = document.getElementById(`svg-${key}`);
      if (!row || !valEl || !stEl || !svg) return;
      row.dataset.zone = zone;
      valEl.textContent = `${Math.round(value)}%`;
      stEl.textContent = zoneLabel(zone);
      stEl.className = `ring-status ${zone}`;
      const prog = svg.querySelector(".ring-progress");
      if (prog) {
        const frac = Math.max(0.02, Math.min(1, value / 100));
        prog.setAttribute("stroke-dashoffset", (RING_CIRC * (1 - frac)).toFixed(2));
        prog.setAttribute("stroke", zoneStroke(zone));
      }
    }
    updateStock(key, value, color) {
      const vEl = document.getElementById(`val-${key}`);
      const bEl = document.getElementById(`bar-${key}`);
      if (vEl) vEl.textContent = `${Math.round(value)}%`;
      if (bEl) {
        bEl.style.width = `${Math.max(2, Math.min(100, Math.round(value)))}%`;
        bEl.style.background = color;
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const sim = new BiosphereSim();
    const audio = new AudioController();
    void audio.preload();
    const hud = new HudController(sim, audio);
    const scene = new TerrariumScene();
    scene.bindSystems(sim, audio);
    const container = document.getElementById("game-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#e6dcc7",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const unlockOnce = () => {
      audio.unlockAndStartBgm();
    };
    window.addEventListener("pointerdown", unlockOnce, { once: true });
    window.addEventListener("keydown", unlockOnce, { once: true });
    window.addEventListener("keydown", (e) => {
      if (sim.state.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        sim.start();
        return;
      }
      if (sim.state.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        sim.setSpeed(sim.state.speed === 0 ? 1 : 0);
      } else if (e.key === "1") {
        sim.setSpeed(1);
      } else if (e.key === "2") {
        sim.setSpeed(2);
      } else if (e.key === "3" || e.key === "4") {
        sim.setSpeed(4);
      } else if (e.key === "g" || e.key === "G") {
        sim.nudgeGrazers();
      } else if (e.key === "m" || e.key === "M") {
        audio.toggleMute();
        hud.updateMuteIcon();
      }
    });
    const handle = {
      get state() {
        const s = sim.state;
        return {
          screen: s.screen,
          score: s.day,
          lives: s.screen === "gameover" ? 0 : 1,
          day: s.day,
          o2: Math.round(s.o2 * 10) / 10,
          co2: Math.round(s.co2 * 10) / 10,
          n2: Math.round(s.n2 * 10) / 10,
          producers: Math.round(s.producers * 10) / 10,
          algae: Math.round(s.algae * 10) / 10,
          microbes: Math.round(s.microbes * 10) / 10,
          moisture: Math.round(s.moisture * 10) / 10,
          speed: s.speed,
          hasLeak: s.fracture !== null,
          leaksPatched: s.leaksPatched,
          stabilisations: s.stabilisations,
          player: {
            light: s.controls.light,
            condensation: s.controls.condensation,
            grazePace: s.controls.grazePace
          }
        };
      },
      sim(seconds) {
        sim.step(seconds, true);
        hud.render(sim.state, true);
      },
      pause() {
        sim.setSpeed(0);
      },
      resume() {
        if (sim.state.speed === 0) sim.setSpeed(1);
      },
      start() {
        sim.start();
      },
      restart() {
        sim.reset("playing");
      },
      setControl(key, value) {
        sim.setControl(key, value);
      },
      nudgeGrazers() {
        sim.nudgeGrazers();
      },
      patchLeak() {
        return sim.patchLeak();
      },
      spawnTestLeak() {
        sim.spawnFracture();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUFPbnE4Ui9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9UZXJyYXJpdW1TY2VuZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQmlvc3BoZXJlU2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgVGVycmFyaXVtU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UZXJyYXJpdW1TY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHsgQ29udHJvbFNldHRpbmdzLCBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgb2ZmbGluZSBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMvSFVEIHRleHRcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBncmFjZWZ1bGx5IGlmIGZvbnRzIEFQSSByZWplY3RzXG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgQmlvc3BoZXJlU2ltKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvQ29udHJvbGxlcigpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIGF1ZGlvKTtcbiAgY29uc3Qgc2NlbmUgPSBuZXcgVGVycmFyaXVtU2NlbmUoKTtcbiAgc2NlbmUuYmluZFN5c3RlbXMoc2ltLCBhdWRpbyk7XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJykhO1xuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2U2ZGNjNycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEZpcnN0LWdlc3R1cmUgYXVkaW8gdW5sb2NrIGFueXdoZXJlXG4gIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBvbmNlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIHNuYXBweSBkZXNrdG9wIHBsYXlcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBzaW0uc3RhcnQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc2ltLnNldFNwZWVkKHNpbS5zdGF0ZS5zcGVlZCA9PT0gMCA/IDEgOiAwKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgxKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgyKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMycgfHwgZS5rZXkgPT09ICc0Jykge1xuICAgICAgc2ltLnNldFNwZWVkKDQpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdnJyB8fCBlLmtleSA9PT0gJ0cnKSB7XG4gICAgICBzaW0ubnVkZ2VHcmF6ZXJzKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIGh1ZC51cGRhdGVNdXRlSWNvbigpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgcyA9IHNpbS5zdGF0ZTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzLmRheSxcbiAgICAgICAgbGl2ZXM6IHMuc2NyZWVuID09PSAnZ2FtZW92ZXInID8gMCA6IDEsXG4gICAgICAgIGRheTogcy5kYXksXG4gICAgICAgIG8yOiBNYXRoLnJvdW5kKHMubzIgKiAxMCkgLyAxMCxcbiAgICAgICAgY28yOiBNYXRoLnJvdW5kKHMuY28yICogMTApIC8gMTAsXG4gICAgICAgIG4yOiBNYXRoLnJvdW5kKHMubjIgKiAxMCkgLyAxMCxcbiAgICAgICAgcHJvZHVjZXJzOiBNYXRoLnJvdW5kKHMucHJvZHVjZXJzICogMTApIC8gMTAsXG4gICAgICAgIGFsZ2FlOiBNYXRoLnJvdW5kKHMuYWxnYWUgKiAxMCkgLyAxMCxcbiAgICAgICAgbWljcm9iZXM6IE1hdGgucm91bmQocy5taWNyb2JlcyAqIDEwKSAvIDEwLFxuICAgICAgICBtb2lzdHVyZTogTWF0aC5yb3VuZChzLm1vaXN0dXJlICogMTApIC8gMTAsXG4gICAgICAgIHNwZWVkOiBzLnNwZWVkLFxuICAgICAgICBoYXNMZWFrOiBzLmZyYWN0dXJlICE9PSBudWxsLFxuICAgICAgICBsZWFrc1BhdGNoZWQ6IHMubGVha3NQYXRjaGVkLFxuICAgICAgICBzdGFiaWxpc2F0aW9uczogcy5zdGFiaWxpc2F0aW9ucyxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgbGlnaHQ6IHMuY29udHJvbHMubGlnaHQsXG4gICAgICAgICAgY29uZGVuc2F0aW9uOiBzLmNvbnRyb2xzLmNvbmRlbnNhdGlvbixcbiAgICAgICAgICBncmF6ZVBhY2U6IHMuY29udHJvbHMuZ3JhemVQYWNlLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNpbS5zdGVwKHNlY29uZHMsIHRydWUpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uc3RhdGUsIHRydWUpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0uc2V0U3BlZWQoMCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBpZiAoc2ltLnN0YXRlLnNwZWVkID09PSAwKSBzaW0uc2V0U3BlZWQoMSk7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIHNpbS5zdGFydCgpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNpbS5yZXNldCgncGxheWluZycpO1xuICAgIH0sXG4gICAgc2V0Q29udHJvbChrZXk6IGtleW9mIENvbnRyb2xTZXR0aW5ncywgdmFsdWU6IG51bWJlcikge1xuICAgICAgc2ltLnNldENvbnRyb2woa2V5LCB2YWx1ZSk7XG4gICAgfSxcbiAgICBudWRnZUdyYXplcnMoKSB7XG4gICAgICBzaW0ubnVkZ2VHcmF6ZXJzKCk7XG4gICAgfSxcbiAgICBwYXRjaExlYWsoKSB7XG4gICAgICByZXR1cm4gc2ltLnBhdGNoTGVhaygpO1xuICAgIH0sXG4gICAgc3Bhd25UZXN0TGVhaygpIHtcbiAgICAgIHNpbS5zcGF3bkZyYWN0dXJlKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUge1xuICBDb2xsYXBzZUluZm8sXG4gIENvbnRyb2xTZXR0aW5ncyxcbiAgRWNvc3lzdGVtU3RhdGUsXG4gIEdhdWdlQm91bmRzLFxuICBHYXVnZVpvbmUsXG4gIFNlYXNvbk5hbWUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVEFSR0VUX0RBWVMgPSAzNjU7XG4vKiogUmVhbCBzZWNvbmRzIHBlciAxIHNpbXVsYXRlZCBkYXkgYXQgMXggc3BlZWQgKi9cbmV4cG9ydCBjb25zdCBTRUNPTkRTX1BFUl9EQVlfMVggPSAzLjA7XG5cbmV4cG9ydCBjb25zdCBHQVVHRV9CT1VORFM6IFJlY29yZDwnbzInIHwgJ2NvMicgfCAnbjInLCBHYXVnZUJvdW5kcz4gPSB7XG4gIG8yOiB7IHNhZmVNaW46IDQwLCBzYWZlTWF4OiA2NSwgd2Fybk1pbjogMjUsIHdhcm5NYXg6IDgwIH0sXG4gIGNvMjogeyBzYWZlTWluOiAzMiwgc2FmZU1heDogNTgsIHdhcm5NaW46IDE4LCB3YXJuTWF4OiA3NCB9LFxuICBuMjogeyBzYWZlTWluOiAzNSwgc2FmZU1heDogNjUsIHdhcm5NaW46IDIwLCB3YXJuTWF4OiA4MCB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICAnc3RhdGUtY2hhbmdlZCc6IChzdGF0ZTogRWNvc3lzdGVtU3RhdGUpID0+IHZvaWQ7XG4gICdlcXVpbGlicml1bS1yZXN0b3JlZCc6IChtZXRyaWM6ICdvMicgfCAnY28yJyB8ICduMicpID0+IHZvaWQ7XG4gICdsZWFrLXNwYXduZWQnOiAoKSA9PiB2b2lkO1xuICAnbGVhay1wYXRjaGVkJzogKCkgPT4gdm9pZDtcbiAgJ2dyYXplcnMtbnVkZ2VkJzogKCkgPT4gdm9pZDtcbiAgJ3dhcm5pbmctZW50ZXJlZCc6IChtZXRyaWM6ICdvMicgfCAnY28yJyB8ICduMicpID0+IHZvaWQ7XG4gICdnYW1lLW92ZXInOiAoY29sbGFwc2U6IENvbGxhcHNlSW5mbykgPT4gdm9pZDtcbiAgJ3ZpY3RvcnknOiAoKSA9PiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIGxvOiBudW1iZXIsIGhpOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobG8sIE1hdGgubWluKGhpLCB2KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFzc2lmeVpvbmUodmFsdWU6IG51bWJlciwgYm91bmRzOiBHYXVnZUJvdW5kcyk6IEdhdWdlWm9uZSB7XG4gIGlmICh2YWx1ZSA+PSBib3VuZHMuc2FmZU1pbiAmJiB2YWx1ZSA8PSBib3VuZHMuc2FmZU1heCkgcmV0dXJuICdvayc7XG4gIGlmICh2YWx1ZSA+PSBib3VuZHMud2Fybk1pbiAmJiB2YWx1ZSA8PSBib3VuZHMud2Fybk1heCkgcmV0dXJuICd3YXJuJztcbiAgcmV0dXJuICdjcml0Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNlYXNvbihkYXk6IG51bWJlcik6IFNlYXNvbk5hbWUge1xuICBjb25zdCBkID0gKChkYXkgLSAxKSAlIDM2NSk7XG4gIGlmIChkIDwgOTEpIHJldHVybiAnU3ByaW5nJztcbiAgaWYgKGQgPCAxODIpIHJldHVybiAnU3VtbWVyJztcbiAgaWYgKGQgPCAyNzMpIHJldHVybiAnQXV0dW1uJztcbiAgcmV0dXJuICdXaW50ZXInO1xufVxuXG5leHBvcnQgY2xhc3MgQmlvc3BoZXJlU2ltIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBwdWJsaWMgc3RhdGU6IEVjb3N5c3RlbVN0YXRlO1xuICBwcml2YXRlIG5leHRMZWFrRGF5ID0gMTg7XG4gIHByaXZhdGUgbGVha0lkU2VxID0gMTtcbiAgcHJpdmF0ZSBjcml0VGltZXJEYXlzID0gMDtcbiAgcHJpdmF0ZSBoYWRJbWJhbGFuY2UgPSB7IG8yOiBmYWxzZSwgY28yOiBmYWxzZSwgbjI6IGZhbHNlIH07XG4gIHByaXZhdGUgcm5nU2VlZCA9IDEzMzc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoJ3RpdGxlJyk7XG4gIH1cblxuICBwcml2YXRlIHJhbmQoKTogbnVtYmVyIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIExDRyBmb3IgcmVwcm9kdWNpYmxlIHNpbXVsYXRpb25zXG4gICAgdGhpcy5ybmdTZWVkID0gKHRoaXMucm5nU2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTZWVkIC8gMHhmZmZmZmZmZjtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFN0YXRlKHNjcmVlbjogRWNvc3lzdGVtU3RhdGVbJ3NjcmVlbiddKTogRWNvc3lzdGVtU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW4sXG4gICAgICBkYXk6IDEsXG4gICAgICBkYXlQcm9ncmVzczogMC4yMixcbiAgICAgIHNlYXNvbjogJ1NwcmluZycsXG4gICAgICBzcGVlZDogMSxcbiAgICAgIG8yOiA1MixcbiAgICAgIGNvMjogNDYsXG4gICAgICBuMjogNTAsXG4gICAgICBwcm9kdWNlcnM6IDUyLFxuICAgICAgYWxnYWU6IDIyLFxuICAgICAgbWljcm9iZXM6IDUwLFxuICAgICAgbW9pc3R1cmU6IDU1LFxuICAgICAgZGV0cml0dXM6IDQ0LFxuICAgICAgZ3JhemVyczogMyxcbiAgICAgIGdyYXplQm9vc3REYXlzOiAwLFxuICAgICAgY29udHJvbHM6IHtcbiAgICAgICAgbGlnaHQ6IDUwLFxuICAgICAgICBjb25kZW5zYXRpb246IDUwLFxuICAgICAgICBncmF6ZVBhY2U6IDEuMCxcbiAgICAgIH0sXG4gICAgICBmcmFjdHVyZTogbnVsbCxcbiAgICAgIGRheWxpZ2h0OiAwLjcyLFxuICAgICAgcGxhbnRIZWFsdGg6IDAuOTIsXG4gICAgICBjb25kZW5zYXRpb25SYXRlOiAwLjUsXG4gICAgICB6b25lczoge1xuICAgICAgICBvMjogJ29rJyxcbiAgICAgICAgY28yOiAnb2snLFxuICAgICAgICBuMjogJ29rJyxcbiAgICAgIH0sXG4gICAgICBsZWFrc1BhdGNoZWQ6IDAsXG4gICAgICBzdGFiaWxpc2F0aW9uczogMCxcbiAgICAgIGNvbGxhcHNlOiBudWxsLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldCgncGxheWluZycpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHNjcmVlbjogRWNvc3lzdGVtU3RhdGVbJ3NjcmVlbiddID0gJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgdGhpcy5ybmdTZWVkID0gMTMzNyArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDEwMDAwKTtcbiAgICB0aGlzLm5leHRMZWFrRGF5ID0gMTYgKyBNYXRoLmZsb29yKHRoaXMucmFuZCgpICogOCk7XG4gICAgdGhpcy5jcml0VGltZXJEYXlzID0gMDtcbiAgICB0aGlzLmhhZEltYmFsYW5jZSA9IHsgbzI6IGZhbHNlLCBjbzI6IGZhbHNlLCBuMjogZmFsc2UgfTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoc2NyZWVuKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTcGVlZChzcGVlZDogMCB8IDEgfCAyIHwgNCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc3BlZWQgPSBzcGVlZDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDb250cm9sKGtleToga2V5b2YgQ29udHJvbFNldHRpbmdzLCB2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGtleSA9PT0gJ2xpZ2h0JyB8fCBrZXkgPT09ICdjb25kZW5zYXRpb24nKSB7XG4gICAgICB0aGlzLnN0YXRlLmNvbnRyb2xzW2tleV0gPSBjbGFtcChNYXRoLnJvdW5kKHZhbHVlKSwgMCwgMTAwKTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2dyYXplUGFjZScpIHtcbiAgICAgIHRoaXMuc3RhdGUuY29udHJvbHMuZ3JhemVQYWNlID0gY2xhbXAodmFsdWUsIDAuNCwgMS44KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgbnVkZ2VHcmF6ZXJzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgLy8gQWN0aXZlIGdyYXppbmcgYnVyc3QgbGFzdHMgMi4yIHNpbXVsYXRlZCBkYXlzXG4gICAgdGhpcy5zdGF0ZS5ncmF6ZUJvb3N0RGF5cyA9IE1hdGgubWluKDMuNSwgdGhpcy5zdGF0ZS5ncmF6ZUJvb3N0RGF5cyArIDIuMik7XG4gICAgLy8gSW1tZWRpYXRlIHNtYWxsIG11bmNoIHJlc3BvbnNlIHNvIHRoZSBwbGF5ZXIgZmVlbHMgdGFjdGlsZSBmZWVkYmFja1xuICAgIGNvbnN0IHRyaW1tZWQgPSBNYXRoLm1pbig0LjUsIE1hdGgubWF4KDAsIHRoaXMuc3RhdGUucHJvZHVjZXJzIC0gMTUpICogMC4wOCArIDEuNSk7XG4gICAgdGhpcy5zdGF0ZS5wcm9kdWNlcnMgPSBjbGFtcCh0aGlzLnN0YXRlLnByb2R1Y2VycyAtIHRyaW1tZWQsIDUsIDEwMCk7XG4gICAgdGhpcy5zdGF0ZS5hbGdhZSA9IGNsYW1wKHRoaXMuc3RhdGUuYWxnYWUgLSBNYXRoLm1pbig2LCB0aGlzLnN0YXRlLmFsZ2FlICogMC4yMiksIDIsIDEwMCk7XG4gICAgdGhpcy5zdGF0ZS5jbzIgPSBjbGFtcCh0aGlzLnN0YXRlLmNvMiArIDEuNiwgMCwgMTAwKTtcbiAgICB0aGlzLnN0YXRlLmRldHJpdHVzID0gY2xhbXAodGhpcy5zdGF0ZS5kZXRyaXR1cyArIDIuNCwgMCwgMTAwKTtcbiAgICB0aGlzLmVtaXQoJ2dyYXplcnMtbnVkZ2VkJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgcGF0Y2hMZWFrKCk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5zdGF0ZS5mcmFjdHVyZSB8fCB0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5mcmFjdHVyZSA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5sZWFrc1BhdGNoZWQgKz0gMTtcbiAgICAvLyBTY2hlZHVsZSBuZXh0IG1pY3JvLWZyYWN0dXJlIDI4XHUyMDEzNDQgZGF5cyBsYXRlclxuICAgIHRoaXMubmV4dExlYWtEYXkgPSB0aGlzLnN0YXRlLmRheSArIDI4ICsgTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIDE3KTtcbiAgICB0aGlzLmVtaXQoJ2xlYWstcGF0Y2hlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNwYXduRnJhY3R1cmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuZnJhY3R1cmUpIHJldHVybjtcbiAgICAvLyBQaWNrIGFuIGFuZ2xlIG9uIHRoZSBsZWZ0IG9yIHJpZ2h0IGdsYXNzIGN1cnZlIHNvIGl0IGlzIHN1cGVyIGNsZWFyIGFuZCBuZXZlciBvdmVybGFwcyB0aGUgY29ya1xuICAgIGNvbnN0IHNpZGUgPSB0aGlzLnJhbmQoKSA8IDAuNSA/IC0xIDogMTtcbiAgICBjb25zdCBhbmdsZSA9IHNpZGUgKiAoMC40MiArIHRoaXMucmFuZCgpICogMC40OCk7XG4gICAgdGhpcy5zdGF0ZS5mcmFjdHVyZSA9IHtcbiAgICAgIGlkOiB0aGlzLmxlYWtJZFNlcSsrLFxuICAgICAgYW5nbGUsXG4gICAgICBzZXZlcml0eTogMC43NSArIHRoaXMucmFuZCgpICogMC4yNSxcbiAgICAgIGFnZURheXM6IDAsXG4gICAgfTtcbiAgICB0aGlzLmVtaXQoJ2xlYWstc3Bhd25lZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgLyoqIEFkdmFuY2Ugc2ltdWxhdGlvbiBieSByZWFsIHNlY29uZHMgKHJlc3BlY3Rpbmcgc3BlZWQgbXVsdGlwbGllciB1bmxlc3MgaWdub3JlU3BlZWQgaXMgdHJ1ZSkgKi9cbiAgcHVibGljIHN0ZXAocmVhbFNlY29uZHM6IG51bWJlciwgaWdub3JlU3BlZWQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIGlmIChzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gR2VudGxlIGxpdmluZyBhbmltYXRpb24gb24gdGl0bGUgc2NyZWVuIHdpdGhvdXQgZHJpZnRpbmcgZ2F1Z2VzXG4gICAgICBzLmRheVByb2dyZXNzID0gKHMuZGF5UHJvZ3Jlc3MgKyByZWFsU2Vjb25kcyAqIDAuMDMpICUgMTtcbiAgICAgIHMuZGF5bGlnaHQgPSAwLjYgKyAwLjI1ICogTWF0aC5zaW4ocy5kYXlQcm9ncmVzcyAqIE1hdGguUEkgKiAyKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IG11bHQgPSBpZ25vcmVTcGVlZCA/IDEgOiBzLnNwZWVkO1xuICAgIGlmIChtdWx0IDw9IDAgfHwgcmVhbFNlY29uZHMgPD0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdG90YWxTaW1EYXlzID0gKHJlYWxTZWNvbmRzICogbXVsdCkgLyBTRUNPTkRTX1BFUl9EQVlfMVg7XG4gICAgLy8gU3Vic3RlcCB0byBrZWVwIGRpZmZlcmVudGlhbCBlcXVhdGlvbnMgcm9jay1zb2xpZCBldmVuIGF0IDR4IG9yIGxhcmdlIHNpbSgpIGNhbGxzXG4gICAgY29uc3QgbWF4U3RlcCA9IDAuMDg7XG4gICAgbGV0IHJlbWFpbmluZyA9IHRvdGFsU2ltRGF5cztcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMWUtNiAmJiBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHJlbWFpbmluZywgbWF4U3RlcCk7XG4gICAgICB0aGlzLnN0ZXBTaW1EYXlzKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCBzKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbURheXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIGNvbnN0IHByZXZab25lcyA9IHsgLi4ucy56b25lcyB9O1xuXG4gICAgLy8gMS4gQWR2YW5jZSB0aW1lICYgc2Vhc29uXG4gICAgcy5kYXlQcm9ncmVzcyArPSBkdDtcbiAgICB3aGlsZSAocy5kYXlQcm9ncmVzcyA+PSAxKSB7XG4gICAgICBzLmRheVByb2dyZXNzIC09IDE7XG4gICAgICBzLmRheSArPSAxO1xuICAgICAgcy5zZWFzb24gPSBnZXRTZWFzb24ocy5kYXkpO1xuICAgICAgaWYgKHMuZGF5ID49IFRBUkdFVF9EQVlTKSB7XG4gICAgICAgIHMuZGF5ID0gVEFSR0VUX0RBWVM7XG4gICAgICAgIHMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgICB0aGlzLmVtaXQoJ3ZpY3RvcnknKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNlYXNvbmFsIGFtYmllbnQgc3VuIHZhcmlhdGlvbjogU3ByaW5nIH4xLjAsIFN1bW1lciB+MS4yMiwgQXV0dW1uIH4wLjkyLCBXaW50ZXIgfjAuNzZcbiAgICBjb25zdCB5ZWFyUGhhc2UgPSAoKHMuZGF5ICsgcy5kYXlQcm9ncmVzcyAtIDEpIC8gMzY1KSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHNlYXNvbmFsU3VuID0gMS4wICsgMC4yMiAqIE1hdGguc2luKHllYXJQaGFzZSAtIDAuMzUpO1xuXG4gICAgLy8gRGl1cm5hbCBkYXlsaWdodCBjdXJ2ZSAoMC4uMSlcbiAgICBjb25zdCBkaXVybmFsID0gTWF0aC5tYXgoMCwgTWF0aC5zaW4ocy5kYXlQcm9ncmVzcyAqIE1hdGguUEkgKiAxLjQyKSk7XG4gICAgY29uc3QgbGFtcFNldHRpbmcgPSBzLmNvbnRyb2xzLmxpZ2h0IC8gNTA7IC8vIDAuLjIsIDEuMCBhdCA1MCVcbiAgICBjb25zdCBlZmZlY3RpdmVMaWdodCA9IGNsYW1wKFxuICAgICAgKDAuMjggKyAwLjcyICogZGl1cm5hbCkgKiBzZWFzb25hbFN1biAqICgwLjM1ICsgMC43OCAqIGxhbXBTZXR0aW5nKSxcbiAgICAgIDAuMDgsXG4gICAgICAyLjFcbiAgICApO1xuICAgIHMuZGF5bGlnaHQgPSBjbGFtcChlZmZlY3RpdmVMaWdodCAqIDAuNjgsIDAuMTIsIDEuMCk7XG5cbiAgICAvLyAyLiBXYXRlciBDeWNsZSAoRXZhcG9yYXRpb24gdnMgQ29uZGVuc2F0aW9uKVxuICAgIGNvbnN0IGNvbmRTZXR0aW5nID0gcy5jb250cm9scy5jb25kZW5zYXRpb24gLyA1MDsgLy8gMC4uMiwgMS4wIGF0IDUwJVxuICAgIGNvbnN0IGV2YXBvcmF0aW9uID0gKDAuNjUgKyAwLjU1ICogZWZmZWN0aXZlTGlnaHQpICogNy41O1xuICAgIGNvbnN0IGNvbmRlbnNhdGlvblJldHVybiA9ICgwLjM1ICsgMC44NSAqIGNvbmRTZXR0aW5nKSAqIDcuNTtcbiAgICBzLm1vaXN0dXJlID0gY2xhbXAocy5tb2lzdHVyZSArIChjb25kZW5zYXRpb25SZXR1cm4gLSBldmFwb3JhdGlvbikgKiBkdCAqIDAuNzUsIDQsIDk4KTtcbiAgICBzLmNvbmRlbnNhdGlvblJhdGUgPSBjbGFtcCgwLjE4ICsgY29uZFNldHRpbmcgKiAwLjQyICsgKHMubW9pc3R1cmUgLyAxMDApICogMC4yNSwgMC4xLCAxLjApO1xuXG4gICAgLy8gSHlkcmF0aW9uIGZhY3RvciBwZWFrcyBiZXR3ZWVuIDQwLi43MiVcbiAgICBjb25zdCBoeWRyYXRpb25GYWN0b3IgPVxuICAgICAgcy5tb2lzdHVyZSA8IDM1XG4gICAgICAgID8gY2xhbXAocy5tb2lzdHVyZSAvIDM1LCAwLjE1LCAxKVxuICAgICAgICA6IHMubW9pc3R1cmUgPiA3OFxuICAgICAgICAgID8gY2xhbXAoMSAtIChzLm1vaXN0dXJlIC0gNzgpIC8gNDUsIDAuNDUsIDEpXG4gICAgICAgICAgOiAxLjA7XG5cbiAgICAvLyAzLiBQcm9kdWNlcnMgKFBsYW50cyArIFBvbmQgQWxnYWUpIFBob3Rvc3ludGhlc2lzXG4gICAgY29uc3QgY28yRmFjdG9yID0gY2xhbXAocy5jbzIgLyA0NCwgMC4xMiwgMS41NSk7XG4gICAgY29uc3QgbjJGYWN0b3IgPSBjbGFtcChzLm4yIC8gNDgsIDAuMTUsIDEuNTUpO1xuICAgIGNvbnN0IHByb2R1Y2VyTWFzcyA9IChzLnByb2R1Y2VycyArIHMuYWxnYWUgKiAwLjQyKSAvIDYwO1xuICAgIGNvbnN0IHBob3Rvc3ludGhlc2lzID0gNy40ICogZWZmZWN0aXZlTGlnaHQgKiBoeWRyYXRpb25GYWN0b3IgKiBjbzJGYWN0b3IgKiBuMkZhY3RvciAqIHByb2R1Y2VyTWFzcztcblxuICAgIC8vIDQuIEhlcmJpdm9yZSBHcmF6aW5nICYgUmVzcGlyYXRpb24gKFNuYWlscylcbiAgICBpZiAocy5ncmF6ZUJvb3N0RGF5cyA+IDApIHtcbiAgICAgIHMuZ3JhemVCb29zdERheXMgPSBNYXRoLm1heCgwLCBzLmdyYXplQm9vc3REYXlzIC0gZHQpO1xuICAgIH1cbiAgICBjb25zdCBib29zdE11bHQgPSBzLmdyYXplQm9vc3REYXlzID4gMCA/IDEuODUgOiAxLjA7XG4gICAgY29uc3QgZ3JhemVBY3Rpdml0eSA9IHMuY29udHJvbHMuZ3JhemVQYWNlICogYm9vc3RNdWx0O1xuICAgIGNvbnN0IGZvb2RBdmFpbCA9IGNsYW1wKChzLnByb2R1Y2VycyArIHMuYWxnYWUgKiAwLjYpIC8gNTIsIDAuMjUsIDEuNik7XG4gICAgY29uc3Qgc25haWxSZXNwaXJhdGlvbiA9IDQuNCAqIGdyYXplQWN0aXZpdHkgKiBjbGFtcChzLm8yIC8gNDgsIDAuMiwgMS4zNSk7XG4gICAgY29uc3QgZ3JhemluZ0VhdCA9IDUuNCAqIGdyYXplQWN0aXZpdHkgKiBmb29kQXZhaWw7XG5cbiAgICAvLyA1LiBEZWNvbXBvc2VyIE1pY3JvYmVzIGluIFNvaWxcbiAgICAvLyBNaWNyb2JlcyBzbG93IGRvd24gaWYgc29pbCBpcyB0b28gZHJ5IG9yIHdhdGVybG9nZ2VkXG4gICAgY29uc3QgbWljcm9iZUVudiA9XG4gICAgICBzLm1vaXN0dXJlIDwgMjhcbiAgICAgICAgPyBjbGFtcChzLm1vaXN0dXJlIC8gMjgsIDAuMiwgMSlcbiAgICAgICAgOiBzLm1vaXN0dXJlID4gODBcbiAgICAgICAgICA/IGNsYW1wKDEgLSAocy5tb2lzdHVyZSAtIDgwKSAvIDMwLCAwLjI1LCAxKVxuICAgICAgICAgIDogMS4wO1xuICAgIGNvbnN0IGRlY29tcFJhdGUgPSA0LjggKiAocy5taWNyb2JlcyAvIDUwKSAqIG1pY3JvYmVFbnYgKiBjbGFtcChzLmRldHJpdHVzIC8gNDIsIDAuMiwgMS42KTtcblxuICAgIC8vIDYuIE1pY3JvLUZyYWN0dXJlIEdhcyBMZWFrIEV2ZW50XG4gICAgaWYgKCFzLmZyYWN0dXJlICYmIHMuZGF5ID49IHRoaXMubmV4dExlYWtEYXkpIHtcbiAgICAgIHRoaXMuc3Bhd25GcmFjdHVyZSgpO1xuICAgIH1cbiAgICBsZXQgbGVha08yRHJhaW4gPSAwO1xuICAgIGlmIChzLmZyYWN0dXJlKSB7XG4gICAgICBzLmZyYWN0dXJlLmFnZURheXMgKz0gZHQ7XG4gICAgICBsZWFrTzJEcmFpbiA9IDYuOCAqIHMuZnJhY3R1cmUuc2V2ZXJpdHk7XG4gICAgfVxuXG4gICAgLy8gNy4gQXBwbHkgQ2xvc2VkLUxvb3AgRmx1eGVzXG4gICAgLy8gTzI6ICtwaG90b3N5bnRoZXNpcywgLXNuYWlsUmVzcGlyYXRpb24sIC1taWNyb2JlIHJlc3BpcmF0aW9uLCAtbGVha1xuICAgIGNvbnN0IGRPMiA9IChwaG90b3N5bnRoZXNpcyAqIDEuMDIgLSBzbmFpbFJlc3BpcmF0aW9uICogMC45NiAtIGRlY29tcFJhdGUgKiAwLjU2IC0gbGVha08yRHJhaW4pICogZHQ7XG4gICAgLy8gQ08yOiArc25haWxSZXNwaXJhdGlvbiwgK2RlY29tcFJhdGUsIC1waG90b3N5bnRoZXNpc1xuICAgIGNvbnN0IGRDTzIgPSAoc25haWxSZXNwaXJhdGlvbiAqIDAuOTQgKyBkZWNvbXBSYXRlICogMC42NCAtIHBob3Rvc3ludGhlc2lzICogMC45OCkgKiBkdDtcbiAgICAvLyBOMiAodXNhYmxlIG5pdHJvZ2VuKTogK2RlY29tcFJhdGUsIC1wbGFudC9hbGdhZSB1cHRha2VcbiAgICBjb25zdCBkTjIgPSAoZGVjb21wUmF0ZSAqIDEuMTIgLSBwaG90b3N5bnRoZXNpcyAqIDAuNzIpICogZHQ7XG5cbiAgICAvLyBQcm9kdWNlciBiaW9tYXNzOiBncm93cyB3aXRoIHBob3Rvc3ludGhlc2lzLCB0cmltbWVkIGJ5IGdyYXplcnMgJiBuYXR1cmFsIHNlbmVzY2VuY2VcbiAgICBjb25zdCBzZW5lc2NlbmNlID0gKDAuMDE4ICogcy5wcm9kdWNlcnMgKyAoMSAtIGh5ZHJhdGlvbkZhY3RvcikgKiAzLjgpO1xuICAgIGNvbnN0IGRQcm9kdWNlcnMgPSAocGhvdG9zeW50aGVzaXMgKiAwLjg2IC0gZ3JhemluZ0VhdCAqIDAuNzggLSBzZW5lc2NlbmNlKSAqIGR0O1xuXG4gICAgLy8gQWxnYWUgYmxvb21zIHJhcGlkbHkgd2hlbiBOMiA+IDYyIGFuZCBsaWdodCBpcyBicmlnaHQ7IHRyaW1tZWQgYnkgZ3JhemluZ1xuICAgIGNvbnN0IGFsZ2FlQmxvb21Ecml2ZSA9XG4gICAgICBNYXRoLm1heCgwLCAocy5uMiAtIDU0KSAvIDI2KSAqIGVmZmVjdGl2ZUxpZ2h0ICogNS4yICtcbiAgICAgIE1hdGgubWF4KDAsIChzLm1vaXN0dXJlIC0gNzIpIC8gMjUpICogMi40O1xuICAgIGNvbnN0IGFsZ2FlVHJpbSA9IGdyYXppbmdFYXQgKiAwLjU1ICsgMS4xO1xuICAgIGNvbnN0IGRBbGdhZSA9IChhbGdhZUJsb29tRHJpdmUgLSBhbGdhZVRyaW0pICogZHQ7XG5cbiAgICAvLyBEZXRyaXR1czogZmVkIGJ5IGdyYXppbmcgd2FzdGUgKyBwbGFudCBzZW5lc2NlbmNlLCBjb25zdW1lZCBieSBkZWNvbXBvc2Vyc1xuICAgIGNvbnN0IGREZXRyaXR1cyA9IChncmF6aW5nRWF0ICogMC41OCArIHNlbmVzY2VuY2UgKiAwLjg1IC0gZGVjb21wUmF0ZSAqIDAuOTYpICogZHQ7XG5cbiAgICAvLyBNaWNyb2JlcyBhZGFwdCBnZW50bHkgdG93YXJkIGRldHJpdHVzICYgaGVhbHRoeSBtb2lzdHVyZVxuICAgIGNvbnN0IHRhcmdldE1pY3JvYmVzID0gY2xhbXAoMzIgKyBzLmRldHJpdHVzICogMC40NSAqIG1pY3JvYmVFbnYsIDE0LCA5Mik7XG4gICAgY29uc3QgZE1pY3JvYmVzID0gKHRhcmdldE1pY3JvYmVzIC0gcy5taWNyb2JlcykgKiAwLjM1ICogZHQ7XG5cbiAgICBzLm8yID0gY2xhbXAocy5vMiArIGRPMiwgMCwgMTAwKTtcbiAgICBzLmNvMiA9IGNsYW1wKHMuY28yICsgZENPMiwgMCwgMTAwKTtcbiAgICBzLm4yID0gY2xhbXAocy5uMiArIGROMiwgMCwgMTAwKTtcbiAgICBzLnByb2R1Y2VycyA9IGNsYW1wKHMucHJvZHVjZXJzICsgZFByb2R1Y2VycywgMCwgMTAwKTtcbiAgICBzLmFsZ2FlID0gY2xhbXAocy5hbGdhZSArIGRBbGdhZSwgMiwgMTAwKTtcbiAgICBzLmRldHJpdHVzID0gY2xhbXAocy5kZXRyaXR1cyArIGREZXRyaXR1cywgNSwgMTAwKTtcbiAgICBzLm1pY3JvYmVzID0gY2xhbXAocy5taWNyb2JlcyArIGRNaWNyb2JlcywgOCwgMTAwKTtcblxuICAgIC8vIFZpc3VhbCBwbGFudCBoZWFsdGggcmVmbGVjdHMgaHlkcmF0aW9uICsgbm9uLXRveGljIGdhcyBzdGF0ZVxuICAgIGNvbnN0IGhlYWx0aFRhcmdldCA9IGNsYW1wKFxuICAgICAgaHlkcmF0aW9uRmFjdG9yICpcbiAgICAgICAgKHMuY28yIDwgMTUgPyAwLjQ1IDogMSkgKlxuICAgICAgICAocy5uMiA8IDE4ID8gMC41NSA6IDEpICpcbiAgICAgICAgKHMucHJvZHVjZXJzID4gODUgPyAwLjc4IDogMSksXG4gICAgICAwLjE1LFxuICAgICAgMS4wXG4gICAgKTtcbiAgICBzLnBsYW50SGVhbHRoICs9IChoZWFsdGhUYXJnZXQgLSBzLnBsYW50SGVhbHRoKSAqIE1hdGgubWluKDEsIGR0ICogMS40KTtcblxuICAgIC8vIFZpc3VhbCBzbmFpbCBjb3VudCBhZGFwdHMgc2xpZ2h0bHkgdG8gZ3JhemVQYWNlICgyLi40KVxuICAgIHMuZ3JhemVycyA9IHMuY29udHJvbHMuZ3JhemVQYWNlID4gMS4zID8gNCA6IHMuY29udHJvbHMuZ3JhemVQYWNlIDwgMC43NSA/IDIgOiAzO1xuXG4gICAgLy8gOC4gRXZhbHVhdGUgWm9uZXMsIFdhcm5pbmdzLCAmIEVxdWlsaWJyaXVtIFJlc3RvcmF0aW9uc1xuICAgIGNvbnN0IG1ldHJpY3M6IEFycmF5PCdvMicgfCAnY28yJyB8ICduMic+ID0gWydvMicsICdjbzInLCAnbjInXTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgbWV0cmljcykge1xuICAgICAgY29uc3QgbmV4dFpvbmUgPSBjbGFzc2lmeVpvbmUoc1ttXSwgR0FVR0VfQk9VTkRTW21dKTtcbiAgICAgIHMuem9uZXNbbV0gPSBuZXh0Wm9uZTtcbiAgICAgIGlmIChuZXh0Wm9uZSA9PT0gJ3dhcm4nIHx8IG5leHRab25lID09PSAnY3JpdCcpIHtcbiAgICAgICAgdGhpcy5oYWRJbWJhbGFuY2VbbV0gPSB0cnVlO1xuICAgICAgICBpZiAocHJldlpvbmVzW21dICE9PSAnY3JpdCcgJiYgbmV4dFpvbmUgPT09ICdjcml0Jykge1xuICAgICAgICAgIHRoaXMuZW1pdCgnd2FybmluZy1lbnRlcmVkJywgbSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobmV4dFpvbmUgPT09ICdvaycgJiYgdGhpcy5oYWRJbWJhbGFuY2VbbV0pIHtcbiAgICAgICAgdGhpcy5oYWRJbWJhbGFuY2VbbV0gPSBmYWxzZTtcbiAgICAgICAgcy5zdGFiaWxpc2F0aW9ucyArPSAxO1xuICAgICAgICB0aGlzLmVtaXQoJ2VxdWlsaWJyaXVtLXJlc3RvcmVkJywgbSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOS4gQ2hlY2sgQ29sbGFwc2UgQ29uZGl0aW9uc1xuICAgIGNvbnN0IGNvbGxhcHNlID0gdGhpcy5jaGVja0NvbGxhcHNlKGR0KTtcbiAgICBpZiAoY29sbGFwc2UpIHtcbiAgICAgIHMuY29sbGFwc2UgPSBjb2xsYXBzZTtcbiAgICAgIHMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW1pdCgnZ2FtZS1vdmVyJywgY29sbGFwc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tDb2xsYXBzZShkdDogbnVtYmVyKTogQ29sbGFwc2VJbmZvIHwgbnVsbCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgaWYgKHMubzIgPD0gOCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdGl0bGU6ICdPeHlnZW4gQ3Jhc2ggKEh5cG94aWEpJyxcbiAgICAgICAgcmVhc29uOiAnT1x1MjA4MiBmZWxsIHRvIGxldGhhbCBsZXZlbHMuJyxcbiAgICAgICAgZGV0YWlsOlxuICAgICAgICAgICdXaXRob3V0IGVub3VnaCBveHlnZW4sIHRoZSBzbmFpbHMgYW5kIGFlcm9iaWMgc29pbCBtaWNyb2JlcyBzdWZmb2NhdGVkLiBQYXRjaCBnbGFzcyBsZWFrcyBxdWlja2x5IGFuZCByYWlzZSB0aGUgc3VubGFtcCB0byBib29zdCBwaG90b3N5bnRoZXNpcy4nLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHMubzIgPj0gOTQpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRpdGxlOiAnSHlwZXJveGljIEJ1cm5vdXQnLFxuICAgICAgICByZWFzb246ICdPXHUyMDgyIGJ1aWx0IHVwIHRvIGV4dHJlbWUgbGV2ZWxzLicsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnVW5jaGVja2VkIHBob3Rvc3ludGhlc2lzIGZsb29kZWQgdGhlIHNlYWxlZCBkb21lIHdpdGggb3h5Z2VuIHdoaWxlIHN0YXJ2aW5nIGNhcmJvbi4gTG93ZXIgdGhlIHN1bmxhbXAgYW5kIG51ZGdlIGdyYXplcnMgdG8gcmVzdG9yZSBiYWxhbmNlLicsXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAocy5jbzIgPj0gODgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRpdGxlOiAnVG94aWMgQ09cdTIwODIgU3Bpa2UnLFxuICAgICAgICByZWFzb246ICdDT1x1MjA4MiBjbGltYmVkIHRvIHN1ZmZvY2F0aW5nIGFjaWRpdHkuJyxcbiAgICAgICAgZGV0YWlsOlxuICAgICAgICAgICdSZXNwaXJhdGlvbiBvdXRwYWNlZCBwaG90b3N5bnRoZXNpcywgdHVybmluZyB0aGUgc2VhbGVkIGFpciBhY2lkaWMuIEluY3JlYXNlIHN1bmxhbXAgbGlnaHQgYW5kIGNhbG0gZ3JhemluZyBzbyBwbGFudHMgY2FuIGRyYXcgZG93biBDT1x1MjA4Mi4nLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHMuY28yIDw9IDYpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRpdGxlOiAnQ2FyYm9uIFN0YXJ2YXRpb24nLFxuICAgICAgICByZWFzb246ICdDT1x1MjA4MiB3YXMgY29tcGxldGVseSBkZXBsZXRlZC4nLFxuICAgICAgICBkZXRhaWw6XG4gICAgICAgICAgJ092ZXJncm93biBwbGFudHMgY29uc3VtZWQgZXZlcnkgdHJhY2Ugb2YgY2FyYm9uIGRpb3hpZGUsIGhhbHRpbmcgcGhvdG9zeW50aGVzaXMuIE51ZGdlIHNuYWlsIGdyYXplcnMgYW5kIGRpbSB0aGUgc3VubGFtcCB3aGVuIENPXHUyMDgyIGRpcHMuJyxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChzLm4yIDw9IDcpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRpdGxlOiAnTml0cm9nZW4gRmFtaW5lJyxcbiAgICAgICAgcmVhc29uOiAnVXNhYmxlIG5pdHJvZ2VuIHJhbiBkcnkuJyxcbiAgICAgICAgZGV0YWlsOlxuICAgICAgICAgICdQbGFudHMgZGVwbGV0ZWQgc29pbCBudXRyaWVudHMgZmFzdGVyIHRoYW4gbWljcm9iZXMgY291bGQgcmVjeWNsZSB3YXN0ZS4gS2VlcCBtb2lzdHVyZSBiYWxhbmNlZCBhbmQgbnVkZ2UgZ3JhemVycyB0byBmZWVkIHRoZSBzb2lsIGxvb3AuJyxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChzLm4yID49IDkyKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB0aXRsZTogJ05pdHJvZ2VuIC8gQWxnYWUgVG94aWNpdHknLFxuICAgICAgICByZWFzb246ICdFeGNlc3Mgbml0cm9nZW4gdHJpZ2dlcmVkIGEgdG94aWMgYmxvb20uJyxcbiAgICAgICAgZGV0YWlsOlxuICAgICAgICAgICdSdW5hd2F5IG51dHJpZW50cyBmdWVsZWQgYSBjaG9raW5nIHBvbmQgYWxnYWUgYmxvb20gdGhhdCBwb2lzb25lZCB0aGUgZG9tZS4gTnVkZ2UgZ3JhemVycyB0byBjbGVhciBhbGdhZSBhbmQgbW9kZXJhdGUgY29uZGVuc2F0aW9uLicsXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAocy5wcm9kdWNlcnMgPD0gNikge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdGl0bGU6ICdGbG9yYSBFeHRpbmN0aW9uJyxcbiAgICAgICAgcmVhc29uOiAnQWxsIHBsYW50cyB3aXRoZXJlZCBpbnNpZGUgdGhlIGRvbWUuJyxcbiAgICAgICAgZGV0YWlsOlxuICAgICAgICAgICdXaXRob3V0IHByb2R1Y2VycyB0byBjYXB0dXJlIHN1bmxpZ2h0LCB0aGUgY2xvc2VkIGJpb3NwaGVyZSBjb3VsZCBubyBsb25nZXIgcmVuZXcgb3h5Z2VuLiBLZWVwIG1vaXN0dXJlIHN0ZWFkeSBhbmQgYXZvaWQgb3Zlci1ncmF6aW5nLicsXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIFRyYWNrIHByb2xvbmdlZCBzaW11bHRhbmVvdXMgY3JpdGljYWwgc3RhdGUgYXMgc2Vjb25kYXJ5IHNhZmV0eVxuICAgIGNvbnN0IGNyaXRDb3VudCA9XG4gICAgICAocy56b25lcy5vMiA9PT0gJ2NyaXQnID8gMSA6IDApICtcbiAgICAgIChzLnpvbmVzLmNvMiA9PT0gJ2NyaXQnID8gMSA6IDApICtcbiAgICAgIChzLnpvbmVzLm4yID09PSAnY3JpdCcgPyAxIDogMCk7XG4gICAgaWYgKGNyaXRDb3VudCA+PSAyKSB7XG4gICAgICB0aGlzLmNyaXRUaW1lckRheXMgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5jcml0VGltZXJEYXlzID49IDYuNSkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHRpdGxlOiAnQ2FzY2FkaW5nIExvb3AgQ29sbGFwc2UnLFxuICAgICAgICAgIHJlYXNvbjogJ011bHRpcGxlIGdhcyAmIG51dHJpZW50IGxvb3BzIGZhaWxlZCB0b2dldGhlci4nLFxuICAgICAgICAgIGRldGFpbDpcbiAgICAgICAgICAgICdJbiBhIHNlYWxlZCBiaW9zcGhlcmUsIG9uZSBydW5hd2F5IGltYmFsYW5jZSBxdWlja2x5IGNhc2NhZGVzIGludG8gdGhlIG90aGVycy4gV2F0Y2ggdGhlIHJpbmcgZ2F1Z2VzIGFuZCBhZGp1c3QgbGlnaHQsIGNvbmRlbnNhdGlvbiwgYW5kIGdyYXppbmcgZWFybHkuJyxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jcml0VGltZXJEYXlzID0gTWF0aC5tYXgoMCwgdGhpcy5jcml0VGltZXJEYXlzIC0gZHQgKiAwLjUpO1xuICAgIH1cblxuICAgIHJldHVybiBudWxsO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAncGF0Y2gnXG4gIHwgJ2dyYXplJ1xuICB8ICdlcXVpbGlicml1bSdcbiAgfCAnd2FybmluZydcbiAgfCAnbGVhaydcbiAgfCAndmljdG9yeSdcbiAgfCAnY29sbGFwc2UnO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYmlvc3BoZXJlX2JvdHRsZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9hbWJpZW50X2JnbS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBwYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfcGF0Y2gud2F2JyxcbiAgICAgIGdyYXplOiAnYXNzZXRzL2F1ZGlvL3NmeF9ncmF6ZS53YXYnLFxuICAgICAgZXF1aWxpYnJpdW06ICdhc3NldHMvYXVkaW8vc2Z4X2VxdWlsaWJyaXVtLndhdicsXG4gICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicsXG4gICAgICBsZWFrOiAnYXNzZXRzL2F1ZGlvL3NmeF9sZWFrLndhdicsXG4gICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgICBjb2xsYXBzZTogJ2Fzc2V0cy9hdWRpby9zZnhfY29sbGFwc2Uud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjcyLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEJpb3NwaGVyZVNpbSB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5cbmludGVyZmFjZSBEcm9wbGV0IHtcbiAgYW5nbGU6IG51bWJlcjsgLy8gLTEuMTggLi4gMS4xOCBhbG9uZyBpbm5lciBkb21lIGFyY1xuICB5T2Zmc2V0OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBzbGlkaW5nOiBib29sZWFuO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTWljcm9iZURvdCB7XG4gIG54OiBudW1iZXI7IC8vIC0wLjc4IC4uIDAuMTUgbm9ybWFsaXplZCBpbnNpZGUgc29pbFxuICBueTogbnVtYmVyOyAvLyAwLjA4IC4uIDAuNzIgbm9ybWFsaXplZCBkZXB0aCBpbnNpZGUgc29pbFxuICBwaGFzZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBHYXNQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTbmFpbEFnZW50IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIG54OiBudW1iZXI7IC8vIC0wLjY0IC4uIDAuMzQgbm9ybWFsaXplZCBob3Jpem9udGFsIGFjcm9zcyBzb2lsL3JvY2tcbiAgZGlyOiAxIHwgLTE7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG4gIG11bmNoVGltZXI6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRlcnJhcml1bVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBCaW9zcGhlcmVTaW07XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb0NvbnRyb2xsZXI7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgY3ggPSA2NDA7XG4gIHByaXZhdGUgY3kgPSAzODA7XG4gIHByaXZhdGUgZG9tZVIgPSAyMjA7XG5cbiAgLy8gU3RhdGljIC8gbGF5ZXJlZCBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNreUdsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGFtcEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiYWNrR2xhc3NHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3Vic3RyYXRlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhdGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1pY3JvYmVzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZsb3JhR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZyb250R2xhc3NHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHJvcGxldHNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFydGljbGVzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZyYWN0dXJlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgY29ya1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtb3NzUm9ja1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmZXJuU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBzbmFpbHM6IFNuYWlsQWdlbnRbXSA9IFtdO1xuXG4gIC8vIEludGVyYWN0aXZlIGhpdCB6b25lIGZvciBtaWNyby1mcmFjdHVyZSBwYXRjaGluZ1xuICBwcml2YXRlIGZyYWN0dXJlSGl0Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIC8vIER5bmFtaWMgc2ltdWxhdGlvbiBWRlggcG9vbHNcbiAgcHJpdmF0ZSBkcm9wbGV0czogRHJvcGxldFtdID0gW107XG4gIHByaXZhdGUgbWljcm9iZXM6IE1pY3JvYmVEb3RbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogR2FzUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBwYXRjaEZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIGxhc3RQYXRjaFBvcyA9IHsgeDogMCwgeTogMCB9O1xuXG4gIC8vIEJvdW5kIGxpc3RlbmVycyBmb3IgY2xlYW4gc2h1dGRvd25cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkdyYXplcnNOdWRnZWRCb3VuZD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25MZWFrUGF0Y2hlZEJvdW5kPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RlcnJhcml1bVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU3lzdGVtcyhzaW06IEJpb3NwaGVyZVNpbSwgYXVkaW86IEF1ZGlvQ29udHJvbGxlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29uc2VydmF0b3J5X2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb25zZXJ2YXRvcnlfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzbmFpbCcsICdhc3NldHMvc3ByaXRlcy9zbmFpbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zlcm4nLCAnYXNzZXRzL3Nwcml0ZXMvZmVybi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vc3Nfcm9jaycsICdhc3NldHMvc3ByaXRlcy9tb3NzX3JvY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3JrX3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvY29ya19zZWFsLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLnBhdGNoRmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmRyb3BsZXRzID0gW107XG4gICAgdGhpcy5taWNyb2JlcyA9IFtdO1xuICAgIHRoaXMuZmVyblNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnNuYWlscyA9IFtdO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBjb25zZXJ2YXRvcnkgd29ya2JlbmNoXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NvbnNlcnZhdG9yeV9iZycpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gT3ZlcmhlYWQgc3VubGFtcCAmIGFtYmllbnQgZGF5bGlnaHQgb3ZlcmxheVxuICAgIHRoaXMuc2t5R2xvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5sYW1wR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIDMuIEJhY2sgZ2xhc3MgJiBpbnRlcmlvciBkb21lIGF0bW9zcGhlcmVcbiAgICB0aGlzLmJhY2tHbGFzc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyA0LiBTdHJhdGlmaWVkIHN1YnN0cmF0ZSAoZ3JhdmVsLCBjaGFyY29hbCwgc29pbCkgJiBjdXRhd2F5IHBvbmRcbiAgICB0aGlzLnN1YnN0cmF0ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy53YXRlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5taWNyb2Jlc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gNS4gTHVzaCBmbG9yYSAocHJvY2VkdXJhbCBzdGVtcyArIGZlcm4gc3ByaXRlcyArIG1vc3Mgcm9jaylcbiAgICB0aGlzLmZsb3JhR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLm1vc3NSb2NrU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21vc3Nfcm9jaycpLnNldE9yaWdpbigwLjUsIDAuODUpLnNldERlcHRoKDEyKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBmID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Zlcm4nKS5zZXRPcmlnaW4oMC41LCAwLjkyKS5zZXREZXB0aCgxMyArIGkgKiAwLjEpO1xuICAgICAgaWYgKGkgPT09IDEpIGYuc2V0RmxpcFgodHJ1ZSk7XG4gICAgICB0aGlzLmZlcm5TcHJpdGVzLnB1c2goZik7XG4gICAgfVxuXG4gICAgLy8gNi4gQ3V0ZSBzbmFpbCBncmF6ZXJzICh1cCB0byA0KVxuICAgIGNvbnN0IGluaXRpYWxYcyA9IFstMC40OCwgLTAuMTQsIDAuMTYsIC0wLjMyXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc25haWwnKS5zZXRPcmlnaW4oMC41LCAwLjg4KS5zZXREZXB0aCgxNiArIGkgKiAwLjEpO1xuICAgICAgc3Auc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgc3Aub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0/LnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnNpbS5udWRnZUdyYXplcnMoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLnNuYWlscy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgbng6IGluaXRpYWxYc1tpXSxcbiAgICAgICAgZGlyOiBpICUgMiA9PT0gMCA/IDEgOiAtMSxcbiAgICAgICAgc3BlZWQ6IDAuMDQ1ICsgaSAqIDAuMDA4LFxuICAgICAgICBib2JQaGFzZTogaSAqIDEuNyxcbiAgICAgICAgbXVuY2hUaW1lcjogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDcuIENvcmsgJiBicmFzcyBzZWFsIGF0IGRvbWUgbmVja1xuICAgIHRoaXMuY29ya1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb3JrX3NlYWwnKS5zZXRPcmlnaW4oMC41LCAwLjY1KS5zZXREZXB0aCgxOCk7XG5cbiAgICAvLyA4LiBGcm9udCBnbGFzcyBoaWdobGlnaHRzLCBkcm9wbGV0cywgcGFydGljbGVzLCAmIG1pY3JvLWZyYWN0dXJlXG4gICAgdGhpcy5kcm9wbGV0c0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMuZnJvbnRHbGFzc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjIpO1xuICAgIHRoaXMucGFydGljbGVzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNCk7XG4gICAgdGhpcy5mcmFjdHVyZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjYpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgem9uZSBmb3IgY2xpY2tpbmcvdGFwcGluZyB0aGUgbWljcm8tZnJhY3R1cmVcbiAgICB0aGlzLmZyYWN0dXJlSGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCA3NCwgNzQpXG4gICAgICAuc2V0RGVwdGgoMzApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuZnJhY3R1cmVIaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbT8uc3RhdGUuZnJhY3R1cmUgJiYgdGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5sYXN0UGF0Y2hQb3MgPSB7IHg6IHRoaXMuZnJhY3R1cmVIaXRab25lLngsIHk6IHRoaXMuZnJhY3R1cmVIaXRab25lLnkgfTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnBhdGNoTGVhaygpKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blBhdGNoQnVyc3QodGhpcy5sYXN0UGF0Y2hQb3MueCwgdGhpcy5sYXN0UGF0Y2hQb3MueSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNlZWQgc29pbCBtaWNyb2Jlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgdGhpcy5taWNyb2Jlcy5wdXNoKHtcbiAgICAgICAgbng6IC0wLjc0ICsgKChpICogMzcpICUgMTAwKSAvIDEwMCAqIDAuOTQsXG4gICAgICAgIG55OiAwLjEyICsgKChpICogNTMpICUgMTAwKSAvIDEwMCAqIDAuNTYsXG4gICAgICAgIHBoYXNlOiBpICogMC42MyxcbiAgICAgICAgc2l6ZTogMi4yICsgKGkgJSAzKSAqIDEuMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlZWQgaW5pdGlhbCBjb25kZW5zYXRpb24gZHJvcGxldHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIHRoaXMuZHJvcGxldHMucHVzaCh7XG4gICAgICAgIGFuZ2xlOiAtMS4wOCArIChpIC8gMTUpICogMi4xNixcbiAgICAgICAgeU9mZnNldDogKGkgJSA0KSAqIDYsXG4gICAgICAgIHZ5OiAwLFxuICAgICAgICByYWRpdXM6IDIgKyAoaSAlIDMpICogMC45LFxuICAgICAgICBzbGlkaW5nOiBmYWxzZSxcbiAgICAgICAgYWxwaGE6IDAuNTUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCaW5kIHNpbSBldmVudHMgZm9yIFZGWCBidXJzdHNcbiAgICB0aGlzLm9uR3JhemVyc051ZGdlZEJvdW5kID0gKCkgPT4ge1xuICAgICAgZm9yIChjb25zdCBzbiBvZiB0aGlzLnNuYWlscykge1xuICAgICAgICBzbi5tdW5jaFRpbWVyID0gMS42O1xuICAgICAgICBpZiAoc24uc3ByaXRlLnZpc2libGUpIHtcbiAgICAgICAgICB0aGlzLnNwYXduTXVuY2hQYXJ0aWNsZXMoc24uc3ByaXRlLngsIHNuLnNwcml0ZS55IC0gMTYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLm9uTGVha1BhdGNoZWRCb3VuZCA9ICgpID0+IHtcbiAgICAgIHRoaXMucGF0Y2hGbGFzaFRpbWVyID0gMC43O1xuICAgIH07XG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnNpbS5vbignZ3JhemVycy1udWRnZWQnLCB0aGlzLm9uR3JhemVyc051ZGdlZEJvdW5kKTtcbiAgICAgIHRoaXMuc2ltLm9uKCdsZWFrLXBhdGNoZWQnLCB0aGlzLm9uTGVha1BhdGNoZWRCb3VuZCk7XG4gICAgfVxuXG4gICAgLy8gTGF5b3V0ICYgcmVzaXplIGhhbmRsaW5nXG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbSAmJiB0aGlzLm9uR3JhemVyc051ZGdlZEJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2ltLm9mZignZ3JhemVycy1udWRnZWQnLCB0aGlzLm9uR3JhemVyc051ZGdlZEJvdW5kKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbSAmJiB0aGlzLm9uTGVha1BhdGNoZWRCb3VuZCkge1xuICAgICAgICB0aGlzLnNpbS5vZmYoJ2xlYWstcGF0Y2hlZCcsIHRoaXMub25MZWFrUGF0Y2hlZEJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gQ292ZXItZml0IGNvbnNlcnZhdG9yeSBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gQ29tcHV0ZSBjbGVhciBjZW50ZXIgZG9tZSBzaXplIGxlYXZpbmcgZ2VuZXJvdXMgcm9vbSBmb3IgbGVmdCBnYXVnZXMgJiByaWdodCBjb250cm9sc1xuICAgIGNvbnN0IHNpZGVBbGxvd2FuY2UgPSB3IDwgNzIwID8gMzUwIDogdyA8IDk2MCA/IDQyMCA6IDQ5MDtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgxODAsIHcgLSBzaWRlQWxsb3dhbmNlKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMDAsIGggLSAxMzUpO1xuICAgIHRoaXMuZG9tZVIgPSBNYXRoLm1pbihhdmFpbFcgKiAwLjQ4LCBhdmFpbEggKiAwLjQ0LCAyNDUpO1xuICAgIHRoaXMuY3ggPSB3ICogMC41O1xuICAgIHRoaXMuY3kgPSBoICogMC41NjtcblxuICAgIC8vIFBvc2l0aW9uIGNvcmsgc3RvcHBlciBzbnVnIGF0IHRoZSBkb21lJ3MgZ2xhc3MgbmVja1xuICAgIGNvbnN0IG5lY2tZID0gdGhpcy5jeSAtIHRoaXMuZG9tZVIgKiAxLjAzO1xuICAgIGNvbnN0IGNvcmtTY2FsZSA9ICh0aGlzLmRvbWVSICogMC40MikgLyAyNTI7XG4gICAgdGhpcy5jb3JrU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY3gsIG5lY2tZKS5zZXRTY2FsZShjb3JrU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gbW9zcyByb2NrIG5lYXIgdGhlIHBvbmQgYmFuayBzbyBpdHMgbW9zc3kgY2xvdmVyIHRvcCBwb3BzIGNsZWFybHlcbiAgICBjb25zdCBzb2lsWSA9IHRoaXMuZ2V0U29pbFkoMC4wMik7XG4gICAgY29uc3Qgcm9ja1NjYWxlID0gKHRoaXMuZG9tZVIgKiAwLjM0KSAvIDI0ODtcbiAgICB0aGlzLm1vc3NSb2NrU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY3ggKyB0aGlzLmRvbWVSICogMC4wMiwgc29pbFkgKyB0aGlzLmRvbWVSICogMC4wNSkuc2V0U2NhbGUocm9ja1NjYWxlKS5zZXREZXB0aCgxNC41KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U29pbFkobng6IG51bWJlcik6IG51bWJlciB7XG4gICAgLy8gR2VudGxlIG9yZ2FuaWMgaGlsbCBvbiB0aGUgbGVmdCwgZGlwcGluZyBpbnRvIHRoZSBjdXRhd2F5IHBvbmQgb24gdGhlIHJpZ2h0IChueCA+IDAuMjIpXG4gICAgY29uc3QgYmFzZSA9IHRoaXMuY3kgKyB0aGlzLmRvbWVSICogMC4yNjtcbiAgICBjb25zdCBoaWxsID0gTWF0aC5zaW4oKG54ICsgMC44KSAqIDIuNCkgKiB0aGlzLmRvbWVSICogMC4wNjtcbiAgICBjb25zdCBwb25kRGlwID0gbnggPiAwLjE0ID8gTWF0aC5taW4oMSwgKG54IC0gMC4xNCkgLyAwLjM1KSAqIHRoaXMuZG9tZVIgKiAwLjE4IDogMDtcbiAgICByZXR1cm4gYmFzZSAtIGhpbGwgKyBwb25kRGlwO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgfVxuXG4gICAgY29uc3QgcyA9IHRoaXMuc2ltPy5zdGF0ZTtcbiAgICBpZiAoIXMpIHJldHVybjtcblxuICAgIHRoaXMudXBkYXRlU25haWxzKGR0LCBzLmdyYXplcnMsIHMuZ3JhemVCb29zdERheXMgPiAwKTtcbiAgICB0aGlzLnVwZGF0ZURyb3BsZXRzKGR0LCBzLmNvbmRlbnNhdGlvblJhdGUsIHMubW9pc3R1cmUpO1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0LCBzLm8yLCBzLmZyYWN0dXJlICE9PSBudWxsKTtcblxuICAgIGlmICh0aGlzLnBhdGNoRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMucGF0Y2hGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5wYXRjaEZsYXNoVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3U2t5QW5kTGFtcChzLmRheWxpZ2h0LCBzLmNvbnRyb2xzLmxpZ2h0IC8gMTAwLCBzLmRheVByb2dyZXNzKTtcbiAgICB0aGlzLmRyYXdEb21lQmFjayhzLmRheWxpZ2h0LCBzLmNvMiwgcy5tb2lzdHVyZSk7XG4gICAgdGhpcy5kcmF3U3Vic3RyYXRlQW5kUG9uZChzLmFsZ2FlLCBzLm1vaXN0dXJlKTtcbiAgICB0aGlzLmRyYXdNaWNyb2JlcyhzLm1pY3JvYmVzKTtcbiAgICB0aGlzLmRyYXdGbG9yYShzLnByb2R1Y2Vycywgcy5wbGFudEhlYWx0aCwgcy5kYXlsaWdodCk7XG4gICAgdGhpcy5kcmF3RHJvcGxldHMoKTtcbiAgICB0aGlzLmRyYXdEb21lRnJvbnQocy5tb2lzdHVyZSk7XG4gICAgdGhpcy5kcmF3UGFydGljbGVzKCk7XG4gICAgdGhpcy5kcmF3RnJhY3R1cmUocy5mcmFjdHVyZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNuYWlscyhkdDogbnVtYmVyLCBhY3RpdmVDb3VudDogbnVtYmVyLCBib29zdGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc25haWxTY2FsZSA9ICh0aGlzLmRvbWVSICogMC4xOCkgLyAyNDY7XG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gYm9vc3RlZCA/IDIuNCA6IDEuMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbmFpbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNuID0gdGhpcy5zbmFpbHNbaV07XG4gICAgICBjb25zdCB2aXNpYmxlID0gaSA8IGFjdGl2ZUNvdW50O1xuICAgICAgc24uc3ByaXRlLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgICBpZiAoIXZpc2libGUpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoc24ubXVuY2hUaW1lciA+IDApIHNuLm11bmNoVGltZXIgPSBNYXRoLm1heCgwLCBzbi5tdW5jaFRpbWVyIC0gZHQpO1xuXG4gICAgICBzbi5ueCArPSBzbi5kaXIgKiBzbi5zcGVlZCAqIHNwZWVkTXVsdCAqIGR0O1xuICAgICAgaWYgKHNuLm54ID4gMC4xNikge1xuICAgICAgICBzbi5ueCA9IDAuMTY7XG4gICAgICAgIHNuLmRpciA9IC0xO1xuICAgICAgfSBlbHNlIGlmIChzbi5ueCA8IC0wLjY2KSB7XG4gICAgICAgIHNuLm54ID0gLTAuNjY7XG4gICAgICAgIHNuLmRpciA9IDE7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHggPSB0aGlzLmN4ICsgc24ubnggKiB0aGlzLmRvbWVSO1xuICAgICAgY29uc3QgeSA9IHRoaXMuZ2V0U29pbFkoc24ubngpICsgNDtcbiAgICAgIGNvbnN0IG11bmNoSG9wID0gc24ubXVuY2hUaW1lciA+IDAgPyBNYXRoLmFicyhNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMTQgKyBzbi5ib2JQaGFzZSkpICogNCA6IDA7XG4gICAgICBjb25zdCBzcXVpc2ggPSAxICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIChib29zdGVkID8gOSA6IDMuNSkgKyBzbi5ib2JQaGFzZSkgKiAwLjA0O1xuXG4gICAgICBzbi5zcHJpdGUuc2V0UG9zaXRpb24oeCwgeSAtIG11bmNoSG9wKTtcbiAgICAgIHNuLnNwcml0ZS5zZXRTY2FsZShzbmFpbFNjYWxlICogc3F1aXNoLCBzbmFpbFNjYWxlIC8gc3F1aXNoKTtcbiAgICAgIHNuLnNwcml0ZS5zZXRGbGlwWChzbi5kaXIgPCAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURyb3BsZXRzKGR0OiBudW1iZXIsIGNvbmRlbnNhdGlvblJhdGU6IG51bWJlciwgbW9pc3R1cmU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldENvdW50ID0gTWF0aC5mbG9vcig4ICsgY29uZGVuc2F0aW9uUmF0ZSAqIDE4KTtcbiAgICB3aGlsZSAodGhpcy5kcm9wbGV0cy5sZW5ndGggPCB0YXJnZXRDb3VudCkge1xuICAgICAgdGhpcy5kcm9wbGV0cy5wdXNoKHtcbiAgICAgICAgYW5nbGU6IC0xLjE1ICsgTWF0aC5yYW5kb20oKSAqIDIuMyxcbiAgICAgICAgeU9mZnNldDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIHJhZGl1czogMS44ICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgc2xpZGluZzogZmFsc2UsXG4gICAgICAgIGFscGhhOiAwLjIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZHJvcGxldHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLmRyb3BsZXRzW2ldO1xuICAgICAgaWYgKCFkLnNsaWRpbmcpIHtcbiAgICAgICAgZC5hbHBoYSA9IE1hdGgubWluKDAuNzUsIGQuYWxwaGEgKyBkdCAqICgwLjMgKyBjb25kZW5zYXRpb25SYXRlICogMC41KSk7XG4gICAgICAgIGQucmFkaXVzICs9IGR0ICogKDAuMjUgKyBjb25kZW5zYXRpb25SYXRlICogMC42NSk7XG4gICAgICAgIGlmIChkLnJhZGl1cyA+IDMuNiArIChtb2lzdHVyZSA+IDY1ID8gMCA6IDAuNykpIHtcbiAgICAgICAgICBkLnNsaWRpbmcgPSB0cnVlO1xuICAgICAgICAgIGQudnkgPSAxNCArIE1hdGgucmFuZG9tKCkgKiAxODtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZC52eSArPSA0NSAqIGR0O1xuICAgICAgICBkLnlPZmZzZXQgKz0gZC52eSAqIGR0O1xuICAgICAgICBjb25zdCBtYXhEcm9wID0gdGhpcy5kb21lUiAqIDAuNzI7XG4gICAgICAgIGlmIChkLnlPZmZzZXQgPiBtYXhEcm9wKSB7XG4gICAgICAgICAgZC5hbmdsZSA9IC0xLjEyICsgTWF0aC5yYW5kb20oKSAqIDIuMjQ7XG4gICAgICAgICAgZC55T2Zmc2V0ID0gMDtcbiAgICAgICAgICBkLnZ5ID0gMDtcbiAgICAgICAgICBkLnJhZGl1cyA9IDEuNiArIE1hdGgucmFuZG9tKCkgKiAxLjA7XG4gICAgICAgICAgZC5zbGlkaW5nID0gZmFsc2U7XG4gICAgICAgICAgZC5hbHBoYSA9IDAuMTU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyLCBvMjogbnVtYmVyLCBoYXNMZWFrOiBib29sZWFuKTogdm9pZCB7XG4gICAgLy8gR2VudGxlIHJpc2luZyBPMiBveHlnZW4gbWljcm8tYnViYmxlcyBmcm9tIHBsYW50cyAmIHBvbmRcbiAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgMzYgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogKDIuNSArIChvMiAvIDEwMCkgKiA1KSkge1xuICAgICAgY29uc3QgZnJvbVBvbmQgPSBNYXRoLnJhbmRvbSgpIDwgMC40NTtcbiAgICAgIGNvbnN0IG54ID0gZnJvbVBvbmQgPyAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUgOiAtMC42MiArIE1hdGgucmFuZG9tKCkgKiAwLjc1O1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmN4ICsgbnggKiB0aGlzLmRvbWVSO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLmdldFNvaWxZKG54KSAtIDY7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogc3gsXG4gICAgICAgIHk6IHN5LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgIHZ5OiAtMTYgLSBNYXRoLnJhbmRvbSgpICogMTYsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuNiArIE1hdGgucmFuZG9tKCkgKiAxLjIsXG4gICAgICAgIGNvbG9yOiBmcm9tUG9uZCA/IDB4YzhmNGZmIDogMHhkOWZmZTQsXG4gICAgICAgIHJhZGl1czogMiArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBIaXNzaW5nIHNpbHZlcnktY3lhbiBPMiBwYXJ0aWNsZXMgZXNjYXBpbmcgZnJvbSBtaWNyby1mcmFjdHVyZVxuICAgIGNvbnN0IGZyYWMgPSB0aGlzLnNpbT8uc3RhdGUuZnJhY3R1cmU7XG4gICAgaWYgKGhhc0xlYWsgJiYgZnJhYyAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAyNikge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRGcmFjdHVyZVdvcmxkUG9zKGZyYWMuYW5nbGUpO1xuICAgICAgY29uc3Qgb3V0RGlyWCA9IE1hdGguc2luKGZyYWMuYW5nbGUpO1xuICAgICAgY29uc3Qgb3V0RGlyWSA9IC1NYXRoLmNvcyhmcmFjLmFuZ2xlKTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBwb3MueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYsXG4gICAgICAgIHk6IHBvcy55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNixcbiAgICAgICAgdng6IG91dERpclggKiAoNTUgKyBNYXRoLnJhbmRvbSgpICogNDUpICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICAgIHZ5OiBvdXREaXJZICogKDU1ICsgTWF0aC5yYW5kb20oKSAqIDQ1KSAtIDEwLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIGNvbG9yOiAweGFlZjJmZixcbiAgICAgICAgcmFkaXVzOiAyLjQgKyBNYXRoLnJhbmRvbSgpICogMi4wLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduTXVuY2hQYXJ0aWNsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MixcbiAgICAgICAgdnk6IC0yNSAtIE1hdGgucmFuZG9tKCkgKiAzNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuMyxcbiAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gMHg3YmUwODggOiAweGZmZTQ4NCxcbiAgICAgICAgcmFkaXVzOiAyLjgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGF0Y2hCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gMTYpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA1NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweDYyZTg5NiA6IDB4ZmZmM2IwLFxuICAgICAgICByYWRpdXM6IDMuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NreUFuZExhbXAoZGF5bGlnaHQ6IG51bWJlciwgbGFtcE5vcm06IG51bWJlciwgZGF5UHJvZ3Jlc3M6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFN1YnRsZSBkYXkvbmlnaHQgYW1iaWVudCB0aW50IG92ZXIgY29uc2VydmF0b3J5XG4gICAgdGhpcy5za3lHbG93R2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgbmlnaHRBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKCgwLjY1IC0gZGF5bGlnaHQpICogMC41MiwgMCwgMC4zNCk7XG4gICAgaWYgKG5pZ2h0QWxwaGEgPiAwLjAxKSB7XG4gICAgICB0aGlzLnNreUdsb3dHZnguZmlsbFN0eWxlKDB4MWIyODQ4LCBuaWdodEFscGhhKTtcbiAgICAgIHRoaXMuc2t5R2xvd0dmeC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBXYXJtIG92ZXJoZWFkIGJvdGFuaWNhbCBzdW5sYW1wIGdsb3cgY29uZVxuICAgIHRoaXMubGFtcEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGxhbXBBbHBoYSA9IDAuMDYgKyBsYW1wTm9ybSAqIDAuMjIgKiAoMC41NSArIGRheWxpZ2h0ICogMC40NSk7XG4gICAgY29uc3QgdG9wWSA9IE1hdGgubWF4KDAsIHRoaXMuY3kgLSB0aGlzLmRvbWVSICogMS42NSk7XG4gICAgdGhpcy5sYW1wR2Z4LmZpbGxTdHlsZSgweGZmZTc5YiwgbGFtcEFscGhhKTtcbiAgICB0aGlzLmxhbXBHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5sYW1wR2Z4Lm1vdmVUbyh0aGlzLmN4IC0gdGhpcy5kb21lUiAqIDAuMjgsIHRvcFkpO1xuICAgIHRoaXMubGFtcEdmeC5saW5lVG8odGhpcy5jeCArIHRoaXMuZG9tZVIgKiAwLjI4LCB0b3BZKTtcbiAgICB0aGlzLmxhbXBHZngubGluZVRvKHRoaXMuY3ggKyB0aGlzLmRvbWVSICogMS4xMiwgdGhpcy5jeSArIHRoaXMuZG9tZVIgKiAwLjQ1KTtcbiAgICB0aGlzLmxhbXBHZngubGluZVRvKHRoaXMuY3ggLSB0aGlzLmRvbWVSICogMS4xMiwgdGhpcy5jeSArIHRoaXMuZG9tZVIgKiAwLjQ1KTtcbiAgICB0aGlzLmxhbXBHZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5sYW1wR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBTbWFsbCBzdW4vbW9vbiBhcmMgaW5kaWNhdG9yIHN1YnRseSBiZWhpbmQgZG9tZSB0b3BcbiAgICBjb25zdCBvcmJpdEFuZ2xlID0gLU1hdGguUEkgKiAwLjg1ICsgZGF5UHJvZ3Jlc3MgKiBNYXRoLlBJICogMC43O1xuICAgIGNvbnN0IG94ID0gdGhpcy5jeCArIE1hdGguY29zKG9yYml0QW5nbGUpICogdGhpcy5kb21lUiAqIDEuMjQ7XG4gICAgY29uc3Qgb3kgPSB0aGlzLmN5ICsgTWF0aC5zaW4ob3JiaXRBbmdsZSkgKiB0aGlzLmRvbWVSICogMS4xMjtcbiAgICBjb25zdCBpc0RheSA9IGRheVByb2dyZXNzIDwgMC42NTtcbiAgICB0aGlzLmxhbXBHZnguZmlsbFN0eWxlKGlzRGF5ID8gMHhmZmQ3NmEgOiAweGNiZDhmZiwgMC43Mik7XG4gICAgdGhpcy5sYW1wR2Z4LmZpbGxDaXJjbGUob3gsIG95LCBpc0RheSA/IDEyIDogOSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEb21lQmFjayhkYXlsaWdodDogbnVtYmVyLCBjbzI6IG51bWJlciwgbW9pc3R1cmU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmJhY2tHbGFzc0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgciA9IHRoaXMuZG9tZVI7XG5cbiAgICAvLyBTb2Z0IHNoYWRvdyB1bmRlciB3b29kZW4gcGVkZXN0YWwgb24gY29uc2VydmF0b3J5IHRhYmxlXG4gICAgZy5maWxsU3R5bGUoMHgzYTJhMWMsIDAuMjYpO1xuICAgIGcuZmlsbEVsbGlwc2UodGhpcy5jeCwgdGhpcy5jeSArIHIgKiAwLjgyLCByICogMi4wOCwgciAqIDAuMjYpO1xuXG4gICAgLy8gV2FybSBvYWsgYmFzZSBwZWRlc3RhbFxuICAgIGcuZmlsbFN0eWxlKDB4N2M1NDMzLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmN4IC0gciAqIDAuOTgsIHRoaXMuY3kgKyByICogMC42NCwgciAqIDEuOTYsIHIgKiAwLjIsIDE0KTtcbiAgICBnLmZpbGxTdHlsZSgweDlhNmI0MywgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodGhpcy5jeCAtIHIgKiAwLjk0LCB0aGlzLmN5ICsgciAqIDAuNjQsIHIgKiAxLjg4LCByICogMC4wOCwgMTApO1xuICAgIGcubGluZVN0eWxlKDMsIDB4NDUyZDFhLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5jeCAtIHIgKiAwLjk4LCB0aGlzLmN5ICsgciAqIDAuNjQsIHIgKiAxLjk2LCByICogMC4yLCAxNCk7XG5cbiAgICAvLyBJbnRlcmlvciBnbGFzcyBkb21lIGJhY2tkcm9wIGZpbGwgKHdhcm0gc3VubGl0IGFpciB2cyBoYXp5IENPMiB2cyBodW1pZCBtaXN0KVxuICAgIGNvbnN0IGFpckNvbG9yID1cbiAgICAgIGNvMiA+IDcwID8gMHhkOWQyYjggOiBkYXlsaWdodCA+IDAuNDUgPyAweGYyZmFmNCA6IDB4YmZkNGU2O1xuICAgIGNvbnN0IGFpckFscGhhID0gMC4zNCArIChtb2lzdHVyZSAvIDEwMCkgKiAwLjE0O1xuICAgIGcuZmlsbFN0eWxlKGFpckNvbG9yLCBhaXJBbHBoYSk7XG4gICAgdGhpcy50cmFjZURvbWVQYXRoKGcsIHIpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJhY2VEb21lUGF0aChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VZID0gdGhpcy5jeSArIHIgKiAwLjY0O1xuICAgIGNvbnN0IG5lY2tIYWxmVyA9IHIgKiAwLjIyO1xuICAgIGNvbnN0IG5lY2tUb3BZID0gdGhpcy5jeSAtIHIgKiAwLjk4O1xuXG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh0aGlzLmN4IC0gciAqIDAuOTIsIGJhc2VZKTtcbiAgICBnLmxpbmVUbyh0aGlzLmN4IC0gciAqIDAuOTIsIHRoaXMuY3kgKyByICogMC4wMik7XG4gICAgLy8gTGVmdCBjdXJ2ZWQgc2hvdWxkZXIgdXAgdG8gYm90dGxlIG5lY2tcbiAgICBnLmFyYyh0aGlzLmN4LCB0aGlzLmN5ICsgciAqIDAuMDIsIHIgKiAwLjkyLCBNYXRoLlBJLCBNYXRoLlBJICogMS40MiwgZmFsc2UpO1xuICAgIGcubGluZVRvKHRoaXMuY3ggLSBuZWNrSGFsZlcsIG5lY2tUb3BZKTtcbiAgICBnLmxpbmVUbyh0aGlzLmN4ICsgbmVja0hhbGZXLCBuZWNrVG9wWSk7XG4gICAgZy5hcmModGhpcy5jeCwgdGhpcy5jeSArIHIgKiAwLjAyLCByICogMC45MiwgTWF0aC5QSSAqIDEuNTgsIE1hdGguUEkgKiAyLCBmYWxzZSk7XG4gICAgZy5saW5lVG8odGhpcy5jeCArIHIgKiAwLjkyLCBiYXNlWSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1YnN0cmF0ZUFuZFBvbmQoYWxnYWU6IG51bWJlciwgbW9pc3R1cmU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnN1YnN0cmF0ZUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgciA9IHRoaXMuZG9tZVI7XG4gICAgY29uc3QgbGVmdFggPSB0aGlzLmN4IC0gciAqIDAuOTA7XG4gICAgY29uc3QgcmlnaHRYID0gdGhpcy5jeCArIHIgKiAwLjkwO1xuICAgIGNvbnN0IGJhc2VZID0gdGhpcy5jeSArIHIgKiAwLjYzO1xuXG4gICAgLy8gMS4gQm90dG9tIGRyYWluYWdlIGdyYXZlbCBsYXllclxuICAgIGcuZmlsbFN0eWxlKDB4YTg5YjhhLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0WCwgYmFzZVkgLSByICogMC4xNCwgciAqIDEuODAsIHIgKiAwLjE0LCB7IHRsOiA0LCB0cjogNCwgYmw6IDEwLCBicjogMTAgfSk7XG4gICAgLy8gTGl0dGxlIHBlYmJsZXNcbiAgICBnLmZpbGxTdHlsZSgweDdjNzA2MiwgMC42NSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBweCA9IGxlZnRYICsgMTIgKyAoaSAvIDE1KSAqIChyICogMS44MCAtIDI0KTtcbiAgICAgIGNvbnN0IHB5ID0gYmFzZVkgLSByICogMC4wNyArICgoaSAlIDMpIC0gMSkgKiA0O1xuICAgICAgZy5maWxsRWxsaXBzZShweCwgcHksIDEwICsgKGkgJSAzKSAqIDMsIDYpO1xuICAgIH1cblxuICAgIC8vIDIuIEFjdGl2YXRlZCBjaGFyY29hbCBmaWx0ZXIgYmFuZFxuICAgIGcuZmlsbFN0eWxlKDB4M2EzNzM1LCAwLjkyKTtcbiAgICBnLmZpbGxSZWN0KGxlZnRYLCBiYXNlWSAtIHIgKiAwLjIxLCByICogMS44MCwgciAqIDAuMDc1KTtcblxuICAgIC8vIDMuIFJpY2ggbG9hbSBzb2lsIGxheWVyIChkYXJrZXIgd2hlbiBtb2lzdCwgcGFsZXIgd2hlbiBkcnkpXG4gICAgY29uc3Qgc29pbENvbG9yID0gbW9pc3R1cmUgPCAzMCA/IDB4N2M1ZDQxIDogbW9pc3R1cmUgPiA3MiA/IDB4NDUyZjFlIDogMHg1ZDQwMjk7XG4gICAgZy5maWxsU3R5bGUoc29pbENvbG9yLCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGxlZnRYLCBiYXNlWSAtIHIgKiAwLjIwKTtcbiAgICBjb25zdCBzdGVwcyA9IDIyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IG54ID0gLTAuOSArIChpIC8gc3RlcHMpICogMS44O1xuICAgICAgZy5saW5lVG8odGhpcy5jeCArIG54ICogciwgdGhpcy5nZXRTb2lsWShueCkpO1xuICAgIH1cbiAgICBnLmxpbmVUbyhyaWdodFgsIGJhc2VZIC0gciAqIDAuMjApO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gU29mdCBtb3NzeSB0b3AgcmltIG9uIHNvaWwgKGxlZnQvY2VudGVyKVxuICAgIGcubGluZVN0eWxlKDUsIDB4NWM5YzUwLCAwLjg1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IG54ID0gLTAuODggKyAoaSAvIDE0KSAqIDEuMDQ7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuY3ggKyBueCAqIHI7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuZ2V0U29pbFkobngpO1xuICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHN4LCBzeSk7XG4gICAgICBlbHNlIGcubGluZVRvKHN4LCBzeSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gNC4gQ3V0YXdheSBQb25kIC8gV2F0ZXIgUG9vbCBvbiB0aGUgcmlnaHQgc2lkZVxuICAgIGNvbnN0IHdnID0gdGhpcy53YXRlckdmeDtcbiAgICB3Zy5jbGVhcigpO1xuICAgIGNvbnN0IHBvbmRMZWZ0ID0gdGhpcy5jeCArIHIgKiAwLjE0O1xuICAgIGNvbnN0IHBvbmRSaWdodCA9IHRoaXMuY3ggKyByICogMC45MDtcbiAgICBjb25zdCB3YXRlckxldmVsWSA9IHRoaXMuY3kgKyByICogMC4zMCArICgxIC0gbW9pc3R1cmUgLyAxMDApICogciAqIDAuMDg7XG4gICAgY29uc3QgcG9uZEJvdHRvbVkgPSBiYXNlWSAtIHIgKiAwLjIwO1xuXG4gICAgLy8gQmxlbmQgcG9uZCBjb2xvciBmcm9tIGNyeXN0YWwgYXF1YSB0byBlbWVyYWxkIGFsZ2FlLWJsb29tIGdyZWVuXG4gICAgY29uc3QgYWxnYWVUID0gUGhhc2VyLk1hdGguQ2xhbXAoKGFsZ2FlIC0gMTUpIC8gNzAsIDAsIDEpO1xuICAgIGNvbnN0IHdhdGVyQ29sb3IgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlcnBvbGF0ZS5Db2xvcldpdGhDb2xvcihcbiAgICAgIFBoYXNlci5EaXNwbGF5LkNvbG9yLlZhbHVlVG9Db2xvcigweDQ1YjZkNiksXG4gICAgICBQaGFzZXIuRGlzcGxheS5Db2xvci5WYWx1ZVRvQ29sb3IoMHgzZjljNDYpLFxuICAgICAgMTAwLFxuICAgICAgTWF0aC5yb3VuZChhbGdhZVQgKiAxMDApXG4gICAgKTtcbiAgICBjb25zdCB3SGV4ID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3Iod2F0ZXJDb2xvci5yLCB3YXRlckNvbG9yLmcsIHdhdGVyQ29sb3IuYik7XG5cbiAgICB3Zy5maWxsU3R5bGUod0hleCwgMC44Mik7XG4gICAgd2cuYmVnaW5QYXRoKCk7XG4gICAgd2cubW92ZVRvKHBvbmRMZWZ0LCB3YXRlckxldmVsWSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gODsgaSsrKSB7XG4gICAgICBjb25zdCBweCA9IHBvbmRMZWZ0ICsgKGkgLyA4KSAqIChwb25kUmlnaHQgLSBwb25kTGVmdCk7XG4gICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDIuNiArIGkgKiAwLjkpICogMi4yO1xuICAgICAgd2cubGluZVRvKHB4LCB3YXRlckxldmVsWSArIHdhdmUpO1xuICAgIH1cbiAgICB3Zy5saW5lVG8ocG9uZFJpZ2h0LCBwb25kQm90dG9tWSk7XG4gICAgd2cubGluZVRvKHBvbmRMZWZ0ICsgciAqIDAuMDgsIHBvbmRCb3R0b21ZKTtcbiAgICB3Zy5jbG9zZVBhdGgoKTtcbiAgICB3Zy5maWxsUGF0aCgpO1xuXG4gICAgLy8gQWxnYWUgYmxvb20gY2xvdWRzIGZsb2F0aW5nIGluc2lkZSBwb25kIHdoZW4gYWxnYWUgaXMgZWxldmF0ZWRcbiAgICBpZiAoYWxnYWUgPiAyNCkge1xuICAgICAgY29uc3QgY2xvdWRDb3VudCA9IE1hdGguZmxvb3IoKGFsZ2FlIC0gMTgpIC8gMTApO1xuICAgICAgd2cuZmlsbFN0eWxlKDB4NjNjOTViLCAwLjQyICsgYWxnYWVUICogMC4zNSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNsb3VkQ291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBheCA9IHBvbmRMZWZ0ICsgciAqIDAuMTIgKyAoKGkgKiAyOSkgJSAxMDApIC8gMTAwICogKHIgKiAwLjU2KTtcbiAgICAgICAgY29uc3QgYXkgPSB3YXRlckxldmVsWSArIDEwICsgKChpICogMTkpICUgMTAwKSAvIDEwMCAqIChwb25kQm90dG9tWSAtIHdhdGVyTGV2ZWxZIC0gMTYpO1xuICAgICAgICBjb25zdCBkcmlmdCA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjQgKyBpKSAqIDQ7XG4gICAgICAgIHdnLmZpbGxFbGxpcHNlKGF4ICsgZHJpZnQsIGF5LCAxNCArIGFsZ2FlVCAqIDEyLCA2ICsgYWxnYWVUICogNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3Agd2F0ZXIgc3VyZmFjZSBzaGltbWVyIGxpbmVcbiAgICB3Zy5saW5lU3R5bGUoMiwgMHhkZmZhZmYsIDAuNzUpO1xuICAgIHdnLmJlZ2luUGF0aCgpO1xuICAgIHdnLm1vdmVUbyhwb25kTGVmdCArIDYsIHdhdGVyTGV2ZWxZKTtcbiAgICB3Zy5saW5lVG8ocG9uZFJpZ2h0IC0gOCwgd2F0ZXJMZXZlbFkpO1xuICAgIHdnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01pY3JvYmVzKG1pY3JvYmVzTGV2ZWw6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLm1pY3JvYmVzR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCByID0gdGhpcy5kb21lUjtcbiAgICBjb25zdCBiYXNlWSA9IHRoaXMuY3kgKyByICogMC42MyAtIHIgKiAwLjIxO1xuICAgIGNvbnN0IGFjdGl2ZURvdHMgPSBNYXRoLmZsb29yKChtaWNyb2Jlc0xldmVsIC8gMTAwKSAqIHRoaXMubWljcm9iZXMubGVuZ3RoKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYWN0aXZlRG90czsgaSsrKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5taWNyb2Jlc1tpXTtcbiAgICAgIGNvbnN0IHggPSB0aGlzLmN4ICsgbS5ueCAqIHI7XG4gICAgICBjb25zdCB0b3BZID0gdGhpcy5nZXRTb2lsWShtLm54KSArIDY7XG4gICAgICBjb25zdCB5ID0gdG9wWSArIG0ubnkgKiBNYXRoLm1heCgxMiwgYmFzZVkgLSB0b3BZKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC40NSArIDAuNTUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMy4xICsgbS5waGFzZSk7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4ODhmMmMyLCAwLjI4ICogcHVsc2UpO1xuICAgICAgZy5maWxsQ2lyY2xlKHgsIHksIG0uc2l6ZSAqIDIuMSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGY5ZTU4YiwgMC44NSAqIHB1bHNlKTtcbiAgICAgIGcuZmlsbENpcmNsZSh4LCB5LCBtLnNpemUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Zsb3JhKHByb2R1Y2VyczogbnVtYmVyLCBwbGFudEhlYWx0aDogbnVtYmVyLCBkYXlsaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuZG9tZVI7XG4gICAgLy8gU2NhbGUgZmVybiBzcHJpdGVzIHNtb290aGx5IHdpdGggcHJvZHVjZXIgYmlvbWFzc1xuICAgIGNvbnN0IGdyb3d0aCA9IFBoYXNlci5NYXRoLkNsYW1wKDAuNDUgKyAocHJvZHVjZXJzIC8gMTAwKSAqIDAuOTIsIDAuMzUsIDEuMzgpO1xuICAgIC8vIFRpbnQgc2xpZ2h0bHkgZ29sZGVuLW9saXZlIHdoZW4gd2lsdGluZ1xuICAgIGNvbnN0IHdpbHRUaW50ID1cbiAgICAgIHBsYW50SGVhbHRoIDwgMC42MlxuICAgICAgICA/IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVycG9sYXRlLkNvbG9yV2l0aENvbG9yKFxuICAgICAgICAgICAgUGhhc2VyLkRpc3BsYXkuQ29sb3IuVmFsdWVUb0NvbG9yKDB4ZmZmZmZmKSxcbiAgICAgICAgICAgIFBoYXNlci5EaXNwbGF5LkNvbG9yLlZhbHVlVG9Db2xvcigweGM5YjQ2OCksXG4gICAgICAgICAgICAxMDAsXG4gICAgICAgICAgICBNYXRoLnJvdW5kKCgxIC0gcGxhbnRIZWFsdGggLyAwLjYyKSAqIDEwMClcbiAgICAgICAgICApXG4gICAgICAgIDogbnVsbDtcbiAgICBjb25zdCB0aW50SGV4ID0gd2lsdFRpbnRcbiAgICAgID8gUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3Iod2lsdFRpbnQuciwgd2lsdFRpbnQuZywgd2lsdFRpbnQuYilcbiAgICAgIDogMHhmZmZmZmY7XG5cbiAgICBjb25zdCBwbGFjZW1lbnRzID0gW1xuICAgICAgeyBueDogLTAuNTYsIHNjYWxlTXVsdDogMC45NSwgc3dheU9mZjogMC4wIH0sXG4gICAgICB7IG54OiAtMC4wMiwgc2NhbGVNdWx0OiAxLjEyLCBzd2F5T2ZmOiAxLjQgfSxcbiAgICAgIHsgbng6IC0wLjM0LCBzY2FsZU11bHQ6IDAuNzgsIHN3YXlPZmY6IDIuNyB9LFxuICAgIF07XG5cbiAgICBjb25zdCBiYXNlU2NhbGUgPSAociAqIDAuNTYpIC8gMjQ2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5mZXJuU3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmZlcm5TcHJpdGVzW2ldO1xuICAgICAgY29uc3QgcCA9IHBsYWNlbWVudHNbaV07XG4gICAgICBjb25zdCBzeCA9IHRoaXMuY3ggKyBwLm54ICogcjtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5nZXRTb2lsWShwLm54KSArIDY7XG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqICgxLjIgKyBkYXlsaWdodCAqIDAuNykgKyBwLnN3YXlPZmYpICogMC4wNDU7XG4gICAgICBjb25zdCBkcm9vcCA9ICgxIC0gcGxhbnRIZWFsdGgpICogMC4xNiAqIChpID09PSAxID8gMSA6IC0xKTtcblxuICAgICAgc3Auc2V0UG9zaXRpb24oc3gsIHN5KTtcbiAgICAgIHNwLnNldFNjYWxlKGJhc2VTY2FsZSAqIHAuc2NhbGVNdWx0ICogZ3Jvd3RoKTtcbiAgICAgIHNwLnNldFJvdGF0aW9uKHN3YXkgKyBkcm9vcCk7XG4gICAgICBpZiAod2lsdFRpbnQpIHtcbiAgICAgICAgc3Auc2V0VGludCh0aW50SGV4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNwLmNsZWFyVGludCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEV4dHJhIHByb2NlZHVyYWwgbGVhZnkgc2hvb3RzIHdoZW4gcHJvZHVjZXJzID4gNjIlIChzaG93cyBsdXNoIG92ZXJncm93dGggY2xlYXJseSEpXG4gICAgY29uc3QgZyA9IHRoaXMuZmxvcmFHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmIChwcm9kdWNlcnMgPiA1OCkge1xuICAgICAgY29uc3QgZXh0cmFTaG9vdHMgPSBNYXRoLmZsb29yKChwcm9kdWNlcnMgLSA1NSkgLyA3KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXh0cmFTaG9vdHM7IGkrKykge1xuICAgICAgICBjb25zdCBueCA9IC0wLjcyICsgKGkgLyBNYXRoLm1heCgxLCBleHRyYVNob290cykpICogMC44NDtcbiAgICAgICAgY29uc3QgYnggPSB0aGlzLmN4ICsgbnggKiByO1xuICAgICAgICBjb25zdCBieSA9IHRoaXMuZ2V0U29pbFkobngpICsgMjtcbiAgICAgICAgY29uc3QgaCA9ICgxOCArIChpICUgMykgKiAxMikgKiBncm93dGg7XG4gICAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMS44ICsgaSkgKiA2O1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCAweDNiN2Q0OCwgMC45KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oYngsIGJ5KTtcbiAgICAgICAgZy5saW5lVG8oYnggKyBzd2F5LCBieSAtIGgpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgZy5maWxsU3R5bGUocGxhbnRIZWFsdGggPCAwLjYgPyAweDliYjA0ZCA6IDB4NGRiNTYzLCAwLjk1KTtcbiAgICAgICAgZy5maWxsRWxsaXBzZShieCArIHN3YXkgLSA1LCBieSAtIGgsIDEwLCA2KTtcbiAgICAgICAgZy5maWxsRWxsaXBzZShieCArIHN3YXkgKyA1LCBieSAtIGggKyAzLCAxMCwgNik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJvcGxldHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZHJvcGxldHNHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHIgPSB0aGlzLmRvbWVSICogMC44OTtcbiAgICBjb25zdCBhcmNDeSA9IHRoaXMuY3kgKyB0aGlzLmRvbWVSICogMC4wMjtcblxuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRyb3BsZXRzKSB7XG4gICAgICBjb25zdCBheCA9IHRoaXMuY3ggKyBNYXRoLnNpbihkLmFuZ2xlKSAqIHI7XG4gICAgICBjb25zdCBheSA9IGFyY0N5IC0gTWF0aC5jb3MoZC5hbmdsZSkgKiByICsgZC55T2Zmc2V0O1xuICAgICAgaWYgKGF5ID4gdGhpcy5jeSArIHRoaXMuZG9tZVIgKiAwLjM2KSBjb250aW51ZTtcblxuICAgICAgZy5maWxsU3R5bGUoMHhkZmY4ZmYsIGQuYWxwaGEpO1xuICAgICAgZy5maWxsRWxsaXBzZShheCwgYXksIGQucmFkaXVzICogMS43LCBkLnJhZGl1cyAqIChkLnNsaWRpbmcgPyAyLjYgOiAxLjkpKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCBkLmFscGhhICogMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZShheCAtIGQucmFkaXVzICogMC4zLCBheSAtIGQucmFkaXVzICogMC4zNSwgZC5yYWRpdXMgKiAwLjQyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEb21lRnJvbnQobW9pc3R1cmU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZyb250R2xhc3NHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHIgPSB0aGlzLmRvbWVSO1xuXG4gICAgLy8gU3VidGxlIG1pc3R5IGdsYXNzIGhhemUgYXQgaGlnaCBodW1pZGl0eVxuICAgIGlmIChtb2lzdHVyZSA+IDcwKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgKChtb2lzdHVyZSAtIDcwKSAvIDMwKSAqIDAuMTUpO1xuICAgICAgdGhpcy50cmFjZURvbWVQYXRoKGcsIHIgKiAwLjk4KTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCBvdXRlciBnbGFzcyBkb21lIG91dGxpbmVcbiAgICBnLmxpbmVTdHlsZSg0LCAweDRkNmI3NSwgMC43Mik7XG4gICAgdGhpcy50cmFjZURvbWVQYXRoKGcsIHIpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gSW5uZXIgZ2xhc3MgcmltIGdsZWFtXG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuNTUpO1xuICAgIHRoaXMudHJhY2VEb21lUGF0aChnLCByICogMC45NzUpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQ3VydmVkIHNwZWN1bGFyIGdsYXNzIHJlZmxlY3Rpb24gYXJjcyAobGVmdCAmIHJpZ2h0IHNob3VsZGVycylcbiAgICBnLmxpbmVTdHlsZSg3LCAweGZmZmZmZiwgMC40Mik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyh0aGlzLmN4LCB0aGlzLmN5ICsgciAqIDAuMDIsIHIgKiAwLjgyLCBNYXRoLlBJICogMS4xMiwgTWF0aC5QSSAqIDEuMzYsIGZhbHNlKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGcubGluZVN0eWxlKDMuNSwgMHhmZmZmZmYsIDAuMzIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmModGhpcy5jeCwgdGhpcy5jeSArIHIgKiAwLjAyLCByICogMC44MywgTWF0aC5QSSAqIDEuNjcsIE1hdGguUEkgKiAxLjg0LCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBHbGFzcyBib3R0bGUgbmVjayBsaXAgY29sbGFyIGFyb3VuZCBjb3JrXG4gICAgY29uc3QgbmVja0hhbGZXID0gciAqIDAuMjQ7XG4gICAgY29uc3QgbmVja1RvcFkgPSB0aGlzLmN5IC0gciAqIDAuOTk7XG4gICAgZy5maWxsU3R5bGUoMHhkOGVlZjIsIDAuNjUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRoaXMuY3ggLSBuZWNrSGFsZlcsIG5lY2tUb3BZIC0gNCwgbmVja0hhbGZXICogMiwgMTIsIDYpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHg0ZDZiNzUsIDAuOCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLmN4IC0gbmVja0hhbGZXLCBuZWNrVG9wWSAtIDQsIG5lY2tIYWxmVyAqIDIsIDEyLCA2KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wYXJ0aWNsZXNHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEgKiAwLjg1KTtcbiAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5yYWRpdXMgKiAoMC42ICsgYWxwaGEgKiAwLjUpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEZyYWN0dXJlV29ybGRQb3MoYW5nbGU6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgciA9IHRoaXMuZG9tZVIgKiAwLjkxO1xuICAgIGNvbnN0IGFyY0N5ID0gdGhpcy5jeSArIHRoaXMuZG9tZVIgKiAwLjAyO1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmN4ICsgTWF0aC5zaW4oYW5nbGUpICogcixcbiAgICAgIHk6IGFyY0N5IC0gTWF0aC5jb3MoYW5nbGUpICogcixcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnJhY3R1cmUoZnJhY3R1cmU6IHsgYW5nbGU6IG51bWJlciB9IHwgbnVsbCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZyYWN0dXJlR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGlmICh0aGlzLnBhdGNoRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnBhdGNoRmxhc2hUaW1lciAvIDAuNztcbiAgICAgIGcuZmlsbFN0eWxlKDB4NTJlMDg5LCBhICogMC41NSk7XG4gICAgICBnLmZpbGxDaXJjbGUodGhpcy5sYXN0UGF0Y2hQb3MueCwgdGhpcy5sYXN0UGF0Y2hQb3MueSwgMjYgKiAoMS40IC0gYSAqIDAuNCkpO1xuICAgIH1cblxuICAgIGlmICghZnJhY3R1cmUpIHtcbiAgICAgIHRoaXMuZnJhY3R1cmVIaXRab25lLnNldFBvc2l0aW9uKHRoaXMuY3gsIHRoaXMuY3kpO1xuICAgICAgaWYgKHRoaXMuZnJhY3R1cmVIaXRab25lLmlucHV0Py5lbmFibGVkKSB7XG4gICAgICAgIHRoaXMuZnJhY3R1cmVIaXRab25lLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0RnJhY3R1cmVXb3JsZFBvcyhmcmFjdHVyZS5hbmdsZSk7XG4gICAgdGhpcy5mcmFjdHVyZUhpdFpvbmUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICBpZiAoIXRoaXMuZnJhY3R1cmVIaXRab25lLmlucHV0Py5lbmFibGVkKSB7XG4gICAgICB0aGlzLmZyYWN0dXJlSGl0Wm9uZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgfVxuXG4gICAgLy8gUHVsc2luZyB3YXJuaW5nIHRhcmdldCByaW5nIHNvIHRoZSBwbGF5ZXIgaW1tZWRpYXRlbHkgc2VlcyB0aGUgbGVha1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDgpO1xuICAgIGcubGluZVN0eWxlKDMuNSwgMHhlODQ4NDgsIDAuNTUgKyBwdWxzZSAqIDAuNDUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgMjIgKyBwdWxzZSAqIDkpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmY2YjZiLCAwLjE2ICsgcHVsc2UgKiAwLjE0KTtcbiAgICBnLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCAyMCk7XG5cbiAgICAvLyBDcmlzcCBqYWdnZWQgaGFpcmxpbmUgZ2xhc3MgY3JhY2tcbiAgICBnLmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgMC45NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwb3MueCAtIDEzLCBwb3MueSAtIDEwKTtcbiAgICBnLmxpbmVUbyhwb3MueCAtIDMsIHBvcy55IC0gMik7XG4gICAgZy5saW5lVG8ocG9zLnggKyAyLCBwb3MueSArIDQpO1xuICAgIGcubGluZVRvKHBvcy54ICsgMTQsIHBvcy55ICsgMTEpO1xuICAgIGcubW92ZVRvKHBvcy54IC0gMywgcG9zLnkgLSAyKTtcbiAgICBnLmxpbmVUbyhwb3MueCArIDgsIHBvcy55IC0gMTEpO1xuICAgIGcubW92ZVRvKHBvcy54ICsgMiwgcG9zLnkgKyA0KTtcbiAgICBnLmxpbmVUbyhwb3MueCAtIDksIHBvcy55ICsgMTIpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5saW5lU3R5bGUoMS42LCAweDJjNDI0ZCwgMC44NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwb3MueCAtIDEyLCBwb3MueSAtIDkpO1xuICAgIGcubGluZVRvKHBvcy54IC0gMiwgcG9zLnkgLSAxKTtcbiAgICBnLmxpbmVUbyhwb3MueCArIDMsIHBvcy55ICsgNSk7XG4gICAgZy5saW5lVG8ocG9zLnggKyAxMywgcG9zLnkgKyAxMik7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHQVVHRV9CT1VORFMsIHR5cGUgQmlvc3BoZXJlU2ltIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgQ29sbGFwc2VJbmZvLCBFY29zeXN0ZW1TdGF0ZSwgR2F1Z2VCb3VuZHMsIEdhdWdlWm9uZSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgUklOR19SQURJVVMgPSAyNDtcbmNvbnN0IFJJTkdfQ0lSQyA9IDIgKiBNYXRoLlBJICogUklOR19SQURJVVM7XG5cbmZ1bmN0aW9uIHpvbmVMYWJlbCh6OiBHYXVnZVpvbmUpOiBzdHJpbmcge1xuICBpZiAoeiA9PT0gJ29rJykgcmV0dXJuICdCYWxhbmNlZCc7XG4gIGlmICh6ID09PSAnd2FybicpIHJldHVybiAnV2FybmluZyc7XG4gIHJldHVybiAnQ3JpdGljYWwhJztcbn1cblxuZnVuY3Rpb24gem9uZVN0cm9rZSh6OiBHYXVnZVpvbmUpOiBzdHJpbmcge1xuICBpZiAoeiA9PT0gJ29rJykgcmV0dXJuICcjMzRhODYyJztcbiAgaWYgKHogPT09ICd3YXJuJykgcmV0dXJuICcjZDk4MjJiJztcbiAgcmV0dXJuICcjZDE0MzQzJztcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogQmlvc3BoZXJlU2ltO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb0NvbnRyb2xsZXI7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBodWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb290JykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGd1aWRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGVuZE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZXFQdWxzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcS1wdWxzZScpITtcbiAgcHJpdmF0ZSB0b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy10b2FzdCcpITtcbiAgcHJpdmF0ZSB0b29sdGlwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbHRpcC1ib3gnKSE7XG5cbiAgcHJpdmF0ZSBkYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGF5JykhO1xuICBwcml2YXRlIHNlYXNvbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWFzb24nKSE7XG4gIHByaXZhdGUgY3ljbGVJY29uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWN5Y2xlLWljb24nKSE7XG4gIHByaXZhdGUgY3ljbGVNYXJrZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY3ljbGUtbWFya2VyJykhO1xuXG4gIHByaXZhdGUgc2xpZGVyTGlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWxpZ2h0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJDb25kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1jb25kJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBsYmxMaWdodCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtbGlnaHQnKSE7XG4gIHByaXZhdGUgbGJsQ29uZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtY29uZCcpITtcbiAgcHJpdmF0ZSBsYmxHcmF6ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtZ3JhemUnKSE7XG4gIHByaXZhdGUgYnRuR3JhemVOdWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3JhemUtbnVkZ2UnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICBwcml2YXRlIHNwZWVkQnRucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zcGVlZC1idG4nKSk7XG4gIHByaXZhdGUgbW9kZUNoaXBzID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1vZGUtY2hpcCcpKTtcblxuICBwcml2YXRlIHRvYXN0VGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHVsc2VUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0UmVuZGVyTXMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogQmlvc3BoZXJlU2ltLCBhdWRpbzogQXVkaW9Db250cm9sbGVyKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5pbml0UmluZ0dhdWdlU3ZncygpO1xuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kVG9vbHRpcHMoKTtcbiAgICB0aGlzLmJpbmRTaW1FdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uc3RhdGUsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UmluZ0dhdWdlU3ZncygpOiB2b2lkIHtcbiAgICBjb25zdCBjb25maWdzOiBBcnJheTx7IGlkOiBzdHJpbmc7IGJvdW5kczogR2F1Z2VCb3VuZHM7IGxhYmVsOiBzdHJpbmcgfT4gPSBbXG4gICAgICB7IGlkOiAnc3ZnLW8yJywgYm91bmRzOiBHQVVHRV9CT1VORFMubzIsIGxhYmVsOiAnT1x1MjA4MicgfSxcbiAgICAgIHsgaWQ6ICdzdmctY28yJywgYm91bmRzOiBHQVVHRV9CT1VORFMuY28yLCBsYWJlbDogJ0NPXHUyMDgyJyB9LFxuICAgICAgeyBpZDogJ3N2Zy1uMicsIGJvdW5kczogR0FVR0VfQk9VTkRTLm4yLCBsYWJlbDogJ05cdTIwODInIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgY2ZnIG9mIGNvbmZpZ3MpIHtcbiAgICAgIGNvbnN0IHN2ZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGNmZy5pZCk7XG4gICAgICBpZiAoIXN2ZykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHNhZmVTdGFydCA9IChjZmcuYm91bmRzLnNhZmVNaW4gLyAxMDApICogUklOR19DSVJDO1xuICAgICAgY29uc3Qgc2FmZUxlbiA9ICgoY2ZnLmJvdW5kcy5zYWZlTWF4IC0gY2ZnLmJvdW5kcy5zYWZlTWluKSAvIDEwMCkgKiBSSU5HX0NJUkM7XG5cbiAgICAgIHN2Zy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxjaXJjbGUgY3g9XCIzMlwiIGN5PVwiMzJcIiByPVwiJHtSSU5HX1JBRElVU31cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cInJnYmEoNTksNDUsMzQsMC4xMilcIiBzdHJva2Utd2lkdGg9XCI3XCIgLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjMyXCIgY3k9XCIzMlwiIHI9XCIke1JJTkdfUkFESVVTfVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwicmdiYSg1MiwxNjgsOTgsMC4yOClcIiBzdHJva2Utd2lkdGg9XCI3XCJcbiAgICAgICAgICBzdHJva2UtZGFzaGFycmF5PVwiJHtzYWZlTGVuLnRvRml4ZWQoMil9ICR7UklOR19DSVJDLnRvRml4ZWQoMil9XCJcbiAgICAgICAgICBzdHJva2UtZGFzaG9mZnNldD1cIiR7KC1zYWZlU3RhcnQpLnRvRml4ZWQoMil9XCJcbiAgICAgICAgICB0cmFuc2Zvcm09XCJyb3RhdGUoLTkwIDMyIDMyKVwiIC8+XG4gICAgICAgIDxjaXJjbGUgY2xhc3M9XCJyaW5nLXByb2dyZXNzXCIgY3g9XCIzMlwiIGN5PVwiMzJcIiByPVwiJHtSSU5HX1JBRElVU31cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMzNGE4NjJcIiBzdHJva2Utd2lkdGg9XCI1LjVcIlxuICAgICAgICAgIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIlxuICAgICAgICAgIHN0cm9rZS1kYXNoYXJyYXk9XCIke1JJTkdfQ0lSQy50b0ZpeGVkKDIpfVwiXG4gICAgICAgICAgc3Ryb2tlLWRhc2hvZmZzZXQ9XCIkeyhSSU5HX0NJUkMgKiAwLjUpLnRvRml4ZWQoMil9XCJcbiAgICAgICAgICB0cmFuc2Zvcm09XCJyb3RhdGUoLTkwIDMyIDMyKVwiIC8+XG4gICAgICAgIDx0ZXh0IHg9XCIzMlwiIHk9XCIzNlwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1mYW1pbHk9XCJMaWxpdGFPbmUsIHNhbnMtc2VyaWZcIiBmb250LXNpemU9XCIxM1wiIGZpbGw9XCIjM2IyZDIyXCI+JHtjZmcubGFiZWx9PC90ZXh0PlxuICAgICAgYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG4gICAgY29uc3QgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpITtcbiAgICBjb25zdCBidG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSE7XG4gICAgY29uc3QgYnRuR3VpZGVDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKSE7XG5cbiAgICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICBidG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0ucmVzZXQoJ3BsYXlpbmcnKTtcbiAgICB9KTtcblxuICAgIGJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5ndWlkZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBidG5HdWlkZUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5ndWlkZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24oKTtcbiAgICB9KTtcblxuICAgIC8vIFNwZWVkIGJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnNwZWVkQnRucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgICAgY29uc3Qgc3BkID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnNwZWVkKSBhcyAwIHwgMSB8IDIgfCA0O1xuICAgICAgICB0aGlzLnNpbS5zZXRTcGVlZChzcGQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTGlnaHQgY29udHJvbHNcbiAgICB0aGlzLnNsaWRlckxpZ2h0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uc2V0Q29udHJvbCgnbGlnaHQnLCBOdW1iZXIodGhpcy5zbGlkZXJMaWdodC52YWx1ZSkpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGlnaHQtZGVjJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgdGhpcy5zaW0uc2V0Q29udHJvbCgnbGlnaHQnLCB0aGlzLnNpbS5zdGF0ZS5jb250cm9scy5saWdodCAtIDEwKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxpZ2h0LWluYycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIHRoaXMuc2ltLnNldENvbnRyb2woJ2xpZ2h0JywgdGhpcy5zaW0uc3RhdGUuY29udHJvbHMubGlnaHQgKyAxMCk7XG4gICAgfSk7XG5cbiAgICAvLyBDb25kZW5zYXRpb24gY29udHJvbHNcbiAgICB0aGlzLnNsaWRlckNvbmQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zZXRDb250cm9sKCdjb25kZW5zYXRpb24nLCBOdW1iZXIodGhpcy5zbGlkZXJDb25kLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25kLWRlYycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIHRoaXMuc2ltLnNldENvbnRyb2woJ2NvbmRlbnNhdGlvbicsIHRoaXMuc2ltLnN0YXRlLmNvbnRyb2xzLmNvbmRlbnNhdGlvbiAtIDEwKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmQtaW5jJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgdGhpcy5zaW0uc2V0Q29udHJvbCgnY29uZGVuc2F0aW9uJywgdGhpcy5zaW0uc3RhdGUuY29udHJvbHMuY29uZGVuc2F0aW9uICsgMTApO1xuICAgIH0pO1xuXG4gICAgLy8gR3JhemVyIG51ZGdlIGJ1dHRvbiAmIHBhY2UgY2hpcHNcbiAgICB0aGlzLmJ0bkdyYXplTnVkZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5udWRnZUdyYXplcnMoKTtcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgY2hpcCBvZiB0aGlzLm1vZGVDaGlwcykge1xuICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICAgIHRoaXMuc2ltLnNldENvbnRyb2woJ2dyYXplUGFjZScsIE51bWJlcihjaGlwLmRhdGFzZXQuZ3JhemUpKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENsaWNraW5nIHRoZSBsZWFrIHRvYXN0IGJhbm5lciBhbHNvIHJlbWluZHMvaGVscHMgcGF0Y2ggaWYgbmVlZGVkXG4gICAgdGhpcy50b2FzdEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLmZyYWN0dXJlICYmIHRoaXMuc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zaW0ucGF0Y2hMZWFrKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRUb29sdGlwcygpOiB2b2lkIHtcbiAgICBjb25zdCBlbGVtZW50cyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS10aXBdJyk7XG4gICAgZWxlbWVudHMuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IHNob3cgPSAoZXY6IE1vdXNlRXZlbnQpID0+IHtcbiAgICAgICAgY29uc3QgdGlwID0gZWwuZGF0YXNldC50aXA7XG4gICAgICAgIGlmICghdGlwKSByZXR1cm47XG4gICAgICAgIHRoaXMudG9vbHRpcEVsLnRleHRDb250ZW50ID0gdGlwO1xuICAgICAgICB0aGlzLnRvb2x0aXBFbC5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgICAgIHRoaXMucG9zaXRpb25Ub29sdGlwKGV2LmNsaWVudFgsIGV2LmNsaWVudFkpO1xuICAgICAgfTtcbiAgICAgIGNvbnN0IG1vdmUgPSAoZXY6IE1vdXNlRXZlbnQpID0+IHtcbiAgICAgICAgaWYgKHRoaXMudG9vbHRpcEVsLmNsYXNzTGlzdC5jb250YWlucygnc2hvdycpKSB7XG4gICAgICAgICAgdGhpcy5wb3NpdGlvblRvb2x0aXAoZXYuY2xpZW50WCwgZXYuY2xpZW50WSk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBjb25zdCBoaWRlID0gKCkgPT4ge1xuICAgICAgICB0aGlzLnRvb2x0aXBFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgICB9O1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignbW91c2VlbnRlcicsIHNob3cpO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignbW91c2Vtb3ZlJywgbW92ZSk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdtb3VzZWxlYXZlJywgaGlkZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBvc2l0aW9uVG9vbHRpcCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhZCA9IDE0O1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLnRvb2x0aXBFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBsZXQgbGVmdCA9IHggKyBwYWQ7XG4gICAgbGV0IHRvcCA9IHkgKyBwYWQ7XG4gICAgaWYgKGxlZnQgKyByZWN0LndpZHRoID4gd2luZG93LmlubmVyV2lkdGggLSAxMCkge1xuICAgICAgbGVmdCA9IE1hdGgubWF4KDEwLCB4IC0gcmVjdC53aWR0aCAtIHBhZCk7XG4gICAgfVxuICAgIGlmICh0b3AgKyByZWN0LmhlaWdodCA+IHdpbmRvdy5pbm5lckhlaWdodCAtIDEwKSB7XG4gICAgICB0b3AgPSBNYXRoLm1heCgxMCwgeSAtIHJlY3QuaGVpZ2h0IC0gcGFkKTtcbiAgICB9XG4gICAgdGhpcy50b29sdGlwRWwuc3R5bGUubGVmdCA9IGAke2xlZnR9cHhgO1xuICAgIHRoaXMudG9vbHRpcEVsLnN0eWxlLnRvcCA9IGAke3RvcH1weGA7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlLWNoYW5nZWQnLCAoc3RhdGUpID0+IHtcbiAgICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IG5vdyAtIHRoaXMubGFzdFJlbmRlck1zID4gNTApIHtcbiAgICAgICAgdGhpcy5sYXN0UmVuZGVyTXMgPSBub3c7XG4gICAgICAgIHRoaXMucmVuZGVyKHN0YXRlLCBmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignZXF1aWxpYnJpdW0tcmVzdG9yZWQnLCAobWV0cmljKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2VxdWlsaWJyaXVtJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgICB0aGlzLnRyaWdnZXJFcXVpbGlicml1bVB1bHNlKCk7XG4gICAgICBjb25zdCBsYWJlbCA9IG1ldHJpYyA9PT0gJ28yJyA/ICdPXHUyMDgyJyA6IG1ldHJpYyA9PT0gJ2NvMicgPyAnQ09cdTIwODInIDogJ05cdTIwODInO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYFx1MjcyOCBFcXVpbGlicml1bSBSZXN0b3JlZCEgJHtsYWJlbH0gYmFjayBpbiBzYWZlIHpvbmVgLCAnZXEnLCAyNjAwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdsZWFrLXNwYXduZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xlYWsnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1x1MjZBMFx1RkUwRiBNaWNyby1GcmFjdHVyZSBMZWFrISBUYXAgdGhlIGdsb3dpbmcgY3JhY2sgb24gdGhlIGdsYXNzIHRvIHBhdGNoIE9cdTIwODInLCAnbGVhaycsIDApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2xlYWstcGF0Y2hlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGF0Y2gnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1x1RDgzRVx1REU3OSBHbGFzcyBTZWFsZWQhIE94eWdlbiBsZWFrIHN0b3BwZWQnLCAnZXEnLCAyMjAwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdncmF6ZXJzLW51ZGdlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ3JhemUnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCd3YXJuaW5nLWVudGVyZWQnLCAobWV0cmljKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dhcm5pbmcnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gbWV0cmljID09PSAnbzInID8gJ09cdTIwODInIDogbWV0cmljID09PSAnY28yJyA/ICdDT1x1MjA4MicgOiAnTlx1MjA4Mic7XG4gICAgICBpZiAoIXRoaXMuc2ltLnN0YXRlLmZyYWN0dXJlKSB7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KGBcdTI2QTBcdUZFMEYgJHtsYWJlbH0gQ3JpdGljYWwhIEFkanVzdCBkb21lIGNvbnRyb2xzIHRvIHN0YWJpbGl6ZWAsICdpbmZvJywgMjgwMCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignZ2FtZS1vdmVyJywgKGNvbGxhcHNlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvbGxhcHNlJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB0aGlzLnNob3dFbmRNb2RhbChmYWxzZSwgY29sbGFwc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3ZpY3RvcnknLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgIHRoaXMudHJpZ2dlckVxdWlsaWJyaXVtUHVsc2UoKTtcbiAgICAgIHRoaXMuc2hvd0VuZE1vZGFsKHRydWUsIG51bGwpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJFcXVpbGlicml1bVB1bHNlKCk6IHZvaWQge1xuICAgIHRoaXMuZXFQdWxzZS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAvLyBGb3JjZSByZWZsb3cgc28gcmFwaWQgY29uc2VjdXRpdmUgc3RhYmlsaXphdGlvbnMgcmVwbGF5IGNsZWFubHlcbiAgICB2b2lkIHRoaXMuZXFQdWxzZS5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmVxUHVsc2UuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgaWYgKHRoaXMucHVsc2VUaW1lb3V0ICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMucHVsc2VUaW1lb3V0KTtcbiAgICB0aGlzLnB1bHNlVGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZXFQdWxzZS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9LCAxNDAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobXNnOiBzdHJpbmcsIGtpbmQ6ICdlcScgfCAnbGVhaycgfCAnaW5mbycsIGR1cmF0aW9uTXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NOYW1lID0gYHN0YXR1cy10b2FzdCB2aXNpYmxlICR7a2luZH1gO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgICB0aGlzLnRvYXN0VGltZW91dCA9IG51bGw7XG4gICAgfVxuICAgIGlmIChkdXJhdGlvbk1zID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5mcmFjdHVyZSkge1xuICAgICAgICAgIC8vIEtlZXAgcGVyc2lzdGVudCBsZWFrIHJlbWluZGVyIGlmIGxlYWsgaXMgc3RpbGwgYWN0aXZlXG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QoJ1x1MjZBMFx1RkUwRiBNaWNyby1GcmFjdHVyZSBMZWFrISBUYXAgdGhlIGdsb3dpbmcgY3JhY2sgb24gdGhlIGdsYXNzIHRvIHBhdGNoIE9cdTIwODInLCAnbGVhaycsIDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICAgIH1cbiAgICAgIH0sIGR1cmF0aW9uTXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0VuZE1vZGFsKHZpY3Rvcnk6IGJvb2xlYW4sIGNvbGxhcHNlOiBDb2xsYXBzZUluZm8gfCBudWxsKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IGV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWV5ZWJyb3cnKSE7XG4gICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICAgIGNvbnN0IGRlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKSE7XG5cbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgZXllYnJvdy50ZXh0Q29udGVudCA9ICczNjUgRGF5cyBTZWFsZWQhJztcbiAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gJ0Jpb3NwaGVyZSBNYXN0ZXJlZCEnO1xuICAgICAgZGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdZb3VyIHNlYWxlZCBnbGFzcyBkb21lIHRocml2ZWQgdGhyb3VnaCBhbGwgZm91ciBzZWFzb25zIHdpdGhvdXQgb3BlbmluZyB0aGUgbGlkIG9uY2UuIEVhcnRoXHUyMDE5cyBsaXZpbmcgZXF1aWxpYnJpdW0sIGJvdHRsZWQhJztcbiAgICB9IGVsc2UgaWYgKGNvbGxhcHNlKSB7XG4gICAgICBleWVicm93LnRleHRDb250ZW50ID0gYENvbGxhcHNlZCBvbiBEYXkgJHtzLmRheX1gO1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSBjb2xsYXBzZS50aXRsZTtcbiAgICAgIGRlc2MudGV4dENvbnRlbnQgPSBgJHtjb2xsYXBzZS5yZWFzb259ICR7Y29sbGFwc2UuZGV0YWlsfWA7XG4gICAgfVxuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtZGF5cycpIS50ZXh0Q29udGVudCA9IFN0cmluZyhzLmRheSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtbGVha3MnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcocy5sZWFrc1BhdGNoZWQpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWVxJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHMuc3RhYmlsaXNhdGlvbnMpO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNdXRlSWNvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHM6IEVjb3N5c3RlbVN0YXRlLCBmb3JjZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbi1odWQnLCBpc1RpdGxlKTtcbiAgICBpZiAocy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIERheSwgU2Vhc29uLCBMaWdodCBDeWNsZVxuICAgIHRoaXMuZGF5RWwudGV4dENvbnRlbnQgPSBgRGF5ICR7cy5kYXl9YDtcbiAgICB0aGlzLnNlYXNvbkVsLnRleHRDb250ZW50ID0gcy5zZWFzb247XG4gICAgdGhpcy5jeWNsZUljb25FbC50ZXh0Q29udGVudCA9IHMuZGF5UHJvZ3Jlc3MgPCAwLjY1ID8gJ1x1MjYwMFx1RkUwRicgOiAnXHVEODNDXHVERjE5JztcbiAgICB0aGlzLmN5Y2xlTWFya2VyRWwuc3R5bGUubGVmdCA9IGAkeyhzLmRheVByb2dyZXNzICogMTAwKS50b0ZpeGVkKDEpfSVgO1xuXG4gICAgLy8gU3BlZWQgYnV0dG9uc1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuc3BlZWRCdG5zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTnVtYmVyKGJ0bi5kYXRhc2V0LnNwZWVkKSA9PT0gcy5zcGVlZCk7XG4gICAgfVxuXG4gICAgLy8gUmluZyBHYXVnZXNcbiAgICB0aGlzLnVwZGF0ZVJpbmcoJ28yJywgcy5vMiwgcy56b25lcy5vMik7XG4gICAgdGhpcy51cGRhdGVSaW5nKCdjbzInLCBzLmNvMiwgcy56b25lcy5jbzIpO1xuICAgIHRoaXMudXBkYXRlUmluZygnbjInLCBzLm4yLCBzLnpvbmVzLm4yKTtcblxuICAgIC8vIE1pbmkgU3RvY2tzXG4gICAgdGhpcy51cGRhdGVTdG9jaygncGxhbnRzJywgcy5wcm9kdWNlcnMsIHMucGxhbnRIZWFsdGggPCAwLjU1ID8gJyNjNDliMzgnIDogJyMzZmE2NjInKTtcbiAgICB0aGlzLnVwZGF0ZVN0b2NrKCdtaWNyb2JlcycsIHMubWljcm9iZXMsICcjYzk5NjM0Jyk7XG4gICAgdGhpcy51cGRhdGVTdG9jaygnbW9pc3R1cmUnLCBzLm1vaXN0dXJlLCAnIzMxOTRiOCcpO1xuICAgIHRoaXMudXBkYXRlU3RvY2soJ2FsZ2FlJywgcy5hbGdhZSwgcy5hbGdhZSA+IDYwID8gJyNkMTQzNDMnIDogJyM1ZmI1NjcnKTtcblxuICAgIC8vIENvbnRyb2xzIHN5bmNcbiAgICBpZiAoZm9yY2UgfHwgZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJMaWdodCkge1xuICAgICAgdGhpcy5zbGlkZXJMaWdodC52YWx1ZSA9IFN0cmluZyhzLmNvbnRyb2xzLmxpZ2h0KTtcbiAgICB9XG4gICAgaWYgKGZvcmNlIHx8IGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuc2xpZGVyQ29uZCkge1xuICAgICAgdGhpcy5zbGlkZXJDb25kLnZhbHVlID0gU3RyaW5nKHMuY29udHJvbHMuY29uZGVuc2F0aW9uKTtcbiAgICB9XG4gICAgdGhpcy5sYmxMaWdodC50ZXh0Q29udGVudCA9IGAke3MuY29udHJvbHMubGlnaHR9JWA7XG4gICAgdGhpcy5sYmxDb25kLnRleHRDb250ZW50ID0gYCR7cy5jb250cm9scy5jb25kZW5zYXRpb259JWA7XG5cbiAgICBjb25zdCBwYWNlVGV4dCA9XG4gICAgICBzLmdyYXplQm9vc3REYXlzID4gMFxuICAgICAgICA/ICdHcmF6aW5nISdcbiAgICAgICAgOiBzLmNvbnRyb2xzLmdyYXplUGFjZSA8IDAuNzVcbiAgICAgICAgICA/ICdDYWxtJ1xuICAgICAgICAgIDogcy5jb250cm9scy5ncmF6ZVBhY2UgPiAxLjNcbiAgICAgICAgICAgID8gJ0FjdGl2ZSdcbiAgICAgICAgICAgIDogJ0JhbGFuY2VkJztcbiAgICB0aGlzLmxibEdyYXplLnRleHRDb250ZW50ID0gcGFjZVRleHQ7XG4gICAgdGhpcy5idG5HcmF6ZU51ZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS1ncmF6aW5nJywgcy5ncmF6ZUJvb3N0RGF5cyA+IDApO1xuICAgIHRoaXMuYnRuR3JhemVOdWRnZS50ZXh0Q29udGVudCA9XG4gICAgICBzLmdyYXplQm9vc3REYXlzID4gMCA/ICdcdUQ4M0RcdURDMEMgR3JhemVycyBNdW5jaGluZ1x1MjAyNicgOiAnXHVEODNEXHVEQzBDIE51ZGdlIEdyYXplcnMnO1xuXG4gICAgZm9yIChjb25zdCBjaGlwIG9mIHRoaXMubW9kZUNoaXBzKSB7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIoY2hpcC5kYXRhc2V0LmdyYXplKTtcbiAgICAgIGNoaXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTWF0aC5hYnModmFsIC0gcy5jb250cm9scy5ncmF6ZVBhY2UpIDwgMC4xMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSaW5nKGtleTogJ28yJyB8ICdjbzInIHwgJ24yJywgdmFsdWU6IG51bWJlciwgem9uZTogR2F1Z2Vab25lKTogdm9pZCB7XG4gICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGdhdWdlLSR7a2V5fWApO1xuICAgIGNvbnN0IHZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHZhbC0ke2tleX1gKTtcbiAgICBjb25zdCBzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHN0LSR7a2V5fWApO1xuICAgIGNvbnN0IHN2ZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBzdmctJHtrZXl9YCk7XG4gICAgaWYgKCFyb3cgfHwgIXZhbEVsIHx8ICFzdEVsIHx8ICFzdmcpIHJldHVybjtcblxuICAgIHJvdy5kYXRhc2V0LnpvbmUgPSB6b25lO1xuICAgIHZhbEVsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh2YWx1ZSl9JWA7XG4gICAgc3RFbC50ZXh0Q29udGVudCA9IHpvbmVMYWJlbCh6b25lKTtcbiAgICBzdEVsLmNsYXNzTmFtZSA9IGByaW5nLXN0YXR1cyAke3pvbmV9YDtcblxuICAgIGNvbnN0IHByb2cgPSBzdmcucXVlcnlTZWxlY3RvcjxTVkdDaXJjbGVFbGVtZW50PignLnJpbmctcHJvZ3Jlc3MnKTtcbiAgICBpZiAocHJvZykge1xuICAgICAgY29uc3QgZnJhYyA9IE1hdGgubWF4KDAuMDIsIE1hdGgubWluKDEsIHZhbHVlIC8gMTAwKSk7XG4gICAgICBwcm9nLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLWRhc2hvZmZzZXQnLCAoUklOR19DSVJDICogKDEgLSBmcmFjKSkudG9GaXhlZCgyKSk7XG4gICAgICBwcm9nLnNldEF0dHJpYnV0ZSgnc3Ryb2tlJywgem9uZVN0cm9rZSh6b25lKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdG9jayhrZXk6IHN0cmluZywgdmFsdWU6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHZFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGB2YWwtJHtrZXl9YCk7XG4gICAgY29uc3QgYkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGJhci0ke2tleX1gKTtcbiAgICBpZiAodkVsKSB2RWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHZhbHVlKX0lYDtcbiAgICBpZiAoYkVsKSB7XG4gICAgICBiRWwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgyLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQodmFsdWUpKSl9JWA7XG4gICAgICBiRWwuc3R5bGUuYmFja2dyb3VuZCA9IGNvbG9yO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FBUSxRQUFRLEdBQUcsSUFBSSxVQUFVLFFBQVE7QUFBQSxpQkFDM0QsQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFFLEdBQUksU0FBUSxRQUFRLEdBQUcsRUFBRSxLQUFLLFFBQVE7QUFBQSxZQUNoRSxTQUFRLFFBQVEsR0FBRyxJQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsR0FBRyxRQUFRO0FBRTNELGVBQU87QUFBQSxNQUNUO0FBU0EsZUFBUyxXQUFXLFNBQVMsS0FBSztBQUNoQyxZQUFJLEVBQUUsUUFBUSxpQkFBaUIsRUFBRyxTQUFRLFVBQVUsSUFBSSxPQUFPO0FBQUEsWUFDMUQsUUFBTyxRQUFRLFFBQVEsR0FBRztBQUFBLE1BQ2pDO0FBU0EsZUFBU0EsZ0JBQWU7QUFDdEIsYUFBSyxVQUFVLElBQUksT0FBTztBQUMxQixhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQVNBLE1BQUFBLGNBQWEsVUFBVSxhQUFhLFNBQVMsYUFBYTtBQUN4RCxZQUFJLFFBQVEsQ0FBQyxHQUNULFFBQ0E7QUFFSixZQUFJLEtBQUssaUJBQWlCLEVBQUcsUUFBTztBQUVwQyxhQUFLLFFBQVMsU0FBUyxLQUFLLFNBQVU7QUFDcEMsY0FBSSxJQUFJLEtBQUssUUFBUSxJQUFJLEVBQUcsT0FBTSxLQUFLLFNBQVMsS0FBSyxNQUFNLENBQUMsSUFBSSxJQUFJO0FBQUEsUUFDdEU7QUFFQSxZQUFJLE9BQU8sdUJBQXVCO0FBQ2hDLGlCQUFPLE1BQU0sT0FBTyxPQUFPLHNCQUFzQixNQUFNLENBQUM7QUFBQSxRQUMxRDtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLFlBQVksU0FBUyxVQUFVLE9BQU87QUFDM0QsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRLE9BQ2hDLFdBQVcsS0FBSyxRQUFRLEdBQUc7QUFFL0IsWUFBSSxDQUFDLFNBQVUsUUFBTyxDQUFDO0FBQ3ZCLFlBQUksU0FBUyxHQUFJLFFBQU8sQ0FBQyxTQUFTLEVBQUU7QUFFcEMsaUJBQVMsSUFBSSxHQUFHLElBQUksU0FBUyxRQUFRLEtBQUssSUFBSSxNQUFNLENBQUMsR0FBRyxJQUFJLEdBQUcsS0FBSztBQUNsRSxhQUFHLENBQUMsSUFBSSxTQUFTLENBQUMsRUFBRTtBQUFBLFFBQ3RCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUsZ0JBQWdCLFNBQVMsY0FBYyxPQUFPO0FBQ25FLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUSxPQUNoQyxZQUFZLEtBQUssUUFBUSxHQUFHO0FBRWhDLFlBQUksQ0FBQyxVQUFXLFFBQU87QUFDdkIsWUFBSSxVQUFVLEdBQUksUUFBTztBQUN6QixlQUFPLFVBQVU7QUFBQSxNQUNuQjtBQVNBLE1BQUFBLGNBQWEsVUFBVSxPQUFPLFNBQVMsS0FBSyxPQUFPLElBQUksSUFBSSxJQUFJLElBQUksSUFBSTtBQUNyRSxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLEtBQUssUUFBUSxHQUFHLEVBQUcsUUFBTztBQUUvQixZQUFJLFlBQVksS0FBSyxRQUFRLEdBQUcsR0FDNUIsTUFBTSxVQUFVLFFBQ2hCLE1BQ0E7QUFFSixZQUFJLFVBQVUsSUFBSTtBQUNoQixjQUFJLFVBQVUsS0FBTSxNQUFLLGVBQWUsT0FBTyxVQUFVLElBQUksUUFBVyxJQUFJO0FBRTVFLGtCQUFRLEtBQUs7QUFBQSxZQUNYLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLE9BQU8sR0FBRztBQUFBLFlBQ3JELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsRUFBRSxHQUFHO0FBQUEsWUFDekQsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQzdELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQ2pFLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDckUsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFVBQzNFO0FBRUEsZUFBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLE1BQU0sTUFBSyxDQUFDLEdBQUcsSUFBSSxLQUFLLEtBQUs7QUFDbEQsaUJBQUssSUFBSSxDQUFDLElBQUksVUFBVSxDQUFDO0FBQUEsVUFDM0I7QUFFQSxvQkFBVSxHQUFHLE1BQU0sVUFBVSxTQUFTLElBQUk7QUFBQSxRQUM1QyxPQUFPO0FBQ0wsY0FBSSxTQUFTLFVBQVUsUUFDbkI7QUFFSixlQUFLLElBQUksR0FBRyxJQUFJLFFBQVEsS0FBSztBQUMzQixnQkFBSSxVQUFVLENBQUMsRUFBRSxLQUFNLE1BQUssZUFBZSxPQUFPLFVBQVUsQ0FBQyxFQUFFLElBQUksUUFBVyxJQUFJO0FBRWxGLG9CQUFRLEtBQUs7QUFBQSxjQUNYLEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLE9BQU87QUFBRztBQUFBLGNBQ3BELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUFHO0FBQUEsY0FDeEQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJLEVBQUU7QUFBRztBQUFBLGNBQzVELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSSxJQUFJLEVBQUU7QUFBRztBQUFBLGNBQ2hFO0FBQ0Usb0JBQUksQ0FBQyxLQUFNLE1BQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxNQUFNLE1BQUssQ0FBQyxHQUFHLElBQUksS0FBSyxLQUFLO0FBQzdELHVCQUFLLElBQUksQ0FBQyxJQUFJLFVBQVUsQ0FBQztBQUFBLGdCQUMzQjtBQUVBLDBCQUFVLENBQUMsRUFBRSxHQUFHLE1BQU0sVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJO0FBQUEsWUFDcEQ7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBV0EsTUFBQUEsY0FBYSxVQUFVLEtBQUssU0FBUyxHQUFHLE9BQU8sSUFBSSxTQUFTO0FBQzFELGVBQU8sWUFBWSxNQUFNLE9BQU8sSUFBSSxTQUFTLEtBQUs7QUFBQSxNQUNwRDtBQVdBLE1BQUFBLGNBQWEsVUFBVSxPQUFPLFNBQVMsS0FBSyxPQUFPLElBQUksU0FBUztBQUM5RCxlQUFPLFlBQVksTUFBTSxPQUFPLElBQUksU0FBUyxJQUFJO0FBQUEsTUFDbkQ7QUFZQSxNQUFBQSxjQUFhLFVBQVUsaUJBQWlCLFNBQVMsZUFBZSxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3hGLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsS0FBSyxRQUFRLEdBQUcsRUFBRyxRQUFPO0FBQy9CLFlBQUksQ0FBQyxJQUFJO0FBQ1AscUJBQVcsTUFBTSxHQUFHO0FBQ3BCLGlCQUFPO0FBQUEsUUFDVDtBQUVBLFlBQUksWUFBWSxLQUFLLFFBQVEsR0FBRztBQUVoQyxZQUFJLFVBQVUsSUFBSTtBQUNoQixjQUNFLFVBQVUsT0FBTyxPQUNoQixDQUFDLFFBQVEsVUFBVSxVQUNuQixDQUFDLFdBQVcsVUFBVSxZQUFZLFVBQ25DO0FBQ0EsdUJBQVcsTUFBTSxHQUFHO0FBQUEsVUFDdEI7QUFBQSxRQUNGLE9BQU87QUFDTCxtQkFBUyxJQUFJLEdBQUcsU0FBUyxDQUFDLEdBQUcsU0FBUyxVQUFVLFFBQVEsSUFBSSxRQUFRLEtBQUs7QUFDdkUsZ0JBQ0UsVUFBVSxDQUFDLEVBQUUsT0FBTyxNQUNuQixRQUFRLENBQUMsVUFBVSxDQUFDLEVBQUUsUUFDdEIsV0FBVyxVQUFVLENBQUMsRUFBRSxZQUFZLFNBQ3JDO0FBQ0EscUJBQU8sS0FBSyxVQUFVLENBQUMsQ0FBQztBQUFBLFlBQzFCO0FBQUEsVUFDRjtBQUtBLGNBQUksT0FBTyxPQUFRLE1BQUssUUFBUSxHQUFHLElBQUksT0FBTyxXQUFXLElBQUksT0FBTyxDQUFDLElBQUk7QUFBQSxjQUNwRSxZQUFXLE1BQU0sR0FBRztBQUFBLFFBQzNCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUscUJBQXFCLFNBQVMsbUJBQW1CLE9BQU87QUFDN0UsWUFBSTtBQUVKLFlBQUksT0FBTztBQUNULGdCQUFNLFNBQVMsU0FBUyxRQUFRO0FBQ2hDLGNBQUksS0FBSyxRQUFRLEdBQUcsRUFBRyxZQUFXLE1BQU0sR0FBRztBQUFBLFFBQzdDLE9BQU87QUFDTCxlQUFLLFVBQVUsSUFBSSxPQUFPO0FBQzFCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFLQSxNQUFBQSxjQUFhLFVBQVUsTUFBTUEsY0FBYSxVQUFVO0FBQ3BELE1BQUFBLGNBQWEsVUFBVSxjQUFjQSxjQUFhLFVBQVU7QUFLNUQsTUFBQUEsY0FBYSxXQUFXO0FBS3hCLE1BQUFBLGNBQWEsZUFBZUE7QUFLNUIsVUFBSSxnQkFBZ0IsT0FBTyxRQUFRO0FBQ2pDLGVBQU8sVUFBVUE7QUFBQSxNQUNuQjtBQUFBO0FBQUE7OztBQy9VQSxNQUFBQyxpQkFBbUI7OztBQ0FuQixxQkFBeUI7QUFHekIsTUFBTyx3QkFBUSxhQUFBQzs7O0FDT1IsTUFBTSxjQUFjO0FBRXBCLE1BQU0scUJBQXFCO0FBRTNCLE1BQU0sZUFBeUQ7QUFBQSxJQUNwRSxJQUFJLEVBQUUsU0FBUyxJQUFJLFNBQVMsSUFBSSxTQUFTLElBQUksU0FBUyxHQUFHO0FBQUEsSUFDekQsS0FBSyxFQUFFLFNBQVMsSUFBSSxTQUFTLElBQUksU0FBUyxJQUFJLFNBQVMsR0FBRztBQUFBLElBQzFELElBQUksRUFBRSxTQUFTLElBQUksU0FBUyxJQUFJLFNBQVMsSUFBSSxTQUFTLEdBQUc7QUFBQSxFQUMzRDtBQWFBLFdBQVMsTUFBTSxHQUFXLElBQVksSUFBb0I7QUFDeEQsV0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxDQUFDLENBQUM7QUFBQSxFQUNyQztBQUVPLFdBQVMsYUFBYSxPQUFlLFFBQWdDO0FBQzFFLFFBQUksU0FBUyxPQUFPLFdBQVcsU0FBUyxPQUFPLFFBQVMsUUFBTztBQUMvRCxRQUFJLFNBQVMsT0FBTyxXQUFXLFNBQVMsT0FBTyxRQUFTLFFBQU87QUFDL0QsV0FBTztBQUFBLEVBQ1Q7QUFFTyxXQUFTLFVBQVUsS0FBeUI7QUFDakQsVUFBTSxLQUFNLE1BQU0sS0FBSztBQUN2QixRQUFJLElBQUksR0FBSSxRQUFPO0FBQ25CLFFBQUksSUFBSSxJQUFLLFFBQU87QUFDcEIsUUFBSSxJQUFJLElBQUssUUFBTztBQUNwQixXQUFPO0FBQUEsRUFDVDtBQUVPLE1BQU0sZUFBTixjQUEyQixzQkFBd0I7QUFBQSxJQUNqRDtBQUFBLElBQ0MsY0FBYztBQUFBLElBQ2QsWUFBWTtBQUFBLElBQ1osZ0JBQWdCO0FBQUEsSUFDaEIsZUFBZSxFQUFFLElBQUksT0FBTyxLQUFLLE9BQU8sSUFBSSxNQUFNO0FBQUEsSUFDbEQsVUFBVTtBQUFBLElBRWxCLGNBQWM7QUFDWixZQUFNO0FBQ04sV0FBSyxRQUFRLEtBQUssbUJBQW1CLE9BQU87QUFBQSxJQUM5QztBQUFBLElBRVEsT0FBZTtBQUVyQixXQUFLLFVBQVcsS0FBSyxVQUFVLFVBQVUsZUFBZ0I7QUFDekQsYUFBTyxLQUFLLFVBQVU7QUFBQSxJQUN4QjtBQUFBLElBRVEsbUJBQW1CLFFBQWtEO0FBQzNFLGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQSxLQUFLO0FBQUEsUUFDTCxhQUFhO0FBQUEsUUFDYixRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxJQUFJO0FBQUEsUUFDSixLQUFLO0FBQUEsUUFDTCxJQUFJO0FBQUEsUUFDSixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxnQkFBZ0I7QUFBQSxRQUNoQixVQUFVO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxjQUFjO0FBQUEsVUFDZCxXQUFXO0FBQUEsUUFDYjtBQUFBLFFBQ0EsVUFBVTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsYUFBYTtBQUFBLFFBQ2Isa0JBQWtCO0FBQUEsUUFDbEIsT0FBTztBQUFBLFVBQ0wsSUFBSTtBQUFBLFVBQ0osS0FBSztBQUFBLFVBQ0wsSUFBSTtBQUFBLFFBQ047QUFBQSxRQUNBLGNBQWM7QUFBQSxRQUNkLGdCQUFnQjtBQUFBLFFBQ2hCLFVBQVU7QUFBQSxNQUNaO0FBQUEsSUFDRjtBQUFBLElBRU8sUUFBYztBQUNuQixXQUFLLE1BQU0sU0FBUztBQUFBLElBQ3RCO0FBQUEsSUFFTyxNQUFNLFNBQW1DLFdBQWlCO0FBQy9ELFdBQUssVUFBVSxPQUFPLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxHQUFLO0FBQ3RELFdBQUssY0FBYyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSSxDQUFDO0FBQ2xELFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZUFBZSxFQUFFLElBQUksT0FBTyxLQUFLLE9BQU8sSUFBSSxNQUFNO0FBQ3ZELFdBQUssUUFBUSxLQUFLLG1CQUFtQixNQUFNO0FBQzNDLFdBQUssS0FBSyxpQkFBaUIsS0FBSyxLQUFLO0FBQUEsSUFDdkM7QUFBQSxJQUVPLFNBQVMsT0FBNEI7QUFDMUMsV0FBSyxNQUFNLFFBQVE7QUFDbkIsV0FBSyxLQUFLLGlCQUFpQixLQUFLLEtBQUs7QUFBQSxJQUN2QztBQUFBLElBRU8sV0FBVyxLQUE0QixPQUFxQjtBQUNqRSxVQUFJLFFBQVEsV0FBVyxRQUFRLGdCQUFnQjtBQUM3QyxhQUFLLE1BQU0sU0FBUyxHQUFHLElBQUksTUFBTSxLQUFLLE1BQU0sS0FBSyxHQUFHLEdBQUcsR0FBRztBQUFBLE1BQzVELFdBQVcsUUFBUSxhQUFhO0FBQzlCLGFBQUssTUFBTSxTQUFTLFlBQVksTUFBTSxPQUFPLEtBQUssR0FBRztBQUFBLE1BQ3ZEO0FBQ0EsV0FBSyxLQUFLLGlCQUFpQixLQUFLLEtBQUs7QUFBQSxJQUN2QztBQUFBLElBRU8sZUFBcUI7QUFDMUIsVUFBSSxLQUFLLE1BQU0sV0FBVyxVQUFXO0FBRXJDLFdBQUssTUFBTSxpQkFBaUIsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLGlCQUFpQixHQUFHO0FBRXpFLFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sWUFBWSxFQUFFLElBQUksT0FBTyxHQUFHO0FBQ2pGLFdBQUssTUFBTSxZQUFZLE1BQU0sS0FBSyxNQUFNLFlBQVksU0FBUyxHQUFHLEdBQUc7QUFDbkUsV0FBSyxNQUFNLFFBQVEsTUFBTSxLQUFLLE1BQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sUUFBUSxJQUFJLEdBQUcsR0FBRyxHQUFHO0FBQ3hGLFdBQUssTUFBTSxNQUFNLE1BQU0sS0FBSyxNQUFNLE1BQU0sS0FBSyxHQUFHLEdBQUc7QUFDbkQsV0FBSyxNQUFNLFdBQVcsTUFBTSxLQUFLLE1BQU0sV0FBVyxLQUFLLEdBQUcsR0FBRztBQUM3RCxXQUFLLEtBQUssZ0JBQWdCO0FBQzFCLFdBQUssS0FBSyxpQkFBaUIsS0FBSyxLQUFLO0FBQUEsSUFDdkM7QUFBQSxJQUVPLFlBQXFCO0FBQzFCLFVBQUksQ0FBQyxLQUFLLE1BQU0sWUFBWSxLQUFLLE1BQU0sV0FBVyxVQUFXLFFBQU87QUFDcEUsV0FBSyxNQUFNLFdBQVc7QUFDdEIsV0FBSyxNQUFNLGdCQUFnQjtBQUUzQixXQUFLLGNBQWMsS0FBSyxNQUFNLE1BQU0sS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksRUFBRTtBQUNwRSxXQUFLLEtBQUssY0FBYztBQUN4QixXQUFLLEtBQUssaUJBQWlCLEtBQUssS0FBSztBQUNyQyxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sZ0JBQXNCO0FBQzNCLFVBQUksS0FBSyxNQUFNLFNBQVU7QUFFekIsWUFBTSxPQUFPLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSztBQUN0QyxZQUFNLFFBQVEsUUFBUSxPQUFPLEtBQUssS0FBSyxJQUFJO0FBQzNDLFdBQUssTUFBTSxXQUFXO0FBQUEsUUFDcEIsSUFBSSxLQUFLO0FBQUEsUUFDVDtBQUFBLFFBQ0EsVUFBVSxPQUFPLEtBQUssS0FBSyxJQUFJO0FBQUEsUUFDL0IsU0FBUztBQUFBLE1BQ1g7QUFDQSxXQUFLLEtBQUssY0FBYztBQUN4QixXQUFLLEtBQUssaUJBQWlCLEtBQUssS0FBSztBQUFBLElBQ3ZDO0FBQUE7QUFBQSxJQUdPLEtBQUssYUFBcUIsY0FBYyxPQUFhO0FBQzFELFlBQU0sSUFBSSxLQUFLO0FBQ2YsVUFBSSxFQUFFLFdBQVcsU0FBUztBQUV4QixVQUFFLGVBQWUsRUFBRSxjQUFjLGNBQWMsUUFBUTtBQUN2RCxVQUFFLFdBQVcsTUFBTSxPQUFPLEtBQUssSUFBSSxFQUFFLGNBQWMsS0FBSyxLQUFLLENBQUM7QUFDOUQ7QUFBQSxNQUNGO0FBQ0EsVUFBSSxFQUFFLFdBQVcsVUFBVztBQUU1QixZQUFNLE9BQU8sY0FBYyxJQUFJLEVBQUU7QUFDakMsVUFBSSxRQUFRLEtBQUssZUFBZSxFQUFHO0FBRW5DLFlBQU0sZUFBZ0IsY0FBYyxPQUFRO0FBRTVDLFlBQU0sVUFBVTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsYUFBTyxZQUFZLFFBQVEsRUFBRSxXQUFXLFdBQVc7QUFDakQsY0FBTSxLQUFLLEtBQUssSUFBSSxXQUFXLE9BQU87QUFDdEMsYUFBSyxZQUFZLEVBQUU7QUFDbkIscUJBQWE7QUFBQSxNQUNmO0FBRUEsV0FBSyxLQUFLLGlCQUFpQixDQUFDO0FBQUEsSUFDOUI7QUFBQSxJQUVRLFlBQVksSUFBa0I7QUFDcEMsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFlBQVksRUFBRSxHQUFHLEVBQUUsTUFBTTtBQUcvQixRQUFFLGVBQWU7QUFDakIsYUFBTyxFQUFFLGVBQWUsR0FBRztBQUN6QixVQUFFLGVBQWU7QUFDakIsVUFBRSxPQUFPO0FBQ1QsVUFBRSxTQUFTLFVBQVUsRUFBRSxHQUFHO0FBQzFCLFlBQUksRUFBRSxPQUFPLGFBQWE7QUFDeEIsWUFBRSxNQUFNO0FBQ1IsWUFBRSxTQUFTO0FBQ1gsZUFBSyxLQUFLLFNBQVM7QUFDbkI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFlBQU0sYUFBYyxFQUFFLE1BQU0sRUFBRSxjQUFjLEtBQUssTUFBTyxLQUFLLEtBQUs7QUFDbEUsWUFBTSxjQUFjLElBQU0sT0FBTyxLQUFLLElBQUksWUFBWSxJQUFJO0FBRzFELFlBQU0sVUFBVSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksRUFBRSxjQUFjLEtBQUssS0FBSyxJQUFJLENBQUM7QUFDcEUsWUFBTSxjQUFjLEVBQUUsU0FBUyxRQUFRO0FBQ3ZDLFlBQU0saUJBQWlCO0FBQUEsU0FDcEIsT0FBTyxPQUFPLFdBQVcsZUFBZSxPQUFPLE9BQU87QUFBQSxRQUN2RDtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsUUFBRSxXQUFXLE1BQU0saUJBQWlCLE1BQU0sTUFBTSxDQUFHO0FBR25ELFlBQU0sY0FBYyxFQUFFLFNBQVMsZUFBZTtBQUM5QyxZQUFNLGVBQWUsT0FBTyxPQUFPLGtCQUFrQjtBQUNyRCxZQUFNLHNCQUFzQixPQUFPLE9BQU8sZUFBZTtBQUN6RCxRQUFFLFdBQVcsTUFBTSxFQUFFLFlBQVkscUJBQXFCLGVBQWUsS0FBSyxNQUFNLEdBQUcsRUFBRTtBQUNyRixRQUFFLG1CQUFtQixNQUFNLE9BQU8sY0FBYyxPQUFRLEVBQUUsV0FBVyxNQUFPLE1BQU0sS0FBSyxDQUFHO0FBRzFGLFlBQU0sa0JBQ0osRUFBRSxXQUFXLEtBQ1QsTUFBTSxFQUFFLFdBQVcsSUFBSSxNQUFNLENBQUMsSUFDOUIsRUFBRSxXQUFXLEtBQ1gsTUFBTSxLQUFLLEVBQUUsV0FBVyxNQUFNLElBQUksTUFBTSxDQUFDLElBQ3pDO0FBR1IsWUFBTSxZQUFZLE1BQU0sRUFBRSxNQUFNLElBQUksTUFBTSxJQUFJO0FBQzlDLFlBQU0sV0FBVyxNQUFNLEVBQUUsS0FBSyxJQUFJLE1BQU0sSUFBSTtBQUM1QyxZQUFNLGdCQUFnQixFQUFFLFlBQVksRUFBRSxRQUFRLFFBQVE7QUFDdEQsWUFBTSxpQkFBaUIsTUFBTSxpQkFBaUIsa0JBQWtCLFlBQVksV0FBVztBQUd2RixVQUFJLEVBQUUsaUJBQWlCLEdBQUc7QUFDeEIsVUFBRSxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsRUFBRSxpQkFBaUIsRUFBRTtBQUFBLE1BQ3REO0FBQ0EsWUFBTSxZQUFZLEVBQUUsaUJBQWlCLElBQUksT0FBTztBQUNoRCxZQUFNLGdCQUFnQixFQUFFLFNBQVMsWUFBWTtBQUM3QyxZQUFNLFlBQVksT0FBTyxFQUFFLFlBQVksRUFBRSxRQUFRLE9BQU8sSUFBSSxNQUFNLEdBQUc7QUFDckUsWUFBTSxtQkFBbUIsTUFBTSxnQkFBZ0IsTUFBTSxFQUFFLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDekUsWUFBTSxhQUFhLE1BQU0sZ0JBQWdCO0FBSXpDLFlBQU0sYUFDSixFQUFFLFdBQVcsS0FDVCxNQUFNLEVBQUUsV0FBVyxJQUFJLEtBQUssQ0FBQyxJQUM3QixFQUFFLFdBQVcsS0FDWCxNQUFNLEtBQUssRUFBRSxXQUFXLE1BQU0sSUFBSSxNQUFNLENBQUMsSUFDekM7QUFDUixZQUFNLGFBQWEsT0FBTyxFQUFFLFdBQVcsTUFBTSxhQUFhLE1BQU0sRUFBRSxXQUFXLElBQUksS0FBSyxHQUFHO0FBR3pGLFVBQUksQ0FBQyxFQUFFLFlBQVksRUFBRSxPQUFPLEtBQUssYUFBYTtBQUM1QyxhQUFLLGNBQWM7QUFBQSxNQUNyQjtBQUNBLFVBQUksY0FBYztBQUNsQixVQUFJLEVBQUUsVUFBVTtBQUNkLFVBQUUsU0FBUyxXQUFXO0FBQ3RCLHNCQUFjLE1BQU0sRUFBRSxTQUFTO0FBQUEsTUFDakM7QUFJQSxZQUFNLE9BQU8saUJBQWlCLE9BQU8sbUJBQW1CLE9BQU8sYUFBYSxPQUFPLGVBQWU7QUFFbEcsWUFBTSxRQUFRLG1CQUFtQixPQUFPLGFBQWEsT0FBTyxpQkFBaUIsUUFBUTtBQUVyRixZQUFNLE9BQU8sYUFBYSxPQUFPLGlCQUFpQixRQUFRO0FBRzFELFlBQU0sYUFBYyxRQUFRLEVBQUUsYUFBYSxJQUFJLG1CQUFtQjtBQUNsRSxZQUFNLGNBQWMsaUJBQWlCLE9BQU8sYUFBYSxPQUFPLGNBQWM7QUFHOUUsWUFBTSxrQkFDSixLQUFLLElBQUksSUFBSSxFQUFFLEtBQUssTUFBTSxFQUFFLElBQUksaUJBQWlCLE1BQ2pELEtBQUssSUFBSSxJQUFJLEVBQUUsV0FBVyxNQUFNLEVBQUUsSUFBSTtBQUN4QyxZQUFNLFlBQVksYUFBYSxPQUFPO0FBQ3RDLFlBQU0sVUFBVSxrQkFBa0IsYUFBYTtBQUcvQyxZQUFNLGFBQWEsYUFBYSxPQUFPLGFBQWEsT0FBTyxhQUFhLFFBQVE7QUFHaEYsWUFBTSxpQkFBaUIsTUFBTSxLQUFLLEVBQUUsV0FBVyxPQUFPLFlBQVksSUFBSSxFQUFFO0FBQ3hFLFlBQU0sYUFBYSxpQkFBaUIsRUFBRSxZQUFZLE9BQU87QUFFekQsUUFBRSxLQUFLLE1BQU0sRUFBRSxLQUFLLEtBQUssR0FBRyxHQUFHO0FBQy9CLFFBQUUsTUFBTSxNQUFNLEVBQUUsTUFBTSxNQUFNLEdBQUcsR0FBRztBQUNsQyxRQUFFLEtBQUssTUFBTSxFQUFFLEtBQUssS0FBSyxHQUFHLEdBQUc7QUFDL0IsUUFBRSxZQUFZLE1BQU0sRUFBRSxZQUFZLFlBQVksR0FBRyxHQUFHO0FBQ3BELFFBQUUsUUFBUSxNQUFNLEVBQUUsUUFBUSxRQUFRLEdBQUcsR0FBRztBQUN4QyxRQUFFLFdBQVcsTUFBTSxFQUFFLFdBQVcsV0FBVyxHQUFHLEdBQUc7QUFDakQsUUFBRSxXQUFXLE1BQU0sRUFBRSxXQUFXLFdBQVcsR0FBRyxHQUFHO0FBR2pELFlBQU0sZUFBZTtBQUFBLFFBQ25CLG1CQUNHLEVBQUUsTUFBTSxLQUFLLE9BQU8sTUFDcEIsRUFBRSxLQUFLLEtBQUssT0FBTyxNQUNuQixFQUFFLFlBQVksS0FBSyxPQUFPO0FBQUEsUUFDN0I7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUNBLFFBQUUsZ0JBQWdCLGVBQWUsRUFBRSxlQUFlLEtBQUssSUFBSSxHQUFHLEtBQUssR0FBRztBQUd0RSxRQUFFLFVBQVUsRUFBRSxTQUFTLFlBQVksTUFBTSxJQUFJLEVBQUUsU0FBUyxZQUFZLE9BQU8sSUFBSTtBQUcvRSxZQUFNLFVBQXNDLENBQUMsTUFBTSxPQUFPLElBQUk7QUFDOUQsaUJBQVcsS0FBSyxTQUFTO0FBQ3ZCLGNBQU0sV0FBVyxhQUFhLEVBQUUsQ0FBQyxHQUFHLGFBQWEsQ0FBQyxDQUFDO0FBQ25ELFVBQUUsTUFBTSxDQUFDLElBQUk7QUFDYixZQUFJLGFBQWEsVUFBVSxhQUFhLFFBQVE7QUFDOUMsZUFBSyxhQUFhLENBQUMsSUFBSTtBQUN2QixjQUFJLFVBQVUsQ0FBQyxNQUFNLFVBQVUsYUFBYSxRQUFRO0FBQ2xELGlCQUFLLEtBQUssbUJBQW1CLENBQUM7QUFBQSxVQUNoQztBQUFBLFFBQ0YsV0FBVyxhQUFhLFFBQVEsS0FBSyxhQUFhLENBQUMsR0FBRztBQUNwRCxlQUFLLGFBQWEsQ0FBQyxJQUFJO0FBQ3ZCLFlBQUUsa0JBQWtCO0FBQ3BCLGVBQUssS0FBSyx3QkFBd0IsQ0FBQztBQUFBLFFBQ3JDO0FBQUEsTUFDRjtBQUdBLFlBQU0sV0FBVyxLQUFLLGNBQWMsRUFBRTtBQUN0QyxVQUFJLFVBQVU7QUFDWixVQUFFLFdBQVc7QUFDYixVQUFFLFNBQVM7QUFDWCxhQUFLLEtBQUssYUFBYSxRQUFRO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLElBQWlDO0FBQ3JELFlBQU0sSUFBSSxLQUFLO0FBQ2YsVUFBSSxFQUFFLE1BQU0sR0FBRztBQUNiLGVBQU87QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLFFBQ0U7QUFBQSxRQUNKO0FBQUEsTUFDRjtBQUNBLFVBQUksRUFBRSxNQUFNLElBQUk7QUFDZCxlQUFPO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixRQUNFO0FBQUEsUUFDSjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLEVBQUUsT0FBTyxJQUFJO0FBQ2YsZUFBTztBQUFBLFVBQ0wsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsUUFDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQ0EsVUFBSSxFQUFFLE9BQU8sR0FBRztBQUNkLGVBQU87QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLFFBQ0U7QUFBQSxRQUNKO0FBQUEsTUFDRjtBQUNBLFVBQUksRUFBRSxNQUFNLEdBQUc7QUFDYixlQUFPO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixRQUNFO0FBQUEsUUFDSjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLEVBQUUsTUFBTSxJQUFJO0FBQ2QsZUFBTztBQUFBLFVBQ0wsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsUUFDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQ0EsVUFBSSxFQUFFLGFBQWEsR0FBRztBQUNwQixlQUFPO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixRQUNFO0FBQUEsUUFDSjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLGFBQ0gsRUFBRSxNQUFNLE9BQU8sU0FBUyxJQUFJLE1BQzVCLEVBQUUsTUFBTSxRQUFRLFNBQVMsSUFBSSxNQUM3QixFQUFFLE1BQU0sT0FBTyxTQUFTLElBQUk7QUFDL0IsVUFBSSxhQUFhLEdBQUc7QUFDbEIsYUFBSyxpQkFBaUI7QUFDdEIsWUFBSSxLQUFLLGlCQUFpQixLQUFLO0FBQzdCLGlCQUFPO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxRQUFRO0FBQUEsWUFDUixRQUNFO0FBQUEsVUFDSjtBQUFBLFFBQ0Y7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLGdCQUFnQixLQUFLLElBQUksR0FBRyxLQUFLLGdCQUFnQixLQUFLLEdBQUc7QUFBQSxNQUNoRTtBQUVBLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjs7O0FDeFhBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUOzs7QUN4RkEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDaGJPLE1BQU0sa0JBQU4sTUFBc0I7QUFBQSxJQUNuQjtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBRXJCLGNBQWM7QUFDWixXQUFLLFVBQVUsWUFBWTtBQUFBLFFBQ3pCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFhLFVBQXlCO0FBQ3BDLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFdBQUssU0FBUztBQUNkLFlBQU0sS0FBSyxRQUFRLEtBQUs7QUFBQSxRQUN0QixLQUFLO0FBQUEsUUFDTCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxhQUFhO0FBQUEsUUFDYixTQUFTO0FBQUEsUUFDVCxNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsUUFDVCxVQUFVO0FBQUEsTUFDWixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFdBQUssUUFBUSxPQUFPO0FBQ3BCLFVBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssUUFBUSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDdkU7QUFBQSxJQUNGO0FBQUEsSUFFTyxRQUFRLEtBQWEsTUFBbUQ7QUFDN0UsV0FBSyxRQUFRLFFBQVEsS0FBSztBQUFBLFFBQ3hCLFFBQVEsTUFBTSxVQUFVO0FBQUEsUUFDeEIsUUFBUSxNQUFNLFVBQVU7QUFBQSxNQUMxQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sYUFBc0I7QUFDM0IsWUFBTSxRQUFRLEtBQUssUUFBUSxXQUFXO0FBQ3RDLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUssUUFBUSxRQUFRO0FBQUEsSUFDOUI7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssUUFBUSxRQUFRO0FBQUEsSUFDdkI7QUFBQSxFQUNGOzs7QUNyRUEsc0JBQW1CO0FBd0NaLE1BQU0saUJBQU4sY0FBNkIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDdkM7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLEtBQUs7QUFBQSxJQUNMLEtBQUs7QUFBQSxJQUNMLFFBQVE7QUFBQTtBQUFBLElBR1I7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQSxjQUEwQyxDQUFDO0FBQUEsSUFDM0MsU0FBdUIsQ0FBQztBQUFBO0FBQUEsSUFHeEI7QUFBQTtBQUFBLElBR0EsV0FBc0IsQ0FBQztBQUFBLElBQ3ZCLFdBQXlCLENBQUM7QUFBQSxJQUMxQixZQUEyQixDQUFDO0FBQUEsSUFDNUIsV0FBVztBQUFBLElBQ1gsa0JBQWtCO0FBQUEsSUFDbEIsZUFBZSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQTtBQUFBLElBRzVCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxpQkFBaUIsQ0FBQztBQUFBLElBQ2pDO0FBQUEsSUFFTyxZQUFZLEtBQW1CLE9BQThCO0FBQ2xFLFdBQUssTUFBTTtBQUNYLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLG1CQUFtQix3Q0FBd0M7QUFDM0UsV0FBSyxLQUFLLE1BQU0sU0FBUywwQkFBMEI7QUFDbkQsV0FBSyxLQUFLLE1BQU0sUUFBUSx5QkFBeUI7QUFDakQsV0FBSyxLQUFLLE1BQU0sYUFBYSw4QkFBOEI7QUFDM0QsV0FBSyxLQUFLLE1BQU0sYUFBYSw4QkFBOEI7QUFBQSxJQUM3RDtBQUFBLElBRU8sU0FBZTtBQUNwQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxZQUFZLENBQUM7QUFDbEIsV0FBSyxXQUFXLENBQUM7QUFDakIsV0FBSyxXQUFXLENBQUM7QUFDakIsV0FBSyxjQUFjLENBQUM7QUFDcEIsV0FBSyxTQUFTLENBQUM7QUFHZixXQUFLLFVBQVUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGlCQUFpQixFQUFFLFNBQVMsQ0FBQztBQUdqRSxXQUFLLGFBQWEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDaEQsV0FBSyxVQUFVLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBRzdDLFdBQUssZUFBZSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUdsRCxXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDbEQsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQzlDLFdBQUssY0FBYyxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUdsRCxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFFL0MsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFdBQVcsRUFBRSxVQUFVLEtBQUssSUFBSSxFQUFFLFNBQVMsRUFBRTtBQUV4RixlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLElBQUksS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLE1BQU0sRUFBRSxVQUFVLEtBQUssSUFBSSxFQUFFLFNBQVMsS0FBSyxJQUFJLEdBQUc7QUFDakYsWUFBSSxNQUFNLEVBQUcsR0FBRSxTQUFTLElBQUk7QUFDNUIsYUFBSyxZQUFZLEtBQUssQ0FBQztBQUFBLE1BQ3pCO0FBR0EsWUFBTSxZQUFZLENBQUMsT0FBTyxPQUFPLE1BQU0sS0FBSztBQUM1QyxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLE9BQU8sRUFBRSxVQUFVLEtBQUssSUFBSSxFQUFFLFNBQVMsS0FBSyxJQUFJLEdBQUc7QUFDbkYsV0FBRyxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDekMsV0FBRyxHQUFHLGVBQWUsTUFBTTtBQUN6QixjQUFJLEtBQUssS0FBSyxNQUFNLFdBQVcsV0FBVztBQUN4QyxpQkFBSyxPQUFPLGtCQUFrQjtBQUM5QixpQkFBSyxJQUFJLGFBQWE7QUFBQSxVQUN4QjtBQUFBLFFBQ0YsQ0FBQztBQUNELGFBQUssT0FBTyxLQUFLO0FBQUEsVUFDZixRQUFRO0FBQUEsVUFDUixJQUFJLFVBQVUsQ0FBQztBQUFBLFVBQ2YsS0FBSyxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQUEsVUFDdkIsT0FBTyxRQUFRLElBQUk7QUFBQSxVQUNuQixVQUFVLElBQUk7QUFBQSxVQUNkLFlBQVk7QUFBQSxRQUNkLENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyxhQUFhLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxXQUFXLEVBQUUsVUFBVSxLQUFLLElBQUksRUFBRSxTQUFTLEVBQUU7QUFHcEYsV0FBSyxjQUFjLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ2xELFdBQUssZ0JBQWdCLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ3BELFdBQUssZUFBZSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUNuRCxXQUFLLGNBQWMsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFHbEQsV0FBSyxrQkFBa0IsS0FBSyxJQUN6QixLQUFLLEdBQUcsR0FBRyxJQUFJLEVBQUUsRUFDakIsU0FBUyxFQUFFLEVBQ1gsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3pDLFdBQUssZ0JBQWdCLEdBQUcsZUFBZSxNQUFNO0FBQzNDLFlBQUksS0FBSyxLQUFLLE1BQU0sWUFBWSxLQUFLLElBQUksTUFBTSxXQUFXLFdBQVc7QUFDbkUsZUFBSyxPQUFPLGtCQUFrQjtBQUM5QixlQUFLLGVBQWUsRUFBRSxHQUFHLEtBQUssZ0JBQWdCLEdBQUcsR0FBRyxLQUFLLGdCQUFnQixFQUFFO0FBQzNFLGNBQUksS0FBSyxJQUFJLFVBQVUsR0FBRztBQUN4QixpQkFBSyxnQkFBZ0IsS0FBSyxhQUFhLEdBQUcsS0FBSyxhQUFhLENBQUM7QUFBQSxVQUMvRDtBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFHRCxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixhQUFLLFNBQVMsS0FBSztBQUFBLFVBQ2pCLElBQUksUUFBVSxJQUFJLEtBQU0sTUFBTyxNQUFNO0FBQUEsVUFDckMsSUFBSSxPQUFTLElBQUksS0FBTSxNQUFPLE1BQU07QUFBQSxVQUNwQyxPQUFPLElBQUk7QUFBQSxVQUNYLE1BQU0sTUFBTyxJQUFJLElBQUs7QUFBQSxRQUN4QixDQUFDO0FBQUEsTUFDSDtBQUdBLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssU0FBUyxLQUFLO0FBQUEsVUFDakIsT0FBTyxRQUFTLElBQUksS0FBTTtBQUFBLFVBQzFCLFNBQVUsSUFBSSxJQUFLO0FBQUEsVUFDbkIsSUFBSTtBQUFBLFVBQ0osUUFBUSxJQUFLLElBQUksSUFBSztBQUFBLFVBQ3RCLFNBQVM7QUFBQSxVQUNULE9BQU87QUFBQSxRQUNULENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyx1QkFBdUIsTUFBTTtBQUNoQyxtQkFBVyxNQUFNLEtBQUssUUFBUTtBQUM1QixhQUFHLGFBQWE7QUFDaEIsY0FBSSxHQUFHLE9BQU8sU0FBUztBQUNyQixpQkFBSyxvQkFBb0IsR0FBRyxPQUFPLEdBQUcsR0FBRyxPQUFPLElBQUksRUFBRTtBQUFBLFVBQ3hEO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLHFCQUFxQixNQUFNO0FBQzlCLGFBQUssa0JBQWtCO0FBQUEsTUFDekI7QUFDQSxVQUFJLEtBQUssS0FBSztBQUNaLGFBQUssSUFBSSxHQUFHLGtCQUFrQixLQUFLLG9CQUFvQjtBQUN2RCxhQUFLLElBQUksR0FBRyxnQkFBZ0IsS0FBSyxrQkFBa0I7QUFBQSxNQUNyRDtBQUdBLFdBQUssWUFBWTtBQUNqQixXQUFLLGdCQUFnQixNQUFNLEtBQUssWUFBWTtBQUM1QyxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssYUFBYTtBQUUxQyxXQUFLLE9BQU8sS0FBSyxjQUFBQSxRQUFPLE9BQU8sT0FBTyxVQUFVLE1BQU07QUFDcEQsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGFBQWE7QUFBQSxRQUM3QztBQUNBLFlBQUksS0FBSyxPQUFPLEtBQUssc0JBQXNCO0FBQ3pDLGVBQUssSUFBSSxJQUFJLGtCQUFrQixLQUFLLG9CQUFvQjtBQUFBLFFBQzFEO0FBQ0EsWUFBSSxLQUFLLE9BQU8sS0FBSyxvQkFBb0I7QUFDdkMsZUFBSyxJQUFJLElBQUksZ0JBQWdCLEtBQUssa0JBQWtCO0FBQUEsUUFDdEQ7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFHckIsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQzNDLFdBQUssUUFBUSxZQUFZLElBQUksS0FBSyxJQUFJLEdBQUcsRUFBRSxTQUFTLE9BQU87QUFHM0QsWUFBTSxnQkFBZ0IsSUFBSSxNQUFNLE1BQU0sSUFBSSxNQUFNLE1BQU07QUFDdEQsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLElBQUksYUFBYTtBQUM5QyxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHO0FBQ3BDLFdBQUssUUFBUSxLQUFLLElBQUksU0FBUyxNQUFNLFNBQVMsTUFBTSxHQUFHO0FBQ3ZELFdBQUssS0FBSyxJQUFJO0FBQ2QsV0FBSyxLQUFLLElBQUk7QUFHZCxZQUFNLFFBQVEsS0FBSyxLQUFLLEtBQUssUUFBUTtBQUNyQyxZQUFNLFlBQWEsS0FBSyxRQUFRLE9BQVE7QUFDeEMsV0FBSyxXQUFXLFlBQVksS0FBSyxJQUFJLEtBQUssRUFBRSxTQUFTLFNBQVM7QUFHOUQsWUFBTSxRQUFRLEtBQUssU0FBUyxJQUFJO0FBQ2hDLFlBQU0sWUFBYSxLQUFLLFFBQVEsT0FBUTtBQUN4QyxXQUFLLGVBQWUsWUFBWSxLQUFLLEtBQUssS0FBSyxRQUFRLE1BQU0sUUFBUSxLQUFLLFFBQVEsSUFBSSxFQUFFLFNBQVMsU0FBUyxFQUFFLFNBQVMsSUFBSTtBQUFBLElBQzNIO0FBQUEsSUFFUSxTQUFTLElBQW9CO0FBRW5DLFlBQU0sT0FBTyxLQUFLLEtBQUssS0FBSyxRQUFRO0FBQ3BDLFlBQU0sT0FBTyxLQUFLLEtBQUssS0FBSyxPQUFPLEdBQUcsSUFBSSxLQUFLLFFBQVE7QUFDdkQsWUFBTSxVQUFVLEtBQUssT0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLFFBQVEsSUFBSSxJQUFJLEtBQUssUUFBUSxPQUFPO0FBQ2xGLGFBQU8sT0FBTyxPQUFPO0FBQUEsSUFDdkI7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxZQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsS0FBTSxHQUFHO0FBQ3JDLFdBQUssWUFBWTtBQUVqQixVQUFJLEtBQUssS0FBSztBQUNaLGFBQUssSUFBSSxLQUFLLEVBQUU7QUFBQSxNQUNsQjtBQUVBLFlBQU0sSUFBSSxLQUFLLEtBQUs7QUFDcEIsVUFBSSxDQUFDLEVBQUc7QUFFUixXQUFLLGFBQWEsSUFBSSxFQUFFLFNBQVMsRUFBRSxpQkFBaUIsQ0FBQztBQUNyRCxXQUFLLGVBQWUsSUFBSSxFQUFFLGtCQUFrQixFQUFFLFFBQVE7QUFDdEQsV0FBSyxnQkFBZ0IsSUFBSSxFQUFFLElBQUksRUFBRSxhQUFhLElBQUk7QUFFbEQsVUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLGFBQUssa0JBQWtCLEtBQUssSUFBSSxHQUFHLEtBQUssa0JBQWtCLEVBQUU7QUFBQSxNQUM5RDtBQUVBLFdBQUssZUFBZSxFQUFFLFVBQVUsRUFBRSxTQUFTLFFBQVEsS0FBSyxFQUFFLFdBQVc7QUFDckUsV0FBSyxhQUFhLEVBQUUsVUFBVSxFQUFFLEtBQUssRUFBRSxRQUFRO0FBQy9DLFdBQUsscUJBQXFCLEVBQUUsT0FBTyxFQUFFLFFBQVE7QUFDN0MsV0FBSyxhQUFhLEVBQUUsUUFBUTtBQUM1QixXQUFLLFVBQVUsRUFBRSxXQUFXLEVBQUUsYUFBYSxFQUFFLFFBQVE7QUFDckQsV0FBSyxhQUFhO0FBQ2xCLFdBQUssY0FBYyxFQUFFLFFBQVE7QUFDN0IsV0FBSyxjQUFjO0FBQ25CLFdBQUssYUFBYSxFQUFFLFFBQVE7QUFBQSxJQUM5QjtBQUFBLElBRVEsYUFBYSxJQUFZLGFBQXFCLFNBQXdCO0FBQzVFLFlBQU0sYUFBYyxLQUFLLFFBQVEsT0FBUTtBQUN6QyxZQUFNLFlBQVksVUFBVSxNQUFNO0FBRWxDLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxPQUFPLFFBQVEsS0FBSztBQUMzQyxjQUFNLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDeEIsY0FBTSxVQUFVLElBQUk7QUFDcEIsV0FBRyxPQUFPLFdBQVcsT0FBTztBQUM1QixZQUFJLENBQUMsUUFBUztBQUVkLFlBQUksR0FBRyxhQUFhLEVBQUcsSUFBRyxhQUFhLEtBQUssSUFBSSxHQUFHLEdBQUcsYUFBYSxFQUFFO0FBRXJFLFdBQUcsTUFBTSxHQUFHLE1BQU0sR0FBRyxRQUFRLFlBQVk7QUFDekMsWUFBSSxHQUFHLEtBQUssTUFBTTtBQUNoQixhQUFHLEtBQUs7QUFDUixhQUFHLE1BQU07QUFBQSxRQUNYLFdBQVcsR0FBRyxLQUFLLE9BQU87QUFDeEIsYUFBRyxLQUFLO0FBQ1IsYUFBRyxNQUFNO0FBQUEsUUFDWDtBQUVBLGNBQU0sSUFBSSxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUs7QUFDakMsY0FBTSxJQUFJLEtBQUssU0FBUyxHQUFHLEVBQUUsSUFBSTtBQUNqQyxjQUFNLFdBQVcsR0FBRyxhQUFhLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxHQUFHLFFBQVEsQ0FBQyxJQUFJLElBQUk7QUFDaEcsY0FBTSxTQUFTLElBQUksS0FBSyxJQUFJLEtBQUssWUFBWSxVQUFVLElBQUksT0FBTyxHQUFHLFFBQVEsSUFBSTtBQUVqRixXQUFHLE9BQU8sWUFBWSxHQUFHLElBQUksUUFBUTtBQUNyQyxXQUFHLE9BQU8sU0FBUyxhQUFhLFFBQVEsYUFBYSxNQUFNO0FBQzNELFdBQUcsT0FBTyxTQUFTLEdBQUcsTUFBTSxDQUFDO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFlLElBQVksa0JBQTBCLFVBQXdCO0FBQ25GLFlBQU0sY0FBYyxLQUFLLE1BQU0sSUFBSSxtQkFBbUIsRUFBRTtBQUN4RCxhQUFPLEtBQUssU0FBUyxTQUFTLGFBQWE7QUFDekMsYUFBSyxTQUFTLEtBQUs7QUFBQSxVQUNqQixPQUFPLFFBQVEsS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMvQixTQUFTO0FBQUEsVUFDVCxJQUFJO0FBQUEsVUFDSixRQUFRLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM5QixTQUFTO0FBQUEsVUFDVCxPQUFPO0FBQUEsUUFDVCxDQUFDO0FBQUEsTUFDSDtBQUVBLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxTQUFTLFFBQVEsS0FBSztBQUM3QyxjQUFNLElBQUksS0FBSyxTQUFTLENBQUM7QUFDekIsWUFBSSxDQUFDLEVBQUUsU0FBUztBQUNkLFlBQUUsUUFBUSxLQUFLLElBQUksTUFBTSxFQUFFLFFBQVEsTUFBTSxNQUFNLG1CQUFtQixJQUFJO0FBQ3RFLFlBQUUsVUFBVSxNQUFNLE9BQU8sbUJBQW1CO0FBQzVDLGNBQUksRUFBRSxTQUFTLE9BQU8sV0FBVyxLQUFLLElBQUksTUFBTTtBQUM5QyxjQUFFLFVBQVU7QUFDWixjQUFFLEtBQUssS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzlCO0FBQUEsUUFDRixPQUFPO0FBQ0wsWUFBRSxNQUFNLEtBQUs7QUFDYixZQUFFLFdBQVcsRUFBRSxLQUFLO0FBQ3BCLGdCQUFNLFVBQVUsS0FBSyxRQUFRO0FBQzdCLGNBQUksRUFBRSxVQUFVLFNBQVM7QUFDdkIsY0FBRSxRQUFRLFFBQVEsS0FBSyxPQUFPLElBQUk7QUFDbEMsY0FBRSxVQUFVO0FBQ1osY0FBRSxLQUFLO0FBQ1AsY0FBRSxTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFDakMsY0FBRSxVQUFVO0FBQ1osY0FBRSxRQUFRO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLElBQVksSUFBWSxTQUF3QjtBQUV0RSxVQUFJLEtBQUssVUFBVSxTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUksTUFBTSxNQUFPLEtBQUssTUFBTyxJQUFJO0FBQzdFLGNBQU0sV0FBVyxLQUFLLE9BQU8sSUFBSTtBQUNqQyxjQUFNLEtBQUssV0FBVyxPQUFPLEtBQUssT0FBTyxJQUFJLE9BQU8sUUFBUSxLQUFLLE9BQU8sSUFBSTtBQUM1RSxjQUFNLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSztBQUMvQixjQUFNLEtBQUssS0FBSyxTQUFTLEVBQUUsSUFBSTtBQUMvQixhQUFLLFVBQVUsS0FBSztBQUFBLFVBQ2xCLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzVCLElBQUksTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzFCLE1BQU07QUFBQSxVQUNOLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQy9CLE9BQU8sV0FBVyxXQUFXO0FBQUEsVUFDN0IsUUFBUSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDOUIsQ0FBQztBQUFBLE1BQ0g7QUFHQSxZQUFNLE9BQU8sS0FBSyxLQUFLLE1BQU07QUFDN0IsVUFBSSxXQUFXLFFBQVEsS0FBSyxPQUFPLElBQUksS0FBSyxJQUFJO0FBQzlDLGNBQU0sTUFBTSxLQUFLLG9CQUFvQixLQUFLLEtBQUs7QUFDL0MsY0FBTSxVQUFVLEtBQUssSUFBSSxLQUFLLEtBQUs7QUFDbkMsY0FBTSxVQUFVLENBQUMsS0FBSyxJQUFJLEtBQUssS0FBSztBQUNwQyxhQUFLLFVBQVUsS0FBSztBQUFBLFVBQ2xCLEdBQUcsSUFBSSxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUNuQyxHQUFHLElBQUksS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDbkMsSUFBSSxXQUFXLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDbEUsSUFBSSxXQUFXLEtBQUssS0FBSyxPQUFPLElBQUksTUFBTTtBQUFBLFVBQzFDLE1BQU07QUFBQSxVQUNOLFNBQVMsT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2hDLE9BQU87QUFBQSxVQUNQLFFBQVEsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2hDLENBQUM7QUFBQSxNQUNIO0FBRUEsZUFBUyxJQUFJLEtBQUssVUFBVSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbkQsY0FBTSxJQUFJLEtBQUssVUFBVSxDQUFDO0FBQzFCLFVBQUUsUUFBUTtBQUNWLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLGVBQUssVUFBVSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzVCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUFvQixHQUFXLEdBQWlCO0FBQ3RELGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsR0FBRyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUMvQixHQUFHLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQy9CLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzVCLElBQUksTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzFCLE1BQU07QUFBQSxVQUNOLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQy9CLE9BQU8sSUFBSSxNQUFNLElBQUksVUFBVztBQUFBLFVBQ2hDLFFBQVE7QUFBQSxRQUNWLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLEdBQVcsR0FBaUI7QUFDbEQsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxJQUFLLElBQUksS0FBTSxLQUFLLEtBQUs7QUFDL0IsY0FBTSxNQUFNLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDakMsYUFBSyxVQUFVLEtBQUs7QUFBQSxVQUNsQjtBQUFBLFVBQ0E7QUFBQSxVQUNBLElBQUksS0FBSyxJQUFJLENBQUMsSUFBSTtBQUFBLFVBQ2xCLElBQUksS0FBSyxJQUFJLENBQUMsSUFBSTtBQUFBLFVBQ2xCLE1BQU07QUFBQSxVQUNOLFNBQVMsT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2hDLE9BQU8sSUFBSSxNQUFNLElBQUksVUFBVztBQUFBLFVBQ2hDLFFBQVE7QUFBQSxRQUNWLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsZUFBZSxVQUFrQixVQUFrQixhQUEyQjtBQUNwRixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFHckIsV0FBSyxXQUFXLE1BQU07QUFDdEIsWUFBTSxhQUFhLGNBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sWUFBWSxNQUFNLEdBQUcsSUFBSTtBQUN0RSxVQUFJLGFBQWEsTUFBTTtBQUNyQixhQUFLLFdBQVcsVUFBVSxTQUFVLFVBQVU7QUFDOUMsYUFBSyxXQUFXLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ3JDO0FBR0EsV0FBSyxRQUFRLE1BQU07QUFDbkIsWUFBTSxZQUFZLE9BQU8sV0FBVyxRQUFRLE9BQU8sV0FBVztBQUM5RCxZQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLEtBQUssUUFBUSxJQUFJO0FBQ3BELFdBQUssUUFBUSxVQUFVLFVBQVUsU0FBUztBQUMxQyxXQUFLLFFBQVEsVUFBVTtBQUN2QixXQUFLLFFBQVEsT0FBTyxLQUFLLEtBQUssS0FBSyxRQUFRLE1BQU0sSUFBSTtBQUNyRCxXQUFLLFFBQVEsT0FBTyxLQUFLLEtBQUssS0FBSyxRQUFRLE1BQU0sSUFBSTtBQUNyRCxXQUFLLFFBQVEsT0FBTyxLQUFLLEtBQUssS0FBSyxRQUFRLE1BQU0sS0FBSyxLQUFLLEtBQUssUUFBUSxJQUFJO0FBQzVFLFdBQUssUUFBUSxPQUFPLEtBQUssS0FBSyxLQUFLLFFBQVEsTUFBTSxLQUFLLEtBQUssS0FBSyxRQUFRLElBQUk7QUFDNUUsV0FBSyxRQUFRLFVBQVU7QUFDdkIsV0FBSyxRQUFRLFNBQVM7QUFHdEIsWUFBTSxhQUFhLENBQUMsS0FBSyxLQUFLLE9BQU8sY0FBYyxLQUFLLEtBQUs7QUFDN0QsWUFBTSxLQUFLLEtBQUssS0FBSyxLQUFLLElBQUksVUFBVSxJQUFJLEtBQUssUUFBUTtBQUN6RCxZQUFNLEtBQUssS0FBSyxLQUFLLEtBQUssSUFBSSxVQUFVLElBQUksS0FBSyxRQUFRO0FBQ3pELFlBQU0sUUFBUSxjQUFjO0FBQzVCLFdBQUssUUFBUSxVQUFVLFFBQVEsV0FBVyxVQUFVLElBQUk7QUFDeEQsV0FBSyxRQUFRLFdBQVcsSUFBSSxJQUFJLFFBQVEsS0FBSyxDQUFDO0FBQUEsSUFDaEQ7QUFBQSxJQUVRLGFBQWEsVUFBa0IsS0FBYSxVQUF3QjtBQUMxRSxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUNSLFlBQU0sSUFBSSxLQUFLO0FBR2YsUUFBRSxVQUFVLFNBQVUsSUFBSTtBQUMxQixRQUFFLFlBQVksS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLE1BQU0sSUFBSSxNQUFNLElBQUksSUFBSTtBQUc3RCxRQUFFLFVBQVUsU0FBVSxDQUFDO0FBQ3ZCLFFBQUUsZ0JBQWdCLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLE1BQU0sSUFBSSxLQUFLLEVBQUU7QUFDL0UsUUFBRSxVQUFVLFVBQVUsQ0FBQztBQUN2QixRQUFFLGdCQUFnQixLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sSUFBSSxNQUFNLElBQUksTUFBTSxFQUFFO0FBQ2hGLFFBQUUsVUFBVSxHQUFHLFNBQVUsR0FBRztBQUM1QixRQUFFLGtCQUFrQixLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sSUFBSSxNQUFNLElBQUksS0FBSyxFQUFFO0FBR2pGLFlBQU0sV0FDSixNQUFNLEtBQUssV0FBVyxXQUFXLE9BQU8sV0FBVztBQUNyRCxZQUFNLFdBQVcsT0FBUSxXQUFXLE1BQU87QUFDM0MsUUFBRSxVQUFVLFVBQVUsUUFBUTtBQUM5QixXQUFLLGNBQWMsR0FBRyxDQUFDO0FBQ3ZCLFFBQUUsU0FBUztBQUFBLElBQ2I7QUFBQSxJQUVRLGNBQWMsR0FBZ0MsR0FBaUI7QUFDckUsWUFBTSxRQUFRLEtBQUssS0FBSyxJQUFJO0FBQzVCLFlBQU0sWUFBWSxJQUFJO0FBQ3RCLFlBQU0sV0FBVyxLQUFLLEtBQUssSUFBSTtBQUUvQixRQUFFLFVBQVU7QUFDWixRQUFFLE9BQU8sS0FBSyxLQUFLLElBQUksTUFBTSxLQUFLO0FBQ2xDLFFBQUUsT0FBTyxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssS0FBSyxJQUFJLElBQUk7QUFFL0MsUUFBRSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxNQUFNLElBQUksTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sS0FBSztBQUMzRSxRQUFFLE9BQU8sS0FBSyxLQUFLLFdBQVcsUUFBUTtBQUN0QyxRQUFFLE9BQU8sS0FBSyxLQUFLLFdBQVcsUUFBUTtBQUN0QyxRQUFFLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLE1BQU0sSUFBSSxNQUFNLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxHQUFHLEtBQUs7QUFDL0UsUUFBRSxPQUFPLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSztBQUNsQyxRQUFFLFVBQVU7QUFBQSxJQUNkO0FBQUEsSUFFUSxxQkFBcUIsT0FBZSxVQUF3QjtBQUNsRSxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUNSLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLEtBQUssS0FBSyxJQUFJO0FBQzVCLFlBQU0sU0FBUyxLQUFLLEtBQUssSUFBSTtBQUM3QixZQUFNLFFBQVEsS0FBSyxLQUFLLElBQUk7QUFHNUIsUUFBRSxVQUFVLFVBQVUsQ0FBQztBQUN2QixRQUFFLGdCQUFnQixPQUFPLFFBQVEsSUFBSSxNQUFNLElBQUksS0FBTSxJQUFJLE1BQU0sRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsQ0FBQztBQUUvRixRQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sS0FBSyxRQUFRLEtBQU0sSUFBSSxNQUFPLElBQUksTUFBTztBQUMvQyxjQUFNLEtBQUssUUFBUSxJQUFJLFFBQVMsSUFBSSxJQUFLLEtBQUs7QUFDOUMsVUFBRSxZQUFZLElBQUksSUFBSSxLQUFNLElBQUksSUFBSyxHQUFHLENBQUM7QUFBQSxNQUMzQztBQUdBLFFBQUUsVUFBVSxTQUFVLElBQUk7QUFDMUIsUUFBRSxTQUFTLE9BQU8sUUFBUSxJQUFJLE1BQU0sSUFBSSxLQUFNLElBQUksS0FBSztBQUd2RCxZQUFNLFlBQVksV0FBVyxLQUFLLFVBQVcsV0FBVyxLQUFLLFVBQVc7QUFDeEUsUUFBRSxVQUFVLFdBQVcsQ0FBQztBQUN4QixRQUFFLFVBQVU7QUFDWixRQUFFLE9BQU8sT0FBTyxRQUFRLElBQUksR0FBSTtBQUNoQyxZQUFNLFFBQVE7QUFDZCxlQUFTLElBQUksR0FBRyxLQUFLLE9BQU8sS0FBSztBQUMvQixjQUFNLEtBQUssT0FBUSxJQUFJLFFBQVM7QUFDaEMsVUFBRSxPQUFPLEtBQUssS0FBSyxLQUFLLEdBQUcsS0FBSyxTQUFTLEVBQUUsQ0FBQztBQUFBLE1BQzlDO0FBQ0EsUUFBRSxPQUFPLFFBQVEsUUFBUSxJQUFJLEdBQUk7QUFDakMsUUFBRSxVQUFVO0FBQ1osUUFBRSxTQUFTO0FBR1gsUUFBRSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzdCLFFBQUUsVUFBVTtBQUNaLGVBQVMsSUFBSSxHQUFHLEtBQUssSUFBSSxLQUFLO0FBQzVCLGNBQU0sS0FBSyxRQUFTLElBQUksS0FBTTtBQUM5QixjQUFNLEtBQUssS0FBSyxLQUFLLEtBQUs7QUFDMUIsY0FBTSxLQUFLLEtBQUssU0FBUyxFQUFFO0FBQzNCLFlBQUksTUFBTSxFQUFHLEdBQUUsT0FBTyxJQUFJLEVBQUU7QUFBQSxZQUN2QixHQUFFLE9BQU8sSUFBSSxFQUFFO0FBQUEsTUFDdEI7QUFDQSxRQUFFLFdBQVc7QUFHYixZQUFNLEtBQUssS0FBSztBQUNoQixTQUFHLE1BQU07QUFDVCxZQUFNLFdBQVcsS0FBSyxLQUFLLElBQUk7QUFDL0IsWUFBTSxZQUFZLEtBQUssS0FBSyxJQUFJO0FBQ2hDLFlBQU0sY0FBYyxLQUFLLEtBQUssSUFBSSxPQUFRLElBQUksV0FBVyxPQUFPLElBQUk7QUFDcEUsWUFBTSxjQUFjLFFBQVEsSUFBSTtBQUdoQyxZQUFNLFNBQVMsY0FBQUEsUUFBTyxLQUFLLE9BQU8sUUFBUSxNQUFNLElBQUksR0FBRyxDQUFDO0FBQ3hELFlBQU0sYUFBYSxjQUFBQSxRQUFPLFFBQVEsTUFBTSxZQUFZO0FBQUEsUUFDbEQsY0FBQUEsUUFBTyxRQUFRLE1BQU0sYUFBYSxPQUFRO0FBQUEsUUFDMUMsY0FBQUEsUUFBTyxRQUFRLE1BQU0sYUFBYSxPQUFRO0FBQUEsUUFDMUM7QUFBQSxRQUNBLEtBQUssTUFBTSxTQUFTLEdBQUc7QUFBQSxNQUN6QjtBQUNBLFlBQU0sT0FBTyxjQUFBQSxRQUFPLFFBQVEsTUFBTSxTQUFTLFdBQVcsR0FBRyxXQUFXLEdBQUcsV0FBVyxDQUFDO0FBRW5GLFNBQUcsVUFBVSxNQUFNLElBQUk7QUFDdkIsU0FBRyxVQUFVO0FBQ2IsU0FBRyxPQUFPLFVBQVUsV0FBVztBQUMvQixlQUFTLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSztBQUMzQixjQUFNLEtBQUssV0FBWSxJQUFJLEtBQU0sWUFBWTtBQUM3QyxjQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssV0FBVyxNQUFNLElBQUksR0FBRyxJQUFJO0FBQ3ZELFdBQUcsT0FBTyxJQUFJLGNBQWMsSUFBSTtBQUFBLE1BQ2xDO0FBQ0EsU0FBRyxPQUFPLFdBQVcsV0FBVztBQUNoQyxTQUFHLE9BQU8sV0FBVyxJQUFJLE1BQU0sV0FBVztBQUMxQyxTQUFHLFVBQVU7QUFDYixTQUFHLFNBQVM7QUFHWixVQUFJLFFBQVEsSUFBSTtBQUNkLGNBQU0sYUFBYSxLQUFLLE9BQU8sUUFBUSxNQUFNLEVBQUU7QUFDL0MsV0FBRyxVQUFVLFNBQVUsT0FBTyxTQUFTLElBQUk7QUFDM0MsaUJBQVMsSUFBSSxHQUFHLElBQUksWUFBWSxLQUFLO0FBQ25DLGdCQUFNLEtBQUssV0FBVyxJQUFJLE9BQVMsSUFBSSxLQUFNLE1BQU8sT0FBTyxJQUFJO0FBQy9ELGdCQUFNLEtBQUssY0FBYyxLQUFPLElBQUksS0FBTSxNQUFPLE9BQU8sY0FBYyxjQUFjO0FBQ3BGLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssV0FBVyxNQUFNLENBQUMsSUFBSTtBQUNsRCxhQUFHLFlBQVksS0FBSyxPQUFPLElBQUksS0FBSyxTQUFTLElBQUksSUFBSSxTQUFTLENBQUM7QUFBQSxRQUNqRTtBQUFBLE1BQ0Y7QUFHQSxTQUFHLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDOUIsU0FBRyxVQUFVO0FBQ2IsU0FBRyxPQUFPLFdBQVcsR0FBRyxXQUFXO0FBQ25DLFNBQUcsT0FBTyxZQUFZLEdBQUcsV0FBVztBQUNwQyxTQUFHLFdBQVc7QUFBQSxJQUNoQjtBQUFBLElBRVEsYUFBYSxlQUE2QjtBQUNoRCxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUNSLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLEtBQUssS0FBSyxJQUFJLE9BQU8sSUFBSTtBQUN2QyxZQUFNLGFBQWEsS0FBSyxNQUFPLGdCQUFnQixNQUFPLEtBQUssU0FBUyxNQUFNO0FBRTFFLGVBQVMsSUFBSSxHQUFHLElBQUksWUFBWSxLQUFLO0FBQ25DLGNBQU0sSUFBSSxLQUFLLFNBQVMsQ0FBQztBQUN6QixjQUFNLElBQUksS0FBSyxLQUFLLEVBQUUsS0FBSztBQUMzQixjQUFNLE9BQU8sS0FBSyxTQUFTLEVBQUUsRUFBRSxJQUFJO0FBQ25DLGNBQU0sSUFBSSxPQUFPLEVBQUUsS0FBSyxLQUFLLElBQUksSUFBSSxRQUFRLElBQUk7QUFDakQsY0FBTSxRQUFRLE9BQU8sT0FBTyxLQUFLLElBQUksS0FBSyxXQUFXLE1BQU0sRUFBRSxLQUFLO0FBRWxFLFVBQUUsVUFBVSxTQUFVLE9BQU8sS0FBSztBQUNsQyxVQUFFLFdBQVcsR0FBRyxHQUFHLEVBQUUsT0FBTyxHQUFHO0FBQy9CLFVBQUUsVUFBVSxVQUFVLE9BQU8sS0FBSztBQUNsQyxVQUFFLFdBQVcsR0FBRyxHQUFHLEVBQUUsSUFBSTtBQUFBLE1BQzNCO0FBQUEsSUFDRjtBQUFBLElBRVEsVUFBVSxXQUFtQixhQUFxQixVQUF3QjtBQUNoRixZQUFNLElBQUksS0FBSztBQUVmLFlBQU0sU0FBUyxjQUFBQSxRQUFPLEtBQUssTUFBTSxPQUFRLFlBQVksTUFBTyxNQUFNLE1BQU0sSUFBSTtBQUU1RSxZQUFNLFdBQ0osY0FBYyxPQUNWLGNBQUFBLFFBQU8sUUFBUSxNQUFNLFlBQVk7QUFBQSxRQUMvQixjQUFBQSxRQUFPLFFBQVEsTUFBTSxhQUFhLFFBQVE7QUFBQSxRQUMxQyxjQUFBQSxRQUFPLFFBQVEsTUFBTSxhQUFhLFFBQVE7QUFBQSxRQUMxQztBQUFBLFFBQ0EsS0FBSyxPQUFPLElBQUksY0FBYyxRQUFRLEdBQUc7QUFBQSxNQUMzQyxJQUNBO0FBQ04sWUFBTSxVQUFVLFdBQ1osY0FBQUEsUUFBTyxRQUFRLE1BQU0sU0FBUyxTQUFTLEdBQUcsU0FBUyxHQUFHLFNBQVMsQ0FBQyxJQUNoRTtBQUVKLFlBQU0sYUFBYTtBQUFBLFFBQ2pCLEVBQUUsSUFBSSxPQUFPLFdBQVcsTUFBTSxTQUFTLEVBQUk7QUFBQSxRQUMzQyxFQUFFLElBQUksT0FBTyxXQUFXLE1BQU0sU0FBUyxJQUFJO0FBQUEsUUFDM0MsRUFBRSxJQUFJLE9BQU8sV0FBVyxNQUFNLFNBQVMsSUFBSTtBQUFBLE1BQzdDO0FBRUEsWUFBTSxZQUFhLElBQUksT0FBUTtBQUMvQixlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssWUFBWSxRQUFRLEtBQUs7QUFDaEQsY0FBTSxLQUFLLEtBQUssWUFBWSxDQUFDO0FBQzdCLGNBQU0sSUFBSSxXQUFXLENBQUM7QUFDdEIsY0FBTSxLQUFLLEtBQUssS0FBSyxFQUFFLEtBQUs7QUFDNUIsY0FBTSxLQUFLLEtBQUssU0FBUyxFQUFFLEVBQUUsSUFBSTtBQUNqQyxjQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssWUFBWSxNQUFNLFdBQVcsT0FBTyxFQUFFLE9BQU8sSUFBSTtBQUM1RSxjQUFNLFNBQVMsSUFBSSxlQUFlLFFBQVEsTUFBTSxJQUFJLElBQUk7QUFFeEQsV0FBRyxZQUFZLElBQUksRUFBRTtBQUNyQixXQUFHLFNBQVMsWUFBWSxFQUFFLFlBQVksTUFBTTtBQUM1QyxXQUFHLFlBQVksT0FBTyxLQUFLO0FBQzNCLFlBQUksVUFBVTtBQUNaLGFBQUcsUUFBUSxPQUFPO0FBQUEsUUFDcEIsT0FBTztBQUNMLGFBQUcsVUFBVTtBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBR0EsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFDUixVQUFJLFlBQVksSUFBSTtBQUNsQixjQUFNLGNBQWMsS0FBSyxPQUFPLFlBQVksTUFBTSxDQUFDO0FBQ25ELGlCQUFTLElBQUksR0FBRyxJQUFJLGFBQWEsS0FBSztBQUNwQyxnQkFBTSxLQUFLLFFBQVMsSUFBSSxLQUFLLElBQUksR0FBRyxXQUFXLElBQUs7QUFDcEQsZ0JBQU0sS0FBSyxLQUFLLEtBQUssS0FBSztBQUMxQixnQkFBTSxLQUFLLEtBQUssU0FBUyxFQUFFLElBQUk7QUFDL0IsZ0JBQU0sS0FBSyxLQUFNLElBQUksSUFBSyxNQUFNO0FBQ2hDLGdCQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssV0FBVyxNQUFNLENBQUMsSUFBSTtBQUNqRCxZQUFFLFVBQVUsR0FBRyxTQUFVLEdBQUc7QUFDNUIsWUFBRSxVQUFVO0FBQ1osWUFBRSxPQUFPLElBQUksRUFBRTtBQUNmLFlBQUUsT0FBTyxLQUFLLE1BQU0sS0FBSyxDQUFDO0FBQzFCLFlBQUUsV0FBVztBQUNiLFlBQUUsVUFBVSxjQUFjLE1BQU0sV0FBVyxTQUFVLElBQUk7QUFDekQsWUFBRSxZQUFZLEtBQUssT0FBTyxHQUFHLEtBQUssR0FBRyxJQUFJLENBQUM7QUFDMUMsWUFBRSxZQUFZLEtBQUssT0FBTyxHQUFHLEtBQUssSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLFFBQ2hEO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBQ1IsWUFBTSxJQUFJLEtBQUssUUFBUTtBQUN2QixZQUFNLFFBQVEsS0FBSyxLQUFLLEtBQUssUUFBUTtBQUVyQyxpQkFBVyxLQUFLLEtBQUssVUFBVTtBQUM3QixjQUFNLEtBQUssS0FBSyxLQUFLLEtBQUssSUFBSSxFQUFFLEtBQUssSUFBSTtBQUN6QyxjQUFNLEtBQUssUUFBUSxLQUFLLElBQUksRUFBRSxLQUFLLElBQUksSUFBSSxFQUFFO0FBQzdDLFlBQUksS0FBSyxLQUFLLEtBQUssS0FBSyxRQUFRLEtBQU07QUFFdEMsVUFBRSxVQUFVLFVBQVUsRUFBRSxLQUFLO0FBQzdCLFVBQUUsWUFBWSxJQUFJLElBQUksRUFBRSxTQUFTLEtBQUssRUFBRSxVQUFVLEVBQUUsVUFBVSxNQUFNLElBQUk7QUFDeEUsVUFBRSxVQUFVLFVBQVUsRUFBRSxRQUFRLEdBQUc7QUFDbkMsVUFBRSxXQUFXLEtBQUssRUFBRSxTQUFTLEtBQUssS0FBSyxFQUFFLFNBQVMsTUFBTSxFQUFFLFNBQVMsSUFBSTtBQUFBLE1BQ3pFO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBYyxVQUF3QjtBQUM1QyxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUNSLFlBQU0sSUFBSSxLQUFLO0FBR2YsVUFBSSxXQUFXLElBQUk7QUFDakIsVUFBRSxVQUFVLFdBQVksV0FBVyxNQUFNLEtBQU0sSUFBSTtBQUNuRCxhQUFLLGNBQWMsR0FBRyxJQUFJLElBQUk7QUFDOUIsVUFBRSxTQUFTO0FBQUEsTUFDYjtBQUdBLFFBQUUsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUM3QixXQUFLLGNBQWMsR0FBRyxDQUFDO0FBQ3ZCLFFBQUUsV0FBVztBQUdiLFFBQUUsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUM3QixXQUFLLGNBQWMsR0FBRyxJQUFJLEtBQUs7QUFDL0IsUUFBRSxXQUFXO0FBR2IsUUFBRSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzdCLFFBQUUsVUFBVTtBQUNaLFFBQUUsSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLE1BQU0sS0FBSztBQUNsRixRQUFFLFdBQVc7QUFFYixRQUFFLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDL0IsUUFBRSxVQUFVO0FBQ1osUUFBRSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxNQUFNLElBQUksTUFBTSxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssTUFBTSxLQUFLO0FBQ2xGLFFBQUUsV0FBVztBQUdiLFlBQU0sWUFBWSxJQUFJO0FBQ3RCLFlBQU0sV0FBVyxLQUFLLEtBQUssSUFBSTtBQUMvQixRQUFFLFVBQVUsVUFBVSxJQUFJO0FBQzFCLFFBQUUsZ0JBQWdCLEtBQUssS0FBSyxXQUFXLFdBQVcsR0FBRyxZQUFZLEdBQUcsSUFBSSxDQUFDO0FBQ3pFLFFBQUUsVUFBVSxLQUFLLFNBQVUsR0FBRztBQUM5QixRQUFFLGtCQUFrQixLQUFLLEtBQUssV0FBVyxXQUFXLEdBQUcsWUFBWSxHQUFHLElBQUksQ0FBQztBQUFBLElBQzdFO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFDUixpQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixjQUFNLFFBQVEsSUFBSSxFQUFFLE9BQU8sRUFBRTtBQUM3QixVQUFFLFVBQVUsRUFBRSxPQUFPLFFBQVEsSUFBSTtBQUNqQyxVQUFFLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLFVBQVUsTUFBTSxRQUFRLElBQUk7QUFBQSxNQUN2RDtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUFvQixPQUF5QztBQUNuRSxZQUFNLElBQUksS0FBSyxRQUFRO0FBQ3ZCLFlBQU0sUUFBUSxLQUFLLEtBQUssS0FBSyxRQUFRO0FBQ3JDLGFBQU87QUFBQSxRQUNMLEdBQUcsS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFBQSxRQUMvQixHQUFHLFFBQVEsS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBYSxVQUEwQztBQUM3RCxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUVSLFVBQUksS0FBSyxrQkFBa0IsR0FBRztBQUM1QixjQUFNLElBQUksS0FBSyxrQkFBa0I7QUFDakMsVUFBRSxVQUFVLFNBQVUsSUFBSSxJQUFJO0FBQzlCLFVBQUUsV0FBVyxLQUFLLGFBQWEsR0FBRyxLQUFLLGFBQWEsR0FBRyxNQUFNLE1BQU0sSUFBSSxJQUFJO0FBQUEsTUFDN0U7QUFFQSxVQUFJLENBQUMsVUFBVTtBQUNiLGFBQUssZ0JBQWdCLFlBQVksS0FBSyxJQUFJLEtBQUssRUFBRTtBQUNqRCxZQUFJLEtBQUssZ0JBQWdCLE9BQU8sU0FBUztBQUN2QyxlQUFLLGdCQUFnQixtQkFBbUI7QUFBQSxRQUMxQztBQUNBO0FBQUEsTUFDRjtBQUVBLFlBQU0sTUFBTSxLQUFLLG9CQUFvQixTQUFTLEtBQUs7QUFDbkQsV0FBSyxnQkFBZ0IsWUFBWSxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQzdDLFVBQUksQ0FBQyxLQUFLLGdCQUFnQixPQUFPLFNBQVM7QUFDeEMsYUFBSyxnQkFBZ0IsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQUEsTUFDN0Q7QUFHQSxZQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLFdBQVcsQ0FBQztBQUNwRCxRQUFFLFVBQVUsS0FBSyxVQUFVLE9BQU8sUUFBUSxJQUFJO0FBQzlDLFFBQUUsYUFBYSxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUssUUFBUSxDQUFDO0FBQzNDLFFBQUUsVUFBVSxVQUFVLE9BQU8sUUFBUSxJQUFJO0FBQ3pDLFFBQUUsV0FBVyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFHN0IsUUFBRSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzdCLFFBQUUsVUFBVTtBQUNaLFFBQUUsT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUMvQixRQUFFLE9BQU8sSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFDN0IsUUFBRSxPQUFPLElBQUksSUFBSSxHQUFHLElBQUksSUFBSSxDQUFDO0FBQzdCLFFBQUUsT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUMvQixRQUFFLE9BQU8sSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFDN0IsUUFBRSxPQUFPLElBQUksSUFBSSxHQUFHLElBQUksSUFBSSxFQUFFO0FBQzlCLFFBQUUsT0FBTyxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksQ0FBQztBQUM3QixRQUFFLE9BQU8sSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFDOUIsUUFBRSxXQUFXO0FBRWIsUUFBRSxVQUFVLEtBQUssU0FBVSxJQUFJO0FBQy9CLFFBQUUsVUFBVTtBQUNaLFFBQUUsT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQztBQUM5QixRQUFFLE9BQU8sSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFDN0IsUUFBRSxPQUFPLElBQUksSUFBSSxHQUFHLElBQUksSUFBSSxDQUFDO0FBQzdCLFFBQUUsT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUMvQixRQUFFLFdBQVc7QUFBQSxJQUNmO0FBQUEsRUFDRjs7O0FDNTBCQSxNQUFNLGNBQWM7QUFDcEIsTUFBTSxZQUFZLElBQUksS0FBSyxLQUFLO0FBRWhDLFdBQVMsVUFBVSxHQUFzQjtBQUN2QyxRQUFJLE1BQU0sS0FBTSxRQUFPO0FBQ3ZCLFFBQUksTUFBTSxPQUFRLFFBQU87QUFDekIsV0FBTztBQUFBLEVBQ1Q7QUFFQSxXQUFTLFdBQVcsR0FBc0I7QUFDeEMsUUFBSSxNQUFNLEtBQU0sUUFBTztBQUN2QixRQUFJLE1BQU0sT0FBUSxRQUFPO0FBQ3pCLFdBQU87QUFBQSxFQUNUO0FBRU8sTUFBTSxnQkFBTixNQUFvQjtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQSxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFVBQVUsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNoRCxZQUFZLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFFakQsUUFBUSxTQUFTLGVBQWUsU0FBUztBQUFBLElBQ3pDLFdBQVcsU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUMvQyxjQUFjLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN0RCxnQkFBZ0IsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBRTFELGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsZ0JBQWdCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUN6RCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFFNUMsWUFBWSxNQUFNLEtBQUssU0FBUyxpQkFBb0MsWUFBWSxDQUFDO0FBQUEsSUFDakYsWUFBWSxNQUFNLEtBQUssU0FBUyxpQkFBb0MsWUFBWSxDQUFDO0FBQUEsSUFFakYsZUFBOEI7QUFBQSxJQUM5QixlQUE4QjtBQUFBLElBQzlCLGVBQWU7QUFBQSxJQUV2QixZQUFZLEtBQW1CLE9BQXdCO0FBQ3JELFdBQUssTUFBTTtBQUNYLFdBQUssUUFBUTtBQUViLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssYUFBYTtBQUNsQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssZUFBZTtBQUNwQixXQUFLLE9BQU8sS0FBSyxJQUFJLE9BQU8sSUFBSTtBQUFBLElBQ2xDO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsWUFBTSxVQUFxRTtBQUFBLFFBQ3pFLEVBQUUsSUFBSSxVQUFVLFFBQVEsYUFBYSxJQUFJLE9BQU8sVUFBSztBQUFBLFFBQ3JELEVBQUUsSUFBSSxXQUFXLFFBQVEsYUFBYSxLQUFLLE9BQU8sV0FBTTtBQUFBLFFBQ3hELEVBQUUsSUFBSSxVQUFVLFFBQVEsYUFBYSxJQUFJLE9BQU8sVUFBSztBQUFBLE1BQ3ZEO0FBRUEsaUJBQVcsT0FBTyxTQUFTO0FBQ3pCLGNBQU0sTUFBTSxTQUFTLGVBQWUsSUFBSSxFQUFFO0FBQzFDLFlBQUksQ0FBQyxJQUFLO0FBRVYsY0FBTSxZQUFhLElBQUksT0FBTyxVQUFVLE1BQU87QUFDL0MsY0FBTSxXQUFZLElBQUksT0FBTyxVQUFVLElBQUksT0FBTyxXQUFXLE1BQU87QUFFcEUsWUFBSSxZQUFZO0FBQUEscUNBQ2UsV0FBVztBQUFBLHFDQUNYLFdBQVc7QUFBQSw4QkFDbEIsUUFBUSxRQUFRLENBQUMsQ0FBQyxJQUFJLFVBQVUsUUFBUSxDQUFDLENBQUM7QUFBQSxnQ0FDeEMsQ0FBQyxXQUFXLFFBQVEsQ0FBQyxDQUFDO0FBQUE7QUFBQSwyREFFSyxXQUFXO0FBQUE7QUFBQSw4QkFFeEMsVUFBVSxRQUFRLENBQUMsQ0FBQztBQUFBLGdDQUNsQixZQUFZLEtBQUssUUFBUSxDQUFDLENBQUM7QUFBQTtBQUFBLHFIQUUwRCxJQUFJLEtBQUs7QUFBQTtBQUFBLE1BRTFIO0FBQUEsSUFDRjtBQUFBLElBRVEsZUFBcUI7QUFDM0IsWUFBTSxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ3BELFlBQU0sYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUN4RCxZQUFNLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDcEQsWUFBTSxnQkFBZ0IsU0FBUyxlQUFlLGlCQUFpQjtBQUUvRCxlQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDdkMsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssSUFBSSxNQUFNO0FBQUEsTUFDakIsQ0FBQztBQUVELGlCQUFXLGlCQUFpQixTQUFTLE1BQU07QUFDekMsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssSUFBSSxNQUFNLFNBQVM7QUFBQSxNQUMxQixDQUFDO0FBRUQsZUFBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZDLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFBQSxNQUM3QyxDQUFDO0FBRUQsb0JBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzFDLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGFBQUssZUFBZTtBQUFBLE1BQ3RCLENBQUM7QUFHRCxpQkFBVyxPQUFPLEtBQUssV0FBVztBQUNoQyxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZUFBSyxNQUFNLGtCQUFrQjtBQUM3QixlQUFLLE1BQU0sUUFBUSxTQUFTLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDNUMsZ0JBQU0sTUFBTSxPQUFPLElBQUksUUFBUSxLQUFLO0FBQ3BDLGVBQUssSUFBSSxTQUFTLEdBQUc7QUFBQSxRQUN2QixDQUFDO0FBQUEsTUFDSDtBQUdBLFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxJQUFJLFdBQVcsU0FBUyxPQUFPLEtBQUssWUFBWSxLQUFLLENBQUM7QUFBQSxNQUM3RCxDQUFDO0FBQ0QsZUFBUyxlQUFlLGVBQWUsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3hFLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFFBQVEsU0FBUyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQzVDLGFBQUssSUFBSSxXQUFXLFNBQVMsS0FBSyxJQUFJLE1BQU0sU0FBUyxRQUFRLEVBQUU7QUFBQSxNQUNqRSxDQUFDO0FBQ0QsZUFBUyxlQUFlLGVBQWUsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3hFLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFFBQVEsU0FBUyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQzVDLGFBQUssSUFBSSxXQUFXLFNBQVMsS0FBSyxJQUFJLE1BQU0sU0FBUyxRQUFRLEVBQUU7QUFBQSxNQUNqRSxDQUFDO0FBR0QsV0FBSyxXQUFXLGlCQUFpQixTQUFTLE1BQU07QUFDOUMsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLElBQUksV0FBVyxnQkFBZ0IsT0FBTyxLQUFLLFdBQVcsS0FBSyxDQUFDO0FBQUEsTUFDbkUsQ0FBQztBQUNELGVBQVMsZUFBZSxjQUFjLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN2RSxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxRQUFRLFNBQVMsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUM1QyxhQUFLLElBQUksV0FBVyxnQkFBZ0IsS0FBSyxJQUFJLE1BQU0sU0FBUyxlQUFlLEVBQUU7QUFBQSxNQUMvRSxDQUFDO0FBQ0QsZUFBUyxlQUFlLGNBQWMsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZFLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFFBQVEsU0FBUyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQzVDLGFBQUssSUFBSSxXQUFXLGdCQUFnQixLQUFLLElBQUksTUFBTSxTQUFTLGVBQWUsRUFBRTtBQUFBLE1BQy9FLENBQUM7QUFHRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssSUFBSSxhQUFhO0FBQUEsTUFDeEIsQ0FBQztBQUVELGlCQUFXLFFBQVEsS0FBSyxXQUFXO0FBQ2pDLGFBQUssaUJBQWlCLFNBQVMsTUFBTTtBQUNuQyxlQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGVBQUssTUFBTSxRQUFRLFNBQVMsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUM1QyxlQUFLLElBQUksV0FBVyxhQUFhLE9BQU8sS0FBSyxRQUFRLEtBQUssQ0FBQztBQUFBLFFBQzdELENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsWUFBSSxLQUFLLElBQUksTUFBTSxZQUFZLEtBQUssSUFBSSxNQUFNLFdBQVcsV0FBVztBQUNsRSxlQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGVBQUssSUFBSSxVQUFVO0FBQUEsUUFDckI7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixZQUFNLFdBQVcsU0FBUyxpQkFBOEIsWUFBWTtBQUNwRSxlQUFTLFFBQVEsQ0FBQyxPQUFPO0FBQ3ZCLGNBQU0sT0FBTyxDQUFDLE9BQW1CO0FBQy9CLGdCQUFNLE1BQU0sR0FBRyxRQUFRO0FBQ3ZCLGNBQUksQ0FBQyxJQUFLO0FBQ1YsZUFBSyxVQUFVLGNBQWM7QUFDN0IsZUFBSyxVQUFVLFVBQVUsSUFBSSxNQUFNO0FBQ25DLGVBQUssZ0JBQWdCLEdBQUcsU0FBUyxHQUFHLE9BQU87QUFBQSxRQUM3QztBQUNBLGNBQU0sT0FBTyxDQUFDLE9BQW1CO0FBQy9CLGNBQUksS0FBSyxVQUFVLFVBQVUsU0FBUyxNQUFNLEdBQUc7QUFDN0MsaUJBQUssZ0JBQWdCLEdBQUcsU0FBUyxHQUFHLE9BQU87QUFBQSxVQUM3QztBQUFBLFFBQ0Y7QUFDQSxjQUFNLE9BQU8sTUFBTTtBQUNqQixlQUFLLFVBQVUsVUFBVSxPQUFPLE1BQU07QUFBQSxRQUN4QztBQUNBLFdBQUcsaUJBQWlCLGNBQWMsSUFBSTtBQUN0QyxXQUFHLGlCQUFpQixhQUFhLElBQUk7QUFDckMsV0FBRyxpQkFBaUIsY0FBYyxJQUFJO0FBQUEsTUFDeEMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGdCQUFnQixHQUFXLEdBQWlCO0FBQ2xELFlBQU0sTUFBTTtBQUNaLFlBQU0sT0FBTyxLQUFLLFVBQVUsc0JBQXNCO0FBQ2xELFVBQUksT0FBTyxJQUFJO0FBQ2YsVUFBSSxNQUFNLElBQUk7QUFDZCxVQUFJLE9BQU8sS0FBSyxRQUFRLE9BQU8sYUFBYSxJQUFJO0FBQzlDLGVBQU8sS0FBSyxJQUFJLElBQUksSUFBSSxLQUFLLFFBQVEsR0FBRztBQUFBLE1BQzFDO0FBQ0EsVUFBSSxNQUFNLEtBQUssU0FBUyxPQUFPLGNBQWMsSUFBSTtBQUMvQyxjQUFNLEtBQUssSUFBSSxJQUFJLElBQUksS0FBSyxTQUFTLEdBQUc7QUFBQSxNQUMxQztBQUNBLFdBQUssVUFBVSxNQUFNLE9BQU8sR0FBRyxJQUFJO0FBQ25DLFdBQUssVUFBVSxNQUFNLE1BQU0sR0FBRyxHQUFHO0FBQUEsSUFDbkM7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixXQUFLLElBQUksR0FBRyxpQkFBaUIsQ0FBQyxVQUFVO0FBQ3RDLGNBQU0sTUFBTSxZQUFZLElBQUk7QUFDNUIsWUFBSSxNQUFNLFdBQVcsYUFBYSxNQUFNLEtBQUssZUFBZSxJQUFJO0FBQzlELGVBQUssZUFBZTtBQUNwQixlQUFLLE9BQU8sT0FBTyxLQUFLO0FBQUEsUUFDMUI7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLElBQUksR0FBRyx3QkFBd0IsQ0FBQyxXQUFXO0FBQzlDLGFBQUssTUFBTSxRQUFRLGVBQWUsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUNsRCxhQUFLLHdCQUF3QjtBQUM3QixjQUFNLFFBQVEsV0FBVyxPQUFPLFlBQU8sV0FBVyxRQUFRLGFBQVE7QUFDbEUsYUFBSyxVQUFVLGdDQUEyQixLQUFLLHNCQUFzQixNQUFNLElBQUk7QUFBQSxNQUNqRixDQUFDO0FBRUQsV0FBSyxJQUFJLEdBQUcsZ0JBQWdCLE1BQU07QUFDaEMsYUFBSyxNQUFNLFFBQVEsUUFBUSxFQUFFLFFBQVEsSUFBSSxDQUFDO0FBQzFDLGFBQUssVUFBVSx5RkFBMEUsUUFBUSxDQUFDO0FBQUEsTUFDcEcsQ0FBQztBQUVELFdBQUssSUFBSSxHQUFHLGdCQUFnQixNQUFNO0FBQ2hDLGFBQUssTUFBTSxRQUFRLFNBQVMsRUFBRSxRQUFRLElBQUksQ0FBQztBQUMzQyxhQUFLLFVBQVUsK0NBQXdDLE1BQU0sSUFBSTtBQUFBLE1BQ25FLENBQUM7QUFFRCxXQUFLLElBQUksR0FBRyxrQkFBa0IsTUFBTTtBQUNsQyxhQUFLLE1BQU0sUUFBUSxTQUFTLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxNQUM5QyxDQUFDO0FBRUQsV0FBSyxJQUFJLEdBQUcsbUJBQW1CLENBQUMsV0FBVztBQUN6QyxhQUFLLE1BQU0sUUFBUSxXQUFXLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDOUMsY0FBTSxRQUFRLFdBQVcsT0FBTyxZQUFPLFdBQVcsUUFBUSxhQUFRO0FBQ2xFLFlBQUksQ0FBQyxLQUFLLElBQUksTUFBTSxVQUFVO0FBQzVCLGVBQUssVUFBVSxnQkFBTSxLQUFLLGdEQUFnRCxRQUFRLElBQUk7QUFBQSxRQUN4RjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssSUFBSSxHQUFHLGFBQWEsQ0FBQyxhQUFhO0FBQ3JDLGFBQUssTUFBTSxRQUFRLFlBQVksRUFBRSxRQUFRLEtBQUssQ0FBQztBQUMvQyxhQUFLLGFBQWEsT0FBTyxRQUFRO0FBQUEsTUFDbkMsQ0FBQztBQUVELFdBQUssSUFBSSxHQUFHLFdBQVcsTUFBTTtBQUMzQixhQUFLLE1BQU0sUUFBUSxXQUFXLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDOUMsYUFBSyx3QkFBd0I7QUFDN0IsYUFBSyxhQUFhLE1BQU0sSUFBSTtBQUFBLE1BQzlCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTywwQkFBZ0M7QUFDckMsV0FBSyxRQUFRLFVBQVUsT0FBTyxRQUFRO0FBRXRDLFdBQUssS0FBSyxRQUFRO0FBQ2xCLFdBQUssUUFBUSxVQUFVLElBQUksUUFBUTtBQUNuQyxVQUFJLEtBQUssaUJBQWlCLEtBQU0sUUFBTyxhQUFhLEtBQUssWUFBWTtBQUNyRSxXQUFLLGVBQWUsT0FBTyxXQUFXLE1BQU07QUFDMUMsYUFBSyxRQUFRLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDeEMsR0FBRyxJQUFJO0FBQUEsSUFDVDtBQUFBLElBRU8sVUFBVSxLQUFhLE1BQThCLFlBQTBCO0FBQ3BGLFdBQUssUUFBUSxjQUFjO0FBQzNCLFdBQUssUUFBUSxZQUFZLHdCQUF3QixJQUFJO0FBQ3JELFVBQUksS0FBSyxpQkFBaUIsTUFBTTtBQUM5QixlQUFPLGFBQWEsS0FBSyxZQUFZO0FBQ3JDLGFBQUssZUFBZTtBQUFBLE1BQ3RCO0FBQ0EsVUFBSSxhQUFhLEdBQUc7QUFDbEIsYUFBSyxlQUFlLE9BQU8sV0FBVyxNQUFNO0FBQzFDLGNBQUksS0FBSyxJQUFJLE1BQU0sVUFBVTtBQUUzQixpQkFBSyxVQUFVLHlGQUEwRSxRQUFRLENBQUM7QUFBQSxVQUNwRyxPQUFPO0FBQ0wsaUJBQUssUUFBUSxVQUFVLE9BQU8sU0FBUztBQUFBLFVBQ3pDO0FBQUEsUUFDRixHQUFHLFVBQVU7QUFBQSxNQUNmO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBYSxTQUFrQixVQUFxQztBQUMxRSxZQUFNLElBQUksS0FBSyxJQUFJO0FBQ25CLFlBQU0sVUFBVSxTQUFTLGVBQWUsYUFBYTtBQUNyRCxZQUFNLFFBQVEsU0FBUyxlQUFlLFdBQVc7QUFDakQsWUFBTSxPQUFPLFNBQVMsZUFBZSxVQUFVO0FBRS9DLFVBQUksU0FBUztBQUNYLGdCQUFRLGNBQWM7QUFDdEIsY0FBTSxjQUFjO0FBQ3BCLGFBQUssY0FDSDtBQUFBLE1BQ0osV0FBVyxVQUFVO0FBQ25CLGdCQUFRLGNBQWMsb0JBQW9CLEVBQUUsR0FBRztBQUMvQyxjQUFNLGNBQWMsU0FBUztBQUM3QixhQUFLLGNBQWMsR0FBRyxTQUFTLE1BQU0sSUFBSSxTQUFTLE1BQU07QUFBQSxNQUMxRDtBQUVBLGVBQVMsZUFBZSxXQUFXLEVBQUcsY0FBYyxPQUFPLEVBQUUsR0FBRztBQUNoRSxlQUFTLGVBQWUsWUFBWSxFQUFHLGNBQWMsT0FBTyxFQUFFLFlBQVk7QUFDMUUsZUFBUyxlQUFlLFNBQVMsRUFBRyxjQUFjLE9BQU8sRUFBRSxjQUFjO0FBQ3pFLFdBQUssV0FBVyxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQzNDO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsV0FBSyxRQUFRLGNBQWMsS0FBSyxNQUFNLFFBQVEsSUFBSSxjQUFPO0FBQUEsSUFDM0Q7QUFBQSxJQUVPLE9BQU8sR0FBbUIsT0FBc0I7QUFDckQsWUFBTSxVQUFVLEVBQUUsV0FBVztBQUM3QixXQUFLLGFBQWEsVUFBVSxPQUFPLFVBQVUsQ0FBQyxPQUFPO0FBQ3JELFdBQUssUUFBUSxVQUFVLE9BQU8sY0FBYyxPQUFPO0FBQ25ELFVBQUksRUFBRSxXQUFXLFdBQVc7QUFDMUIsYUFBSyxXQUFXLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDeEM7QUFHQSxXQUFLLE1BQU0sY0FBYyxPQUFPLEVBQUUsR0FBRztBQUNyQyxXQUFLLFNBQVMsY0FBYyxFQUFFO0FBQzlCLFdBQUssWUFBWSxjQUFjLEVBQUUsY0FBYyxPQUFPLGlCQUFPO0FBQzdELFdBQUssY0FBYyxNQUFNLE9BQU8sSUFBSSxFQUFFLGNBQWMsS0FBSyxRQUFRLENBQUMsQ0FBQztBQUduRSxpQkFBVyxPQUFPLEtBQUssV0FBVztBQUNoQyxZQUFJLFVBQVUsT0FBTyxVQUFVLE9BQU8sSUFBSSxRQUFRLEtBQUssTUFBTSxFQUFFLEtBQUs7QUFBQSxNQUN0RTtBQUdBLFdBQUssV0FBVyxNQUFNLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRTtBQUN0QyxXQUFLLFdBQVcsT0FBTyxFQUFFLEtBQUssRUFBRSxNQUFNLEdBQUc7QUFDekMsV0FBSyxXQUFXLE1BQU0sRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFO0FBR3RDLFdBQUssWUFBWSxVQUFVLEVBQUUsV0FBVyxFQUFFLGNBQWMsT0FBTyxZQUFZLFNBQVM7QUFDcEYsV0FBSyxZQUFZLFlBQVksRUFBRSxVQUFVLFNBQVM7QUFDbEQsV0FBSyxZQUFZLFlBQVksRUFBRSxVQUFVLFNBQVM7QUFDbEQsV0FBSyxZQUFZLFNBQVMsRUFBRSxPQUFPLEVBQUUsUUFBUSxLQUFLLFlBQVksU0FBUztBQUd2RSxVQUFJLFNBQVMsU0FBUyxrQkFBa0IsS0FBSyxhQUFhO0FBQ3hELGFBQUssWUFBWSxRQUFRLE9BQU8sRUFBRSxTQUFTLEtBQUs7QUFBQSxNQUNsRDtBQUNBLFVBQUksU0FBUyxTQUFTLGtCQUFrQixLQUFLLFlBQVk7QUFDdkQsYUFBSyxXQUFXLFFBQVEsT0FBTyxFQUFFLFNBQVMsWUFBWTtBQUFBLE1BQ3hEO0FBQ0EsV0FBSyxTQUFTLGNBQWMsR0FBRyxFQUFFLFNBQVMsS0FBSztBQUMvQyxXQUFLLFFBQVEsY0FBYyxHQUFHLEVBQUUsU0FBUyxZQUFZO0FBRXJELFlBQU0sV0FDSixFQUFFLGlCQUFpQixJQUNmLGFBQ0EsRUFBRSxTQUFTLFlBQVksT0FDckIsU0FDQSxFQUFFLFNBQVMsWUFBWSxNQUNyQixXQUNBO0FBQ1YsV0FBSyxTQUFTLGNBQWM7QUFDNUIsV0FBSyxjQUFjLFVBQVUsT0FBTyxrQkFBa0IsRUFBRSxpQkFBaUIsQ0FBQztBQUMxRSxXQUFLLGNBQWMsY0FDakIsRUFBRSxpQkFBaUIsSUFBSSxxQ0FBeUI7QUFFbEQsaUJBQVcsUUFBUSxLQUFLLFdBQVc7QUFDakMsY0FBTSxNQUFNLE9BQU8sS0FBSyxRQUFRLEtBQUs7QUFDckMsYUFBSyxVQUFVLE9BQU8sVUFBVSxLQUFLLElBQUksTUFBTSxFQUFFLFNBQVMsU0FBUyxJQUFJLElBQUk7QUFBQSxNQUM3RTtBQUFBLElBQ0Y7QUFBQSxJQUVRLFdBQVcsS0FBMEIsT0FBZSxNQUF1QjtBQUNqRixZQUFNLE1BQU0sU0FBUyxlQUFlLFNBQVMsR0FBRyxFQUFFO0FBQ2xELFlBQU0sUUFBUSxTQUFTLGVBQWUsT0FBTyxHQUFHLEVBQUU7QUFDbEQsWUFBTSxPQUFPLFNBQVMsZUFBZSxNQUFNLEdBQUcsRUFBRTtBQUNoRCxZQUFNLE1BQU0sU0FBUyxlQUFlLE9BQU8sR0FBRyxFQUFFO0FBQ2hELFVBQUksQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxJQUFLO0FBRXJDLFVBQUksUUFBUSxPQUFPO0FBQ25CLFlBQU0sY0FBYyxHQUFHLEtBQUssTUFBTSxLQUFLLENBQUM7QUFDeEMsV0FBSyxjQUFjLFVBQVUsSUFBSTtBQUNqQyxXQUFLLFlBQVksZUFBZSxJQUFJO0FBRXBDLFlBQU0sT0FBTyxJQUFJLGNBQWdDLGdCQUFnQjtBQUNqRSxVQUFJLE1BQU07QUFDUixjQUFNLE9BQU8sS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLEdBQUcsUUFBUSxHQUFHLENBQUM7QUFDcEQsYUFBSyxhQUFhLHNCQUFzQixhQUFhLElBQUksT0FBTyxRQUFRLENBQUMsQ0FBQztBQUMxRSxhQUFLLGFBQWEsVUFBVSxXQUFXLElBQUksQ0FBQztBQUFBLE1BQzlDO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBWSxLQUFhLE9BQWUsT0FBcUI7QUFDbkUsWUFBTSxNQUFNLFNBQVMsZUFBZSxPQUFPLEdBQUcsRUFBRTtBQUNoRCxZQUFNLE1BQU0sU0FBUyxlQUFlLE9BQU8sR0FBRyxFQUFFO0FBQ2hELFVBQUksSUFBSyxLQUFJLGNBQWMsR0FBRyxLQUFLLE1BQU0sS0FBSyxDQUFDO0FBQy9DLFVBQUksS0FBSztBQUNQLFlBQUksTUFBTSxRQUFRLEdBQUcsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssQ0FBQyxDQUFDLENBQUM7QUFDbEUsWUFBSSxNQUFNLGFBQWE7QUFBQSxNQUN6QjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QVByYUEsaUJBQWUsWUFBMkI7QUFFeEMsUUFBSTtBQUNGLFlBQU0sU0FBUyxNQUFNO0FBQUEsSUFDdkIsUUFBUTtBQUFBLElBRVI7QUFFQSxVQUFNLE1BQU0sSUFBSSxhQUFhO0FBQzdCLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxTQUFLLE1BQU0sUUFBUTtBQUVuQixVQUFNLE1BQU0sSUFBSSxjQUFjLEtBQUssS0FBSztBQUN4QyxVQUFNLFFBQVEsSUFBSSxlQUFlO0FBQ2pDLFVBQU0sWUFBWSxLQUFLLEtBQUs7QUFFNUIsVUFBTSxZQUFZLFNBQVMsZUFBZSxnQkFBZ0I7QUFDMUQsVUFBTSxPQUFPLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxLQUFLO0FBQUEsSUFDZixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFHRCxVQUFNLGFBQWEsTUFBTTtBQUN2QixZQUFNLGtCQUFrQjtBQUFBLElBQzFCO0FBQ0EsV0FBTyxpQkFBaUIsZUFBZSxZQUFZLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDakUsV0FBTyxpQkFBaUIsV0FBVyxZQUFZLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFHN0QsV0FBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsVUFBSSxJQUFJLE1BQU0sV0FBVyxZQUFZLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxVQUFVO0FBQzlFLFVBQUUsZUFBZTtBQUNqQixjQUFNLGtCQUFrQjtBQUN4QixjQUFNLFFBQVEsT0FBTztBQUNyQixZQUFJLE1BQU07QUFDVjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLElBQUksTUFBTSxXQUFXLFVBQVc7QUFFcEMsVUFBSSxFQUFFLFNBQVMsU0FBUztBQUN0QixVQUFFLGVBQWU7QUFDakIsWUFBSSxTQUFTLElBQUksTUFBTSxVQUFVLElBQUksSUFBSSxDQUFDO0FBQUEsTUFDNUMsV0FBVyxFQUFFLFFBQVEsS0FBSztBQUN4QixZQUFJLFNBQVMsQ0FBQztBQUFBLE1BQ2hCLFdBQVcsRUFBRSxRQUFRLEtBQUs7QUFDeEIsWUFBSSxTQUFTLENBQUM7QUFBQSxNQUNoQixXQUFXLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ3pDLFlBQUksU0FBUyxDQUFDO0FBQUEsTUFDaEIsV0FBVyxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUN6QyxZQUFJLGFBQWE7QUFBQSxNQUNuQixXQUFXLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ3pDLGNBQU0sV0FBVztBQUNqQixZQUFJLGVBQWU7QUFBQSxNQUNyQjtBQUFBLElBQ0YsQ0FBQztBQUdELFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixjQUFNLElBQUksSUFBSTtBQUNkLGVBQU87QUFBQSxVQUNMLFFBQVEsRUFBRTtBQUFBLFVBQ1YsT0FBTyxFQUFFO0FBQUEsVUFDVCxPQUFPLEVBQUUsV0FBVyxhQUFhLElBQUk7QUFBQSxVQUNyQyxLQUFLLEVBQUU7QUFBQSxVQUNQLElBQUksS0FBSyxNQUFNLEVBQUUsS0FBSyxFQUFFLElBQUk7QUFBQSxVQUM1QixLQUFLLEtBQUssTUFBTSxFQUFFLE1BQU0sRUFBRSxJQUFJO0FBQUEsVUFDOUIsSUFBSSxLQUFLLE1BQU0sRUFBRSxLQUFLLEVBQUUsSUFBSTtBQUFBLFVBQzVCLFdBQVcsS0FBSyxNQUFNLEVBQUUsWUFBWSxFQUFFLElBQUk7QUFBQSxVQUMxQyxPQUFPLEtBQUssTUFBTSxFQUFFLFFBQVEsRUFBRSxJQUFJO0FBQUEsVUFDbEMsVUFBVSxLQUFLLE1BQU0sRUFBRSxXQUFXLEVBQUUsSUFBSTtBQUFBLFVBQ3hDLFVBQVUsS0FBSyxNQUFNLEVBQUUsV0FBVyxFQUFFLElBQUk7QUFBQSxVQUN4QyxPQUFPLEVBQUU7QUFBQSxVQUNULFNBQVMsRUFBRSxhQUFhO0FBQUEsVUFDeEIsY0FBYyxFQUFFO0FBQUEsVUFDaEIsZ0JBQWdCLEVBQUU7QUFBQSxVQUNsQixRQUFRO0FBQUEsWUFDTixPQUFPLEVBQUUsU0FBUztBQUFBLFlBQ2xCLGNBQWMsRUFBRSxTQUFTO0FBQUEsWUFDekIsV0FBVyxFQUFFLFNBQVM7QUFBQSxVQUN4QjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLFlBQUksS0FBSyxTQUFTLElBQUk7QUFDdEIsWUFBSSxPQUFPLElBQUksT0FBTyxJQUFJO0FBQUEsTUFDNUI7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLFNBQVMsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxJQUFJLE1BQU0sVUFBVSxFQUFHLEtBQUksU0FBUyxDQUFDO0FBQUEsTUFDM0M7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLE1BQU07QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsWUFBSSxNQUFNLFNBQVM7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsV0FBVyxLQUE0QixPQUFlO0FBQ3BELFlBQUksV0FBVyxLQUFLLEtBQUs7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsZUFBZTtBQUNiLFlBQUksYUFBYTtBQUFBLE1BQ25CO0FBQUEsTUFDQSxZQUFZO0FBQ1YsZUFBTyxJQUFJLFVBQVU7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsZ0JBQWdCO0FBQ2QsWUFBSSxjQUFjO0FBQUEsTUFDcEI7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
