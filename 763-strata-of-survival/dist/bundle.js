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

  // ../tmp/pf-build-phaser-shim-aHLsy4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-aHLsy4/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/EcosystemScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/eras.ts
  var ERAS = [
    {
      id: "ordovician",
      index: 0,
      name: "Ordovician Glaciation",
      shortName: "1. ORDOVICIAN",
      ma: "444 Ma",
      shockTitle: "ORDOVICIAN GLACIATION & SEA-LEVEL DROP",
      shockSummary: "Polar ice sheets lock up shallow seas. Cold fronts freeze exposed lowlands \u2014 guide herds to the Highland Refuge!",
      hazards: ["glaciation"],
      safeRefuge: "highland_refuge",
      targetTempDelta: -14,
      targetO2: 72,
      targetCanopy: 60,
      targetSunlight: 84,
      shockDurationSec: 11,
      accentColor: "#38bdf8"
    },
    {
      id: "devonian",
      index: 1,
      name: "Devonian Ocean Anoxia",
      shortName: "2. DEVONIAN",
      ma: "372 Ma",
      shockTitle: "DEVONIAN OCEAN ANOXIA EVENT",
      shockSummary: "Algal blooms strip dissolved oxygen from Shallow Seas, choking specialized marine fauna while terrestrial generalists persist.",
      hazards: ["ocean_anoxia"],
      safeRefuge: "lush_canopy",
      targetTempDelta: -4,
      targetO2: 18,
      targetCanopy: 85,
      targetSunlight: 92,
      shockDurationSec: 11,
      accentColor: "#a78bfa"
    },
    {
      id: "permian",
      index: 2,
      name: 'Permian "Great Dying"',
      shortName: "3. PERMIAN",
      ma: "252 Ma",
      shockTitle: "SIBERIAN TRAPS: ACID RAIN SQUALL & WARMING",
      shockSummary: "Acid rain strips canopy leaves! Specialized leaf-browsers starve unless guided to refuge; adaptable generalists pivot to roots & bark.",
      hazards: ["acid_rain", "greenhouse_warming", "ocean_anoxia"],
      safeRefuge: "highland_refuge",
      targetTempDelta: 15,
      targetO2: 26,
      targetCanopy: 14,
      targetSunlight: 55,
      shockDurationSec: 13,
      accentColor: "#fb7185"
    },
    {
      id: "triassic",
      index: 3,
      name: "Triassic Volcanism",
      shortName: "4. TRIASSIC",
      ma: "201 Ma",
      shockTitle: "CENTRAL ATLANTIC VOLCANIC GREENHOUSE",
      shockSummary: "Supercontinent rifting triggers scorching heatwaves and acid squalls, fracturing apex foodwebs across arid interiors.",
      hazards: ["greenhouse_warming", "acid_rain"],
      safeRefuge: "highland_refuge",
      targetTempDelta: 12,
      targetO2: 52,
      targetCanopy: 32,
      targetSunlight: 74,
      shockDurationSec: 11,
      accentColor: "#f59e0b"
    },
    {
      id: "kpg",
      index: 4,
      name: "K-Pg Asteroid Impact",
      shortName: "5. K-PG IMPACT",
      ma: "66 Ma",
      shockTitle: "CHICXULUB IMPACT & SUPERVOLCANO ASH VEIL",
      shockSummary: "A choking ash veil blocks sunlight for seasons, plunging temperatures and freezing unprotected giants. Small burrowing generalists endure!",
      hazards: ["asteroid_impact", "ash_veil", "glaciation"],
      safeRefuge: "highland_refuge",
      targetTempDelta: -16,
      targetO2: 64,
      targetCanopy: 18,
      targetSunlight: 12,
      shockDurationSec: 13,
      accentColor: "#e879f9"
    }
  ];
  var ERA_BY_ID = Object.fromEntries(
    ERAS.map((e) => [e.id, e])
  );
  var BIOMES = [
    {
      id: "shallow_seas",
      name: "Shallow Seas",
      shortName: "SHALLOW SEAS",
      color: 1452866,
      strokeColor: 3718648,
      isMarine: true,
      isRefuge: false,
      positionsByEra: {
        ordovician: { x: 0.16, y: 0.56, rx: 0.125, ry: 0.24 },
        devonian: { x: 0.17, y: 0.52, rx: 0.125, ry: 0.24 },
        permian: { x: 0.15, y: 0.58, rx: 0.12, ry: 0.23 },
        triassic: { x: 0.16, y: 0.55, rx: 0.125, ry: 0.23 },
        kpg: { x: 0.16, y: 0.54, rx: 0.125, ry: 0.24 }
      },
      shapeOffsets: [1.02, 0.91, 1.08, 0.95, 1.04, 0.89, 1.06, 0.96, 1.03, 0.92, 1.05, 0.97]
    },
    {
      id: "lush_canopy",
      name: "Lush Canopy",
      shortName: "LUSH CANOPY",
      color: 1323818,
      strokeColor: 3462041,
      isMarine: false,
      isRefuge: false,
      positionsByEra: {
        ordovician: { x: 0.39, y: 0.44, rx: 0.125, ry: 0.22 },
        devonian: { x: 0.41, y: 0.46, rx: 0.13, ry: 0.22 },
        permian: { x: 0.4, y: 0.43, rx: 0.125, ry: 0.21 },
        triassic: { x: 0.39, y: 0.45, rx: 0.125, ry: 0.22 },
        kpg: { x: 0.38, y: 0.47, rx: 0.13, ry: 0.22 }
      },
      shapeOffsets: [0.96, 1.07, 0.93, 1.04, 1.08, 0.92, 0.99, 1.06, 0.91, 1.03, 0.97, 1.05]
    },
    {
      id: "arid_interior",
      name: "Arid Interior",
      shortName: "ARID INTERIOR",
      color: 3089433,
      strokeColor: 16498468,
      isMarine: false,
      isRefuge: false,
      positionsByEra: {
        ordovician: { x: 0.62, y: 0.62, rx: 0.125, ry: 0.21 },
        devonian: { x: 0.61, y: 0.6, rx: 0.125, ry: 0.21 },
        permian: { x: 0.61, y: 0.62, rx: 0.125, ry: 0.21 },
        triassic: { x: 0.62, y: 0.6, rx: 0.125, ry: 0.21 },
        kpg: { x: 0.63, y: 0.62, rx: 0.125, ry: 0.21 }
      },
      shapeOffsets: [1.05, 0.94, 1.02, 1.09, 0.92, 0.98, 1.06, 0.93, 1.04, 0.95, 1.01, 0.96]
    },
    {
      id: "highland_refuge",
      name: "Highland Refuge",
      shortName: "HIGHLAND REFUGE",
      color: 1780790,
      strokeColor: 2282478,
      isMarine: false,
      isRefuge: true,
      positionsByEra: {
        ordovician: { x: 0.84, y: 0.44, rx: 0.12, ry: 0.21 },
        devonian: { x: 0.83, y: 0.45, rx: 0.12, ry: 0.21 },
        permian: { x: 0.84, y: 0.43, rx: 0.12, ry: 0.21 },
        triassic: { x: 0.84, y: 0.45, rx: 0.12, ry: 0.21 },
        kpg: { x: 0.84, y: 0.44, rx: 0.12, ry: 0.21 }
      },
      shapeOffsets: [0.98, 1.04, 0.95, 1.06, 0.93, 1.05, 0.97, 1.03, 0.94, 1.07, 0.96, 1.02]
    }
  ];
  var BIOME_BY_ID = Object.fromEntries(
    BIOMES.map((b) => [b.id, b])
  );
  var GUILDS = {
    flora: {
      id: "flora",
      name: "Primary Flora",
      shortName: "Flora",
      spriteKey: "flora_producer",
      colorHex: "#34d399",
      colorNum: 3462041,
      specialization: 0.35,
      defaultDiet: "photosynthesis",
      thermalTolerance: 14,
      traitSummary: "Canopy leaves + deep resilient roots"
    },
    generalist: {
      id: "generalist",
      name: "Adaptable Generalists",
      shortName: "Generalists",
      spriteKey: "generalist",
      colorHex: "#22d3ee",
      colorNum: 2282478,
      specialization: 0.18,
      defaultDiet: "omnivore",
      thermalTolerance: 18,
      traitSummary: "Broad tolerance \u2022 Pivots to roots/bark"
    },
    herbivore_spec: {
      id: "herbivore_spec",
      name: "Canopy Herbivores",
      shortName: "Herbivores",
      spriteKey: "herbivore_spec",
      colorHex: "#fbbf24",
      colorNum: 16498468,
      specialization: 0.78,
      defaultDiet: "leaves",
      thermalTolerance: 8,
      traitSummary: "Leaf specialist \u2022 Vulnerable to acid rain"
    },
    marine_fauna: {
      id: "marine_fauna",
      name: "Marine Specialists",
      shortName: "Marine",
      spriteKey: "marine_fauna",
      colorHex: "#a78bfa",
      colorNum: 10980346,
      specialization: 0.82,
      defaultDiet: "marine",
      thermalTolerance: 7,
      traitSummary: "O\u2082 dependent \u2022 Chokes in anoxia"
    },
    apex_giant: {
      id: "apex_giant",
      name: "Apex Giants",
      shortName: "Apex Giants",
      spriteKey: "apex_giant",
      colorHex: "#fb7185",
      colorNum: 16478597,
      specialization: 0.94,
      defaultDiet: "carnivore",
      thermalTolerance: 6,
      traitSummary: "Hyper-specialized \u2022 Collapses first"
    }
  };

  // src/scenes/EcosystemScene.ts
  var EcosystemScene = class extends import_phaser.default.Scene {
    sim;
    backdrop;
    strataGfx;
    biomeGfx;
    foodwebGfx;
    corridorGfx;
    hazardGfx;
    biomeLabels = /* @__PURE__ */ new Map();
    biomeSubLabels = /* @__PURE__ */ new Map();
    speciesSprites = /* @__PURE__ */ new Map();
    speciesBadges = /* @__PURE__ */ new Map();
    // Drag-to-draw Migration Corridor state
    isDragging = false;
    dragStartBiome = null;
    dragPoints = [];
    // Playable map viewport bounds (kept clear of top HUD bar and bottom dock)
    mapX = 0;
    mapY = 0;
    mapW = 1280;
    mapH = 720;
    hazardParticles = [];
    constructor() {
      super({ key: "EcosystemScene" });
    }
    attachSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("strata_backdrop", "assets/backgrounds/strata_backdrop.png");
      this.load.image("apex_giant", "assets/sprites/apex_giant.png");
      this.load.image("herbivore_spec", "assets/sprites/herbivore_spec.png");
      this.load.image("generalist", "assets/sprites/generalist.png");
      this.load.image("marine_fauna", "assets/sprites/marine_fauna.png");
      this.load.image("flora_producer", "assets/sprites/flora_producer.png");
    }
    create() {
      this.speciesSprites.clear();
      this.speciesBadges.clear();
      this.biomeLabels.clear();
      this.biomeSubLabels.clear();
      this.isDragging = false;
      this.dragStartBiome = null;
      this.dragPoints = [];
      this.backdrop = this.add.image(0, 0, "strata_backdrop").setOrigin(0.5, 0.5).setAlpha(0.72);
      this.strataGfx = this.add.graphics().setDepth(1);
      this.biomeGfx = this.add.graphics().setDepth(2);
      this.foodwebGfx = this.add.graphics().setDepth(3);
      this.corridorGfx = this.add.graphics().setDepth(4);
      this.hazardGfx = this.add.graphics().setDepth(12);
      for (const b of BIOMES) {
        const label = this.add.text(0, 0, b.shortName, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "13px",
          color: "#e6edf3",
          stroke: "#0d1117",
          strokeThickness: 4,
          letterSpacing: 1.5
        }).setOrigin(0.5, 0.5).setDepth(5);
        const sub = this.add.text(0, 0, b.isRefuge ? "SAFE REFUGE" : b.isMarine ? "MARINE SHELF" : "TERRESTRIAL", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          color: b.isRefuge ? "#22d3ee" : "#94a3b8",
          stroke: "#0d1117",
          strokeThickness: 3
        }).setOrigin(0.5, 0.5).setDepth(5);
        this.biomeLabels.set(b.id, label);
        this.biomeSubLabels.set(b.id, sub);
      }
      this.hazardParticles = [];
      for (let i = 0; i < 65; i++) {
        this.hazardParticles.push({
          x: Math.random(),
          y: Math.random(),
          vx: -0.06 - Math.random() * 0.08,
          vy: 0.25 + Math.random() * 0.35,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.35 + Math.random() * 0.55
        });
      }
      this.input.on("pointerdown", (ptr) => {
        if (!this.sim || this.sim.screen !== "playing") return;
        const n = this.screenToMap(ptr.x, ptr.y);
        if (n.y < 0 || n.y > 1 || n.x < 0 || n.x > 1) return;
        const biome = this.sim.findBiomeAt(n.x, n.y);
        if (biome) {
          this.isDragging = true;
          this.dragStartBiome = biome;
          this.dragPoints = [{ x: n.x, y: n.y }];
        }
      });
      this.input.on("pointermove", (ptr) => {
        if (!this.isDragging) return;
        const n = this.screenToMap(ptr.x, ptr.y);
        const last = this.dragPoints[this.dragPoints.length - 1];
        const dx = n.x - last.x;
        const dy = n.y - last.y;
        if (dx * dx + dy * dy > 4e-4) {
          this.dragPoints.push({
            x: import_phaser.default.Math.Clamp(n.x, 0.02, 0.98),
            y: import_phaser.default.Math.Clamp(n.y, 0.02, 0.98)
          });
        }
      });
      const finishDrag = (ptr) => {
        if (!this.isDragging || !this.dragStartBiome) return;
        const n = this.screenToMap(ptr.x, ptr.y);
        const endBiome = this.sim.findBiomeAt(n.x, n.y);
        if (endBiome && endBiome !== this.dragStartBiome) {
          const endCenter = this.sim.biomes[endBiome];
          const path = [...this.dragPoints, { x: endCenter.x, y: endCenter.y }];
          this.sim.addMigrationCorridor(this.dragStartBiome, endBiome, path);
        }
        this.isDragging = false;
        this.dragStartBiome = null;
        this.dragPoints = [];
      };
      this.input.on("pointerup", finishDrag);
      this.input.on("pointerupoutside", finishDrag);
      this.handleResize(this.scale.gameSize);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    handleResize(gameSize) {
      const w = Math.max(320, gameSize.width);
      const h = Math.max(240, gameSize.height);
      this.backdrop.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / this.backdrop.width;
      const scaleY = h / this.backdrop.height;
      this.backdrop.setScale(Math.max(scaleX, scaleY));
      const topSafe = h < 460 ? 78 : 132;
      const bottomSafe = h < 460 ? 114 : 186;
      const sidePad = Math.max(12, w * 0.02);
      this.mapX = sidePad;
      this.mapY = topSafe;
      this.mapW = Math.max(260, w - sidePad * 2);
      this.mapH = Math.max(120, h - topSafe - bottomSafe);
    }
    mapToScreen(nx, ny) {
      return {
        x: this.mapX + nx * this.mapW,
        y: this.mapY + ny * this.mapH
      };
    }
    screenToMap(sx, sy) {
      return {
        x: (sx - this.mapX) / this.mapW,
        y: (sy - this.mapY) / this.mapH
      };
    }
    update(_time, deltaMs) {
      if (!this.sim) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.sim.step(dt);
      this.drawStrataGrid();
      this.drawBiomes();
      this.drawFoodwebLinks();
      this.drawMigrationCorridors();
      this.syncSpeciesSprites();
      this.drawHazards(dt);
    }
    drawStrataGrid() {
      const g = this.strataGfx;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      g.lineStyle(1, 3718648, 0.07);
      const cols = 10;
      const rows = 6;
      for (let i = 1; i < cols; i++) {
        const x = w / cols * i;
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.strokePath();
      }
      for (let j = 1; j < rows; j++) {
        const y = h / rows * j;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.strokePath();
      }
      g.lineStyle(1, 2282478, 0.14);
      g.strokeRoundedRect(this.mapX, this.mapY, this.mapW, this.mapH, 10);
    }
    drawBiomes() {
      const g = this.biomeGfx;
      g.clear();
      const era = this.sim.currentEra;
      const pulse = 0.5 + 0.5 * Math.sin(this.sim.elapsed * 2.8);
      for (const cfg of BIOMES) {
        const b = this.sim.biomes[cfg.id];
        const center = this.mapToScreen(b.x, b.y);
        const rx = b.rx * this.mapW;
        const ry = b.ry * this.mapH;
        const isSafe = cfg.id === era.safeRefuge;
        const outerPts = this.buildPolygonPoints(center.x, center.y, rx * 1.12, ry * 1.12, cfg.shapeOffsets);
        g.fillStyle(cfg.strokeColor, isSafe ? 0.12 + pulse * 0.06 : 0.07);
        g.fillPoints(outerPts, true);
        const mainPts = this.buildPolygonPoints(center.x, center.y, rx, ry, cfg.shapeOffsets);
        let fillColor = cfg.color;
        if (b.hazardLevel > 0.35) {
          fillColor = this.sim.env.anoxiaIntensity > 0.4 && cfg.isMarine ? 2430008 : this.sim.env.glaciationIntensity > 0.4 ? 1452861 : 3872802;
        }
        g.fillStyle(fillColor, 0.84);
        g.fillPoints(mainPts, true);
        const strokeCol = b.hazardLevel > 0.45 ? 16478597 : isSafe ? 2282478 : cfg.strokeColor;
        g.lineStyle(isSafe ? 2.4 : 1.7, strokeCol, isSafe ? 0.85 : 0.62);
        g.strokePoints(mainPts, true);
        const innerPts = this.buildPolygonPoints(center.x, center.y, rx * 0.68, ry * 0.68, cfg.shapeOffsets);
        g.lineStyle(1, strokeCol, 0.25);
        g.strokePoints(innerPts, true);
        const lbl = this.biomeLabels.get(cfg.id);
        const sub = this.biomeSubLabels.get(cfg.id);
        if (lbl && sub) {
          lbl.setPosition(center.x, center.y - ry * 0.78);
          sub.setPosition(center.x, center.y - ry * 0.78 + 14);
          if (isSafe) {
            sub.setText("\u2605 SAFE REFUGE");
            sub.setColor("#22d3ee");
          } else if (b.hazardLevel > 0.45) {
            sub.setText("\u25B2 HAZARD ZONE");
            sub.setColor("#fb7185");
          } else {
            sub.setText(cfg.isMarine ? "MARINE SHELF" : "TERRESTRIAL");
            sub.setColor("#94a3b8");
          }
        }
      }
    }
    buildPolygonPoints(cx, cy, rx, ry, offsets) {
      const pts = [];
      const n = offsets.length;
      for (let i = 0; i < n; i++) {
        const ang = i / n * Math.PI * 2;
        const r = offsets[i];
        pts.push(new import_phaser.default.Math.Vector2(cx + Math.cos(ang) * rx * r, cy + Math.sin(ang) * ry * r));
      }
      return pts;
    }
    drawFoodwebLinks() {
      const g = this.foodwebGfx;
      g.clear();
      const alive = this.sim.getAliveSpecies();
      const flora = alive.filter((s) => s.guild === "flora");
      const herbivores = alive.filter((s) => s.guild === "herbivore_spec");
      const apex = alive.filter((s) => s.guild === "apex_giant");
      for (const h of herbivores) {
        const nearestFlora = this.findNearest(h, flora);
        if (nearestFlora) {
          const p1 = this.mapToScreen(nearestFlora.x, nearestFlora.y);
          const p2 = this.mapToScreen(h.x, h.y);
          g.lineStyle(1, h.stressed ? 16478597 : 3462041, h.stressed ? 0.35 : 0.16);
          g.beginPath();
          g.moveTo(p1.x, p1.y);
          g.lineTo(p2.x, p2.y);
          g.strokePath();
        }
      }
      for (const a of apex) {
        const nearestPrey = this.findNearest(a, herbivores);
        if (nearestPrey) {
          const p1 = this.mapToScreen(nearestPrey.x, nearestPrey.y);
          const p2 = this.mapToScreen(a.x, a.y);
          g.lineStyle(1.1, a.stressed ? 16007006 : 16498468, a.stressed ? 0.42 : 0.18);
          g.beginPath();
          g.moveTo(p1.x, p1.y);
          g.lineTo(p2.x, p2.y);
          g.strokePath();
        }
      }
      for (const s of alive) {
        if (s.spawnAnim < 1 && s.parentX !== void 0 && s.parentY !== void 0) {
          const p1 = this.mapToScreen(s.parentX, s.parentY);
          const p2 = this.mapToScreen(s.x, s.y);
          const alpha = (1 - s.spawnAnim) * 0.9;
          g.lineStyle(2.4, GUILDS[s.guild].colorNum, alpha);
          g.beginPath();
          g.moveTo(p1.x, p1.y);
          g.lineTo(p2.x, p2.y);
          g.strokePath();
        }
      }
    }
    findNearest(src, pool) {
      let best = null;
      let bestD = Infinity;
      for (const p of pool) {
        const dx = p.x - src.x;
        const dy = p.y - src.y;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          best = p;
        }
      }
      return best;
    }
    drawMigrationCorridors() {
      const g = this.corridorGfx;
      g.clear();
      for (const cor of this.sim.corridors) {
        if (cor.points.length < 2) continue;
        const fade = Math.min(1, cor.ttl / 4);
        const pts = cor.points.map((p) => this.mapToScreen(p.x, p.y));
        g.lineStyle(8, 2282478, 0.16 * fade);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
        g.lineStyle(2.5, 6809849, 0.85 * fade);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
        const pulseT = this.sim.elapsed * 0.55 % 1;
        for (let k = 0; k < 3; k++) {
          const t = (pulseT + k / 3) % 1;
          const pos = this.sampleScreenPath(pts, t);
          g.fillStyle(16777215, 0.9 * fade);
          g.fillCircle(pos.x, pos.y, 3.2);
        }
      }
      if (this.isDragging && this.dragPoints.length >= 2) {
        const pts = this.dragPoints.map((p) => this.mapToScreen(p.x, p.y));
        g.lineStyle(6, 3462041, 0.25);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
        g.lineStyle(2.2, 3462041, 0.95);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
      }
    }
    sampleScreenPath(pts, t) {
      const scaled = t * (pts.length - 1);
      const idx = Math.min(pts.length - 2, Math.floor(scaled));
      const localT = scaled - idx;
      return {
        x: pts[idx].x + (pts[idx + 1].x - pts[idx].x) * localT,
        y: pts[idx].y + (pts[idx + 1].y - pts[idx].y) * localT
      };
    }
    syncSpeciesSprites() {
      const aliveIds = /* @__PURE__ */ new Set();
      const mapScale = import_phaser.default.Math.Clamp(Math.min(this.mapW / 1180, this.mapH / 440), 0.62, 1.15);
      for (const node of this.sim.species) {
        if (!node.alive) continue;
        aliveIds.add(node.id);
        const meta = GUILDS[node.guild];
        let sprite = this.speciesSprites.get(node.id);
        if (!sprite) {
          sprite = this.add.image(0, 0, meta.spriteKey).setDepth(7);
          this.speciesSprites.set(node.id, sprite);
        }
        const pos = this.mapToScreen(node.x, node.y);
        const bob = Math.sin(this.sim.elapsed * 3.1 + node.phaseOffset) * (node.guild === "flora" ? 1.2 : 2.6);
        sprite.setPosition(pos.x, pos.y + bob);
        const basePx = node.guild === "apex_giant" ? 52 : node.guild === "herbivore_spec" ? 44 : node.guild === "marine_fauna" ? 40 : node.guild === "flora" ? 38 : 34;
        const maxDim = Math.max(sprite.width || 256, sprite.height || 256);
        const scale = basePx / maxDim * mapScale * (0.35 + 0.65 * node.spawnAnim);
        sprite.setScale(scale);
        sprite.setFlipX(node.vx < -2e-3);
        const ringColor = node.pivotedToRoots ? 2282478 : node.stressed ? 16007006 : meta.colorNum;
        this.corridorGfx.lineStyle(1.6, ringColor, node.stressed ? 0.85 : 0.45);
        this.corridorGfx.strokeCircle(pos.x, pos.y + 8 * mapScale, basePx * 0.34 * mapScale);
        if (node.stressed && node.health < 50) {
          sprite.setTint(16751018);
        } else {
          sprite.clearTint();
        }
        let badge = this.speciesBadges.get(node.id);
        if (node.pivotedToRoots) {
          if (!badge) {
            badge = this.add.text(pos.x, pos.y - 18, "ROOTS", {
              fontFamily: "SpaceMono, monospace",
              fontSize: "9px",
              color: "#22d3ee",
              backgroundColor: "rgba(13,17,23,0.85)",
              padding: { x: 3, y: 1 }
            }).setOrigin(0.5, 1).setDepth(9);
            this.speciesBadges.set(node.id, badge);
          }
          badge.setPosition(pos.x, pos.y - 14 * mapScale);
          badge.setVisible(true);
        } else if (badge) {
          badge.setVisible(false);
        }
      }
      for (const [id, sprite] of this.speciesSprites.entries()) {
        if (!aliveIds.has(id)) {
          sprite.destroy();
          this.speciesSprites.delete(id);
          const badge = this.speciesBadges.get(id);
          if (badge) {
            badge.destroy();
            this.speciesBadges.delete(id);
          }
        }
      }
    }
    drawHazards(dt) {
      const g = this.hazardGfx;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const env = this.sim.env;
      if (env.ashVeilIntensity > 0.05) {
        g.fillStyle(723986, env.ashVeilIntensity * 0.46);
        g.fillRect(0, 0, w, h);
      }
      if (env.glaciationIntensity > 0.05) {
        g.fillStyle(3718648, env.glaciationIntensity * 0.12);
        g.fillRect(0, 0, w, h);
      }
      if (env.warmingIntensity > 0.05) {
        g.fillStyle(16347926, env.warmingIntensity * 0.13);
        g.fillRect(0, 0, w, h);
      }
      const showAcid = env.acidRainIntensity > 0.12;
      const showAsh = env.ashVeilIntensity > 0.12;
      const showIce = env.glaciationIntensity > 0.12;
      if (showAcid || showAsh || showIce) {
        for (const p of this.hazardParticles) {
          const speedMult = showAcid ? 2.4 : 0.7;
          p.x = (p.x + p.vx * dt * speedMult + 1) % 1;
          p.y = (p.y + p.vy * dt * speedMult + 1) % 1;
          const sx = p.x * w;
          const sy = p.y * h;
          if (showAcid) {
            g.lineStyle(1.4, 10741301, p.alpha * env.acidRainIntensity * 0.85);
            g.beginPath();
            g.moveTo(sx, sy);
            g.lineTo(sx - 6, sy + 18);
            g.strokePath();
          } else if (showAsh) {
            g.fillStyle(14870768, p.alpha * env.ashVeilIntensity * 0.75);
            g.fillCircle(sx, sy, p.size);
          } else if (showIce) {
            g.fillStyle(8246268, p.alpha * env.glaciationIntensity * 0.75);
            g.fillCircle(sx, sy, p.size * 0.9);
          }
        }
      }
      if (env.impactFlash > 0.02) {
        g.fillStyle(16643327, env.impactFlash * 0.55);
        g.fillRect(0, 0, w, h);
        const r = (1 - env.impactFlash) * Math.max(w, h) * 0.85;
        g.lineStyle(5, 15235577, env.impactFlash * 0.9);
        g.strokeCircle(this.mapX + this.mapW * 0.45, this.mapY + this.mapH * 0.48, r);
      }
      if (this.sim.radiationFlash > 0.02) {
        const r = (1 - this.sim.radiationFlash) * Math.max(w, h) * 0.75;
        g.lineStyle(4, 3462041, this.sim.radiationFlash * 0.85);
        g.strokeCircle(w * 0.5, h * 0.5, r);
      }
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

  // src/systems/AudioController.ts
  var AudioController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        defaultSfxMinGapMs: 65,
        muteStorageKey: "strata_survival_muted"
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm_strata.mp3",
          click: "assets/audio/sfx_click.wav",
          corridor: "assets/audio/sfx_corridor.wav",
          shock: "assets/audio/sfx_shock.wav",
          radiation: "assets/audio/sfx_radiation.wav",
          warning: "assets/audio/sfx_warning.wav",
          era_clear: "assets/audio/sfx_era_clear.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 1200 });
      }
    }
    playSfx(key, volume = 1) {
      this.audio.unlock();
      this.audio.playSfx(key, { volume, jitter: 0.04 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/SimulationEngine.ts
  var SimulationEngine = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    simSpeed = 1;
    elapsed = 0;
    currentEraIndex = 0;
    completedEras = /* @__PURE__ */ new Set();
    phase = "stable";
    phaseTimer = 0;
    biomes;
    species = [];
    corridors = [];
    waveHistory = [];
    eraReports = [];
    env = {
      tempC: 18,
      oceanO2: 92,
      canopyLeaves: 95,
      rootsBark: 96,
      sunlight: 100,
      acidRainIntensity: 0,
      ashVeilIntensity: 0,
      glaciationIntensity: 0,
      anoxiaIntensity: 0,
      warmingIntensity: 0,
      impactFlash: 0
    };
    biodiversity = 86;
    survivalRate = 100;
    peakLineagesInEra = 24;
    radiationReady = false;
    radiationTriggeredInEra = false;
    radiationFlash = 0;
    totalScore = 0;
    totalGeneralistSurvivals = 0;
    totalSpecialistSurvivals = 0;
    totalGeneralistStart = 0;
    totalSpecialistStart = 0;
    nextNodeId = 1;
    nextCorridorId = 1;
    sampleAccum = 0;
    rngSeed = 1337;
    constructor() {
      super();
      this.biomes = this.initBiomeStates("ordovician");
      this.resetEcosystem();
    }
    rand() {
      this.rngSeed = this.rngSeed * 1664525 + 1013904223 >>> 0;
      return this.rngSeed / 4294967296;
    }
    initBiomeStates(eraId) {
      const out = {};
      for (const b of BIOMES) {
        const p = b.positionsByEra[eraId];
        out[b.id] = { id: b.id, x: p.x, y: p.y, rx: p.rx, ry: p.ry, hazardLevel: 0 };
      }
      return out;
    }
    get currentEra() {
      return ERAS[this.currentEraIndex];
    }
    resetEcosystem() {
      this.rngSeed = 4207;
      this.elapsed = 0;
      this.currentEraIndex = 0;
      this.completedEras.clear();
      this.phase = "stable";
      this.phaseTimer = 0;
      this.paused = false;
      this.simSpeed = 1;
      this.species = [];
      this.corridors = [];
      this.waveHistory = [];
      this.eraReports = [];
      this.radiationReady = false;
      this.radiationTriggeredInEra = false;
      this.radiationFlash = 0;
      this.totalScore = 0;
      this.totalGeneralistSurvivals = 0;
      this.totalSpecialistSurvivals = 0;
      this.totalGeneralistStart = 0;
      this.totalSpecialistStart = 0;
      this.sampleAccum = 0;
      this.biomes = this.initBiomeStates("ordovician");
      this.resetEnvironment();
      this.seedInitialEcosystem();
      this.peakLineagesInEra = this.getAliveSpecies().length;
      this.recomputeMetrics();
      for (let i = 0; i < 14; i++) {
        this.pushWaveSample(void 0, void 0, (i - 14) * 0.5);
      }
      this.emit("state-changed");
    }
    resetEnvironment() {
      this.env = {
        tempC: 18,
        oceanO2: 92,
        canopyLeaves: 95,
        rootsBark: 96,
        sunlight: 100,
        acidRainIntensity: 0,
        ashVeilIntensity: 0,
        glaciationIntensity: 0,
        anoxiaIntensity: 0,
        warmingIntensity: 0,
        impactFlash: 0
      };
    }
    seedInitialEcosystem() {
      this.spawnSpecies("flora", "lush_canopy", 4);
      this.spawnSpecies("flora", "highland_refuge", 2);
      this.spawnSpecies("flora", "arid_interior", 1);
      this.spawnSpecies("marine_fauna", "shallow_seas", 5);
      this.spawnSpecies("herbivore_spec", "lush_canopy", 4);
      this.spawnSpecies("herbivore_spec", "arid_interior", 2);
      this.spawnSpecies("generalist", "lush_canopy", 2);
      this.spawnSpecies("generalist", "arid_interior", 2);
      this.spawnSpecies("generalist", "highland_refuge", 2);
      this.spawnSpecies("apex_giant", "lush_canopy", 2);
      this.spawnSpecies("apex_giant", "arid_interior", 2);
    }
    spawnSpecies(guild, biomeId, count = 1, parentPos) {
      const meta = GUILDS[guild];
      const b = this.biomes[biomeId];
      const created = [];
      for (let i = 0; i < count; i++) {
        const angle = this.rand() * Math.PI * 2;
        const dist = 0.18 + this.rand() * 0.58;
        const x = b.x + Math.cos(angle) * b.rx * dist;
        const y = b.y + Math.sin(angle) * b.ry * dist;
        const node = {
          id: this.nextNodeId++,
          guild,
          biome: biomeId,
          x,
          y,
          vx: (this.rand() - 0.5) * 0.015,
          vy: (this.rand() - 0.5) * 0.015,
          population: 82 + this.rand() * 18,
          maxPopulation: 100,
          health: 95 + this.rand() * 5,
          specialization: Math.min(1, Math.max(0.08, meta.specialization + (this.rand() - 0.5) * 0.1)),
          diet: meta.defaultDiet,
          pivotedToRoots: false,
          stressed: false,
          stressReason: "",
          migratingCorridorId: null,
          migrationProgress: 0,
          alive: true,
          spawnAnim: parentPos ? 0 : 1,
          parentX: parentPos?.x,
          parentY: parentPos?.y,
          phaseOffset: this.rand() * Math.PI * 2
        };
        this.species.push(node);
        created.push(node);
      }
      return created;
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.paused = false;
      this.emit("screen-changed", this.screen);
      this.emit("state-changed");
    }
    selectEra(eraId) {
      const era = ERA_BY_ID[eraId];
      if (!era) return;
      this.currentEraIndex = era.index;
      this.phase = "stable";
      this.phaseTimer = 0;
      this.radiationReady = false;
      this.radiationTriggeredInEra = false;
      if (this.getAliveSpecies().length < 10) {
        this.spawnSpecies("flora", "lush_canopy", 2);
        this.spawnSpecies("generalist", "arid_interior", 2);
        this.spawnSpecies("herbivore_spec", "lush_canopy", 2);
        this.spawnSpecies("marine_fauna", "shallow_seas", 2);
        this.spawnSpecies("apex_giant", "lush_canopy", 1);
      }
      this.peakLineagesInEra = Math.max(1, this.getAliveSpecies().length);
      this.pushWaveSample("era", era.shortName);
      this.emit("era-changed", era);
      this.emit("state-changed");
    }
    triggerShock() {
      if (this.screen !== "playing") this.startGame();
      if (this.phase === "shock") return;
      if (this.phase === "recovery") {
        this.advanceToNextEra();
        return;
      }
      const era = this.currentEra;
      this.phase = "shock";
      this.phaseTimer = 0;
      this.radiationReady = false;
      this.peakLineagesInEra = Math.max(1, this.getAliveSpecies().length);
      const alive = this.getAliveSpecies();
      this.totalGeneralistStart += alive.filter((s) => s.guild === "generalist").length;
      this.totalSpecialistStart += alive.filter(
        (s) => s.guild === "apex_giant" || s.guild === "herbivore_spec" || s.guild === "marine_fauna"
      ).length;
      if (era.hazards.includes("asteroid_impact")) {
        this.env.impactFlash = 1;
      }
      this.pushWaveSample("shock", era.shortName);
      this.emit("shock-started", era);
      this.emit("state-changed");
    }
    advanceToNextEra() {
      this.recordEraReport();
      this.completedEras.add(this.currentEra.id);
      if (this.currentEraIndex >= ERAS.length - 1) {
        this.screen = "gameover";
        this.emit("screen-changed", "gameover");
        this.emit("state-changed");
        return;
      }
      this.currentEraIndex += 1;
      this.phase = "stable";
      this.phaseTimer = 0;
      this.radiationReady = false;
      this.radiationTriggeredInEra = false;
      this.peakLineagesInEra = Math.max(1, this.getAliveSpecies().length);
      this.pushWaveSample("era", this.currentEra.shortName);
      this.emit("era-changed", this.currentEra);
      this.emit("state-changed");
    }
    recordEraReport() {
      const era = this.currentEra;
      if (this.eraReports.some((r) => r.eraId === era.id)) return;
      const alive = this.getAliveSpecies();
      const genAlive = alive.filter((s) => s.guild === "generalist").length;
      const specAlive = alive.filter(
        (s) => s.guild === "apex_giant" || s.guild === "herbivore_spec" || s.guild === "marine_fauna"
      ).length;
      this.totalGeneralistSurvivals += genAlive;
      this.totalSpecialistSurvivals += specAlive;
      this.eraReports.push({
        eraId: era.id,
        eraName: era.name,
        ma: era.ma,
        survivalRate: Math.round(this.survivalRate),
        generalistSurvived: genAlive,
        specialistSurvived: specAlive,
        radiatedCount: this.radiationTriggeredInEra ? 1 : 0
      });
    }
    triggerAdaptiveRadiation() {
      if (!this.radiationReady) return false;
      const aliveGeneralists = this.getAliveSpecies().filter((s) => s.guild === "generalist");
      const sourcePool = aliveGeneralists.length > 0 ? aliveGeneralists : this.getAliveSpecies();
      if (sourcePool.length === 0) return false;
      this.radiationReady = false;
      this.radiationTriggeredInEra = true;
      this.radiationFlash = 1;
      const counts = this.getGuildCounts();
      const targets = [
        { guild: "flora", biome: "lush_canopy", desired: 6 },
        { guild: "herbivore_spec", biome: "lush_canopy", desired: 5 },
        { guild: "marine_fauna", biome: "shallow_seas", desired: 4 },
        { guild: "apex_giant", biome: "arid_interior", desired: 3 },
        { guild: "generalist", biome: "highland_refuge", desired: 5 }
      ];
      let totalSpawned = 0;
      for (const t of targets) {
        const deficit = Math.max(0, t.desired - counts[t.guild]);
        const toSpawn = Math.min(3, Math.max(1, deficit));
        for (let i = 0; i < toSpawn; i++) {
          const parent = sourcePool[(totalSpawned + i) % sourcePool.length];
          this.spawnSpecies(t.guild, t.biome, 1, { x: parent.x, y: parent.y });
          totalSpawned++;
        }
      }
      for (const s of this.species) {
        if (s.alive) {
          s.health = Math.min(100, s.health + 28);
          s.population = Math.min(s.maxPopulation, s.population + 25);
          s.pivotedToRoots = false;
        }
      }
      this.totalScore += Math.round(250 + totalSpawned * 45 + this.biodiversity * 5);
      this.recomputeMetrics();
      this.pushWaveSample("radiation", "RADIATION");
      this.emit("radiation-burst", { spawned: totalSpawned });
      this.emit("state-changed");
      return true;
    }
    addMigrationCorridor(fromBiome, toBiome, rawPoints) {
      if (fromBiome === toBiome) return null;
      const fromB = this.biomes[fromBiome];
      const toB = this.biomes[toBiome];
      this.corridors = this.corridors.filter(
        (c) => !(c.fromBiome === fromBiome && c.toBiome === toBiome)
      );
      if (this.corridors.length >= 4) {
        this.corridors.shift();
      }
      const points = rawPoints && rawPoints.length >= 2 ? rawPoints : [
        { x: fromB.x, y: fromB.y },
        {
          x: (fromB.x + toB.x) * 0.5,
          y: (fromB.y + toB.y) * 0.5 - 0.06
        },
        { x: toB.x, y: toB.y }
      ];
      const corridor = {
        id: this.nextCorridorId++,
        fromBiome,
        toBiome,
        points,
        ttl: 26,
        maxTtl: 26,
        migratedCount: 0
      };
      this.corridors.push(corridor);
      const candidates = this.species.filter(
        (s) => s.alive && s.biome === fromBiome && s.guild !== "flora" && s.migratingCorridorId === null
      );
      for (const node of candidates) {
        if (node.guild === "marine_fauna" && !BIOME_BY_ID[toBiome].isRefuge && toBiome !== "shallow_seas") {
          continue;
        }
        node.migratingCorridorId = corridor.id;
        node.migrationProgress = 0;
      }
      this.emit("corridor-created", corridor);
      this.emit("state-changed");
      return corridor;
    }
    clearCorridors() {
      for (const s of this.species) {
        s.migratingCorridorId = null;
        s.migrationProgress = 0;
      }
      this.corridors = [];
      this.emit("state-changed");
    }
    findBiomeAt(nx, ny) {
      let best = null;
      let bestDist = Infinity;
      for (const b of Object.values(this.biomes)) {
        const dx = (nx - b.x) / (b.rx * 1.15);
        const dy = (ny - b.y) / (b.ry * 1.15);
        const d = dx * dx + dy * dy;
        if (d <= 1 && d < bestDist) {
          bestDist = d;
          best = b.id;
        }
      }
      return best;
    }
    step(dtRaw) {
      if (this.paused) return;
      const dt = Math.min(0.1, dtRaw) * this.simSpeed;
      this.elapsed += dt;
      const era = this.currentEra;
      for (const cfg of BIOMES) {
        const target = cfg.positionsByEra[era.id];
        const runtime = this.biomes[cfg.id];
        const lerpRate = Math.min(1, dt * 1.4);
        runtime.x += (target.x - runtime.x) * lerpRate;
        runtime.y += (target.y - runtime.y) * lerpRate;
        runtime.rx += (target.rx - runtime.rx) * lerpRate;
        runtime.ry += (target.ry - runtime.ry) * lerpRate;
      }
      this.env.impactFlash = Math.max(0, this.env.impactFlash - dt * 1.3);
      this.radiationFlash = Math.max(0, this.radiationFlash - dt * 1.1);
      if (this.screen === "playing") {
        this.phaseTimer += dt;
        this.updateEnvironment(dt, era);
        if (this.phase === "shock" && this.phaseTimer >= era.shockDurationSec) {
          this.phase = "recovery";
          this.phaseTimer = 0;
          this.radiationReady = true;
          this.totalScore += Math.round(this.survivalRate * 4);
          this.emit("shock-ended", era);
        }
      } else {
        this.updateEnvironment(dt * 0.4, era);
      }
      for (let i = this.corridors.length - 1; i >= 0; i--) {
        this.corridors[i].ttl -= dt;
        if (this.corridors[i].ttl <= 0) {
          const expiredId = this.corridors[i].id;
          for (const s of this.species) {
            if (s.migratingCorridorId === expiredId) {
              s.migratingCorridorId = null;
            }
          }
          this.corridors.splice(i, 1);
        }
      }
      this.updateSpecies(dt, era);
      this.sampleAccum += dt;
      if (this.sampleAccum >= 0.45) {
        this.sampleAccum -= 0.45;
        this.recomputeMetrics();
        this.pushWaveSample();
        this.emit("state-changed");
      }
    }
    updateEnvironment(dt, era) {
      const isShock = this.phase === "shock";
      const rate = Math.min(1, dt * (isShock ? 0.65 : 0.45));
      const targetTemp = isShock ? 18 + era.targetTempDelta : 18;
      const targetO2 = isShock ? era.targetO2 : 92;
      const targetCanopy = isShock ? era.targetCanopy : 95;
      const targetSun = isShock ? era.targetSunlight : 100;
      this.env.tempC += (targetTemp - this.env.tempC) * rate;
      this.env.oceanO2 += (targetO2 - this.env.oceanO2) * rate;
      this.env.canopyLeaves += (targetCanopy - this.env.canopyLeaves) * rate;
      this.env.sunlight += (targetSun - this.env.sunlight) * rate;
      const targetRoots = isShock && era.hazards.includes("acid_rain") ? 76 : 96;
      this.env.rootsBark += (targetRoots - this.env.rootsBark) * rate;
      const targetHazard = (h) => isShock && era.hazards.includes(h) ? 1 : 0;
      this.env.acidRainIntensity += (targetHazard("acid_rain") - this.env.acidRainIntensity) * rate * 1.4;
      this.env.ashVeilIntensity += (targetHazard("ash_veil") - this.env.ashVeilIntensity) * rate * 1.2;
      this.env.glaciationIntensity += (targetHazard("glaciation") - this.env.glaciationIntensity) * rate * 1.2;
      this.env.anoxiaIntensity += (targetHazard("ocean_anoxia") - this.env.anoxiaIntensity) * rate * 1.2;
      this.env.warmingIntensity += (targetHazard("greenhouse_warming") - this.env.warmingIntensity) * rate * 1.2;
      for (const b of Object.values(this.biomes)) {
        let h = 0;
        if (isShock) {
          if (b.id === era.safeRefuge) {
            h = 0.14;
          } else if (b.id === "shallow_seas") {
            h = Math.max(this.env.anoxiaIntensity * 0.95, this.env.glaciationIntensity * 0.85, this.env.ashVeilIntensity * 0.5);
          } else if (b.id === "lush_canopy") {
            h = Math.max(this.env.acidRainIntensity * 0.95, this.env.ashVeilIntensity * 0.9, this.env.glaciationIntensity * 0.7);
          } else if (b.id === "arid_interior") {
            h = Math.max(this.env.warmingIntensity * 0.95, this.env.ashVeilIntensity * 0.88, this.env.glaciationIntensity * 0.8);
          } else {
            h = 0.25;
          }
        }
        b.hazardLevel += (h - b.hazardLevel) * Math.min(1, dt * 2.5);
      }
    }
    updateSpecies(dt, era) {
      const aliveList = this.getAliveSpecies();
      const herbivoreCount = aliveList.filter((s) => s.guild === "herbivore_spec").length;
      const generalistCount = aliveList.filter((s) => s.guild === "generalist").length;
      const floraCount = aliveList.filter((s) => s.guild === "flora").length;
      for (const node of this.species) {
        if (!node.alive) continue;
        if (node.spawnAnim < 1) {
          node.spawnAnim = Math.min(1, node.spawnAnim + dt * 2.2);
        }
        if (node.migratingCorridorId !== null) {
          const cor = this.corridors.find((c) => c.id === node.migratingCorridorId);
          if (!cor) {
            node.migratingCorridorId = null;
          } else {
            node.migrationProgress += dt * (node.guild === "generalist" ? 0.36 : 0.26);
            const pos = this.sampleCorridor(cor.points, Math.min(1, node.migrationProgress));
            node.x = pos.x;
            node.y = pos.y;
            if (node.migrationProgress >= 1) {
              node.biome = cor.toBiome;
              node.migratingCorridorId = null;
              node.migrationProgress = 0;
              cor.migratedCount += 1;
            }
          }
        } else {
          const b = this.biomes[node.biome];
          if (node.guild !== "flora") {
            node.x += node.vx * dt;
            node.y += node.vy * dt;
            const dx = (node.x - b.x) / (b.rx * 0.72);
            const dy = (node.y - b.y) / (b.ry * 0.72);
            if (dx * dx + dy * dy > 1) {
              node.vx = (b.x - node.x) * 0.35 + (this.rand() - 0.5) * 0.012;
              node.vy = (b.y - node.y) * 0.35 + (this.rand() - 0.5) * 0.012;
            }
          } else {
            const dx = node.x - b.x;
            const dy = node.y - b.y;
            const distSq = (dx / (b.rx * 0.72)) ** 2 + (dy / (b.ry * 0.72)) ** 2;
            if (distSq > 1) {
              node.x = b.x + dx * 0.96;
              node.y = b.y + dy * 0.96;
            }
          }
          if (node.guild !== "flora") {
            const available = this.corridors.find((c) => c.fromBiome === node.biome);
            if (available) {
              const canUse = node.guild !== "marine_fauna" || BIOME_BY_ID[available.toBiome].isRefuge || available.toBiome === "shallow_seas";
              if (canUse) {
                node.migratingCorridorId = available.id;
                node.migrationProgress = 0;
              }
            }
          }
        }
        if (this.screen !== "playing") continue;
        const meta = GUILDS[node.guild];
        const inRefuge = node.biome === era.safeRefuge || BIOME_BY_ID[node.biome].isRefuge;
        const refugeShield = inRefuge ? 0.32 : 1;
        let stress = 0;
        let reason = "";
        node.pivotedToRoots = false;
        const tempDev = Math.abs(this.env.tempC - 18);
        if (tempDev > meta.thermalTolerance * 0.7) {
          const thermalStress = (tempDev - meta.thermalTolerance * 0.7) / 8 * (0.45 + node.specialization * 1.15);
          stress += thermalStress * refugeShield;
          reason = this.env.tempC < 14 ? "Freezing" : "Heat shock";
        }
        if (this.env.acidRainIntensity > 0.25) {
          if (node.guild === "herbivore_spec") {
            const leafLoss = (100 - this.env.canopyLeaves) / 100;
            stress += leafLoss * 1.65 * refugeShield;
            reason = "Leaf starvation";
          } else if (node.guild === "generalist") {
            node.pivotedToRoots = true;
            node.diet = "roots_bark";
            stress += 0.08 * refugeShield;
            reason = "Pivoting to roots/bark";
          } else if (node.guild === "flora") {
            stress += this.env.acidRainIntensity * 0.75 * refugeShield;
            reason = "Foliage stripped";
          }
        } else if (node.guild === "generalist") {
          node.diet = "omnivore";
        }
        if (this.env.ashVeilIntensity > 0.25) {
          if (node.guild === "flora") {
            stress += this.env.ashVeilIntensity * 1.15 * refugeShield;
            reason = "Sunlight blocked";
          } else if (node.guild === "apex_giant" || node.guild === "herbivore_spec") {
            stress += this.env.ashVeilIntensity * 1.45 * refugeShield;
            reason = "Ash winter freeze";
          } else if (node.guild === "generalist") {
            node.pivotedToRoots = true;
            stress += this.env.ashVeilIntensity * 0.2 * refugeShield;
            reason = "Burrowing refuge";
          }
        }
        if (node.guild === "marine_fauna" && this.env.oceanO2 < 60) {
          const o2Stress = (60 - this.env.oceanO2) / 40 * 1.75 * refugeShield;
          stress += o2Stress;
          reason = "Ocean anoxia";
        }
        if (node.guild === "apex_giant") {
          const preyRatio = (herbivoreCount + generalistCount * 0.35) / 5;
          if (preyRatio < 0.75) {
            stress += (0.75 - preyRatio) * 1.85;
            reason = "Prey web collapse";
          }
          if (this.phase === "shock") {
            stress += 0.55 * refugeShield;
          }
        }
        if (node.guild === "herbivore_spec" && floraCount < 3) {
          stress += 0.65 * refugeShield;
          reason = "Flora scarcity";
        }
        node.stressed = stress > 0.35;
        node.stressReason = node.stressed ? reason : node.pivotedToRoots ? "Roots/Bark pivot" : "Stable";
        if (stress > 0.15) {
          const dmg = stress * 10.5 * dt;
          node.health = Math.max(0, node.health - dmg);
          node.population = Math.max(0, node.population - dmg * 0.9);
        } else {
          node.health = Math.min(100, node.health + 9 * dt);
          node.population = Math.min(node.maxPopulation, node.population + 7 * dt);
        }
        if (node.health <= 0.5 || node.population <= 0.5) {
          node.alive = false;
          node.health = 0;
          node.population = 0;
          this.emit("species-extinct", node);
        }
      }
      if (this.screen === "playing" && this.getAliveSpecies().length === 0) {
        this.recordEraReport();
        this.screen = "gameover";
        this.emit("screen-changed", "gameover");
        this.emit("state-changed");
      }
    }
    sampleCorridor(points, t) {
      if (points.length === 1) return points[0];
      const scaled = t * (points.length - 1);
      const idx = Math.min(points.length - 2, Math.floor(scaled));
      const localT = scaled - idx;
      const a = points[idx];
      const b = points[idx + 1];
      return {
        x: a.x + (b.x - a.x) * localT,
        y: a.y + (b.y - a.y) * localT
      };
    }
    getAliveSpecies() {
      return this.species.filter((s) => s.alive);
    }
    getGuildCounts() {
      const counts = {
        flora: 0,
        generalist: 0,
        herbivore_spec: 0,
        marine_fauna: 0,
        apex_giant: 0
      };
      for (const s of this.species) {
        if (s.alive) counts[s.guild]++;
      }
      return counts;
    }
    recomputeMetrics() {
      const alive = this.getAliveSpecies();
      const counts = this.getGuildCounts();
      const total = alive.length;
      const occupiedGuilds = Object.values(counts).filter((c) => c > 0).length;
      const avgHealth = total > 0 ? alive.reduce((acc, s) => acc + s.health, 0) / total : 0;
      const abundanceScore = Math.min(1, total / 22);
      const richnessScore = occupiedGuilds / 5;
      this.biodiversity = Math.round(
        Math.min(100, richnessScore * 45 + abundanceScore * 35 + avgHealth / 100 * 20)
      );
      this.survivalRate = Math.round(
        Math.min(100, total / Math.max(1, this.peakLineagesInEra) * 100)
      );
    }
    pushWaveSample(marker, markerLabel, overrideTime) {
      const counts = this.getGuildCounts();
      this.waveHistory.push({
        time: overrideTime ?? this.elapsed,
        eraId: this.currentEra.id,
        flora: counts.flora,
        generalist: counts.generalist,
        herbivore_spec: counts.herbivore_spec,
        marine_fauna: counts.marine_fauna,
        apex_giant: counts.apex_giant,
        biodiversity: this.biodiversity,
        marker,
        markerLabel
      });
      if (this.waveHistory.length > 96) {
        this.waveHistory.shift();
      }
    }
  };

  // src/ui/WaveChartRenderer.ts
  var SERIES = [
    { key: "flora", stroke: "#34d399", fillTop: "rgba(52,211,153,0.42)", fillBottom: "rgba(52,211,153,0.06)" },
    { key: "generalist", stroke: "#22d3ee", fillTop: "rgba(34,211,238,0.45)", fillBottom: "rgba(34,211,238,0.06)" },
    { key: "herbivore_spec", stroke: "#fbbf24", fillTop: "rgba(251,191,36,0.42)", fillBottom: "rgba(251,191,36,0.06)" },
    { key: "marine_fauna", stroke: "#a78bfa", fillTop: "rgba(167,139,250,0.42)", fillBottom: "rgba(167,139,250,0.06)" },
    { key: "apex_giant", stroke: "#fb7185", fillTop: "rgba(251,113,133,0.48)", fillBottom: "rgba(251,113,133,0.08)" }
  ];
  var WaveChartRenderer = class {
    canvas;
    ctx;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for wave chart");
      this.ctx = ctx;
    }
    render(samples) {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(120, Math.floor(parent.clientWidth));
      const h = Math.max(54, Math.floor(parent.clientHeight));
      if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#0a0f16";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.11)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const gy = Math.round(h / 4 * i) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      if (samples.length < 2) {
        ctx.restore();
        return;
      }
      const padTop = 14;
      const padBottom = 6;
      const usableH = h - padTop - padBottom;
      let maxTotal = 24;
      for (const s of samples) {
        const total = s.flora + s.generalist + s.herbivore_spec + s.marine_fauna + s.apex_giant;
        if (total > maxTotal) maxTotal = total;
      }
      const stepX = w / (samples.length - 1);
      const baselines = [];
      let prev = new Array(samples.length).fill(0);
      for (const ser of SERIES) {
        const next = samples.map((s, idx) => prev[idx] + s[ser.key]);
        baselines.push(next);
        prev = next;
      }
      for (let sIdx = SERIES.length - 1; sIdx >= 0; sIdx--) {
        const ser = SERIES[sIdx];
        const topVals = baselines[sIdx];
        const botVals = sIdx === 0 ? new Array(samples.length).fill(0) : baselines[sIdx - 1];
        const grad = ctx.createLinearGradient(0, padTop, 0, h - padBottom);
        grad.addColorStop(0, ser.fillTop);
        grad.addColorStop(1, ser.fillBottom);
        ctx.beginPath();
        for (let i = 0; i < samples.length; i++) {
          const x = i * stepX;
          const y = h - padBottom - topVals[i] / maxTotal * usableH;
          if (i === 0) ctx.moveTo(x, y);
          else {
            const prevX = (i - 1) * stepX;
            const prevY = h - padBottom - topVals[i - 1] / maxTotal * usableH;
            const cx = (prevX + x) * 0.5;
            ctx.bezierCurveTo(cx, prevY, cx, y, x, y);
          }
        }
        for (let i = samples.length - 1; i >= 0; i--) {
          const x = i * stepX;
          const y = h - padBottom - botVals[i] / maxTotal * usableH;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < samples.length; i++) {
          const x = i * stepX;
          const y = h - padBottom - topVals[i] / maxTotal * usableH;
          if (i === 0) ctx.moveTo(x, y);
          else {
            const prevX = (i - 1) * stepX;
            const prevY = h - padBottom - topVals[i - 1] / maxTotal * usableH;
            const cx = (prevX + x) * 0.5;
            ctx.bezierCurveTo(cx, prevY, cx, y, x, y);
          }
        }
        ctx.strokeStyle = ser.stroke;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = ser.stroke;
        ctx.shadowBlur = 7;
        ctx.stroke();
        ctx.restore();
      }
      ctx.font = "9px SpaceMono, monospace";
      ctx.textBaseline = "top";
      let lastLabelX = -100;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (!s.marker) continue;
        const x = Math.round(i * stepX) + 0.5;
        const color = s.marker === "shock" ? "#fb7185" : s.marker === "radiation" ? "#34d399" : "rgba(148,163,184,0.45)";
        ctx.save();
        ctx.strokeStyle = color;
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
        ctx.setLineDash([]);
        const labelText = s.marker === "shock" ? "SHOCK" : s.markerLabel;
        if (labelText && x - lastLabelX >= 56) {
          ctx.fillStyle = color;
          ctx.fillText(labelText, Math.min(w - 64, x + 3), 2);
          lastLabelX = x;
        }
        ctx.restore();
      }
      ctx.restore();
    }
  };

  // src/ui/HudController.ts
  var DISPLAY_GUILDS = ["generalist", "apex_giant", "herbivore_spec", "marine_fauna"];
  var HudController = class {
    sim;
    audio;
    waveChart;
    titleOverlay;
    hudOverlay;
    summaryOverlay;
    eraStepper;
    guildGrid;
    kpiBiodiv;
    kpiSurvival;
    kpiLineages;
    envTemp;
    envO2;
    envCanopy;
    envSun;
    crisisBanner;
    crisisTitle;
    crisisDesc;
    corridorHint;
    btnStart;
    btnRestart;
    btnPlayPause;
    btnSpeed;
    btnShock;
    btnClearPaths;
    btnMute;
    btnRadiation;
    eraButtons = /* @__PURE__ */ new Map();
    guildCards = /* @__PURE__ */ new Map();
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudOverlay = document.getElementById("hud-overlay");
      this.summaryOverlay = document.getElementById("summary-overlay");
      this.eraStepper = document.getElementById("era-stepper");
      this.guildGrid = document.getElementById("guild-grid");
      this.kpiBiodiv = document.getElementById("kpi-biodiversity");
      this.kpiSurvival = document.getElementById("kpi-survival");
      this.kpiLineages = document.getElementById("kpi-lineages");
      this.envTemp = document.getElementById("env-temp");
      this.envO2 = document.getElementById("env-o2");
      this.envCanopy = document.getElementById("env-canopy");
      this.envSun = document.getElementById("env-sun");
      this.crisisBanner = document.getElementById("crisis-banner");
      this.crisisTitle = document.getElementById("crisis-title");
      this.crisisDesc = document.getElementById("crisis-desc");
      this.corridorHint = document.getElementById("corridor-hint");
      this.btnStart = document.getElementById("btn-start");
      this.btnRestart = document.getElementById("btn-restart");
      this.btnPlayPause = document.getElementById("btn-playpause");
      this.btnSpeed = document.getElementById("btn-speed");
      this.btnShock = document.getElementById("btn-shock");
      this.btnClearPaths = document.getElementById("btn-clear-paths");
      this.btnMute = document.getElementById("btn-mute");
      this.btnRadiation = document.getElementById("btn-radiation");
      const waveCanvas = document.getElementById("wave-chart");
      this.waveChart = new WaveChartRenderer(waveCanvas);
      this.buildEraStepper();
      this.buildGuildInspector();
      this.bindEvents();
      this.updateAll();
    }
    buildEraStepper() {
      this.eraStepper.innerHTML = "";
      for (const era of ERAS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "era-pill";
        btn.innerHTML = `<span>${era.shortName}</span><span class="era-ma">${era.ma}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.sim.selectEra(era.id);
        });
        this.eraStepper.appendChild(btn);
        this.eraButtons.set(era.id, btn);
      }
    }
    buildGuildInspector() {
      this.guildGrid.innerHTML = "";
      for (const guildId of DISPLAY_GUILDS) {
        const meta = GUILDS[guildId];
        const card = document.createElement("div");
        card.className = "guild-card";
        card.innerHTML = `
        <div class="guild-top">
          <span class="guild-name" style="color:${meta.colorHex}">${meta.name}</span>
          <span class="guild-count">0</span>
        </div>
        <div class="guild-meta">
          <span>Spec: ${Math.round(meta.specialization * 100)}%</span>
          <span class="guild-status">Stable</span>
        </div>
        <div class="guild-bar-bg">
          <div class="guild-bar-fill" style="width:100%; background:${meta.colorHex}"></div>
        </div>
      `;
        this.guildGrid.appendChild(card);
        this.guildCards.set(guildId, {
          card,
          count: card.querySelector(".guild-count"),
          status: card.querySelector(".guild-status"),
          bar: card.querySelector(".guild-bar-fill")
        });
      }
    }
    bindEvents() {
      const startAction = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.startGame();
      };
      this.btnStart.addEventListener("click", startAction);
      this.titleOverlay.addEventListener("click", (ev) => {
        if (ev.target === this.titleOverlay) startAction();
      });
      window.addEventListener("keydown", (ev) => {
        if (this.sim.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          startAction();
        } else if (this.sim.screen === "playing") {
          if (ev.key === " ") {
            ev.preventDefault();
            this.togglePause();
          } else if (ev.key.toLowerCase() === "r" && this.sim.radiationReady) {
            this.triggerRadiation();
          }
        }
      });
      this.btnPlayPause.addEventListener("click", () => this.togglePause());
      this.btnSpeed.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.simSpeed = this.sim.simSpeed === 1 ? 2 : 1;
        this.updateAll();
      });
      this.btnShock.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.phase === "stable") {
          this.audio.playSfx("shock", 0.9);
        } else {
          this.audio.playSfx("click");
        }
        this.sim.triggerShock();
      });
      this.btnClearPaths.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.clearCorridors();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
        this.btnMute.classList.toggle("active", !muted);
      });
      this.btnRadiation.addEventListener("click", () => this.triggerRadiation());
      this.btnRestart.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.resetEcosystem();
        this.sim.startGame();
      });
      this.sim.on("state-changed", () => this.updateAll());
      this.sim.on("screen-changed", () => this.updateAll());
      this.sim.on("shock-started", () => {
        this.audio.playSfx("shock", 0.85);
        this.updateAll();
      });
      this.sim.on("shock-ended", () => {
        this.audio.playSfx("era_clear", 0.8);
        this.updateAll();
      });
      this.sim.on("corridor-created", () => {
        this.audio.playSfx("corridor", 0.75);
        this.updateAll();
      });
      this.sim.on("species-extinct", () => {
        this.audio.playSfx("warning", 0.45);
      });
      this.sim.on("radiation-burst", () => {
        this.audio.playSfx("radiation", 0.9);
        this.updateAll();
      });
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      this.corridorHint.textContent = isCoarse ? "Swipe biome \u2192 refuge" : "Drag biome \u2192 refuge";
    }
    togglePause() {
      this.audio.playSfx("click");
      this.sim.paused = !this.sim.paused;
      this.updateAll();
    }
    triggerRadiation() {
      this.audio.unlockAndStartBgm();
      this.sim.triggerAdaptiveRadiation();
    }
    updateAll() {
      this.titleOverlay.classList.toggle("hidden", this.sim.screen !== "title");
      this.hudOverlay.classList.toggle("visible", this.sim.screen === "playing");
      this.summaryOverlay.classList.toggle("visible", this.sim.screen === "gameover");
      if (this.sim.screen === "gameover") {
        this.renderSummary();
      }
      const era = this.sim.currentEra;
      for (const e of ERAS) {
        const btn = this.eraButtons.get(e.id);
        if (!btn) continue;
        const isCurrent = e.id === era.id;
        const isCompleted = this.sim.completedEras.has(e.id);
        btn.classList.toggle("active", isCurrent && this.sim.phase !== "shock");
        btn.classList.toggle("shocking", isCurrent && this.sim.phase === "shock");
        btn.classList.toggle("completed", isCompleted && !isCurrent);
      }
      const alive = this.sim.getAliveSpecies();
      this.kpiBiodiv.textContent = `${this.sim.biodiversity}%`;
      this.kpiBiodiv.className = `kpi-value ${this.sim.biodiversity < 35 ? "danger" : this.sim.biodiversity < 65 ? "warn" : ""}`;
      this.kpiSurvival.textContent = `${this.sim.survivalRate}%`;
      this.kpiSurvival.className = `kpi-value ${this.sim.survivalRate < 45 ? "danger" : this.sim.survivalRate < 75 ? "warn" : "good"}`;
      this.kpiLineages.textContent = String(alive.length);
      const tempVal = Math.round(this.sim.env.tempC);
      this.envTemp.textContent = `${tempVal >= 0 ? "+" : ""}${tempVal}\xB0C`;
      this.envTemp.style.color = tempVal > 25 ? "#fb7185" : tempVal < 10 ? "#38bdf8" : "#e6edf3";
      const o2Val = Math.round(this.sim.env.oceanO2);
      this.envO2.textContent = `${o2Val}%`;
      this.envO2.style.color = o2Val < 45 ? "#a78bfa" : "#e6edf3";
      const canopyVal = Math.round(this.sim.env.canopyLeaves);
      this.envCanopy.textContent = `${canopyVal}%`;
      this.envCanopy.style.color = canopyVal < 45 ? "#fbbf24" : "#34d399";
      const sunVal = Math.round(this.sim.env.sunlight);
      this.envSun.textContent = `${sunVal}%`;
      this.envSun.style.color = sunVal < 50 ? "#e879f9" : "#e6edf3";
      this.btnPlayPause.textContent = this.sim.paused ? "PLAY" : "PAUSE";
      this.btnSpeed.textContent = `${this.sim.simSpeed}x`;
      this.btnMute.textContent = this.audio.isMuted() ? "MUTED" : "SFX ON";
      if (this.sim.phase === "stable") {
        this.btnShock.textContent = "TRIGGER SHOCK";
        this.btnShock.disabled = false;
      } else if (this.sim.phase === "shock") {
        const rem = Math.max(1, Math.ceil(era.shockDurationSec - this.sim.phaseTimer));
        this.btnShock.textContent = `SHOCK ${rem}s`;
        this.btnShock.disabled = true;
      } else {
        this.btnShock.textContent = this.sim.currentEraIndex < ERAS.length - 1 ? "NEXT ERA \u2192" : "VIEW REPORT";
        this.btnShock.disabled = false;
      }
      this.crisisBanner.classList.remove("alert", "recovery");
      if (this.sim.phase === "shock") {
        this.crisisBanner.classList.add("alert");
        this.crisisTitle.textContent = era.shockTitle;
        this.crisisDesc.textContent = era.shockSummary;
      } else if (this.sim.phase === "recovery") {
        this.crisisBanner.classList.add("recovery");
        this.crisisTitle.textContent = `${era.name.toUpperCase()} BOTTLENECK SURVIVED`;
        this.crisisDesc.textContent = this.sim.radiationReady ? "Empty niches detected! Trigger an Adaptive Radiation Burst so surviving generalists diversify into new lineages." : "New specialized lineages are radiating across the continents. Advance to the next geological era when ready.";
      } else {
        this.crisisTitle.textContent = `${era.name.toUpperCase()} (${era.ma}) \u2014 PREPARE`;
        this.crisisDesc.textContent = `Draw glowing migration corridors toward ${era.safeRefuge === "highland_refuge" ? "Highland Refuge" : "Lush Canopy"}, then click TRIGGER SHOCK.`;
      }
      const counts = this.sim.getGuildCounts();
      for (const guildId of DISPLAY_GUILDS) {
        const ui = this.guildCards.get(guildId);
        if (!ui) continue;
        const nodes = alive.filter((s) => s.guild === guildId);
        const avgHealth = nodes.length > 0 ? nodes.reduce((a, n) => a + n.health, 0) / nodes.length : 0;
        const anyPivoting = nodes.some((n) => n.pivotedToRoots);
        const anyStressed = nodes.some((n) => n.stressed);
        const stressNote = nodes.find((n) => n.stressed)?.stressReason ?? "";
        ui.count.textContent = `${counts[guildId]} herds`;
        ui.bar.style.width = `${Math.round(avgHealth)}%`;
        ui.card.classList.toggle("stressed", anyStressed);
        ui.card.classList.toggle("pivoting", anyPivoting && !anyStressed);
        if (nodes.length === 0) {
          ui.status.textContent = "EXTINCT";
          ui.status.style.color = "#fb7185";
        } else if (anyPivoting) {
          ui.status.textContent = "Pivoting: Roots/Bark";
          ui.status.style.color = "#22d3ee";
        } else if (anyStressed) {
          ui.status.textContent = stressNote || "Collapsing";
          ui.status.style.color = "#fb7185";
        } else {
          ui.status.textContent = "Thriving";
          ui.status.style.color = "#34d399";
        }
      }
      this.btnRadiation.disabled = !this.sim.radiationReady;
      this.btnRadiation.classList.toggle("ready", this.sim.radiationReady);
      this.btnRadiation.textContent = this.sim.radiationReady ? "\u2726 TRIGGER ADAPTIVE RADIATION BURST" : this.sim.radiationTriggeredInEra ? "RADIATION COMPLETE \u2014 ADVANCE ERA" : "ADAPTIVE RADIATION (SURVIVE SHOCK)";
      this.waveChart.render(this.sim.waveHistory);
    }
    renderSummary() {
      const alive = this.sim.getAliveSpecies().length;
      const titleEl = document.getElementById("summary-title");
      const subEl = document.getElementById("summary-subtitle");
      const biodivEl = document.getElementById("sum-biodiv");
      const genEl = document.getElementById("sum-gen-rate");
      const specEl = document.getElementById("sum-spec-rate");
      const listEl = document.getElementById("era-report-list");
      titleEl.textContent = alive > 0 ? "BIG FIVE STRATA ANALYSIS COMPLETE" : "TOTAL BIOSPHERE COLLAPSE";
      subEl.textContent = alive > 0 ? "Across five global extinction bottlenecks, adaptable generalists consistently outlasted hyper-specialized apex giants and seeded each subsequent adaptive radiation." : "All lineages perished before reaching the Cenozoic. Draw migration corridors early to guide vulnerable herds into Highland Refuge.";
      biodivEl.textContent = `${this.sim.biodiversity}%`;
      const genPct = Math.min(
        100,
        Math.round(
          this.sim.totalGeneralistSurvivals / Math.max(1, this.sim.totalGeneralistStart) * 100
        )
      );
      const specPct = Math.min(
        100,
        Math.round(
          this.sim.totalSpecialistSurvivals / Math.max(1, this.sim.totalSpecialistStart) * 100
        )
      );
      genEl.textContent = `${genPct}%`;
      specEl.textContent = `${specPct}%`;
      listEl.innerHTML = "";
      for (const r of this.sim.eraReports) {
        const row = document.createElement("div");
        row.className = "era-report-row";
        row.innerHTML = `
        <span><strong>${r.eraName}</strong> (${r.ma})</span>
        <span>Survival: <strong style="color:#34d399">${r.survivalRate}%</strong> \u2022 Gen: ${r.generalistSurvived} | Spec: ${r.specialistSurvived}</span>
      `;
        listEl.appendChild(row);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const sim = new SimulationEngine();
    const audio = new AudioController();
    void audio.init();
    const hud = new HudController(sim, audio);
    const scene = new EcosystemScene();
    scene.attachSimulation(sim);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0d1117",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    window.game = {
      get state() {
        const alive = sim.getAliveSpecies();
        const first = alive[0];
        return {
          screen: sim.screen,
          score: sim.totalScore,
          lives: alive.length,
          era: sim.currentEra.id,
          phase: sim.phase,
          biodiversity: sim.biodiversity,
          survivalRate: sim.survivalRate,
          activeLineages: alive.length,
          radiationReady: sim.radiationReady,
          corridors: sim.corridors.length,
          player: first ? { x: Math.round(first.x * 1e3), y: Math.round(first.y * 1e3) } : { x: 0, y: 0 }
        };
      },
      sim(seconds) {
        const stepDt = 1 / 30;
        const steps = Math.max(1, Math.round(seconds / stepDt));
        for (let i = 0; i < steps; i++) {
          sim.step(stepDt);
        }
        hud.updateAll();
      },
      pause() {
        sim.paused = true;
        hud.updateAll();
      },
      resume() {
        sim.paused = false;
        hud.updateAll();
      },
      startGame() {
        sim.startGame();
        hud.updateAll();
      },
      triggerShock() {
        sim.triggerShock();
        hud.updateAll();
      },
      triggerRadiation() {
        sim.triggerAdaptiveRadiation();
        hud.updateAll();
      },
      selectEra(eraId) {
        sim.selectEra(eraId);
        hud.updateAll();
      },
      createCorridor(from, to) {
        sim.addMigrationCorridor(from, to);
        hud.updateAll();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWFITHN5NC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0Vjb3N5c3RlbVNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2VyYXMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL0F1ZGlvQ29udHJvbGxlci50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zeXN0ZW1zL1NpbXVsYXRpb25FbmdpbmUudHMiLCAiLi4vc3JjL3VpL1dhdmVDaGFydFJlbmRlcmVyLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBFY29zeXN0ZW1TY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Vjb3N5c3RlbVNjZW5lJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vc3lzdGVtcy9BdWRpb0NvbnRyb2xsZXInO1xuaW1wb3J0IHsgU2ltdWxhdGlvbkVuZ2luZSB9IGZyb20gJy4vc3lzdGVtcy9TaW11bGF0aW9uRW5naW5lJztcbmltcG9ydCB7IEJpb21lSWQsIEVyYUlkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyBzbyBQaGFzZXIgY2FudmFzIHRleHQgdXNlcyBDaGFrcmFQZXRjaC9TcGFjZU1vbm9cbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgU2ltdWxhdGlvbkVuZ2luZSgpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2ltLCBhdWRpbyk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IEVjb3N5c3RlbVNjZW5lKCk7XG4gIHNjZW5lLmF0dGFjaFNpbXVsYXRpb24oc2ltKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBkMTExNycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHZlcmlmaWNhdGlvbiAmIHR1bmluZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBhbGl2ZSA9IHNpbS5nZXRBbGl2ZVNwZWNpZXMoKTtcbiAgICAgIGNvbnN0IGZpcnN0ID0gYWxpdmVbMF07XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzaW0udG90YWxTY29yZSxcbiAgICAgICAgbGl2ZXM6IGFsaXZlLmxlbmd0aCxcbiAgICAgICAgZXJhOiBzaW0uY3VycmVudEVyYS5pZCxcbiAgICAgICAgcGhhc2U6IHNpbS5waGFzZSxcbiAgICAgICAgYmlvZGl2ZXJzaXR5OiBzaW0uYmlvZGl2ZXJzaXR5LFxuICAgICAgICBzdXJ2aXZhbFJhdGU6IHNpbS5zdXJ2aXZhbFJhdGUsXG4gICAgICAgIGFjdGl2ZUxpbmVhZ2VzOiBhbGl2ZS5sZW5ndGgsXG4gICAgICAgIHJhZGlhdGlvblJlYWR5OiBzaW0ucmFkaWF0aW9uUmVhZHksXG4gICAgICAgIGNvcnJpZG9yczogc2ltLmNvcnJpZG9ycy5sZW5ndGgsXG4gICAgICAgIHBsYXllcjogZmlyc3QgPyB7IHg6IE1hdGgucm91bmQoZmlyc3QueCAqIDEwMDApLCB5OiBNYXRoLnJvdW5kKGZpcnN0LnkgKiAxMDAwKSB9IDogeyB4OiAwLCB5OiAwIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcER0ID0gMSAvIDMwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwRHQpKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChzdGVwRHQpO1xuICAgICAgfVxuICAgICAgaHVkLnVwZGF0ZUFsbCgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIGh1ZC51cGRhdGVBbGwoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIGh1ZC51cGRhdGVBbGwoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNpbS5zdGFydEdhbWUoKTtcbiAgICAgIGh1ZC51cGRhdGVBbGwoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJTaG9jaygpIHtcbiAgICAgIHNpbS50cmlnZ2VyU2hvY2soKTtcbiAgICAgIGh1ZC51cGRhdGVBbGwoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJSYWRpYXRpb24oKSB7XG4gICAgICBzaW0udHJpZ2dlckFkYXB0aXZlUmFkaWF0aW9uKCk7XG4gICAgICBodWQudXBkYXRlQWxsKCk7XG4gICAgfSxcbiAgICBzZWxlY3RFcmEoZXJhSWQ6IEVyYUlkKSB7XG4gICAgICBzaW0uc2VsZWN0RXJhKGVyYUlkKTtcbiAgICAgIGh1ZC51cGRhdGVBbGwoKTtcbiAgICB9LFxuICAgIGNyZWF0ZUNvcnJpZG9yKGZyb206IEJpb21lSWQsIHRvOiBCaW9tZUlkKSB7XG4gICAgICBzaW0uYWRkTWlncmF0aW9uQ29ycmlkb3IoZnJvbSwgdG8pO1xuICAgICAgaHVkLnVwZGF0ZUFsbCgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQklPTUVTLCBHVUlMRFMgfSBmcm9tICcuLi9kYXRhL2VyYXMnO1xuaW1wb3J0IHsgU2ltdWxhdGlvbkVuZ2luZSB9IGZyb20gJy4uL3N5c3RlbXMvU2ltdWxhdGlvbkVuZ2luZSc7XG5pbXBvcnQgeyBCaW9tZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgSGF6YXJkUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRWNvc3lzdGVtU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IFNpbXVsYXRpb25FbmdpbmU7XG5cbiAgcHJpdmF0ZSBiYWNrZHJvcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdHJhdGFHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmlvbWVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZm9vZHdlYkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb3JyaWRvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoYXphcmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBiaW9tZUxhYmVscyA9IG5ldyBNYXA8QmlvbWVJZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+KCk7XG4gIHByaXZhdGUgYmlvbWVTdWJMYWJlbHMgPSBuZXcgTWFwPEJpb21lSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PigpO1xuICBwcml2YXRlIHNwZWNpZXNTcHJpdGVzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBzcGVjaWVzQmFkZ2VzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PigpO1xuXG4gIC8vIERyYWctdG8tZHJhdyBNaWdyYXRpb24gQ29ycmlkb3Igc3RhdGVcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0QmlvbWU6IEJpb21lSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnUG9pbnRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIC8vIFBsYXlhYmxlIG1hcCB2aWV3cG9ydCBib3VuZHMgKGtlcHQgY2xlYXIgb2YgdG9wIEhVRCBiYXIgYW5kIGJvdHRvbSBkb2NrKVxuICBwcml2YXRlIG1hcFggPSAwO1xuICBwcml2YXRlIG1hcFkgPSAwO1xuICBwcml2YXRlIG1hcFcgPSAxMjgwO1xuICBwcml2YXRlIG1hcEggPSA3MjA7XG5cbiAgcHJpdmF0ZSBoYXphcmRQYXJ0aWNsZXM6IEhhemFyZFBhcnRpY2xlW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Vjb3N5c3RlbVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRhY2hTaW11bGF0aW9uKHNpbTogU2ltdWxhdGlvbkVuZ2luZSk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdHJhdGFfYmFja2Ryb3AnLCAnYXNzZXRzL2JhY2tncm91bmRzL3N0cmF0YV9iYWNrZHJvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FwZXhfZ2lhbnQnLCAnYXNzZXRzL3Nwcml0ZXMvYXBleF9naWFudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hlcmJpdm9yZV9zcGVjJywgJ2Fzc2V0cy9zcHJpdGVzL2hlcmJpdm9yZV9zcGVjLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2VuZXJhbGlzdCcsICdhc3NldHMvc3ByaXRlcy9nZW5lcmFsaXN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFyaW5lX2ZhdW5hJywgJ2Fzc2V0cy9zcHJpdGVzL21hcmluZV9mYXVuYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb3JhX3Byb2R1Y2VyJywgJ2Fzc2V0cy9zcHJpdGVzL2Zsb3JhX3Byb2R1Y2VyLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItc2NlbmUgY29sbGVjdGlvbnMgc2FmZWx5IG9uIHJlc3RhcnRcbiAgICB0aGlzLnNwZWNpZXNTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5zcGVjaWVzQmFkZ2VzLmNsZWFyKCk7XG4gICAgdGhpcy5iaW9tZUxhYmVscy5jbGVhcigpO1xuICAgIHRoaXMuYmlvbWVTdWJMYWJlbHMuY2xlYXIoKTtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdTdGFydEJpb21lID0gbnVsbDtcbiAgICB0aGlzLmRyYWdQb2ludHMgPSBbXTtcblxuICAgIC8vIEZ1bGwtYmxlZWQgZ2VvbG9naWNhbCBzdHJhdGEgYmFja2Ryb3BcbiAgICB0aGlzLmJhY2tkcm9wID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0cmF0YV9iYWNrZHJvcCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0QWxwaGEoMC43Mik7XG5cbiAgICB0aGlzLnN0cmF0YUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5iaW9tZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5mb29kd2ViR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLmNvcnJpZG9yR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmhhemFyZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gQmlvbWUgbGFiZWxzXG4gICAgZm9yIChjb25zdCBiIG9mIEJJT01FUykge1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBiLnNob3J0TmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNlNmVkZjMnLFxuICAgICAgICAgIHN0cm9rZTogJyMwZDExMTcnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLjUsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgICAgY29uc3Qgc3ViID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYi5pc1JlZnVnZSA/ICdTQUZFIFJFRlVHRScgOiBiLmlzTWFyaW5lID8gJ01BUklORSBTSEVMRicgOiAnVEVSUkVTVFJJQUwnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiBiLmlzUmVmdWdlID8gJyMyMmQzZWUnIDogJyM5NGEzYjgnLFxuICAgICAgICAgIHN0cm9rZTogJyMwZDExMTcnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgICB0aGlzLmJpb21lTGFiZWxzLnNldChiLmlkLCBsYWJlbCk7XG4gICAgICB0aGlzLmJpb21lU3ViTGFiZWxzLnNldChiLmlkLCBzdWIpO1xuICAgIH1cblxuICAgIC8vIFNlZWQgYW1iaWVudCBoYXphcmQgcGFydGljbGUgcG9vbFxuICAgIHRoaXMuaGF6YXJkUGFydGljbGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICB0aGlzLmhhemFyZFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IC0wLjA2IC0gTWF0aC5yYW5kb20oKSAqIDAuMDgsXG4gICAgICAgIHZ5OiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHNpemU6IDEuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGFscGhhOiAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBNaWdyYXRpb24gQ29ycmlkb3IgZHJhd2luZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IG4gPSB0aGlzLnNjcmVlblRvTWFwKHB0ci54LCBwdHIueSk7XG4gICAgICBpZiAobi55IDwgMCB8fCBuLnkgPiAxIHx8IG4ueCA8IDAgfHwgbi54ID4gMSkgcmV0dXJuO1xuICAgICAgY29uc3QgYmlvbWUgPSB0aGlzLnNpbS5maW5kQmlvbWVBdChuLngsIG4ueSk7XG4gICAgICBpZiAoYmlvbWUpIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRCaW9tZSA9IGJpb21lO1xuICAgICAgICB0aGlzLmRyYWdQb2ludHMgPSBbeyB4OiBuLngsIHk6IG4ueSB9XTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nKSByZXR1cm47XG4gICAgICBjb25zdCBuID0gdGhpcy5zY3JlZW5Ub01hcChwdHIueCwgcHRyLnkpO1xuICAgICAgY29uc3QgbGFzdCA9IHRoaXMuZHJhZ1BvaW50c1t0aGlzLmRyYWdQb2ludHMubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBkeCA9IG4ueCAtIGxhc3QueDtcbiAgICAgIGNvbnN0IGR5ID0gbi55IC0gbGFzdC55O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5ID4gMC4wMDA0KSB7XG4gICAgICAgIHRoaXMuZHJhZ1BvaW50cy5wdXNoKHtcbiAgICAgICAgICB4OiBQaGFzZXIuTWF0aC5DbGFtcChuLngsIDAuMDIsIDAuOTgpLFxuICAgICAgICAgIHk6IFBoYXNlci5NYXRoLkNsYW1wKG4ueSwgMC4wMiwgMC45OCksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZmluaXNoRHJhZyA9IChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyB8fCAhdGhpcy5kcmFnU3RhcnRCaW9tZSkgcmV0dXJuO1xuICAgICAgY29uc3QgbiA9IHRoaXMuc2NyZWVuVG9NYXAocHRyLngsIHB0ci55KTtcbiAgICAgIGNvbnN0IGVuZEJpb21lID0gdGhpcy5zaW0uZmluZEJpb21lQXQobi54LCBuLnkpO1xuICAgICAgaWYgKGVuZEJpb21lICYmIGVuZEJpb21lICE9PSB0aGlzLmRyYWdTdGFydEJpb21lKSB7XG4gICAgICAgIGNvbnN0IGVuZENlbnRlciA9IHRoaXMuc2ltLmJpb21lc1tlbmRCaW9tZV07XG4gICAgICAgIGNvbnN0IHBhdGggPSBbLi4udGhpcy5kcmFnUG9pbnRzLCB7IHg6IGVuZENlbnRlci54LCB5OiBlbmRDZW50ZXIueSB9XTtcbiAgICAgICAgdGhpcy5zaW0uYWRkTWlncmF0aW9uQ29ycmlkb3IodGhpcy5kcmFnU3RhcnRCaW9tZSwgZW5kQmlvbWUsIHBhdGgpO1xuICAgICAgfVxuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdTdGFydEJpb21lID0gbnVsbDtcbiAgICAgIHRoaXMuZHJhZ1BvaW50cyA9IFtdO1xuICAgIH07XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCBmaW5pc2hEcmFnKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXBvdXRzaWRlJywgZmluaXNoRHJhZyk7XG5cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLmdhbWVTaXplKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCBnYW1lU2l6ZS53aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDI0MCwgZ2FtZVNpemUuaGVpZ2h0KTtcblxuICAgIC8vIENvdmVyIGZ1bGwgdmlld3BvcnQgd2l0aCBzdHJhdGEgYmFja2Ryb3BcbiAgICB0aGlzLmJhY2tkcm9wLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIGNvbnN0IHNjYWxlWCA9IHcgLyB0aGlzLmJhY2tkcm9wLndpZHRoO1xuICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJhY2tkcm9wLmhlaWdodDtcbiAgICB0aGlzLmJhY2tkcm9wLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG5cbiAgICAvLyBSZXNlcnZlIGNsZWFuIHZlcnRpY2FsIGJhbmQgYmV0d2VlbiBUb3AgSFVEICsgQ3Jpc2lzIFN0cmlwIGFuZCBCb3R0b20gSW5mb2dyYXBoaWMgRG9ja1xuICAgIGNvbnN0IHRvcFNhZmUgPSBoIDwgNDYwID8gNzggOiAxMzI7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGggPCA0NjAgPyAxMTQgOiAxODY7XG4gICAgY29uc3Qgc2lkZVBhZCA9IE1hdGgubWF4KDEyLCB3ICogMC4wMik7XG5cbiAgICB0aGlzLm1hcFggPSBzaWRlUGFkO1xuICAgIHRoaXMubWFwWSA9IHRvcFNhZmU7XG4gICAgdGhpcy5tYXBXID0gTWF0aC5tYXgoMjYwLCB3IC0gc2lkZVBhZCAqIDIpO1xuICAgIHRoaXMubWFwSCA9IE1hdGgubWF4KDEyMCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFwVG9TY3JlZW4obng6IG51bWJlciwgbnk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMubWFwWCArIG54ICogdGhpcy5tYXBXLFxuICAgICAgeTogdGhpcy5tYXBZICsgbnkgKiB0aGlzLm1hcEgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9NYXAoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChzeCAtIHRoaXMubWFwWCkgLyB0aGlzLm1hcFcsXG4gICAgICB5OiAoc3kgLSB0aGlzLm1hcFkpIC8gdGhpcy5tYXBILFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIHRoaXMuZHJhd1N0cmF0YUdyaWQoKTtcbiAgICB0aGlzLmRyYXdCaW9tZXMoKTtcbiAgICB0aGlzLmRyYXdGb29kd2ViTGlua3MoKTtcbiAgICB0aGlzLmRyYXdNaWdyYXRpb25Db3JyaWRvcnMoKTtcbiAgICB0aGlzLnN5bmNTcGVjaWVzU3ByaXRlcygpO1xuICAgIHRoaXMuZHJhd0hhemFyZHMoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RyYXRhR3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zdHJhdGFHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFN1YnRsZSBnZW9sb2dpY2FsIGNvb3JkaW5hdGUgZ3JpZFxuICAgIGcubGluZVN0eWxlKDEsIDB4MzhiZGY4LCAwLjA3KTtcbiAgICBjb25zdCBjb2xzID0gMTA7XG4gICAgY29uc3Qgcm93cyA9IDY7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBjb2xzOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSAodyAvIGNvbHMpICogaTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4LCAwKTtcbiAgICAgIGcubGluZVRvKHgsIGgpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICAgIGZvciAobGV0IGogPSAxOyBqIDwgcm93czsgaisrKSB7XG4gICAgICBjb25zdCB5ID0gKGggLyByb3dzKSAqIGo7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oMCwgeSk7XG4gICAgICBnLmxpbmVUbyh3LCB5KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIEdsb3dpbmcgc3RyYXRhIGJvdW5kYXJ5IGZyYW1lIGFyb3VuZCBhY3RpdmUgbWFwIGFyZWFcbiAgICBnLmxpbmVTdHlsZSgxLCAweDIyZDNlZSwgMC4xNCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLm1hcFgsIHRoaXMubWFwWSwgdGhpcy5tYXBXLCB0aGlzLm1hcEgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Jpb21lcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iaW9tZUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgZXJhID0gdGhpcy5zaW0uY3VycmVudEVyYTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltLmVsYXBzZWQgKiAyLjgpO1xuXG4gICAgZm9yIChjb25zdCBjZmcgb2YgQklPTUVTKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5zaW0uYmlvbWVzW2NmZy5pZF07XG4gICAgICBjb25zdCBjZW50ZXIgPSB0aGlzLm1hcFRvU2NyZWVuKGIueCwgYi55KTtcbiAgICAgIGNvbnN0IHJ4ID0gYi5yeCAqIHRoaXMubWFwVztcbiAgICAgIGNvbnN0IHJ5ID0gYi5yeSAqIHRoaXMubWFwSDtcbiAgICAgIGNvbnN0IGlzU2FmZSA9IGNmZy5pZCA9PT0gZXJhLnNhZmVSZWZ1Z2U7XG5cbiAgICAgIC8vIE91dGVyIGJhdGh5bWV0cnkgLyBjb250aW5lbnRhbCBzaGVsZiBnbG93XG4gICAgICBjb25zdCBvdXRlclB0cyA9IHRoaXMuYnVpbGRQb2x5Z29uUG9pbnRzKGNlbnRlci54LCBjZW50ZXIueSwgcnggKiAxLjEyLCByeSAqIDEuMTIsIGNmZy5zaGFwZU9mZnNldHMpO1xuICAgICAgZy5maWxsU3R5bGUoY2ZnLnN0cm9rZUNvbG9yLCBpc1NhZmUgPyAwLjEyICsgcHVsc2UgKiAwLjA2IDogMC4wNyk7XG4gICAgICBnLmZpbGxQb2ludHMob3V0ZXJQdHMsIHRydWUpO1xuXG4gICAgICAvLyBNYWluIGxhbmRtYXNzIC8gYmFzaW4gZmlsbFxuICAgICAgY29uc3QgbWFpblB0cyA9IHRoaXMuYnVpbGRQb2x5Z29uUG9pbnRzKGNlbnRlci54LCBjZW50ZXIueSwgcngsIHJ5LCBjZmcuc2hhcGVPZmZzZXRzKTtcbiAgICAgIGxldCBmaWxsQ29sb3IgPSBjZmcuY29sb3I7XG4gICAgICBpZiAoYi5oYXphcmRMZXZlbCA+IDAuMzUpIHtcbiAgICAgICAgZmlsbENvbG9yID0gdGhpcy5zaW0uZW52LmFub3hpYUludGVuc2l0eSA+IDAuNCAmJiBjZmcuaXNNYXJpbmVcbiAgICAgICAgICA/IDB4MjUxNDM4XG4gICAgICAgICAgOiB0aGlzLnNpbS5lbnYuZ2xhY2lhdGlvbkludGVuc2l0eSA+IDAuNFxuICAgICAgICAgID8gMHgxNjJiM2RcbiAgICAgICAgICA6IDB4M2IxODIyO1xuICAgICAgfVxuICAgICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCAwLjg0KTtcbiAgICAgIGcuZmlsbFBvaW50cyhtYWluUHRzLCB0cnVlKTtcblxuICAgICAgLy8gQ3Jpc3AgY29udG91ciBib3JkZXJcbiAgICAgIGNvbnN0IHN0cm9rZUNvbCA9IGIuaGF6YXJkTGV2ZWwgPiAwLjQ1ID8gMHhmYjcxODUgOiBpc1NhZmUgPyAweDIyZDNlZSA6IGNmZy5zdHJva2VDb2xvcjtcbiAgICAgIGcubGluZVN0eWxlKGlzU2FmZSA/IDIuNCA6IDEuNywgc3Ryb2tlQ29sLCBpc1NhZmUgPyAwLjg1IDogMC42Mik7XG4gICAgICBnLnN0cm9rZVBvaW50cyhtYWluUHRzLCB0cnVlKTtcblxuICAgICAgLy8gSW5uZXIgZ2VvbG9naWNhbCBzdHJhdGEgZWxldmF0aW9uIHJpbmdcbiAgICAgIGNvbnN0IGlubmVyUHRzID0gdGhpcy5idWlsZFBvbHlnb25Qb2ludHMoY2VudGVyLngsIGNlbnRlci55LCByeCAqIDAuNjgsIHJ5ICogMC42OCwgY2ZnLnNoYXBlT2Zmc2V0cyk7XG4gICAgICBnLmxpbmVTdHlsZSgxLCBzdHJva2VDb2wsIDAuMjUpO1xuICAgICAgZy5zdHJva2VQb2ludHMoaW5uZXJQdHMsIHRydWUpO1xuXG4gICAgICAvLyBQb3NpdGlvbiBiaW9tZSBsYWJlbHMgbmVhciB0b3AgcmltIG9mIGVhY2ggbGFuZG1hc3NcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYmlvbWVMYWJlbHMuZ2V0KGNmZy5pZCk7XG4gICAgICBjb25zdCBzdWIgPSB0aGlzLmJpb21lU3ViTGFiZWxzLmdldChjZmcuaWQpO1xuICAgICAgaWYgKGxibCAmJiBzdWIpIHtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKGNlbnRlci54LCBjZW50ZXIueSAtIHJ5ICogMC43OCk7XG4gICAgICAgIHN1Yi5zZXRQb3NpdGlvbihjZW50ZXIueCwgY2VudGVyLnkgLSByeSAqIDAuNzggKyAxNCk7XG4gICAgICAgIGlmIChpc1NhZmUpIHtcbiAgICAgICAgICBzdWIuc2V0VGV4dCgnXHUyNjA1IFNBRkUgUkVGVUdFJyk7XG4gICAgICAgICAgc3ViLnNldENvbG9yKCcjMjJkM2VlJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoYi5oYXphcmRMZXZlbCA+IDAuNDUpIHtcbiAgICAgICAgICBzdWIuc2V0VGV4dCgnXHUyNUIyIEhBWkFSRCBaT05FJyk7XG4gICAgICAgICAgc3ViLnNldENvbG9yKCcjZmI3MTg1Jyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3ViLnNldFRleHQoY2ZnLmlzTWFyaW5lID8gJ01BUklORSBTSEVMRicgOiAnVEVSUkVTVFJJQUwnKTtcbiAgICAgICAgICBzdWIuc2V0Q29sb3IoJyM5NGEzYjgnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQb2x5Z29uUG9pbnRzKFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByeDogbnVtYmVyLFxuICAgIHJ5OiBudW1iZXIsXG4gICAgb2Zmc2V0czogbnVtYmVyW11cbiAgKTogUGhhc2VyLk1hdGguVmVjdG9yMltdIHtcbiAgICBjb25zdCBwdHM6IFBoYXNlci5NYXRoLlZlY3RvcjJbXSA9IFtdO1xuICAgIGNvbnN0IG4gPSBvZmZzZXRzLmxlbmd0aDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKGkgLyBuKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgciA9IG9mZnNldHNbaV07XG4gICAgICBwdHMucHVzaChuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjeCArIE1hdGguY29zKGFuZykgKiByeCAqIHIsIGN5ICsgTWF0aC5zaW4oYW5nKSAqIHJ5ICogcikpO1xuICAgIH1cbiAgICByZXR1cm4gcHRzO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Rm9vZHdlYkxpbmtzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZvb2R3ZWJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgYWxpdmUgPSB0aGlzLnNpbS5nZXRBbGl2ZVNwZWNpZXMoKTtcbiAgICBjb25zdCBmbG9yYSA9IGFsaXZlLmZpbHRlcigocykgPT4gcy5ndWlsZCA9PT0gJ2Zsb3JhJyk7XG4gICAgY29uc3QgaGVyYml2b3JlcyA9IGFsaXZlLmZpbHRlcigocykgPT4gcy5ndWlsZCA9PT0gJ2hlcmJpdm9yZV9zcGVjJyk7XG4gICAgY29uc3QgYXBleCA9IGFsaXZlLmZpbHRlcigocykgPT4gcy5ndWlsZCA9PT0gJ2FwZXhfZ2lhbnQnKTtcblxuICAgIC8vIFN1YnRsZSB0cm9waGljIGZpbGFtZW50czogRmxvcmEgLT4gSGVyYml2b3Jlc1xuICAgIGZvciAoY29uc3QgaCBvZiBoZXJiaXZvcmVzKSB7XG4gICAgICBjb25zdCBuZWFyZXN0RmxvcmEgPSB0aGlzLmZpbmROZWFyZXN0KGgsIGZsb3JhKTtcbiAgICAgIGlmIChuZWFyZXN0RmxvcmEpIHtcbiAgICAgICAgY29uc3QgcDEgPSB0aGlzLm1hcFRvU2NyZWVuKG5lYXJlc3RGbG9yYS54LCBuZWFyZXN0RmxvcmEueSk7XG4gICAgICAgIGNvbnN0IHAyID0gdGhpcy5tYXBUb1NjcmVlbihoLngsIGgueSk7XG4gICAgICAgIGcubGluZVN0eWxlKDEsIGguc3RyZXNzZWQgPyAweGZiNzE4NSA6IDB4MzRkMzk5LCBoLnN0cmVzc2VkID8gMC4zNSA6IDAuMTYpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgZy5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSB0cm9waGljIGZpbGFtZW50czogSGVyYml2b3JlcyAtPiBBcGV4IEdpYW50c1xuICAgIGZvciAoY29uc3QgYSBvZiBhcGV4KSB7XG4gICAgICBjb25zdCBuZWFyZXN0UHJleSA9IHRoaXMuZmluZE5lYXJlc3QoYSwgaGVyYml2b3Jlcyk7XG4gICAgICBpZiAobmVhcmVzdFByZXkpIHtcbiAgICAgICAgY29uc3QgcDEgPSB0aGlzLm1hcFRvU2NyZWVuKG5lYXJlc3RQcmV5LngsIG5lYXJlc3RQcmV5LnkpO1xuICAgICAgICBjb25zdCBwMiA9IHRoaXMubWFwVG9TY3JlZW4oYS54LCBhLnkpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjEsIGEuc3RyZXNzZWQgPyAweGY0M2Y1ZSA6IDB4ZmJiZjI0LCBhLnN0cmVzc2VkID8gMC40MiA6IDAuMTgpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgZy5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFkYXB0aXZlIFJhZGlhdGlvbiBldm9sdXRpb25hcnkgYnJhbmNoaW5nIGxpbmVzIHdoaWxlIHNwYXduQW5pbSA8IDFcbiAgICBmb3IgKGNvbnN0IHMgb2YgYWxpdmUpIHtcbiAgICAgIGlmIChzLnNwYXduQW5pbSA8IDEgJiYgcy5wYXJlbnRYICE9PSB1bmRlZmluZWQgJiYgcy5wYXJlbnRZICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgY29uc3QgcDEgPSB0aGlzLm1hcFRvU2NyZWVuKHMucGFyZW50WCwgcy5wYXJlbnRZKTtcbiAgICAgICAgY29uc3QgcDIgPSB0aGlzLm1hcFRvU2NyZWVuKHMueCwgcy55KTtcbiAgICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHMuc3Bhd25BbmltKSAqIDAuOTtcbiAgICAgICAgZy5saW5lU3R5bGUoMi40LCBHVUlMRFNbcy5ndWlsZF0uY29sb3JOdW0sIGFscGhhKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocDEueCwgcDEueSk7XG4gICAgICAgIGcubGluZVRvKHAyLngsIHAyLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0PFQgZXh0ZW5kcyB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+KFxuICAgIHNyYzogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIHBvb2w6IFRbXVxuICApOiBUIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdEQgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgcG9vbCkge1xuICAgICAgY29uc3QgZHggPSBwLnggLSBzcmMueDtcbiAgICAgIGNvbnN0IGR5ID0gcC55IC0gc3JjLnk7XG4gICAgICBjb25zdCBkID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgIGJlc3REID0gZDtcbiAgICAgICAgYmVzdCA9IHA7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWlncmF0aW9uQ29ycmlkb3JzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmNvcnJpZG9yR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIEFjdGl2ZSBjb3JyaWRvcnNcbiAgICBmb3IgKGNvbnN0IGNvciBvZiB0aGlzLnNpbS5jb3JyaWRvcnMpIHtcbiAgICAgIGlmIChjb3IucG9pbnRzLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZmFkZSA9IE1hdGgubWluKDEsIGNvci50dGwgLyA0KTtcbiAgICAgIGNvbnN0IHB0cyA9IGNvci5wb2ludHMubWFwKChwKSA9PiB0aGlzLm1hcFRvU2NyZWVuKHAueCwgcC55KSk7XG5cbiAgICAgIC8vIE91dGVyIGJpb2x1bWluZXNjZW50IGhhbG9cbiAgICAgIGcubGluZVN0eWxlKDgsIDB4MjJkM2VlLCAwLjE2ICogZmFkZSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIENvcmUgZ2xvd2luZyBjeWFuIHBhdGhcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHg2N2U4ZjksIDAuODUgKiBmYWRlKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZGlyZWN0aW9uYWwgZmxvdyBwdWxzZXMgYWxvbmcgcGF0aFxuICAgICAgY29uc3QgcHVsc2VUID0gKHRoaXMuc2ltLmVsYXBzZWQgKiAwLjU1KSAlIDE7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDM7IGsrKykge1xuICAgICAgICBjb25zdCB0ID0gKHB1bHNlVCArIGsgLyAzKSAlIDE7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuc2FtcGxlU2NyZWVuUGF0aChwdHMsIHQpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45ICogZmFkZSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDMuMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTGl2ZSBkcmFnIHByZXZpZXcgY29ycmlkb3JcbiAgICBpZiAodGhpcy5pc0RyYWdnaW5nICYmIHRoaXMuZHJhZ1BvaW50cy5sZW5ndGggPj0gMikge1xuICAgICAgY29uc3QgcHRzID0gdGhpcy5kcmFnUG9pbnRzLm1hcCgocCkgPT4gdGhpcy5tYXBUb1NjcmVlbihwLngsIHAueSkpO1xuICAgICAgZy5saW5lU3R5bGUoNiwgMHgzNGQzOTksIDAuMjUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4MzRkMzk5LCAwLjk1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNhbXBsZVNjcmVlblBhdGgocHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSwgdDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBzY2FsZWQgPSB0ICogKHB0cy5sZW5ndGggLSAxKTtcbiAgICBjb25zdCBpZHggPSBNYXRoLm1pbihwdHMubGVuZ3RoIC0gMiwgTWF0aC5mbG9vcihzY2FsZWQpKTtcbiAgICBjb25zdCBsb2NhbFQgPSBzY2FsZWQgLSBpZHg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHB0c1tpZHhdLnggKyAocHRzW2lkeCArIDFdLnggLSBwdHNbaWR4XS54KSAqIGxvY2FsVCxcbiAgICAgIHk6IHB0c1tpZHhdLnkgKyAocHRzW2lkeCArIDFdLnkgLSBwdHNbaWR4XS55KSAqIGxvY2FsVCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU3BlY2llc1Nwcml0ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgYWxpdmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBjb25zdCBtYXBTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHRoaXMubWFwVyAvIDExODAsIHRoaXMubWFwSCAvIDQ0MCksIDAuNjIsIDEuMTUpO1xuXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuc2ltLnNwZWNpZXMpIHtcbiAgICAgIGlmICghbm9kZS5hbGl2ZSkgY29udGludWU7XG4gICAgICBhbGl2ZUlkcy5hZGQobm9kZS5pZCk7XG5cbiAgICAgIGNvbnN0IG1ldGEgPSBHVUlMRFNbbm9kZS5ndWlsZF07XG4gICAgICBsZXQgc3ByaXRlID0gdGhpcy5zcGVjaWVzU3ByaXRlcy5nZXQobm9kZS5pZCk7XG4gICAgICBpZiAoIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBtZXRhLnNwcml0ZUtleSkuc2V0RGVwdGgoNyk7XG4gICAgICAgIHRoaXMuc3BlY2llc1Nwcml0ZXMuc2V0KG5vZGUuaWQsIHNwcml0ZSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubWFwVG9TY3JlZW4obm9kZS54LCBub2RlLnkpO1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZCAqIDMuMSArIG5vZGUucGhhc2VPZmZzZXQpICogKG5vZGUuZ3VpbGQgPT09ICdmbG9yYScgPyAxLjIgOiAyLjYpO1xuICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIGJvYik7XG5cbiAgICAgIC8vIFVuaWZvcm0gc3ByaXRlIHNjYWxlIHNpemVkIHRvIHJvbGUgKEFwZXggZ2lhbnRzIGxhcmdlciwgZ2VuZXJhbGlzdHMgbmltYmxlICYgY29tcGFjdClcbiAgICAgIGNvbnN0IGJhc2VQeCA9XG4gICAgICAgIG5vZGUuZ3VpbGQgPT09ICdhcGV4X2dpYW50J1xuICAgICAgICAgID8gNTJcbiAgICAgICAgICA6IG5vZGUuZ3VpbGQgPT09ICdoZXJiaXZvcmVfc3BlYydcbiAgICAgICAgICA/IDQ0XG4gICAgICAgICAgOiBub2RlLmd1aWxkID09PSAnbWFyaW5lX2ZhdW5hJ1xuICAgICAgICAgID8gNDBcbiAgICAgICAgICA6IG5vZGUuZ3VpbGQgPT09ICdmbG9yYSdcbiAgICAgICAgICA/IDM4XG4gICAgICAgICAgOiAzNDtcblxuICAgICAgY29uc3QgbWF4RGltID0gTWF0aC5tYXgoc3ByaXRlLndpZHRoIHx8IDI1Niwgc3ByaXRlLmhlaWdodCB8fCAyNTYpO1xuICAgICAgY29uc3Qgc2NhbGUgPSAoYmFzZVB4IC8gbWF4RGltKSAqIG1hcFNjYWxlICogKDAuMzUgKyAwLjY1ICogbm9kZS5zcGF3bkFuaW0pO1xuICAgICAgc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIHNwcml0ZS5zZXRGbGlwWChub2RlLnZ4IDwgLTAuMDAyKTtcblxuICAgICAgLy8gSGVhbHRoIC8gc3RyZXNzIHJpbmcgZHJhd24gYmVuZWF0aCBzcHJpdGVcbiAgICAgIGNvbnN0IHJpbmdDb2xvciA9IG5vZGUucGl2b3RlZFRvUm9vdHNcbiAgICAgICAgPyAweDIyZDNlZVxuICAgICAgICA6IG5vZGUuc3RyZXNzZWRcbiAgICAgICAgPyAweGY0M2Y1ZVxuICAgICAgICA6IG1ldGEuY29sb3JOdW07XG4gICAgICB0aGlzLmNvcnJpZG9yR2Z4LmxpbmVTdHlsZSgxLjYsIHJpbmdDb2xvciwgbm9kZS5zdHJlc3NlZCA/IDAuODUgOiAwLjQ1KTtcbiAgICAgIHRoaXMuY29ycmlkb3JHZnguc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSArIDggKiBtYXBTY2FsZSwgKGJhc2VQeCAqIDAuMzQpICogbWFwU2NhbGUpO1xuXG4gICAgICAvLyBTdWJ0bGUgdGludCBvbiBzZXZlcmUgc3RyZXNzXG4gICAgICBpZiAobm9kZS5zdHJlc3NlZCAmJiBub2RlLmhlYWx0aCA8IDUwKSB7XG4gICAgICAgIHNwcml0ZS5zZXRUaW50KDB4ZmY5OWFhKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGlldCBwaXZvdCBiYWRnZSAoXCJST09UU1wiKSBmb3IgYWRhcHRhYmxlIGdlbmVyYWxpc3RzIGR1cmluZyBBY2lkIFJhaW4gLyBBc2ggVmVpbFxuICAgICAgbGV0IGJhZGdlID0gdGhpcy5zcGVjaWVzQmFkZ2VzLmdldChub2RlLmlkKTtcbiAgICAgIGlmIChub2RlLnBpdm90ZWRUb1Jvb3RzKSB7XG4gICAgICAgIGlmICghYmFkZ2UpIHtcbiAgICAgICAgICBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgICAgICAudGV4dChwb3MueCwgcG9zLnkgLSAxOCwgJ1JPT1RTJywge1xuICAgICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICAgICAgICAgIGNvbG9yOiAnIzIyZDNlZScsXG4gICAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTMsMTcsMjMsMC44NSknLFxuICAgICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDMsIHk6IDEgfSxcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgICAgIC5zZXREZXB0aCg5KTtcbiAgICAgICAgICB0aGlzLnNwZWNpZXNCYWRnZXMuc2V0KG5vZGUuaWQsIGJhZGdlKTtcbiAgICAgICAgfVxuICAgICAgICBiYWRnZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkgLSAxNCAqIG1hcFNjYWxlKTtcbiAgICAgICAgYmFkZ2Uuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoYmFkZ2UpIHtcbiAgICAgICAgYmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2xlYW4gdXAgZXh0aW5jdCBzcGVjaWVzIHNwcml0ZXMgJiBiYWRnZXNcbiAgICBmb3IgKGNvbnN0IFtpZCwgc3ByaXRlXSBvZiB0aGlzLnNwZWNpZXNTcHJpdGVzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhbGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc3BlY2llc1Nwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgICAgY29uc3QgYmFkZ2UgPSB0aGlzLnNwZWNpZXNCYWRnZXMuZ2V0KGlkKTtcbiAgICAgICAgaWYgKGJhZGdlKSB7XG4gICAgICAgICAgYmFkZ2UuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuc3BlY2llc0JhZGdlcy5kZWxldGUoaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGF6YXJkcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuaGF6YXJkR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgZW52ID0gdGhpcy5zaW0uZW52O1xuXG4gICAgLy8gMS4gU3VwZXJ2b2xjYW5vIC8gSW1wYWN0IEFzaCBWZWlsIGRhcmtlbmluZyBza3lcbiAgICBpZiAoZW52LmFzaFZlaWxJbnRlbnNpdHkgPiAwLjA1KSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDBiMGMxMiwgZW52LmFzaFZlaWxJbnRlbnNpdHkgKiAwLjQ2KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gMi4gR2xhY2lhdGlvbiBmcm9zdCB0aW50XG4gICAgaWYgKGVudi5nbGFjaWF0aW9uSW50ZW5zaXR5ID4gMC4wNSkge1xuICAgICAgZy5maWxsU3R5bGUoMHgzOGJkZjgsIGVudi5nbGFjaWF0aW9uSW50ZW5zaXR5ICogMC4xMik7XG4gICAgICBnLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIDMuIEdyZWVuaG91c2Ugd2FybWluZyBjcmltc29uLWFtYmVyIGhhemVcbiAgICBpZiAoZW52Lndhcm1pbmdJbnRlbnNpdHkgPiAwLjA1KSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGY5NzMxNiwgZW52Lndhcm1pbmdJbnRlbnNpdHkgKiAwLjEzKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gNC4gRmFsbGluZyBBY2lkIFJhaW4gU3F1YWxsIHN0cmVha3MgT1IgQXNoIFZlaWwgLyBHbGFjaWF0aW9uIHBhcnRpY2xlc1xuICAgIGNvbnN0IHNob3dBY2lkID0gZW52LmFjaWRSYWluSW50ZW5zaXR5ID4gMC4xMjtcbiAgICBjb25zdCBzaG93QXNoID0gZW52LmFzaFZlaWxJbnRlbnNpdHkgPiAwLjEyO1xuICAgIGNvbnN0IHNob3dJY2UgPSBlbnYuZ2xhY2lhdGlvbkludGVuc2l0eSA+IDAuMTI7XG5cbiAgICBpZiAoc2hvd0FjaWQgfHwgc2hvd0FzaCB8fCBzaG93SWNlKSB7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5oYXphcmRQYXJ0aWNsZXMpIHtcbiAgICAgICAgY29uc3Qgc3BlZWRNdWx0ID0gc2hvd0FjaWQgPyAyLjQgOiAwLjc7XG4gICAgICAgIHAueCA9IChwLnggKyBwLnZ4ICogZHQgKiBzcGVlZE11bHQgKyAxKSAlIDE7XG4gICAgICAgIHAueSA9IChwLnkgKyBwLnZ5ICogZHQgKiBzcGVlZE11bHQgKyAxKSAlIDE7XG4gICAgICAgIGNvbnN0IHN4ID0gcC54ICogdztcbiAgICAgICAgY29uc3Qgc3kgPSBwLnkgKiBoO1xuXG4gICAgICAgIGlmIChzaG93QWNpZCkge1xuICAgICAgICAgIGcubGluZVN0eWxlKDEuNCwgMHhhM2U2MzUsIHAuYWxwaGEgKiBlbnYuYWNpZFJhaW5JbnRlbnNpdHkgKiAwLjg1KTtcbiAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGcubW92ZVRvKHN4LCBzeSk7XG4gICAgICAgICAgZy5saW5lVG8oc3ggLSA2LCBzeSArIDE4KTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfSBlbHNlIGlmIChzaG93QXNoKSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHhlMmU4ZjAsIHAuYWxwaGEgKiBlbnYuYXNoVmVpbEludGVuc2l0eSAqIDAuNzUpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIHAuc2l6ZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2hvd0ljZSkge1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4N2RkM2ZjLCBwLmFscGhhICogZW52LmdsYWNpYXRpb25JbnRlbnNpdHkgKiAwLjc1KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoc3gsIHN5LCBwLnNpemUgKiAwLjkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gSy1QZyBBc3Rlcm9pZCBJbXBhY3QgZmxhc2ggKyBleHBhbmRpbmcgc2hvY2t3YXZlIHJpbmdcbiAgICBpZiAoZW52LmltcGFjdEZsYXNoID4gMC4wMikge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZGY0ZmYsIGVudi5pbXBhY3RGbGFzaCAqIDAuNTUpO1xuICAgICAgZy5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICAgIGNvbnN0IHIgPSAoMSAtIGVudi5pbXBhY3RGbGFzaCkgKiBNYXRoLm1heCh3LCBoKSAqIDAuODU7XG4gICAgICBnLmxpbmVTdHlsZSg1LCAweGU4NzlmOSwgZW52LmltcGFjdEZsYXNoICogMC45KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMubWFwWCArIHRoaXMubWFwVyAqIDAuNDUsIHRoaXMubWFwWSArIHRoaXMubWFwSCAqIDAuNDgsIHIpO1xuICAgIH1cblxuICAgIC8vIDYuIEFkYXB0aXZlIFJhZGlhdGlvbiBlbWVyYWxkLWN5YW4gYnVyc3Qgd2F2ZVxuICAgIGlmICh0aGlzLnNpbS5yYWRpYXRpb25GbGFzaCA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IHIgPSAoMSAtIHRoaXMuc2ltLnJhZGlhdGlvbkZsYXNoKSAqIE1hdGgubWF4KHcsIGgpICogMC43NTtcbiAgICAgIGcubGluZVN0eWxlKDQsIDB4MzRkMzk5LCB0aGlzLnNpbS5yYWRpYXRpb25GbGFzaCAqIDAuODUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodyAqIDAuNSwgaCAqIDAuNSwgcik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQmlvbWVDb25maWcsIEJpb21lSWQsIEVyYUNvbmZpZywgRXJhSWQsIEd1aWxkSWQsIEd1aWxkTWV0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEVSQVM6IEVyYUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdvcmRvdmljaWFuJyxcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnT3Jkb3ZpY2lhbiBHbGFjaWF0aW9uJyxcbiAgICBzaG9ydE5hbWU6ICcxLiBPUkRPVklDSUFOJyxcbiAgICBtYTogJzQ0NCBNYScsXG4gICAgc2hvY2tUaXRsZTogJ09SRE9WSUNJQU4gR0xBQ0lBVElPTiAmIFNFQS1MRVZFTCBEUk9QJyxcbiAgICBzaG9ja1N1bW1hcnk6ICdQb2xhciBpY2Ugc2hlZXRzIGxvY2sgdXAgc2hhbGxvdyBzZWFzLiBDb2xkIGZyb250cyBmcmVlemUgZXhwb3NlZCBsb3dsYW5kcyBcdTIwMTQgZ3VpZGUgaGVyZHMgdG8gdGhlIEhpZ2hsYW5kIFJlZnVnZSEnLFxuICAgIGhhemFyZHM6IFsnZ2xhY2lhdGlvbiddLFxuICAgIHNhZmVSZWZ1Z2U6ICdoaWdobGFuZF9yZWZ1Z2UnLFxuICAgIHRhcmdldFRlbXBEZWx0YTogLTE0LFxuICAgIHRhcmdldE8yOiA3MixcbiAgICB0YXJnZXRDYW5vcHk6IDYwLFxuICAgIHRhcmdldFN1bmxpZ2h0OiA4NCxcbiAgICBzaG9ja0R1cmF0aW9uU2VjOiAxMSxcbiAgICBhY2NlbnRDb2xvcjogJyMzOGJkZjgnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZXZvbmlhbicsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ0Rldm9uaWFuIE9jZWFuIEFub3hpYScsXG4gICAgc2hvcnROYW1lOiAnMi4gREVWT05JQU4nLFxuICAgIG1hOiAnMzcyIE1hJyxcbiAgICBzaG9ja1RpdGxlOiAnREVWT05JQU4gT0NFQU4gQU5PWElBIEVWRU5UJyxcbiAgICBzaG9ja1N1bW1hcnk6ICdBbGdhbCBibG9vbXMgc3RyaXAgZGlzc29sdmVkIG94eWdlbiBmcm9tIFNoYWxsb3cgU2VhcywgY2hva2luZyBzcGVjaWFsaXplZCBtYXJpbmUgZmF1bmEgd2hpbGUgdGVycmVzdHJpYWwgZ2VuZXJhbGlzdHMgcGVyc2lzdC4nLFxuICAgIGhhemFyZHM6IFsnb2NlYW5fYW5veGlhJ10sXG4gICAgc2FmZVJlZnVnZTogJ2x1c2hfY2Fub3B5JyxcbiAgICB0YXJnZXRUZW1wRGVsdGE6IC00LFxuICAgIHRhcmdldE8yOiAxOCxcbiAgICB0YXJnZXRDYW5vcHk6IDg1LFxuICAgIHRhcmdldFN1bmxpZ2h0OiA5MixcbiAgICBzaG9ja0R1cmF0aW9uU2VjOiAxMSxcbiAgICBhY2NlbnRDb2xvcjogJyNhNzhiZmEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXJtaWFuJyxcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnUGVybWlhbiBcIkdyZWF0IER5aW5nXCInLFxuICAgIHNob3J0TmFtZTogJzMuIFBFUk1JQU4nLFxuICAgIG1hOiAnMjUyIE1hJyxcbiAgICBzaG9ja1RpdGxlOiAnU0lCRVJJQU4gVFJBUFM6IEFDSUQgUkFJTiBTUVVBTEwgJiBXQVJNSU5HJyxcbiAgICBzaG9ja1N1bW1hcnk6ICdBY2lkIHJhaW4gc3RyaXBzIGNhbm9weSBsZWF2ZXMhIFNwZWNpYWxpemVkIGxlYWYtYnJvd3NlcnMgc3RhcnZlIHVubGVzcyBndWlkZWQgdG8gcmVmdWdlOyBhZGFwdGFibGUgZ2VuZXJhbGlzdHMgcGl2b3QgdG8gcm9vdHMgJiBiYXJrLicsXG4gICAgaGF6YXJkczogWydhY2lkX3JhaW4nLCAnZ3JlZW5ob3VzZV93YXJtaW5nJywgJ29jZWFuX2Fub3hpYSddLFxuICAgIHNhZmVSZWZ1Z2U6ICdoaWdobGFuZF9yZWZ1Z2UnLFxuICAgIHRhcmdldFRlbXBEZWx0YTogKzE1LFxuICAgIHRhcmdldE8yOiAyNixcbiAgICB0YXJnZXRDYW5vcHk6IDE0LFxuICAgIHRhcmdldFN1bmxpZ2h0OiA1NSxcbiAgICBzaG9ja0R1cmF0aW9uU2VjOiAxMyxcbiAgICBhY2NlbnRDb2xvcjogJyNmYjcxODUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0cmlhc3NpYycsXG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ1RyaWFzc2ljIFZvbGNhbmlzbScsXG4gICAgc2hvcnROYW1lOiAnNC4gVFJJQVNTSUMnLFxuICAgIG1hOiAnMjAxIE1hJyxcbiAgICBzaG9ja1RpdGxlOiAnQ0VOVFJBTCBBVExBTlRJQyBWT0xDQU5JQyBHUkVFTkhPVVNFJyxcbiAgICBzaG9ja1N1bW1hcnk6ICdTdXBlcmNvbnRpbmVudCByaWZ0aW5nIHRyaWdnZXJzIHNjb3JjaGluZyBoZWF0d2F2ZXMgYW5kIGFjaWQgc3F1YWxscywgZnJhY3R1cmluZyBhcGV4IGZvb2R3ZWJzIGFjcm9zcyBhcmlkIGludGVyaW9ycy4nLFxuICAgIGhhemFyZHM6IFsnZ3JlZW5ob3VzZV93YXJtaW5nJywgJ2FjaWRfcmFpbiddLFxuICAgIHNhZmVSZWZ1Z2U6ICdoaWdobGFuZF9yZWZ1Z2UnLFxuICAgIHRhcmdldFRlbXBEZWx0YTogKzEyLFxuICAgIHRhcmdldE8yOiA1MixcbiAgICB0YXJnZXRDYW5vcHk6IDMyLFxuICAgIHRhcmdldFN1bmxpZ2h0OiA3NCxcbiAgICBzaG9ja0R1cmF0aW9uU2VjOiAxMSxcbiAgICBhY2NlbnRDb2xvcjogJyNmNTllMGInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrcGcnLFxuICAgIGluZGV4OiA0LFxuICAgIG5hbWU6ICdLLVBnIEFzdGVyb2lkIEltcGFjdCcsXG4gICAgc2hvcnROYW1lOiAnNS4gSy1QRyBJTVBBQ1QnLFxuICAgIG1hOiAnNjYgTWEnLFxuICAgIHNob2NrVGl0bGU6ICdDSElDWFVMVUIgSU1QQUNUICYgU1VQRVJWT0xDQU5PIEFTSCBWRUlMJyxcbiAgICBzaG9ja1N1bW1hcnk6ICdBIGNob2tpbmcgYXNoIHZlaWwgYmxvY2tzIHN1bmxpZ2h0IGZvciBzZWFzb25zLCBwbHVuZ2luZyB0ZW1wZXJhdHVyZXMgYW5kIGZyZWV6aW5nIHVucHJvdGVjdGVkIGdpYW50cy4gU21hbGwgYnVycm93aW5nIGdlbmVyYWxpc3RzIGVuZHVyZSEnLFxuICAgIGhhemFyZHM6IFsnYXN0ZXJvaWRfaW1wYWN0JywgJ2FzaF92ZWlsJywgJ2dsYWNpYXRpb24nXSxcbiAgICBzYWZlUmVmdWdlOiAnaGlnaGxhbmRfcmVmdWdlJyxcbiAgICB0YXJnZXRUZW1wRGVsdGE6IC0xNixcbiAgICB0YXJnZXRPMjogNjQsXG4gICAgdGFyZ2V0Q2Fub3B5OiAxOCxcbiAgICB0YXJnZXRTdW5saWdodDogMTIsXG4gICAgc2hvY2tEdXJhdGlvblNlYzogMTMsXG4gICAgYWNjZW50Q29sb3I6ICcjZTg3OWY5JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFUkFfQllfSUQ6IFJlY29yZDxFcmFJZCwgRXJhQ29uZmlnPiA9IE9iamVjdC5mcm9tRW50cmllcyhcbiAgRVJBUy5tYXAoKGUpID0+IFtlLmlkLCBlXSlcbikgYXMgUmVjb3JkPEVyYUlkLCBFcmFDb25maWc+O1xuXG5leHBvcnQgY29uc3QgQklPTUVTOiBCaW9tZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdzaGFsbG93X3NlYXMnLFxuICAgIG5hbWU6ICdTaGFsbG93IFNlYXMnLFxuICAgIHNob3J0TmFtZTogJ1NIQUxMT1cgU0VBUycsXG4gICAgY29sb3I6IDB4MTYyYjQyLFxuICAgIHN0cm9rZUNvbG9yOiAweDM4YmRmOCxcbiAgICBpc01hcmluZTogdHJ1ZSxcbiAgICBpc1JlZnVnZTogZmFsc2UsXG4gICAgcG9zaXRpb25zQnlFcmE6IHtcbiAgICAgIG9yZG92aWNpYW46IHsgeDogMC4xNiwgeTogMC41Niwgcng6IDAuMTI1LCByeTogMC4yNCB9LFxuICAgICAgZGV2b25pYW46IHsgeDogMC4xNywgeTogMC41Miwgcng6IDAuMTI1LCByeTogMC4yNCB9LFxuICAgICAgcGVybWlhbjogeyB4OiAwLjE1LCB5OiAwLjU4LCByeDogMC4xMiwgcnk6IDAuMjMgfSxcbiAgICAgIHRyaWFzc2ljOiB7IHg6IDAuMTYsIHk6IDAuNTUsIHJ4OiAwLjEyNSwgcnk6IDAuMjMgfSxcbiAgICAgIGtwZzogeyB4OiAwLjE2LCB5OiAwLjU0LCByeDogMC4xMjUsIHJ5OiAwLjI0IH0sXG4gICAgfSxcbiAgICBzaGFwZU9mZnNldHM6IFsxLjAyLCAwLjkxLCAxLjA4LCAwLjk1LCAxLjA0LCAwLjg5LCAxLjA2LCAwLjk2LCAxLjAzLCAwLjkyLCAxLjA1LCAwLjk3XSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbHVzaF9jYW5vcHknLFxuICAgIG5hbWU6ICdMdXNoIENhbm9weScsXG4gICAgc2hvcnROYW1lOiAnTFVTSCBDQU5PUFknLFxuICAgIGNvbG9yOiAweDE0MzMyYSxcbiAgICBzdHJva2VDb2xvcjogMHgzNGQzOTksXG4gICAgaXNNYXJpbmU6IGZhbHNlLFxuICAgIGlzUmVmdWdlOiBmYWxzZSxcbiAgICBwb3NpdGlvbnNCeUVyYToge1xuICAgICAgb3Jkb3ZpY2lhbjogeyB4OiAwLjM5LCB5OiAwLjQ0LCByeDogMC4xMjUsIHJ5OiAwLjIyIH0sXG4gICAgICBkZXZvbmlhbjogeyB4OiAwLjQxLCB5OiAwLjQ2LCByeDogMC4xMywgcnk6IDAuMjIgfSxcbiAgICAgIHBlcm1pYW46IHsgeDogMC40MCwgeTogMC40Mywgcng6IDAuMTI1LCByeTogMC4yMSB9LFxuICAgICAgdHJpYXNzaWM6IHsgeDogMC4zOSwgeTogMC40NSwgcng6IDAuMTI1LCByeTogMC4yMiB9LFxuICAgICAga3BnOiB7IHg6IDAuMzgsIHk6IDAuNDcsIHJ4OiAwLjEzLCByeTogMC4yMiB9LFxuICAgIH0sXG4gICAgc2hhcGVPZmZzZXRzOiBbMC45NiwgMS4wNywgMC45MywgMS4wNCwgMS4wOCwgMC45MiwgMC45OSwgMS4wNiwgMC45MSwgMS4wMywgMC45NywgMS4wNV0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FyaWRfaW50ZXJpb3InLFxuICAgIG5hbWU6ICdBcmlkIEludGVyaW9yJyxcbiAgICBzaG9ydE5hbWU6ICdBUklEIElOVEVSSU9SJyxcbiAgICBjb2xvcjogMHgyZjI0MTksXG4gICAgc3Ryb2tlQ29sb3I6IDB4ZmJiZjI0LFxuICAgIGlzTWFyaW5lOiBmYWxzZSxcbiAgICBpc1JlZnVnZTogZmFsc2UsXG4gICAgcG9zaXRpb25zQnlFcmE6IHtcbiAgICAgIG9yZG92aWNpYW46IHsgeDogMC42MiwgeTogMC42Miwgcng6IDAuMTI1LCByeTogMC4yMSB9LFxuICAgICAgZGV2b25pYW46IHsgeDogMC42MSwgeTogMC42MCwgcng6IDAuMTI1LCByeTogMC4yMSB9LFxuICAgICAgcGVybWlhbjogeyB4OiAwLjYxLCB5OiAwLjYyLCByeDogMC4xMjUsIHJ5OiAwLjIxIH0sXG4gICAgICB0cmlhc3NpYzogeyB4OiAwLjYyLCB5OiAwLjYwLCByeDogMC4xMjUsIHJ5OiAwLjIxIH0sXG4gICAgICBrcGc6IHsgeDogMC42MywgeTogMC42Miwgcng6IDAuMTI1LCByeTogMC4yMSB9LFxuICAgIH0sXG4gICAgc2hhcGVPZmZzZXRzOiBbMS4wNSwgMC45NCwgMS4wMiwgMS4wOSwgMC45MiwgMC45OCwgMS4wNiwgMC45MywgMS4wNCwgMC45NSwgMS4wMSwgMC45Nl0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hpZ2hsYW5kX3JlZnVnZScsXG4gICAgbmFtZTogJ0hpZ2hsYW5kIFJlZnVnZScsXG4gICAgc2hvcnROYW1lOiAnSElHSExBTkQgUkVGVUdFJyxcbiAgICBjb2xvcjogMHgxYjJjMzYsXG4gICAgc3Ryb2tlQ29sb3I6IDB4MjJkM2VlLFxuICAgIGlzTWFyaW5lOiBmYWxzZSxcbiAgICBpc1JlZnVnZTogdHJ1ZSxcbiAgICBwb3NpdGlvbnNCeUVyYToge1xuICAgICAgb3Jkb3ZpY2lhbjogeyB4OiAwLjg0LCB5OiAwLjQ0LCByeDogMC4xMiwgcnk6IDAuMjEgfSxcbiAgICAgIGRldm9uaWFuOiB7IHg6IDAuODMsIHk6IDAuNDUsIHJ4OiAwLjEyLCByeTogMC4yMSB9LFxuICAgICAgcGVybWlhbjogeyB4OiAwLjg0LCB5OiAwLjQzLCByeDogMC4xMiwgcnk6IDAuMjEgfSxcbiAgICAgIHRyaWFzc2ljOiB7IHg6IDAuODQsIHk6IDAuNDUsIHJ4OiAwLjEyLCByeTogMC4yMSB9LFxuICAgICAga3BnOiB7IHg6IDAuODQsIHk6IDAuNDQsIHJ4OiAwLjEyLCByeTogMC4yMSB9LFxuICAgIH0sXG4gICAgc2hhcGVPZmZzZXRzOiBbMC45OCwgMS4wNCwgMC45NSwgMS4wNiwgMC45MywgMS4wNSwgMC45NywgMS4wMywgMC45NCwgMS4wNywgMC45NiwgMS4wMl0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQklPTUVfQllfSUQ6IFJlY29yZDxCaW9tZUlkLCBCaW9tZUNvbmZpZz4gPSBPYmplY3QuZnJvbUVudHJpZXMoXG4gIEJJT01FUy5tYXAoKGIpID0+IFtiLmlkLCBiXSlcbikgYXMgUmVjb3JkPEJpb21lSWQsIEJpb21lQ29uZmlnPjtcblxuZXhwb3J0IGNvbnN0IEdVSUxEUzogUmVjb3JkPEd1aWxkSWQsIEd1aWxkTWV0YT4gPSB7XG4gIGZsb3JhOiB7XG4gICAgaWQ6ICdmbG9yYScsXG4gICAgbmFtZTogJ1ByaW1hcnkgRmxvcmEnLFxuICAgIHNob3J0TmFtZTogJ0Zsb3JhJyxcbiAgICBzcHJpdGVLZXk6ICdmbG9yYV9wcm9kdWNlcicsXG4gICAgY29sb3JIZXg6ICcjMzRkMzk5JyxcbiAgICBjb2xvck51bTogMHgzNGQzOTksXG4gICAgc3BlY2lhbGl6YXRpb246IDAuMzUsXG4gICAgZGVmYXVsdERpZXQ6ICdwaG90b3N5bnRoZXNpcycsXG4gICAgdGhlcm1hbFRvbGVyYW5jZTogMTQsXG4gICAgdHJhaXRTdW1tYXJ5OiAnQ2Fub3B5IGxlYXZlcyArIGRlZXAgcmVzaWxpZW50IHJvb3RzJyxcbiAgfSxcbiAgZ2VuZXJhbGlzdDoge1xuICAgIGlkOiAnZ2VuZXJhbGlzdCcsXG4gICAgbmFtZTogJ0FkYXB0YWJsZSBHZW5lcmFsaXN0cycsXG4gICAgc2hvcnROYW1lOiAnR2VuZXJhbGlzdHMnLFxuICAgIHNwcml0ZUtleTogJ2dlbmVyYWxpc3QnLFxuICAgIGNvbG9ySGV4OiAnIzIyZDNlZScsXG4gICAgY29sb3JOdW06IDB4MjJkM2VlLFxuICAgIHNwZWNpYWxpemF0aW9uOiAwLjE4LFxuICAgIGRlZmF1bHREaWV0OiAnb21uaXZvcmUnLFxuICAgIHRoZXJtYWxUb2xlcmFuY2U6IDE4LFxuICAgIHRyYWl0U3VtbWFyeTogJ0Jyb2FkIHRvbGVyYW5jZSBcdTIwMjIgUGl2b3RzIHRvIHJvb3RzL2JhcmsnLFxuICB9LFxuICBoZXJiaXZvcmVfc3BlYzoge1xuICAgIGlkOiAnaGVyYml2b3JlX3NwZWMnLFxuICAgIG5hbWU6ICdDYW5vcHkgSGVyYml2b3JlcycsXG4gICAgc2hvcnROYW1lOiAnSGVyYml2b3JlcycsXG4gICAgc3ByaXRlS2V5OiAnaGVyYml2b3JlX3NwZWMnLFxuICAgIGNvbG9ySGV4OiAnI2ZiYmYyNCcsXG4gICAgY29sb3JOdW06IDB4ZmJiZjI0LFxuICAgIHNwZWNpYWxpemF0aW9uOiAwLjc4LFxuICAgIGRlZmF1bHREaWV0OiAnbGVhdmVzJyxcbiAgICB0aGVybWFsVG9sZXJhbmNlOiA4LFxuICAgIHRyYWl0U3VtbWFyeTogJ0xlYWYgc3BlY2lhbGlzdCBcdTIwMjIgVnVsbmVyYWJsZSB0byBhY2lkIHJhaW4nLFxuICB9LFxuICBtYXJpbmVfZmF1bmE6IHtcbiAgICBpZDogJ21hcmluZV9mYXVuYScsXG4gICAgbmFtZTogJ01hcmluZSBTcGVjaWFsaXN0cycsXG4gICAgc2hvcnROYW1lOiAnTWFyaW5lJyxcbiAgICBzcHJpdGVLZXk6ICdtYXJpbmVfZmF1bmEnLFxuICAgIGNvbG9ySGV4OiAnI2E3OGJmYScsXG4gICAgY29sb3JOdW06IDB4YTc4YmZhLFxuICAgIHNwZWNpYWxpemF0aW9uOiAwLjgyLFxuICAgIGRlZmF1bHREaWV0OiAnbWFyaW5lJyxcbiAgICB0aGVybWFsVG9sZXJhbmNlOiA3LFxuICAgIHRyYWl0U3VtbWFyeTogJ09cdTIwODIgZGVwZW5kZW50IFx1MjAyMiBDaG9rZXMgaW4gYW5veGlhJyxcbiAgfSxcbiAgYXBleF9naWFudDoge1xuICAgIGlkOiAnYXBleF9naWFudCcsXG4gICAgbmFtZTogJ0FwZXggR2lhbnRzJyxcbiAgICBzaG9ydE5hbWU6ICdBcGV4IEdpYW50cycsXG4gICAgc3ByaXRlS2V5OiAnYXBleF9naWFudCcsXG4gICAgY29sb3JIZXg6ICcjZmI3MTg1JyxcbiAgICBjb2xvck51bTogMHhmYjcxODUsXG4gICAgc3BlY2lhbGl6YXRpb246IDAuOTQsXG4gICAgZGVmYXVsdERpZXQ6ICdjYXJuaXZvcmUnLFxuICAgIHRoZXJtYWxUb2xlcmFuY2U6IDYsXG4gICAgdHJhaXRTdW1tYXJ5OiAnSHlwZXItc3BlY2lhbGl6ZWQgXHUyMDIyIENvbGxhcHNlcyBmaXJzdCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR1VJTERfT1JERVI6IEd1aWxkSWRbXSA9IFtcbiAgJ2dlbmVyYWxpc3QnLFxuICAnYXBleF9naWFudCcsXG4gICdoZXJiaXZvcmVfc3BlYycsXG4gICdtYXJpbmVfZmF1bmEnLFxuICAnZmxvcmEnLFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzdHJhdGFfc3Vydml2YWxfbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3N0cmF0YS5tcDMnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgY29ycmlkb3I6ICdhc3NldHMvYXVkaW8vc2Z4X2NvcnJpZG9yLndhdicsXG4gICAgICAgIHNob2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaG9jay53YXYnLFxuICAgICAgICByYWRpYXRpb246ICdhc3NldHMvYXVkaW8vc2Z4X3JhZGlhdGlvbi53YXYnLFxuICAgICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicsXG4gICAgICAgIGVyYV9jbGVhcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJhX2NsZWFyLndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIGRlY29kZSBmYWlsdXJlcyBzaG91bGQgbmV2ZXIgYmxvY2sgZ2FtZXBsYXlcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoXG4gICAga2V5OiAnY2xpY2snIHwgJ2NvcnJpZG9yJyB8ICdzaG9jaycgfCAncmFkaWF0aW9uJyB8ICd3YXJuaW5nJyB8ICdlcmFfY2xlYXInLFxuICAgIHZvbHVtZSA9IDFcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHZvbHVtZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBCSU9NRVMsIEJJT01FX0JZX0lELCBFUkFTLCBFUkFfQllfSUQsIEdVSUxEUyB9IGZyb20gJy4uL2RhdGEvZXJhcyc7XG5pbXBvcnQge1xuICBCaW9tZUlkLFxuICBFbnZpcm9ubWVudFN0YXRlLFxuICBFcmFDb25maWcsXG4gIEVyYUlkLFxuICBFcmFSZXBvcnRFbnRyeSxcbiAgR3VpbGRJZCxcbiAgTWlncmF0aW9uQ29ycmlkb3IsXG4gIFNpbVBoYXNlLFxuICBTcGVjaWVzTm9kZSxcbiAgV2F2ZVNhbXBsZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEJpb21lUnVudGltZVN0YXRlIHtcbiAgaWQ6IEJpb21lSWQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByeDogbnVtYmVyO1xuICByeTogbnVtYmVyO1xuICBoYXphcmRMZXZlbDogbnVtYmVyOyAvLyAwLi4xXG59XG5cbmV4cG9ydCBjbGFzcyBTaW11bGF0aW9uRW5naW5lIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHVibGljIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBzaW1TcGVlZCA9IDE7XG4gIHB1YmxpYyBlbGFwc2VkID0gMDtcblxuICBwdWJsaWMgY3VycmVudEVyYUluZGV4ID0gMDtcbiAgcHVibGljIGNvbXBsZXRlZEVyYXMgPSBuZXcgU2V0PEVyYUlkPigpO1xuICBwdWJsaWMgcGhhc2U6IFNpbVBoYXNlID0gJ3N0YWJsZSc7XG4gIHB1YmxpYyBwaGFzZVRpbWVyID0gMDtcblxuICBwdWJsaWMgYmlvbWVzOiBSZWNvcmQ8QmlvbWVJZCwgQmlvbWVSdW50aW1lU3RhdGU+O1xuICBwdWJsaWMgc3BlY2llczogU3BlY2llc05vZGVbXSA9IFtdO1xuICBwdWJsaWMgY29ycmlkb3JzOiBNaWdyYXRpb25Db3JyaWRvcltdID0gW107XG4gIHB1YmxpYyB3YXZlSGlzdG9yeTogV2F2ZVNhbXBsZVtdID0gW107XG4gIHB1YmxpYyBlcmFSZXBvcnRzOiBFcmFSZXBvcnRFbnRyeVtdID0gW107XG5cbiAgcHVibGljIGVudjogRW52aXJvbm1lbnRTdGF0ZSA9IHtcbiAgICB0ZW1wQzogMTgsXG4gICAgb2NlYW5PMjogOTIsXG4gICAgY2Fub3B5TGVhdmVzOiA5NSxcbiAgICByb290c0Jhcms6IDk2LFxuICAgIHN1bmxpZ2h0OiAxMDAsXG4gICAgYWNpZFJhaW5JbnRlbnNpdHk6IDAsXG4gICAgYXNoVmVpbEludGVuc2l0eTogMCxcbiAgICBnbGFjaWF0aW9uSW50ZW5zaXR5OiAwLFxuICAgIGFub3hpYUludGVuc2l0eTogMCxcbiAgICB3YXJtaW5nSW50ZW5zaXR5OiAwLFxuICAgIGltcGFjdEZsYXNoOiAwLFxuICB9O1xuXG4gIHB1YmxpYyBiaW9kaXZlcnNpdHkgPSA4NjtcbiAgcHVibGljIHN1cnZpdmFsUmF0ZSA9IDEwMDtcbiAgcHVibGljIHBlYWtMaW5lYWdlc0luRXJhID0gMjQ7XG4gIHB1YmxpYyByYWRpYXRpb25SZWFkeSA9IGZhbHNlO1xuICBwdWJsaWMgcmFkaWF0aW9uVHJpZ2dlcmVkSW5FcmEgPSBmYWxzZTtcbiAgcHVibGljIHJhZGlhdGlvbkZsYXNoID0gMDtcbiAgcHVibGljIHRvdGFsU2NvcmUgPSAwO1xuICBwdWJsaWMgdG90YWxHZW5lcmFsaXN0U3Vydml2YWxzID0gMDtcbiAgcHVibGljIHRvdGFsU3BlY2lhbGlzdFN1cnZpdmFscyA9IDA7XG4gIHB1YmxpYyB0b3RhbEdlbmVyYWxpc3RTdGFydCA9IDA7XG4gIHB1YmxpYyB0b3RhbFNwZWNpYWxpc3RTdGFydCA9IDA7XG5cbiAgcHJpdmF0ZSBuZXh0Tm9kZUlkID0gMTtcbiAgcHJpdmF0ZSBuZXh0Q29ycmlkb3JJZCA9IDE7XG4gIHByaXZhdGUgc2FtcGxlQWNjdW0gPSAwO1xuICBwcml2YXRlIHJuZ1NlZWQgPSAxMzM3O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5iaW9tZXMgPSB0aGlzLmluaXRCaW9tZVN0YXRlcygnb3Jkb3ZpY2lhbicpO1xuICAgIHRoaXMucmVzZXRFY29zeXN0ZW0oKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIHRoaXMucm5nU2VlZCA9ICh0aGlzLnJuZ1NlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHRoaXMucm5nU2VlZCAvIDQyOTQ5NjcyOTY7XG4gIH1cblxuICBwcml2YXRlIGluaXRCaW9tZVN0YXRlcyhlcmFJZDogRXJhSWQpOiBSZWNvcmQ8QmlvbWVJZCwgQmlvbWVSdW50aW1lU3RhdGU+IHtcbiAgICBjb25zdCBvdXQgPSB7fSBhcyBSZWNvcmQ8QmlvbWVJZCwgQmlvbWVSdW50aW1lU3RhdGU+O1xuICAgIGZvciAoY29uc3QgYiBvZiBCSU9NRVMpIHtcbiAgICAgIGNvbnN0IHAgPSBiLnBvc2l0aW9uc0J5RXJhW2VyYUlkXTtcbiAgICAgIG91dFtiLmlkXSA9IHsgaWQ6IGIuaWQsIHg6IHAueCwgeTogcC55LCByeDogcC5yeCwgcnk6IHAucnksIGhhemFyZExldmVsOiAwIH07XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0IGN1cnJlbnRFcmEoKTogRXJhQ29uZmlnIHtcbiAgICByZXR1cm4gRVJBU1t0aGlzLmN1cnJlbnRFcmFJbmRleF07XG4gIH1cblxuICBwdWJsaWMgcmVzZXRFY29zeXN0ZW0oKTogdm9pZCB7XG4gICAgdGhpcy5ybmdTZWVkID0gNDIwNztcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuY3VycmVudEVyYUluZGV4ID0gMDtcbiAgICB0aGlzLmNvbXBsZXRlZEVyYXMuY2xlYXIoKTtcbiAgICB0aGlzLnBoYXNlID0gJ3N0YWJsZSc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltU3BlZWQgPSAxO1xuICAgIHRoaXMuc3BlY2llcyA9IFtdO1xuICAgIHRoaXMuY29ycmlkb3JzID0gW107XG4gICAgdGhpcy53YXZlSGlzdG9yeSA9IFtdO1xuICAgIHRoaXMuZXJhUmVwb3J0cyA9IFtdO1xuICAgIHRoaXMucmFkaWF0aW9uUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLnJhZGlhdGlvblRyaWdnZXJlZEluRXJhID0gZmFsc2U7XG4gICAgdGhpcy5yYWRpYXRpb25GbGFzaCA9IDA7XG4gICAgdGhpcy50b3RhbFNjb3JlID0gMDtcbiAgICB0aGlzLnRvdGFsR2VuZXJhbGlzdFN1cnZpdmFscyA9IDA7XG4gICAgdGhpcy50b3RhbFNwZWNpYWxpc3RTdXJ2aXZhbHMgPSAwO1xuICAgIHRoaXMudG90YWxHZW5lcmFsaXN0U3RhcnQgPSAwO1xuICAgIHRoaXMudG90YWxTcGVjaWFsaXN0U3RhcnQgPSAwO1xuICAgIHRoaXMuc2FtcGxlQWNjdW0gPSAwO1xuXG4gICAgdGhpcy5iaW9tZXMgPSB0aGlzLmluaXRCaW9tZVN0YXRlcygnb3Jkb3ZpY2lhbicpO1xuICAgIHRoaXMucmVzZXRFbnZpcm9ubWVudCgpO1xuXG4gICAgLy8gU2VlZCBkaXZlcnNlIHByZWhpc3RvcmljIGVjb3N5c3RlbVxuICAgIHRoaXMuc2VlZEluaXRpYWxFY29zeXN0ZW0oKTtcbiAgICB0aGlzLnBlYWtMaW5lYWdlc0luRXJhID0gdGhpcy5nZXRBbGl2ZVNwZWNpZXMoKS5sZW5ndGg7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG5cbiAgICAvLyBQcmUtcG9wdWxhdGUgMTQgZ2VudGxlIGJhc2VsaW5lIHdhdmUgc2FtcGxlcyBzbyB0aGUgY2hhcnQgbG9va3MgcmljaCBpbW1lZGlhdGVseVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgdGhpcy5wdXNoV2F2ZVNhbXBsZSh1bmRlZmluZWQsIHVuZGVmaW5lZCwgKGkgLSAxNCkgKiAwLjUpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRFbnZpcm9ubWVudCgpOiB2b2lkIHtcbiAgICB0aGlzLmVudiA9IHtcbiAgICAgIHRlbXBDOiAxOCxcbiAgICAgIG9jZWFuTzI6IDkyLFxuICAgICAgY2Fub3B5TGVhdmVzOiA5NSxcbiAgICAgIHJvb3RzQmFyazogOTYsXG4gICAgICBzdW5saWdodDogMTAwLFxuICAgICAgYWNpZFJhaW5JbnRlbnNpdHk6IDAsXG4gICAgICBhc2hWZWlsSW50ZW5zaXR5OiAwLFxuICAgICAgZ2xhY2lhdGlvbkludGVuc2l0eTogMCxcbiAgICAgIGFub3hpYUludGVuc2l0eTogMCxcbiAgICAgIHdhcm1pbmdJbnRlbnNpdHk6IDAsXG4gICAgICBpbXBhY3RGbGFzaDogMCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkSW5pdGlhbEVjb3N5c3RlbSgpOiB2b2lkIHtcbiAgICAvLyBQcmltYXJ5IGZsb3JhIGluIGx1c2ggY2Fub3B5ICYgaGlnaGxhbmQgcmVmdWdlICYgc3BhcnNlIGFyaWRcbiAgICB0aGlzLnNwYXduU3BlY2llcygnZmxvcmEnLCAnbHVzaF9jYW5vcHknLCA0KTtcbiAgICB0aGlzLnNwYXduU3BlY2llcygnZmxvcmEnLCAnaGlnaGxhbmRfcmVmdWdlJywgMik7XG4gICAgdGhpcy5zcGF3blNwZWNpZXMoJ2Zsb3JhJywgJ2FyaWRfaW50ZXJpb3InLCAxKTtcblxuICAgIC8vIE1hcmluZSBmYXVuYSBpbiBzaGFsbG93IHNlYXNcbiAgICB0aGlzLnNwYXduU3BlY2llcygnbWFyaW5lX2ZhdW5hJywgJ3NoYWxsb3dfc2VhcycsIDUpO1xuXG4gICAgLy8gU3BlY2lhbGl6ZWQgY2Fub3B5IGhlcmJpdm9yZXMgaW4gbHVzaCBjYW5vcHkgJiBhcmlkIGludGVyaW9yXG4gICAgdGhpcy5zcGF3blNwZWNpZXMoJ2hlcmJpdm9yZV9zcGVjJywgJ2x1c2hfY2Fub3B5JywgNCk7XG4gICAgdGhpcy5zcGF3blNwZWNpZXMoJ2hlcmJpdm9yZV9zcGVjJywgJ2FyaWRfaW50ZXJpb3InLCAyKTtcblxuICAgIC8vIEFkYXB0YWJsZSBnZW5lcmFsaXN0cyBzcHJlYWQgYWNyb3NzIGxhbmRtYXNzZXNcbiAgICB0aGlzLnNwYXduU3BlY2llcygnZ2VuZXJhbGlzdCcsICdsdXNoX2Nhbm9weScsIDIpO1xuICAgIHRoaXMuc3Bhd25TcGVjaWVzKCdnZW5lcmFsaXN0JywgJ2FyaWRfaW50ZXJpb3InLCAyKTtcbiAgICB0aGlzLnNwYXduU3BlY2llcygnZ2VuZXJhbGlzdCcsICdoaWdobGFuZF9yZWZ1Z2UnLCAyKTtcblxuICAgIC8vIEh5cGVyLXNwZWNpYWxpemVkIGFwZXggZ2lhbnRzIGluIGx1c2ggY2Fub3B5ICYgYXJpZCBpbnRlcmlvclxuICAgIHRoaXMuc3Bhd25TcGVjaWVzKCdhcGV4X2dpYW50JywgJ2x1c2hfY2Fub3B5JywgMik7XG4gICAgdGhpcy5zcGF3blNwZWNpZXMoJ2FwZXhfZ2lhbnQnLCAnYXJpZF9pbnRlcmlvcicsIDIpO1xuICB9XG5cbiAgcHVibGljIHNwYXduU3BlY2llcyhcbiAgICBndWlsZDogR3VpbGRJZCxcbiAgICBiaW9tZUlkOiBCaW9tZUlkLFxuICAgIGNvdW50ID0gMSxcbiAgICBwYXJlbnRQb3M/OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1cbiAgKTogU3BlY2llc05vZGVbXSB7XG4gICAgY29uc3QgbWV0YSA9IEdVSUxEU1tndWlsZF07XG4gICAgY29uc3QgYiA9IHRoaXMuYmlvbWVzW2Jpb21lSWRdO1xuICAgIGNvbnN0IGNyZWF0ZWQ6IFNwZWNpZXNOb2RlW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGRpc3QgPSAwLjE4ICsgdGhpcy5yYW5kKCkgKiAwLjU4O1xuICAgICAgY29uc3QgeCA9IGIueCArIE1hdGguY29zKGFuZ2xlKSAqIGIucnggKiBkaXN0O1xuICAgICAgY29uc3QgeSA9IGIueSArIE1hdGguc2luKGFuZ2xlKSAqIGIucnkgKiBkaXN0O1xuICAgICAgY29uc3Qgbm9kZTogU3BlY2llc05vZGUgPSB7XG4gICAgICAgIGlkOiB0aGlzLm5leHROb2RlSWQrKyxcbiAgICAgICAgZ3VpbGQsXG4gICAgICAgIGJpb21lOiBiaW9tZUlkLFxuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogKHRoaXMucmFuZCgpIC0gMC41KSAqIDAuMDE1LFxuICAgICAgICB2eTogKHRoaXMucmFuZCgpIC0gMC41KSAqIDAuMDE1LFxuICAgICAgICBwb3B1bGF0aW9uOiA4MiArIHRoaXMucmFuZCgpICogMTgsXG4gICAgICAgIG1heFBvcHVsYXRpb246IDEwMCxcbiAgICAgICAgaGVhbHRoOiA5NSArIHRoaXMucmFuZCgpICogNSxcbiAgICAgICAgc3BlY2lhbGl6YXRpb246IE1hdGgubWluKDEsIE1hdGgubWF4KDAuMDgsIG1ldGEuc3BlY2lhbGl6YXRpb24gKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMC4xKSksXG4gICAgICAgIGRpZXQ6IG1ldGEuZGVmYXVsdERpZXQsXG4gICAgICAgIHBpdm90ZWRUb1Jvb3RzOiBmYWxzZSxcbiAgICAgICAgc3RyZXNzZWQ6IGZhbHNlLFxuICAgICAgICBzdHJlc3NSZWFzb246ICcnLFxuICAgICAgICBtaWdyYXRpbmdDb3JyaWRvcklkOiBudWxsLFxuICAgICAgICBtaWdyYXRpb25Qcm9ncmVzczogMCxcbiAgICAgICAgYWxpdmU6IHRydWUsXG4gICAgICAgIHNwYXduQW5pbTogcGFyZW50UG9zID8gMCA6IDEsXG4gICAgICAgIHBhcmVudFg6IHBhcmVudFBvcz8ueCxcbiAgICAgICAgcGFyZW50WTogcGFyZW50UG9zPy55LFxuICAgICAgICBwaGFzZU9mZnNldDogdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH07XG4gICAgICB0aGlzLnNwZWNpZXMucHVzaChub2RlKTtcbiAgICAgIGNyZWF0ZWQucHVzaChub2RlKTtcbiAgICB9XG4gICAgcmV0dXJuIGNyZWF0ZWQ7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVtaXQoJ3NjcmVlbi1jaGFuZ2VkJywgdGhpcy5zY3JlZW4pO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEVyYShlcmFJZDogRXJhSWQpOiB2b2lkIHtcbiAgICBjb25zdCBlcmEgPSBFUkFfQllfSURbZXJhSWRdO1xuICAgIGlmICghZXJhKSByZXR1cm47XG4gICAgdGhpcy5jdXJyZW50RXJhSW5kZXggPSBlcmEuaW5kZXg7XG4gICAgdGhpcy5waGFzZSA9ICdzdGFibGUnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5yYWRpYXRpb25SZWFkeSA9IGZhbHNlO1xuICAgIHRoaXMucmFkaWF0aW9uVHJpZ2dlcmVkSW5FcmEgPSBmYWxzZTtcblxuICAgIC8vIEVuc3VyZSBlY29zeXN0ZW0gaGFzIGVub3VnaCBiYXNlbGluZSBiaW9kaXZlcnNpdHkgd2hlbiBqdW1waW5nIGVyYXMgdG8gY29tcGFyZVxuICAgIGlmICh0aGlzLmdldEFsaXZlU3BlY2llcygpLmxlbmd0aCA8IDEwKSB7XG4gICAgICB0aGlzLnNwYXduU3BlY2llcygnZmxvcmEnLCAnbHVzaF9jYW5vcHknLCAyKTtcbiAgICAgIHRoaXMuc3Bhd25TcGVjaWVzKCdnZW5lcmFsaXN0JywgJ2FyaWRfaW50ZXJpb3InLCAyKTtcbiAgICAgIHRoaXMuc3Bhd25TcGVjaWVzKCdoZXJiaXZvcmVfc3BlYycsICdsdXNoX2Nhbm9weScsIDIpO1xuICAgICAgdGhpcy5zcGF3blNwZWNpZXMoJ21hcmluZV9mYXVuYScsICdzaGFsbG93X3NlYXMnLCAyKTtcbiAgICAgIHRoaXMuc3Bhd25TcGVjaWVzKCdhcGV4X2dpYW50JywgJ2x1c2hfY2Fub3B5JywgMSk7XG4gICAgfVxuXG4gICAgdGhpcy5wZWFrTGluZWFnZXNJbkVyYSA9IE1hdGgubWF4KDEsIHRoaXMuZ2V0QWxpdmVTcGVjaWVzKCkubGVuZ3RoKTtcbiAgICB0aGlzLnB1c2hXYXZlU2FtcGxlKCdlcmEnLCBlcmEuc2hvcnROYW1lKTtcbiAgICB0aGlzLmVtaXQoJ2VyYS1jaGFuZ2VkJywgZXJhKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2hvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzaG9jaycpIHJldHVybjtcblxuICAgIC8vIElmIHdlIGFyZSBpbiByZWNvdmVyeSBhbmQgYWxyZWFkeSBmaW5pc2hlZCBzaG9jaywgYWR2YW5jZSB0byB0aGUgbmV4dCBlcmEhXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdyZWNvdmVyeScpIHtcbiAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dEVyYSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGVyYSA9IHRoaXMuY3VycmVudEVyYTtcbiAgICB0aGlzLnBoYXNlID0gJ3Nob2NrJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuICAgIHRoaXMucmFkaWF0aW9uUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLnBlYWtMaW5lYWdlc0luRXJhID0gTWF0aC5tYXgoMSwgdGhpcy5nZXRBbGl2ZVNwZWNpZXMoKS5sZW5ndGgpO1xuXG4gICAgLy8gUmVjb3JkIHN0YXJ0aW5nIGNvdW50cyBmb3IgZ2VuZXJhbGlzdCB2cyBzcGVjaWFsaXN0IGNvbXBhcmlzb25cbiAgICBjb25zdCBhbGl2ZSA9IHRoaXMuZ2V0QWxpdmVTcGVjaWVzKCk7XG4gICAgdGhpcy50b3RhbEdlbmVyYWxpc3RTdGFydCArPSBhbGl2ZS5maWx0ZXIoKHMpID0+IHMuZ3VpbGQgPT09ICdnZW5lcmFsaXN0JykubGVuZ3RoO1xuICAgIHRoaXMudG90YWxTcGVjaWFsaXN0U3RhcnQgKz0gYWxpdmUuZmlsdGVyKFxuICAgICAgKHMpID0+IHMuZ3VpbGQgPT09ICdhcGV4X2dpYW50JyB8fCBzLmd1aWxkID09PSAnaGVyYml2b3JlX3NwZWMnIHx8IHMuZ3VpbGQgPT09ICdtYXJpbmVfZmF1bmEnXG4gICAgKS5sZW5ndGg7XG5cbiAgICBpZiAoZXJhLmhhemFyZHMuaW5jbHVkZXMoJ2FzdGVyb2lkX2ltcGFjdCcpKSB7XG4gICAgICB0aGlzLmVudi5pbXBhY3RGbGFzaCA9IDEuMDtcbiAgICB9XG5cbiAgICB0aGlzLnB1c2hXYXZlU2FtcGxlKCdzaG9jaycsIGVyYS5zaG9ydE5hbWUpO1xuICAgIHRoaXMuZW1pdCgnc2hvY2stc3RhcnRlZCcsIGVyYSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVRvTmV4dEVyYSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlY29yZEVyYVJlcG9ydCgpO1xuICAgIHRoaXMuY29tcGxldGVkRXJhcy5hZGQodGhpcy5jdXJyZW50RXJhLmlkKTtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRFcmFJbmRleCA+PSBFUkFTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW1pdCgnc2NyZWVuLWNoYW5nZWQnLCAnZ2FtZW92ZXInKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuY3VycmVudEVyYUluZGV4ICs9IDE7XG4gICAgdGhpcy5waGFzZSA9ICdzdGFibGUnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5yYWRpYXRpb25SZWFkeSA9IGZhbHNlO1xuICAgIHRoaXMucmFkaWF0aW9uVHJpZ2dlcmVkSW5FcmEgPSBmYWxzZTtcbiAgICB0aGlzLnBlYWtMaW5lYWdlc0luRXJhID0gTWF0aC5tYXgoMSwgdGhpcy5nZXRBbGl2ZVNwZWNpZXMoKS5sZW5ndGgpO1xuICAgIHRoaXMucHVzaFdhdmVTYW1wbGUoJ2VyYScsIHRoaXMuY3VycmVudEVyYS5zaG9ydE5hbWUpO1xuICAgIHRoaXMuZW1pdCgnZXJhLWNoYW5nZWQnLCB0aGlzLmN1cnJlbnRFcmEpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRFcmFSZXBvcnQoKTogdm9pZCB7XG4gICAgY29uc3QgZXJhID0gdGhpcy5jdXJyZW50RXJhO1xuICAgIGlmICh0aGlzLmVyYVJlcG9ydHMuc29tZSgocikgPT4gci5lcmFJZCA9PT0gZXJhLmlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IGFsaXZlID0gdGhpcy5nZXRBbGl2ZVNwZWNpZXMoKTtcbiAgICBjb25zdCBnZW5BbGl2ZSA9IGFsaXZlLmZpbHRlcigocykgPT4gcy5ndWlsZCA9PT0gJ2dlbmVyYWxpc3QnKS5sZW5ndGg7XG4gICAgY29uc3Qgc3BlY0FsaXZlID0gYWxpdmUuZmlsdGVyKFxuICAgICAgKHMpID0+IHMuZ3VpbGQgPT09ICdhcGV4X2dpYW50JyB8fCBzLmd1aWxkID09PSAnaGVyYml2b3JlX3NwZWMnIHx8IHMuZ3VpbGQgPT09ICdtYXJpbmVfZmF1bmEnXG4gICAgKS5sZW5ndGg7XG4gICAgdGhpcy50b3RhbEdlbmVyYWxpc3RTdXJ2aXZhbHMgKz0gZ2VuQWxpdmU7XG4gICAgdGhpcy50b3RhbFNwZWNpYWxpc3RTdXJ2aXZhbHMgKz0gc3BlY0FsaXZlO1xuXG4gICAgdGhpcy5lcmFSZXBvcnRzLnB1c2goe1xuICAgICAgZXJhSWQ6IGVyYS5pZCxcbiAgICAgIGVyYU5hbWU6IGVyYS5uYW1lLFxuICAgICAgbWE6IGVyYS5tYSxcbiAgICAgIHN1cnZpdmFsUmF0ZTogTWF0aC5yb3VuZCh0aGlzLnN1cnZpdmFsUmF0ZSksXG4gICAgICBnZW5lcmFsaXN0U3Vydml2ZWQ6IGdlbkFsaXZlLFxuICAgICAgc3BlY2lhbGlzdFN1cnZpdmVkOiBzcGVjQWxpdmUsXG4gICAgICByYWRpYXRlZENvdW50OiB0aGlzLnJhZGlhdGlvblRyaWdnZXJlZEluRXJhID8gMSA6IDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckFkYXB0aXZlUmFkaWF0aW9uKCk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5yYWRpYXRpb25SZWFkeSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGFsaXZlR2VuZXJhbGlzdHMgPSB0aGlzLmdldEFsaXZlU3BlY2llcygpLmZpbHRlcigocykgPT4gcy5ndWlsZCA9PT0gJ2dlbmVyYWxpc3QnKTtcbiAgICBjb25zdCBzb3VyY2VQb29sID0gYWxpdmVHZW5lcmFsaXN0cy5sZW5ndGggPiAwID8gYWxpdmVHZW5lcmFsaXN0cyA6IHRoaXMuZ2V0QWxpdmVTcGVjaWVzKCk7XG4gICAgaWYgKHNvdXJjZVBvb2wubGVuZ3RoID09PSAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnJhZGlhdGlvblJlYWR5ID0gZmFsc2U7XG4gICAgdGhpcy5yYWRpYXRpb25UcmlnZ2VyZWRJbkVyYSA9IHRydWU7XG4gICAgdGhpcy5yYWRpYXRpb25GbGFzaCA9IDEuMDtcblxuICAgIC8vIENvdW50IGVtcHR5IG5pY2hlcyBhbmQgcmFkaWF0ZSBuZXcgc3BlY2lhbGl6ZWQgbGluZWFnZXMgZnJvbSBzdXJ2aXZpbmcgZ2VuZXJhbGlzdHMhXG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRHdWlsZENvdW50cygpO1xuICAgIGNvbnN0IHRhcmdldHM6IHsgZ3VpbGQ6IEd1aWxkSWQ7IGJpb21lOiBCaW9tZUlkOyBkZXNpcmVkOiBudW1iZXIgfVtdID0gW1xuICAgICAgeyBndWlsZDogJ2Zsb3JhJywgYmlvbWU6ICdsdXNoX2Nhbm9weScsIGRlc2lyZWQ6IDYgfSxcbiAgICAgIHsgZ3VpbGQ6ICdoZXJiaXZvcmVfc3BlYycsIGJpb21lOiAnbHVzaF9jYW5vcHknLCBkZXNpcmVkOiA1IH0sXG4gICAgICB7IGd1aWxkOiAnbWFyaW5lX2ZhdW5hJywgYmlvbWU6ICdzaGFsbG93X3NlYXMnLCBkZXNpcmVkOiA0IH0sXG4gICAgICB7IGd1aWxkOiAnYXBleF9naWFudCcsIGJpb21lOiAnYXJpZF9pbnRlcmlvcicsIGRlc2lyZWQ6IDMgfSxcbiAgICAgIHsgZ3VpbGQ6ICdnZW5lcmFsaXN0JywgYmlvbWU6ICdoaWdobGFuZF9yZWZ1Z2UnLCBkZXNpcmVkOiA1IH0sXG4gICAgXTtcblxuICAgIGxldCB0b3RhbFNwYXduZWQgPSAwO1xuICAgIGZvciAoY29uc3QgdCBvZiB0YXJnZXRzKSB7XG4gICAgICBjb25zdCBkZWZpY2l0ID0gTWF0aC5tYXgoMCwgdC5kZXNpcmVkIC0gY291bnRzW3QuZ3VpbGRdKTtcbiAgICAgIGNvbnN0IHRvU3Bhd24gPSBNYXRoLm1pbigzLCBNYXRoLm1heCgxLCBkZWZpY2l0KSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRvU3Bhd247IGkrKykge1xuICAgICAgICBjb25zdCBwYXJlbnQgPSBzb3VyY2VQb29sWyh0b3RhbFNwYXduZWQgKyBpKSAlIHNvdXJjZVBvb2wubGVuZ3RoXTtcbiAgICAgICAgdGhpcy5zcGF3blNwZWNpZXModC5ndWlsZCwgdC5iaW9tZSwgMSwgeyB4OiBwYXJlbnQueCwgeTogcGFyZW50LnkgfSk7XG4gICAgICAgIHRvdGFsU3Bhd25lZCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhlYWwgc3Vydml2b3JzIGFzIGVjb3N5c3RlbSBibG9vbXNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGVjaWVzKSB7XG4gICAgICBpZiAocy5hbGl2ZSkge1xuICAgICAgICBzLmhlYWx0aCA9IE1hdGgubWluKDEwMCwgcy5oZWFsdGggKyAyOCk7XG4gICAgICAgIHMucG9wdWxhdGlvbiA9IE1hdGgubWluKHMubWF4UG9wdWxhdGlvbiwgcy5wb3B1bGF0aW9uICsgMjUpO1xuICAgICAgICBzLnBpdm90ZWRUb1Jvb3RzID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy50b3RhbFNjb3JlICs9IE1hdGgucm91bmQoMjUwICsgdG90YWxTcGF3bmVkICogNDUgKyB0aGlzLmJpb2RpdmVyc2l0eSAqIDUpO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgIHRoaXMucHVzaFdhdmVTYW1wbGUoJ3JhZGlhdGlvbicsICdSQURJQVRJT04nKTtcbiAgICB0aGlzLmVtaXQoJ3JhZGlhdGlvbi1idXJzdCcsIHsgc3Bhd25lZDogdG90YWxTcGF3bmVkIH0pO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGFkZE1pZ3JhdGlvbkNvcnJpZG9yKFxuICAgIGZyb21CaW9tZTogQmlvbWVJZCxcbiAgICB0b0Jpb21lOiBCaW9tZUlkLFxuICAgIHJhd1BvaW50cz86IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdXG4gICk6IE1pZ3JhdGlvbkNvcnJpZG9yIHwgbnVsbCB7XG4gICAgaWYgKGZyb21CaW9tZSA9PT0gdG9CaW9tZSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgZnJvbUIgPSB0aGlzLmJpb21lc1tmcm9tQmlvbWVdO1xuICAgIGNvbnN0IHRvQiA9IHRoaXMuYmlvbWVzW3RvQmlvbWVdO1xuXG4gICAgLy8gUmVwbGFjZSBkdXBsaWNhdGUgY29ycmlkb3IgYmV0d2VlbiBzYW1lIHBhaXJcbiAgICB0aGlzLmNvcnJpZG9ycyA9IHRoaXMuY29ycmlkb3JzLmZpbHRlcihcbiAgICAgIChjKSA9PiAhKGMuZnJvbUJpb21lID09PSBmcm9tQmlvbWUgJiYgYy50b0Jpb21lID09PSB0b0Jpb21lKVxuICAgICk7XG4gICAgaWYgKHRoaXMuY29ycmlkb3JzLmxlbmd0aCA+PSA0KSB7XG4gICAgICB0aGlzLmNvcnJpZG9ycy5zaGlmdCgpO1xuICAgIH1cblxuICAgIGNvbnN0IHBvaW50cyA9XG4gICAgICByYXdQb2ludHMgJiYgcmF3UG9pbnRzLmxlbmd0aCA+PSAyXG4gICAgICAgID8gcmF3UG9pbnRzXG4gICAgICAgIDogW1xuICAgICAgICAgICAgeyB4OiBmcm9tQi54LCB5OiBmcm9tQi55IH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHg6IChmcm9tQi54ICsgdG9CLngpICogMC41LFxuICAgICAgICAgICAgICB5OiAoZnJvbUIueSArIHRvQi55KSAqIDAuNSAtIDAuMDYsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgeyB4OiB0b0IueCwgeTogdG9CLnkgfSxcbiAgICAgICAgICBdO1xuXG4gICAgY29uc3QgY29ycmlkb3I6IE1pZ3JhdGlvbkNvcnJpZG9yID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dENvcnJpZG9ySWQrKyxcbiAgICAgIGZyb21CaW9tZSxcbiAgICAgIHRvQmlvbWUsXG4gICAgICBwb2ludHMsXG4gICAgICB0dGw6IDI2LFxuICAgICAgbWF4VHRsOiAyNixcbiAgICAgIG1pZ3JhdGVkQ291bnQ6IDAsXG4gICAgfTtcbiAgICB0aGlzLmNvcnJpZG9ycy5wdXNoKGNvcnJpZG9yKTtcblxuICAgIC8vIEltbWVkaWF0ZWx5IGFzc2lnbiB2dWxuZXJhYmxlIHNwZWNpZXMgaW4gZnJvbUJpb21lIG9udG8gdGhpcyBjb3JyaWRvclxuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLnNwZWNpZXMuZmlsdGVyKFxuICAgICAgKHMpID0+XG4gICAgICAgIHMuYWxpdmUgJiZcbiAgICAgICAgcy5iaW9tZSA9PT0gZnJvbUJpb21lICYmXG4gICAgICAgIHMuZ3VpbGQgIT09ICdmbG9yYScgJiZcbiAgICAgICAgcy5taWdyYXRpbmdDb3JyaWRvcklkID09PSBudWxsXG4gICAgKTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgY2FuZGlkYXRlcykge1xuICAgICAgLy8gTWFyaW5lIGZhdW5hIG9ubHkgbWlncmF0ZSBpZiBkZXN0aW5hdGlvbiBpcyBzaGFsbG93X3NlYXMgb3IgcmVmdWdlIHNoZWxmXG4gICAgICBpZiAobm9kZS5ndWlsZCA9PT0gJ21hcmluZV9mYXVuYScgJiYgIUJJT01FX0JZX0lEW3RvQmlvbWVdLmlzUmVmdWdlICYmIHRvQmlvbWUgIT09ICdzaGFsbG93X3NlYXMnKSB7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgbm9kZS5taWdyYXRpbmdDb3JyaWRvcklkID0gY29ycmlkb3IuaWQ7XG4gICAgICBub2RlLm1pZ3JhdGlvblByb2dyZXNzID0gMDtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ2NvcnJpZG9yLWNyZWF0ZWQnLCBjb3JyaWRvcik7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gICAgcmV0dXJuIGNvcnJpZG9yO1xuICB9XG5cbiAgcHVibGljIGNsZWFyQ29ycmlkb3JzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwZWNpZXMpIHtcbiAgICAgIHMubWlncmF0aW5nQ29ycmlkb3JJZCA9IG51bGw7XG4gICAgICBzLm1pZ3JhdGlvblByb2dyZXNzID0gMDtcbiAgICB9XG4gICAgdGhpcy5jb3JyaWRvcnMgPSBbXTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBmaW5kQmlvbWVBdChueDogbnVtYmVyLCBueTogbnVtYmVyKTogQmlvbWVJZCB8IG51bGwge1xuICAgIGxldCBiZXN0OiBCaW9tZUlkIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBiIG9mIE9iamVjdC52YWx1ZXModGhpcy5iaW9tZXMpKSB7XG4gICAgICBjb25zdCBkeCA9IChueCAtIGIueCkgLyAoYi5yeCAqIDEuMTUpO1xuICAgICAgY29uc3QgZHkgPSAobnkgLSBiLnkpIC8gKGIucnkgKiAxLjE1KTtcbiAgICAgIGNvbnN0IGQgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgIGlmIChkIDw9IDEuMCAmJiBkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gYi5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFJhdzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIGR0UmF3KSAqIHRoaXMuc2ltU3BlZWQ7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gVGVjdG9uaWMgZHJpZnQ6IHNtb290aGx5IGludGVycG9sYXRlIGJpb21lIHBvc2l0aW9ucyB0b3dhcmQgY3VycmVudCBlcmFcbiAgICBjb25zdCBlcmEgPSB0aGlzLmN1cnJlbnRFcmE7XG4gICAgZm9yIChjb25zdCBjZmcgb2YgQklPTUVTKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBjZmcucG9zaXRpb25zQnlFcmFbZXJhLmlkXTtcbiAgICAgIGNvbnN0IHJ1bnRpbWUgPSB0aGlzLmJpb21lc1tjZmcuaWRdO1xuICAgICAgY29uc3QgbGVycFJhdGUgPSBNYXRoLm1pbigxLCBkdCAqIDEuNCk7XG4gICAgICBydW50aW1lLnggKz0gKHRhcmdldC54IC0gcnVudGltZS54KSAqIGxlcnBSYXRlO1xuICAgICAgcnVudGltZS55ICs9ICh0YXJnZXQueSAtIHJ1bnRpbWUueSkgKiBsZXJwUmF0ZTtcbiAgICAgIHJ1bnRpbWUucnggKz0gKHRhcmdldC5yeCAtIHJ1bnRpbWUucngpICogbGVycFJhdGU7XG4gICAgICBydW50aW1lLnJ5ICs9ICh0YXJnZXQucnkgLSBydW50aW1lLnJ5KSAqIGxlcnBSYXRlO1xuICAgIH1cblxuICAgIC8vIERlY2F5IHRyYW5zaWVudCB2aXN1YWwgZmxhc2hlc1xuICAgIHRoaXMuZW52LmltcGFjdEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5lbnYuaW1wYWN0Rmxhc2ggLSBkdCAqIDEuMyk7XG4gICAgdGhpcy5yYWRpYXRpb25GbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMucmFkaWF0aW9uRmxhc2ggLSBkdCAqIDEuMSk7XG5cbiAgICAvLyBVcGRhdGUgcGhhc2UgcHJvZ3Jlc3Npb24gd2hlbiBwbGF5aW5nXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucGhhc2VUaW1lciArPSBkdDtcbiAgICAgIHRoaXMudXBkYXRlRW52aXJvbm1lbnQoZHQsIGVyYSk7XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2hvY2snICYmIHRoaXMucGhhc2VUaW1lciA+PSBlcmEuc2hvY2tEdXJhdGlvblNlYykge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3JlY292ZXJ5JztcbiAgICAgICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5yYWRpYXRpb25SZWFkeSA9IHRydWU7XG4gICAgICAgIHRoaXMudG90YWxTY29yZSArPSBNYXRoLnJvdW5kKHRoaXMuc3Vydml2YWxSYXRlICogNCk7XG4gICAgICAgIHRoaXMuZW1pdCgnc2hvY2stZW5kZWQnLCBlcmEpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgbGl2aW5nIHRpdGxlIHNjcmVlbiBkcmlmdFxuICAgICAgdGhpcy51cGRhdGVFbnZpcm9ubWVudChkdCAqIDAuNCwgZXJhKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY29ycmlkb3JzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29ycmlkb3JzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLmNvcnJpZG9yc1tpXS50dGwgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5jb3JyaWRvcnNbaV0udHRsIDw9IDApIHtcbiAgICAgICAgY29uc3QgZXhwaXJlZElkID0gdGhpcy5jb3JyaWRvcnNbaV0uaWQ7XG4gICAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwZWNpZXMpIHtcbiAgICAgICAgICBpZiAocy5taWdyYXRpbmdDb3JyaWRvcklkID09PSBleHBpcmVkSWQpIHtcbiAgICAgICAgICAgIHMubWlncmF0aW5nQ29ycmlkb3JJZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuY29ycmlkb3JzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYWxsIHNwZWNpZXMgbm9kZXNcbiAgICB0aGlzLnVwZGF0ZVNwZWNpZXMoZHQsIGVyYSk7XG5cbiAgICAvLyBTYW1wbGUgYmlvZGl2ZXJzaXR5IHdhdmUgY2hhcnQgZXZlcnkgMC40NXNcbiAgICB0aGlzLnNhbXBsZUFjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLnNhbXBsZUFjY3VtID49IDAuNDUpIHtcbiAgICAgIHRoaXMuc2FtcGxlQWNjdW0gLT0gMC40NTtcbiAgICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgICAgdGhpcy5wdXNoV2F2ZVNhbXBsZSgpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFbnZpcm9ubWVudChkdDogbnVtYmVyLCBlcmE6IEVyYUNvbmZpZyk6IHZvaWQge1xuICAgIGNvbnN0IGlzU2hvY2sgPSB0aGlzLnBoYXNlID09PSAnc2hvY2snO1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLCBkdCAqIChpc1Nob2NrID8gMC42NSA6IDAuNDUpKTtcblxuICAgIGNvbnN0IHRhcmdldFRlbXAgPSBpc1Nob2NrID8gMTggKyBlcmEudGFyZ2V0VGVtcERlbHRhIDogMTg7XG4gICAgY29uc3QgdGFyZ2V0TzIgPSBpc1Nob2NrID8gZXJhLnRhcmdldE8yIDogOTI7XG4gICAgY29uc3QgdGFyZ2V0Q2Fub3B5ID0gaXNTaG9jayA/IGVyYS50YXJnZXRDYW5vcHkgOiA5NTtcbiAgICBjb25zdCB0YXJnZXRTdW4gPSBpc1Nob2NrID8gZXJhLnRhcmdldFN1bmxpZ2h0IDogMTAwO1xuXG4gICAgdGhpcy5lbnYudGVtcEMgKz0gKHRhcmdldFRlbXAgLSB0aGlzLmVudi50ZW1wQykgKiByYXRlO1xuICAgIHRoaXMuZW52Lm9jZWFuTzIgKz0gKHRhcmdldE8yIC0gdGhpcy5lbnYub2NlYW5PMikgKiByYXRlO1xuICAgIHRoaXMuZW52LmNhbm9weUxlYXZlcyArPSAodGFyZ2V0Q2Fub3B5IC0gdGhpcy5lbnYuY2Fub3B5TGVhdmVzKSAqIHJhdGU7XG4gICAgdGhpcy5lbnYuc3VubGlnaHQgKz0gKHRhcmdldFN1biAtIHRoaXMuZW52LnN1bmxpZ2h0KSAqIHJhdGU7XG4gICAgLy8gUm9vdHMgJiBiYXJrIHN0YXkgZmFyIG1vcmUgcmVzaWxpZW50IHRoYW4gY2Fub3B5IGxlYXZlcyFcbiAgICBjb25zdCB0YXJnZXRSb290cyA9IGlzU2hvY2sgJiYgZXJhLmhhemFyZHMuaW5jbHVkZXMoJ2FjaWRfcmFpbicpID8gNzYgOiA5NjtcbiAgICB0aGlzLmVudi5yb290c0JhcmsgKz0gKHRhcmdldFJvb3RzIC0gdGhpcy5lbnYucm9vdHNCYXJrKSAqIHJhdGU7XG5cbiAgICBjb25zdCB0YXJnZXRIYXphcmQgPSAoaDogRXJhQ29uZmlnWydoYXphcmRzJ11bbnVtYmVyXSkgPT5cbiAgICAgIGlzU2hvY2sgJiYgZXJhLmhhemFyZHMuaW5jbHVkZXMoaCkgPyAxIDogMDtcblxuICAgIHRoaXMuZW52LmFjaWRSYWluSW50ZW5zaXR5ICs9ICh0YXJnZXRIYXphcmQoJ2FjaWRfcmFpbicpIC0gdGhpcy5lbnYuYWNpZFJhaW5JbnRlbnNpdHkpICogcmF0ZSAqIDEuNDtcbiAgICB0aGlzLmVudi5hc2hWZWlsSW50ZW5zaXR5ICs9ICh0YXJnZXRIYXphcmQoJ2FzaF92ZWlsJykgLSB0aGlzLmVudi5hc2hWZWlsSW50ZW5zaXR5KSAqIHJhdGUgKiAxLjI7XG4gICAgdGhpcy5lbnYuZ2xhY2lhdGlvbkludGVuc2l0eSArPSAodGFyZ2V0SGF6YXJkKCdnbGFjaWF0aW9uJykgLSB0aGlzLmVudi5nbGFjaWF0aW9uSW50ZW5zaXR5KSAqIHJhdGUgKiAxLjI7XG4gICAgdGhpcy5lbnYuYW5veGlhSW50ZW5zaXR5ICs9ICh0YXJnZXRIYXphcmQoJ29jZWFuX2Fub3hpYScpIC0gdGhpcy5lbnYuYW5veGlhSW50ZW5zaXR5KSAqIHJhdGUgKiAxLjI7XG4gICAgdGhpcy5lbnYud2FybWluZ0ludGVuc2l0eSArPSAodGFyZ2V0SGF6YXJkKCdncmVlbmhvdXNlX3dhcm1pbmcnKSAtIHRoaXMuZW52Lndhcm1pbmdJbnRlbnNpdHkpICogcmF0ZSAqIDEuMjtcblxuICAgIC8vIFBlci1iaW9tZSBoYXphcmQgbGV2ZWxzXG4gICAgZm9yIChjb25zdCBiIG9mIE9iamVjdC52YWx1ZXModGhpcy5iaW9tZXMpKSB7XG4gICAgICBsZXQgaCA9IDA7XG4gICAgICBpZiAoaXNTaG9jaykge1xuICAgICAgICBpZiAoYi5pZCA9PT0gZXJhLnNhZmVSZWZ1Z2UpIHtcbiAgICAgICAgICBoID0gMC4xNDtcbiAgICAgICAgfSBlbHNlIGlmIChiLmlkID09PSAnc2hhbGxvd19zZWFzJykge1xuICAgICAgICAgIGggPSBNYXRoLm1heCh0aGlzLmVudi5hbm94aWFJbnRlbnNpdHkgKiAwLjk1LCB0aGlzLmVudi5nbGFjaWF0aW9uSW50ZW5zaXR5ICogMC44NSwgdGhpcy5lbnYuYXNoVmVpbEludGVuc2l0eSAqIDAuNSk7XG4gICAgICAgIH0gZWxzZSBpZiAoYi5pZCA9PT0gJ2x1c2hfY2Fub3B5Jykge1xuICAgICAgICAgIGggPSBNYXRoLm1heCh0aGlzLmVudi5hY2lkUmFpbkludGVuc2l0eSAqIDAuOTUsIHRoaXMuZW52LmFzaFZlaWxJbnRlbnNpdHkgKiAwLjksIHRoaXMuZW52LmdsYWNpYXRpb25JbnRlbnNpdHkgKiAwLjcpO1xuICAgICAgICB9IGVsc2UgaWYgKGIuaWQgPT09ICdhcmlkX2ludGVyaW9yJykge1xuICAgICAgICAgIGggPSBNYXRoLm1heCh0aGlzLmVudi53YXJtaW5nSW50ZW5zaXR5ICogMC45NSwgdGhpcy5lbnYuYXNoVmVpbEludGVuc2l0eSAqIDAuODgsIHRoaXMuZW52LmdsYWNpYXRpb25JbnRlbnNpdHkgKiAwLjgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGggPSAwLjI1O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBiLmhhemFyZExldmVsICs9IChoIC0gYi5oYXphcmRMZXZlbCkgKiBNYXRoLm1pbigxLCBkdCAqIDIuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGVjaWVzKGR0OiBudW1iZXIsIGVyYTogRXJhQ29uZmlnKTogdm9pZCB7XG4gICAgY29uc3QgYWxpdmVMaXN0ID0gdGhpcy5nZXRBbGl2ZVNwZWNpZXMoKTtcbiAgICBjb25zdCBoZXJiaXZvcmVDb3VudCA9IGFsaXZlTGlzdC5maWx0ZXIoKHMpID0+IHMuZ3VpbGQgPT09ICdoZXJiaXZvcmVfc3BlYycpLmxlbmd0aDtcbiAgICBjb25zdCBnZW5lcmFsaXN0Q291bnQgPSBhbGl2ZUxpc3QuZmlsdGVyKChzKSA9PiBzLmd1aWxkID09PSAnZ2VuZXJhbGlzdCcpLmxlbmd0aDtcbiAgICBjb25zdCBmbG9yYUNvdW50ID0gYWxpdmVMaXN0LmZpbHRlcigocykgPT4gcy5ndWlsZCA9PT0gJ2Zsb3JhJykubGVuZ3RoO1xuXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuc3BlY2llcykge1xuICAgICAgaWYgKCFub2RlLmFsaXZlKSBjb250aW51ZTtcblxuICAgICAgaWYgKG5vZGUuc3Bhd25BbmltIDwgMSkge1xuICAgICAgICBub2RlLnNwYXduQW5pbSA9IE1hdGgubWluKDEsIG5vZGUuc3Bhd25BbmltICsgZHQgKiAyLjIpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBmb3IgYWN0aXZlIGNvcnJpZG9yIG1pZ3JhdGlvblxuICAgICAgaWYgKG5vZGUubWlncmF0aW5nQ29ycmlkb3JJZCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBjb3IgPSB0aGlzLmNvcnJpZG9ycy5maW5kKChjKSA9PiBjLmlkID09PSBub2RlLm1pZ3JhdGluZ0NvcnJpZG9ySWQpO1xuICAgICAgICBpZiAoIWNvcikge1xuICAgICAgICAgIG5vZGUubWlncmF0aW5nQ29ycmlkb3JJZCA9IG51bGw7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgbm9kZS5taWdyYXRpb25Qcm9ncmVzcyArPSBkdCAqIChub2RlLmd1aWxkID09PSAnZ2VuZXJhbGlzdCcgPyAwLjM2IDogMC4yNik7XG4gICAgICAgICAgY29uc3QgcG9zID0gdGhpcy5zYW1wbGVDb3JyaWRvcihjb3IucG9pbnRzLCBNYXRoLm1pbigxLCBub2RlLm1pZ3JhdGlvblByb2dyZXNzKSk7XG4gICAgICAgICAgbm9kZS54ID0gcG9zLng7XG4gICAgICAgICAgbm9kZS55ID0gcG9zLnk7XG4gICAgICAgICAgaWYgKG5vZGUubWlncmF0aW9uUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgICAgbm9kZS5iaW9tZSA9IGNvci50b0Jpb21lO1xuICAgICAgICAgICAgbm9kZS5taWdyYXRpbmdDb3JyaWRvcklkID0gbnVsbDtcbiAgICAgICAgICAgIG5vZGUubWlncmF0aW9uUHJvZ3Jlc3MgPSAwO1xuICAgICAgICAgICAgY29yLm1pZ3JhdGVkQ291bnQgKz0gMTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEdlbnRsZSBvcmdhbmljIHdhbmRlcmluZyBpbnNpZGUgY3VycmVudCBiaW9tZVxuICAgICAgICBjb25zdCBiID0gdGhpcy5iaW9tZXNbbm9kZS5iaW9tZV07XG4gICAgICAgIGlmIChub2RlLmd1aWxkICE9PSAnZmxvcmEnKSB7XG4gICAgICAgICAgbm9kZS54ICs9IG5vZGUudnggKiBkdDtcbiAgICAgICAgICBub2RlLnkgKz0gbm9kZS52eSAqIGR0O1xuICAgICAgICAgIGNvbnN0IGR4ID0gKG5vZGUueCAtIGIueCkgLyAoYi5yeCAqIDAuNzIpO1xuICAgICAgICAgIGNvbnN0IGR5ID0gKG5vZGUueSAtIGIueSkgLyAoYi5yeSAqIDAuNzIpO1xuICAgICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA+IDEpIHtcbiAgICAgICAgICAgIG5vZGUudnggPSAoYi54IC0gbm9kZS54KSAqIDAuMzUgKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMC4wMTI7XG4gICAgICAgICAgICBub2RlLnZ5ID0gKGIueSAtIG5vZGUueSkgKiAwLjM1ICsgKHRoaXMucmFuZCgpIC0gMC41KSAqIDAuMDEyO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBGbG9yYSBzdGF5cyBhbmNob3JlZCByZWxhdGl2ZSB0byBkcmlmdGluZyBiaW9tZVxuICAgICAgICAgIGNvbnN0IGR4ID0gbm9kZS54IC0gYi54O1xuICAgICAgICAgIGNvbnN0IGR5ID0gbm9kZS55IC0gYi55O1xuICAgICAgICAgIGNvbnN0IGRpc3RTcSA9IChkeCAvIChiLnJ4ICogMC43MikpICoqIDIgKyAoZHkgLyAoYi5yeSAqIDAuNzIpKSAqKiAyO1xuICAgICAgICAgIGlmIChkaXN0U3EgPiAxLjApIHtcbiAgICAgICAgICAgIG5vZGUueCA9IGIueCArIGR4ICogMC45NjtcbiAgICAgICAgICAgIG5vZGUueSA9IGIueSArIGR5ICogMC45NjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiBhbiBhY3RpdmUgY29ycmlkb3Igc3RhcnRzIGluIHRoaXMgbm9kZSdzIGJpb21lXG4gICAgICAgIGlmIChub2RlLmd1aWxkICE9PSAnZmxvcmEnKSB7XG4gICAgICAgICAgY29uc3QgYXZhaWxhYmxlID0gdGhpcy5jb3JyaWRvcnMuZmluZCgoYykgPT4gYy5mcm9tQmlvbWUgPT09IG5vZGUuYmlvbWUpO1xuICAgICAgICAgIGlmIChhdmFpbGFibGUpIHtcbiAgICAgICAgICAgIGNvbnN0IGNhblVzZSA9XG4gICAgICAgICAgICAgIG5vZGUuZ3VpbGQgIT09ICdtYXJpbmVfZmF1bmEnIHx8XG4gICAgICAgICAgICAgIEJJT01FX0JZX0lEW2F2YWlsYWJsZS50b0Jpb21lXS5pc1JlZnVnZSB8fFxuICAgICAgICAgICAgICBhdmFpbGFibGUudG9CaW9tZSA9PT0gJ3NoYWxsb3dfc2Vhcyc7XG4gICAgICAgICAgICBpZiAoY2FuVXNlKSB7XG4gICAgICAgICAgICAgIG5vZGUubWlncmF0aW5nQ29ycmlkb3JJZCA9IGF2YWlsYWJsZS5pZDtcbiAgICAgICAgICAgICAgbm9kZS5taWdyYXRpb25Qcm9ncmVzcyA9IDA7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFNraXAgbW9ydGFsaXR5IG9uIHRpdGxlIHNjcmVlblxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBFdmFsdWF0ZSBzdHJlc3MgJiBmb29kd2ViIGR5bmFtaWNzXG4gICAgICBjb25zdCBtZXRhID0gR1VJTERTW25vZGUuZ3VpbGRdO1xuICAgICAgY29uc3QgaW5SZWZ1Z2UgPSBub2RlLmJpb21lID09PSBlcmEuc2FmZVJlZnVnZSB8fCBCSU9NRV9CWV9JRFtub2RlLmJpb21lXS5pc1JlZnVnZTtcbiAgICAgIGNvbnN0IHJlZnVnZVNoaWVsZCA9IGluUmVmdWdlID8gMC4zMiA6IDEuMDtcblxuICAgICAgbGV0IHN0cmVzcyA9IDA7XG4gICAgICBsZXQgcmVhc29uID0gJyc7XG4gICAgICBub2RlLnBpdm90ZWRUb1Jvb3RzID0gZmFsc2U7XG5cbiAgICAgIC8vIDEuIFRoZXJtYWwgc3RyZXNzIChHbGFjaWF0aW9uLCBXYXJtaW5nLCBvciBBc2ggVmVpbCBmcmVlemUpXG4gICAgICBjb25zdCB0ZW1wRGV2ID0gTWF0aC5hYnModGhpcy5lbnYudGVtcEMgLSAxOCk7XG4gICAgICBpZiAodGVtcERldiA+IG1ldGEudGhlcm1hbFRvbGVyYW5jZSAqIDAuNykge1xuICAgICAgICBjb25zdCB0aGVybWFsU3RyZXNzID0gKCh0ZW1wRGV2IC0gbWV0YS50aGVybWFsVG9sZXJhbmNlICogMC43KSAvIDgpICogKDAuNDUgKyBub2RlLnNwZWNpYWxpemF0aW9uICogMS4xNSk7XG4gICAgICAgIHN0cmVzcyArPSB0aGVybWFsU3RyZXNzICogcmVmdWdlU2hpZWxkO1xuICAgICAgICByZWFzb24gPSB0aGlzLmVudi50ZW1wQyA8IDE0ID8gJ0ZyZWV6aW5nJyA6ICdIZWF0IHNob2NrJztcbiAgICAgIH1cblxuICAgICAgLy8gMi4gQWNpZCBSYWluIFNxdWFsbDogc3RyaXBzIGNhbm9weSBsZWF2ZXMhXG4gICAgICBpZiAodGhpcy5lbnYuYWNpZFJhaW5JbnRlbnNpdHkgPiAwLjI1KSB7XG4gICAgICAgIGlmIChub2RlLmd1aWxkID09PSAnaGVyYml2b3JlX3NwZWMnKSB7XG4gICAgICAgICAgLy8gTGVhZi1zcGVjaWFsaXN0cyBzdGFydmUgd2hlbiBjYW5vcHkgbGVhdmVzIGFyZSBzdHJpcHBlZCB1bmxlc3MgaW4gcmVmdWdlXG4gICAgICAgICAgY29uc3QgbGVhZkxvc3MgPSAoMTAwIC0gdGhpcy5lbnYuY2Fub3B5TGVhdmVzKSAvIDEwMDtcbiAgICAgICAgICBzdHJlc3MgKz0gbGVhZkxvc3MgKiAxLjY1ICogcmVmdWdlU2hpZWxkO1xuICAgICAgICAgIHJlYXNvbiA9ICdMZWFmIHN0YXJ2YXRpb24nO1xuICAgICAgICB9IGVsc2UgaWYgKG5vZGUuZ3VpbGQgPT09ICdnZW5lcmFsaXN0Jykge1xuICAgICAgICAgIC8vIEdlbmVyYWxpc3RzIHJhcGlkbHkgcGl2b3QgZGlldCB0byByZXNpbGllbnQgcm9vdHMgJiBiYXJrIVxuICAgICAgICAgIG5vZGUucGl2b3RlZFRvUm9vdHMgPSB0cnVlO1xuICAgICAgICAgIG5vZGUuZGlldCA9ICdyb290c19iYXJrJztcbiAgICAgICAgICBzdHJlc3MgKz0gMC4wOCAqIHJlZnVnZVNoaWVsZDtcbiAgICAgICAgICByZWFzb24gPSAnUGl2b3RpbmcgdG8gcm9vdHMvYmFyayc7XG4gICAgICAgIH0gZWxzZSBpZiAobm9kZS5ndWlsZCA9PT0gJ2Zsb3JhJykge1xuICAgICAgICAgIHN0cmVzcyArPSB0aGlzLmVudi5hY2lkUmFpbkludGVuc2l0eSAqIDAuNzUgKiByZWZ1Z2VTaGllbGQ7XG4gICAgICAgICAgcmVhc29uID0gJ0ZvbGlhZ2Ugc3RyaXBwZWQnO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKG5vZGUuZ3VpbGQgPT09ICdnZW5lcmFsaXN0Jykge1xuICAgICAgICBub2RlLmRpZXQgPSAnb21uaXZvcmUnO1xuICAgICAgfVxuXG4gICAgICAvLyAzLiBTdXBlcnZvbGNhbm8gLyBJbXBhY3QgQXNoIFZlaWw6IGJsb2NrcyBzdW5saWdodCwgY29sbGFwc2VzIGZsb3JhICYgZnJlZXplcyBnaWFudHNcbiAgICAgIGlmICh0aGlzLmVudi5hc2hWZWlsSW50ZW5zaXR5ID4gMC4yNSkge1xuICAgICAgICBpZiAobm9kZS5ndWlsZCA9PT0gJ2Zsb3JhJykge1xuICAgICAgICAgIHN0cmVzcyArPSB0aGlzLmVudi5hc2hWZWlsSW50ZW5zaXR5ICogMS4xNSAqIHJlZnVnZVNoaWVsZDtcbiAgICAgICAgICByZWFzb24gPSAnU3VubGlnaHQgYmxvY2tlZCc7XG4gICAgICAgIH0gZWxzZSBpZiAobm9kZS5ndWlsZCA9PT0gJ2FwZXhfZ2lhbnQnIHx8IG5vZGUuZ3VpbGQgPT09ICdoZXJiaXZvcmVfc3BlYycpIHtcbiAgICAgICAgICBzdHJlc3MgKz0gdGhpcy5lbnYuYXNoVmVpbEludGVuc2l0eSAqIDEuNDUgKiByZWZ1Z2VTaGllbGQ7XG4gICAgICAgICAgcmVhc29uID0gJ0FzaCB3aW50ZXIgZnJlZXplJztcbiAgICAgICAgfSBlbHNlIGlmIChub2RlLmd1aWxkID09PSAnZ2VuZXJhbGlzdCcpIHtcbiAgICAgICAgICBub2RlLnBpdm90ZWRUb1Jvb3RzID0gdHJ1ZTtcbiAgICAgICAgICBzdHJlc3MgKz0gdGhpcy5lbnYuYXNoVmVpbEludGVuc2l0eSAqIDAuMiAqIHJlZnVnZVNoaWVsZDtcbiAgICAgICAgICByZWFzb24gPSAnQnVycm93aW5nIHJlZnVnZSc7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gNC4gT2NlYW4gQW5veGlhOiBjaG9rZXMgc3BlY2lhbGl6ZWQgbWFyaW5lIGZhdW5hXG4gICAgICBpZiAobm9kZS5ndWlsZCA9PT0gJ21hcmluZV9mYXVuYScgJiYgdGhpcy5lbnYub2NlYW5PMiA8IDYwKSB7XG4gICAgICAgIGNvbnN0IG8yU3RyZXNzID0gKCg2MCAtIHRoaXMuZW52Lm9jZWFuTzIpIC8gNDApICogMS43NSAqIHJlZnVnZVNoaWVsZDtcbiAgICAgICAgc3RyZXNzICs9IG8yU3RyZXNzO1xuICAgICAgICByZWFzb24gPSAnT2NlYW4gYW5veGlhJztcbiAgICAgIH1cblxuICAgICAgLy8gNS4gRm9vZHdlYiBUcm9waGljIENvdXBsaW5nOiBBcGV4IEdpYW50cyBjb2xsYXBzZSBmaXJzdCB3aGVuIHByZXkgZnJhY3R1cmVzIVxuICAgICAgaWYgKG5vZGUuZ3VpbGQgPT09ICdhcGV4X2dpYW50Jykge1xuICAgICAgICBjb25zdCBwcmV5UmF0aW8gPSAoaGVyYml2b3JlQ291bnQgKyBnZW5lcmFsaXN0Q291bnQgKiAwLjM1KSAvIDU7XG4gICAgICAgIGlmIChwcmV5UmF0aW8gPCAwLjc1KSB7XG4gICAgICAgICAgc3RyZXNzICs9ICgwLjc1IC0gcHJleVJhdGlvKSAqIDEuODU7XG4gICAgICAgICAgcmVhc29uID0gJ1ByZXkgd2ViIGNvbGxhcHNlJztcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3Nob2NrJykge1xuICAgICAgICAgIC8vIEh5cGVyLXNwZWNpYWxpemF0aW9uIHBlbmFsdHkgZHVyaW5nIGFueSBzaG9ja1xuICAgICAgICAgIHN0cmVzcyArPSAwLjU1ICogcmVmdWdlU2hpZWxkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEhlcmJpdm9yZXMgYWxzbyBmZWVsIGZsb3JhIGxvc3NcbiAgICAgIGlmIChub2RlLmd1aWxkID09PSAnaGVyYml2b3JlX3NwZWMnICYmIGZsb3JhQ291bnQgPCAzKSB7XG4gICAgICAgIHN0cmVzcyArPSAwLjY1ICogcmVmdWdlU2hpZWxkO1xuICAgICAgICByZWFzb24gPSAnRmxvcmEgc2NhcmNpdHknO1xuICAgICAgfVxuXG4gICAgICBub2RlLnN0cmVzc2VkID0gc3RyZXNzID4gMC4zNTtcbiAgICAgIG5vZGUuc3RyZXNzUmVhc29uID0gbm9kZS5zdHJlc3NlZCA/IHJlYXNvbiA6IG5vZGUucGl2b3RlZFRvUm9vdHMgPyAnUm9vdHMvQmFyayBwaXZvdCcgOiAnU3RhYmxlJztcblxuICAgICAgaWYgKHN0cmVzcyA+IDAuMTUpIHtcbiAgICAgICAgY29uc3QgZG1nID0gc3RyZXNzICogMTAuNSAqIGR0O1xuICAgICAgICBub2RlLmhlYWx0aCA9IE1hdGgubWF4KDAsIG5vZGUuaGVhbHRoIC0gZG1nKTtcbiAgICAgICAgbm9kZS5wb3B1bGF0aW9uID0gTWF0aC5tYXgoMCwgbm9kZS5wb3B1bGF0aW9uIC0gZG1nICogMC45KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJlY292ZXJ5IGluIGNhbG0gcGVyaW9kcyBvciByZWZ1Z2VcbiAgICAgICAgbm9kZS5oZWFsdGggPSBNYXRoLm1pbigxMDAsIG5vZGUuaGVhbHRoICsgOSAqIGR0KTtcbiAgICAgICAgbm9kZS5wb3B1bGF0aW9uID0gTWF0aC5taW4obm9kZS5tYXhQb3B1bGF0aW9uLCBub2RlLnBvcHVsYXRpb24gKyA3ICogZHQpO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5oZWFsdGggPD0gMC41IHx8IG5vZGUucG9wdWxhdGlvbiA8PSAwLjUpIHtcbiAgICAgICAgbm9kZS5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICBub2RlLmhlYWx0aCA9IDA7XG4gICAgICAgIG5vZGUucG9wdWxhdGlvbiA9IDA7XG4gICAgICAgIHRoaXMuZW1pdCgnc3BlY2llcy1leHRpbmN0Jywgbm9kZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgdG90YWwgZXh0aW5jdGlvbiBmYWlsb3ZlcjogaWYgYWxsIGV4dGluY3QsIHNob3cgc3VtbWFyeVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuZ2V0QWxpdmVTcGVjaWVzKCkubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnJlY29yZEVyYVJlcG9ydCgpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5lbWl0KCdzY3JlZW4tY2hhbmdlZCcsICdnYW1lb3ZlcicpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzYW1wbGVDb3JyaWRvcihwb2ludHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdLCB0OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGlmIChwb2ludHMubGVuZ3RoID09PSAxKSByZXR1cm4gcG9pbnRzWzBdO1xuICAgIGNvbnN0IHNjYWxlZCA9IHQgKiAocG9pbnRzLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWluKHBvaW50cy5sZW5ndGggLSAyLCBNYXRoLmZsb29yKHNjYWxlZCkpO1xuICAgIGNvbnN0IGxvY2FsVCA9IHNjYWxlZCAtIGlkeDtcbiAgICBjb25zdCBhID0gcG9pbnRzW2lkeF07XG4gICAgY29uc3QgYiA9IHBvaW50c1tpZHggKyAxXTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogYS54ICsgKGIueCAtIGEueCkgKiBsb2NhbFQsXG4gICAgICB5OiBhLnkgKyAoYi55IC0gYS55KSAqIGxvY2FsVCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldEFsaXZlU3BlY2llcygpOiBTcGVjaWVzTm9kZVtdIHtcbiAgICByZXR1cm4gdGhpcy5zcGVjaWVzLmZpbHRlcigocykgPT4gcy5hbGl2ZSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0R3VpbGRDb3VudHMoKTogUmVjb3JkPEd1aWxkSWQsIG51bWJlcj4ge1xuICAgIGNvbnN0IGNvdW50czogUmVjb3JkPEd1aWxkSWQsIG51bWJlcj4gPSB7XG4gICAgICBmbG9yYTogMCxcbiAgICAgIGdlbmVyYWxpc3Q6IDAsXG4gICAgICBoZXJiaXZvcmVfc3BlYzogMCxcbiAgICAgIG1hcmluZV9mYXVuYTogMCxcbiAgICAgIGFwZXhfZ2lhbnQ6IDAsXG4gICAgfTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGVjaWVzKSB7XG4gICAgICBpZiAocy5hbGl2ZSkgY291bnRzW3MuZ3VpbGRdKys7XG4gICAgfVxuICAgIHJldHVybiBjb3VudHM7XG4gIH1cblxuICBwdWJsaWMgcmVjb21wdXRlTWV0cmljcygpOiB2b2lkIHtcbiAgICBjb25zdCBhbGl2ZSA9IHRoaXMuZ2V0QWxpdmVTcGVjaWVzKCk7XG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRHdWlsZENvdW50cygpO1xuICAgIGNvbnN0IHRvdGFsID0gYWxpdmUubGVuZ3RoO1xuXG4gICAgLy8gU2hhbm5vbi1saWtlIGd1aWxkIHJpY2huZXNzICsgcG9wdWxhdGlvbiBoZWFsdGggLT4gMC4uMTAwIEJpb2RpdmVyc2l0eSBJbmRleFxuICAgIGNvbnN0IG9jY3VwaWVkR3VpbGRzID0gT2JqZWN0LnZhbHVlcyhjb3VudHMpLmZpbHRlcigoYykgPT4gYyA+IDApLmxlbmd0aDtcbiAgICBjb25zdCBhdmdIZWFsdGggPVxuICAgICAgdG90YWwgPiAwID8gYWxpdmUucmVkdWNlKChhY2MsIHMpID0+IGFjYyArIHMuaGVhbHRoLCAwKSAvIHRvdGFsIDogMDtcbiAgICBjb25zdCBhYnVuZGFuY2VTY29yZSA9IE1hdGgubWluKDEsIHRvdGFsIC8gMjIpO1xuICAgIGNvbnN0IHJpY2huZXNzU2NvcmUgPSBvY2N1cGllZEd1aWxkcyAvIDU7XG4gICAgdGhpcy5iaW9kaXZlcnNpdHkgPSBNYXRoLnJvdW5kKFxuICAgICAgTWF0aC5taW4oMTAwLCAocmljaG5lc3NTY29yZSAqIDQ1ICsgYWJ1bmRhbmNlU2NvcmUgKiAzNSArIChhdmdIZWFsdGggLyAxMDApICogMjApKVxuICAgICk7XG5cbiAgICB0aGlzLnN1cnZpdmFsUmF0ZSA9IE1hdGgucm91bmQoXG4gICAgICBNYXRoLm1pbigxMDAsICh0b3RhbCAvIE1hdGgubWF4KDEsIHRoaXMucGVha0xpbmVhZ2VzSW5FcmEpKSAqIDEwMClcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBwdXNoV2F2ZVNhbXBsZShcbiAgICBtYXJrZXI/OiAnc2hvY2snIHwgJ3JhZGlhdGlvbicgfCAnZXJhJyxcbiAgICBtYXJrZXJMYWJlbD86IHN0cmluZyxcbiAgICBvdmVycmlkZVRpbWU/OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRHdWlsZENvdW50cygpO1xuICAgIHRoaXMud2F2ZUhpc3RvcnkucHVzaCh7XG4gICAgICB0aW1lOiBvdmVycmlkZVRpbWUgPz8gdGhpcy5lbGFwc2VkLFxuICAgICAgZXJhSWQ6IHRoaXMuY3VycmVudEVyYS5pZCxcbiAgICAgIGZsb3JhOiBjb3VudHMuZmxvcmEsXG4gICAgICBnZW5lcmFsaXN0OiBjb3VudHMuZ2VuZXJhbGlzdCxcbiAgICAgIGhlcmJpdm9yZV9zcGVjOiBjb3VudHMuaGVyYml2b3JlX3NwZWMsXG4gICAgICBtYXJpbmVfZmF1bmE6IGNvdW50cy5tYXJpbmVfZmF1bmEsXG4gICAgICBhcGV4X2dpYW50OiBjb3VudHMuYXBleF9naWFudCxcbiAgICAgIGJpb2RpdmVyc2l0eTogdGhpcy5iaW9kaXZlcnNpdHksXG4gICAgICBtYXJrZXIsXG4gICAgICBtYXJrZXJMYWJlbCxcbiAgICB9KTtcbiAgICBpZiAodGhpcy53YXZlSGlzdG9yeS5sZW5ndGggPiA5Nikge1xuICAgICAgdGhpcy53YXZlSGlzdG9yeS5zaGlmdCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFdhdmVTYW1wbGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTZXJpZXNDb25maWcge1xuICBrZXk6ICdmbG9yYScgfCAnZ2VuZXJhbGlzdCcgfCAnaGVyYml2b3JlX3NwZWMnIHwgJ21hcmluZV9mYXVuYScgfCAnYXBleF9naWFudCc7XG4gIHN0cm9rZTogc3RyaW5nO1xuICBmaWxsVG9wOiBzdHJpbmc7XG4gIGZpbGxCb3R0b206IHN0cmluZztcbn1cblxuY29uc3QgU0VSSUVTOiBTZXJpZXNDb25maWdbXSA9IFtcbiAgeyBrZXk6ICdmbG9yYScsIHN0cm9rZTogJyMzNGQzOTknLCBmaWxsVG9wOiAncmdiYSg1MiwyMTEsMTUzLDAuNDIpJywgZmlsbEJvdHRvbTogJ3JnYmEoNTIsMjExLDE1MywwLjA2KScgfSxcbiAgeyBrZXk6ICdnZW5lcmFsaXN0Jywgc3Ryb2tlOiAnIzIyZDNlZScsIGZpbGxUb3A6ICdyZ2JhKDM0LDIxMSwyMzgsMC40NSknLCBmaWxsQm90dG9tOiAncmdiYSgzNCwyMTEsMjM4LDAuMDYpJyB9LFxuICB7IGtleTogJ2hlcmJpdm9yZV9zcGVjJywgc3Ryb2tlOiAnI2ZiYmYyNCcsIGZpbGxUb3A6ICdyZ2JhKDI1MSwxOTEsMzYsMC40MiknLCBmaWxsQm90dG9tOiAncmdiYSgyNTEsMTkxLDM2LDAuMDYpJyB9LFxuICB7IGtleTogJ21hcmluZV9mYXVuYScsIHN0cm9rZTogJyNhNzhiZmEnLCBmaWxsVG9wOiAncmdiYSgxNjcsMTM5LDI1MCwwLjQyKScsIGZpbGxCb3R0b206ICdyZ2JhKDE2NywxMzksMjUwLDAuMDYpJyB9LFxuICB7IGtleTogJ2FwZXhfZ2lhbnQnLCBzdHJva2U6ICcjZmI3MTg1JywgZmlsbFRvcDogJ3JnYmEoMjUxLDExMywxMzMsMC40OCknLCBmaWxsQm90dG9tOiAncmdiYSgyNTEsMTEzLDEzMywwLjA4KScgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBXYXZlQ2hhcnRSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3Igd2F2ZSBjaGFydCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzYW1wbGVzOiBXYXZlU2FtcGxlW10pOiB2b2lkIHtcbiAgICBjb25zdCBwYXJlbnQgPSB0aGlzLmNhbnZhcy5wYXJlbnRFbGVtZW50O1xuICAgIGlmICghcGFyZW50KSByZXR1cm47XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDEyMCwgTWF0aC5mbG9vcihwYXJlbnQuY2xpZW50V2lkdGgpKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoNTQsIE1hdGguZmxvb3IocGFyZW50LmNsaWVudEhlaWdodCkpO1xuXG4gICAgaWYgKHRoaXMuY2FudmFzLndpZHRoICE9PSBNYXRoLmZsb29yKHcgKiBkcHIpIHx8IHRoaXMuY2FudmFzLmhlaWdodCAhPT0gTWF0aC5mbG9vcihoICogZHByKSkge1xuICAgICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHcgKiBkcHIpO1xuICAgICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihoICogZHByKTtcbiAgICB9XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZShkcHIsIGRwcik7XG5cbiAgICAvLyBDbGVhciB3aXRoIGRlZXAgZ2VvbG9naWNhbCBzbGF0ZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBhMGYxNic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIHNlZGltZW50YXJ5IHN0cmF0YSBncmlkbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjExKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gMzsgaSsrKSB7XG4gICAgICBjb25zdCBneSA9IE1hdGgucm91bmQoKGggLyA0KSAqIGkpICsgMC41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBneSk7XG4gICAgICBjdHgubGluZVRvKHcsIGd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBpZiAoc2FtcGxlcy5sZW5ndGggPCAyKSB7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHBhZFRvcCA9IDE0O1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IDY7XG4gICAgY29uc3QgdXNhYmxlSCA9IGggLSBwYWRUb3AgLSBwYWRCb3R0b207XG5cbiAgICAvLyBGaW5kIG1heCBzdGFja2VkIHRvdGFsIGZvciBzbW9vdGggYXV0by1zY2FsaW5nXG4gICAgbGV0IG1heFRvdGFsID0gMjQ7XG4gICAgZm9yIChjb25zdCBzIG9mIHNhbXBsZXMpIHtcbiAgICAgIGNvbnN0IHRvdGFsID0gcy5mbG9yYSArIHMuZ2VuZXJhbGlzdCArIHMuaGVyYml2b3JlX3NwZWMgKyBzLm1hcmluZV9mYXVuYSArIHMuYXBleF9naWFudDtcbiAgICAgIGlmICh0b3RhbCA+IG1heFRvdGFsKSBtYXhUb3RhbCA9IHRvdGFsO1xuICAgIH1cblxuICAgIGNvbnN0IHN0ZXBYID0gdyAvIChzYW1wbGVzLmxlbmd0aCAtIDEpO1xuXG4gICAgLy8gQnVpbGQgc3RhY2tlZCBjdW11bGF0aXZlIGhlaWdodHNcbiAgICBjb25zdCBiYXNlbGluZXM6IG51bWJlcltdW10gPSBbXTtcbiAgICBsZXQgcHJldiA9IG5ldyBBcnJheTxudW1iZXI+KHNhbXBsZXMubGVuZ3RoKS5maWxsKDApO1xuICAgIGZvciAoY29uc3Qgc2VyIG9mIFNFUklFUykge1xuICAgICAgY29uc3QgbmV4dCA9IHNhbXBsZXMubWFwKChzLCBpZHgpID0+IHByZXZbaWR4XSArIHNbc2VyLmtleV0pO1xuICAgICAgYmFzZWxpbmVzLnB1c2gobmV4dCk7XG4gICAgICBwcmV2ID0gbmV4dDtcbiAgICB9XG5cbiAgICAvLyBEcmF3IHN0YWNrZWQgZ2xvd2luZyBhcmVhcyBmcm9tIHRvcCBsYXllciBkb3duIHNvIGdsb3cgbGluZXMgcG9wXG4gICAgZm9yIChsZXQgc0lkeCA9IFNFUklFUy5sZW5ndGggLSAxOyBzSWR4ID49IDA7IHNJZHgtLSkge1xuICAgICAgY29uc3Qgc2VyID0gU0VSSUVTW3NJZHhdO1xuICAgICAgY29uc3QgdG9wVmFscyA9IGJhc2VsaW5lc1tzSWR4XTtcbiAgICAgIGNvbnN0IGJvdFZhbHMgPSBzSWR4ID09PSAwID8gbmV3IEFycmF5PG51bWJlcj4oc2FtcGxlcy5sZW5ndGgpLmZpbGwoMCkgOiBiYXNlbGluZXNbc0lkeCAtIDFdO1xuXG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHBhZFRvcCwgMCwgaCAtIHBhZEJvdHRvbSk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBzZXIuZmlsbFRvcCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBzZXIuZmlsbEJvdHRvbSk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2FtcGxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCB4ID0gaSAqIHN0ZXBYO1xuICAgICAgICBjb25zdCB5ID0gaCAtIHBhZEJvdHRvbSAtICh0b3BWYWxzW2ldIC8gbWF4VG90YWwpICogdXNhYmxlSDtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2Uge1xuICAgICAgICAgIGNvbnN0IHByZXZYID0gKGkgLSAxKSAqIHN0ZXBYO1xuICAgICAgICAgIGNvbnN0IHByZXZZID0gaCAtIHBhZEJvdHRvbSAtICh0b3BWYWxzW2kgLSAxXSAvIG1heFRvdGFsKSAqIHVzYWJsZUg7XG4gICAgICAgICAgY29uc3QgY3ggPSAocHJldlggKyB4KSAqIDAuNTtcbiAgICAgICAgICBjdHguYmV6aWVyQ3VydmVUbyhjeCwgcHJldlksIGN4LCB5LCB4LCB5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgZm9yIChsZXQgaSA9IHNhbXBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgeCA9IGkgKiBzdGVwWDtcbiAgICAgICAgY29uc3QgeSA9IGggLSBwYWRCb3R0b20gLSAoYm90VmFsc1tpXSAvIG1heFRvdGFsKSAqIHVzYWJsZUg7XG4gICAgICAgIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEJpb2x1bWluZXNjZW50IHRvcCByaWRnZSBzdHJva2VcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgeCA9IGkgKiBzdGVwWDtcbiAgICAgICAgY29uc3QgeSA9IGggLSBwYWRCb3R0b20gLSAodG9wVmFsc1tpXSAvIG1heFRvdGFsKSAqIHVzYWJsZUg7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIHtcbiAgICAgICAgICBjb25zdCBwcmV2WCA9IChpIC0gMSkgKiBzdGVwWDtcbiAgICAgICAgICBjb25zdCBwcmV2WSA9IGggLSBwYWRCb3R0b20gLSAodG9wVmFsc1tpIC0gMV0gLyBtYXhUb3RhbCkgKiB1c2FibGVIO1xuICAgICAgICAgIGNvbnN0IGN4ID0gKHByZXZYICsgeCkgKiAwLjU7XG4gICAgICAgICAgY3R4LmJlemllckN1cnZlVG8oY3gsIHByZXZZLCBjeCwgeSwgeCwgeSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNlci5zdHJva2U7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gc2VyLnN0cm9rZTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gNztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyB2ZXJ0aWNhbCBFeHRpbmN0aW9uIFNob2NrICYgQWRhcHRpdmUgUmFkaWF0aW9uIG1hcmtlcnNcbiAgICBjdHguZm9udCA9ICc5cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBsZXQgbGFzdExhYmVsWCA9IC0xMDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gc2FtcGxlc1tpXTtcbiAgICAgIGlmICghcy5tYXJrZXIpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgeCA9IE1hdGgucm91bmQoaSAqIHN0ZXBYKSArIDAuNTtcbiAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgcy5tYXJrZXIgPT09ICdzaG9jaydcbiAgICAgICAgICA/ICcjZmI3MTg1J1xuICAgICAgICAgIDogcy5tYXJrZXIgPT09ICdyYWRpYXRpb24nXG4gICAgICAgICAgPyAnIzM0ZDM5OSdcbiAgICAgICAgICA6ICdyZ2JhKDE0OCwxNjMsMTg0LDAuNDUpJztcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFszLCAzXSk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBjb25zdCBsYWJlbFRleHQgPSBzLm1hcmtlciA9PT0gJ3Nob2NrJyA/ICdTSE9DSycgOiBzLm1hcmtlckxhYmVsO1xuICAgICAgaWYgKGxhYmVsVGV4dCAmJiB4IC0gbGFzdExhYmVsWCA+PSA1Nikge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYWJlbFRleHQsIE1hdGgubWluKHcgLSA2NCwgeCArIDMpLCAyKTtcbiAgICAgICAgbGFzdExhYmVsWCA9IHg7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBFUkFTLCBHVUlMRFMgfSBmcm9tICcuLi9kYXRhL2VyYXMnO1xuaW1wb3J0IHsgQXVkaW9Db250cm9sbGVyIH0gZnJvbSAnLi4vc3lzdGVtcy9BdWRpb0NvbnRyb2xsZXInO1xuaW1wb3J0IHsgU2ltdWxhdGlvbkVuZ2luZSB9IGZyb20gJy4uL3N5c3RlbXMvU2ltdWxhdGlvbkVuZ2luZSc7XG5pbXBvcnQgeyBFcmFJZCwgR3VpbGRJZCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFdhdmVDaGFydFJlbmRlcmVyIH0gZnJvbSAnLi9XYXZlQ2hhcnRSZW5kZXJlcic7XG5cbmNvbnN0IERJU1BMQVlfR1VJTERTOiBHdWlsZElkW10gPSBbJ2dlbmVyYWxpc3QnLCAnYXBleF9naWFudCcsICdoZXJiaXZvcmVfc3BlYycsICdtYXJpbmVfZmF1bmEnXTtcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogU2ltdWxhdGlvbkVuZ2luZTtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9Db250cm9sbGVyO1xuICBwcml2YXRlIHdhdmVDaGFydDogV2F2ZUNoYXJ0UmVuZGVyZXI7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlcmFTdGVwcGVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBndWlsZEdyaWQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUga3BpQmlvZGl2OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBrcGlTdXJ2aXZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUga3BpTGluZWFnZXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVudlRlbXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVudk8yOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbnZDYW5vcHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVudlN1bjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjcmlzaXNCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNyaXNpc1RpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjcmlzaXNEZXNjOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb3JyaWRvckhpbnQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBsYXlQYXVzZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNob2NrOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbGVhclBhdGhzOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SYWRpYXRpb246IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZXJhQnV0dG9ucyA9IG5ldyBNYXA8RXJhSWQsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIGd1aWxkQ2FyZHMgPSBuZXcgTWFwPFxuICAgIEd1aWxkSWQsXG4gICAgeyBjYXJkOiBIVE1MRWxlbWVudDsgY291bnQ6IEhUTUxFbGVtZW50OyBzdGF0dXM6IEhUTUxFbGVtZW50OyBiYXI6IEhUTUxFbGVtZW50IH1cbiAgPigpO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogU2ltdWxhdGlvbkVuZ2luZSwgYXVkaW86IEF1ZGlvQ29udHJvbGxlcikge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5odWRPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vdmVybGF5JykhO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykhO1xuICAgIHRoaXMuZXJhU3RlcHBlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcmEtc3RlcHBlcicpITtcbiAgICB0aGlzLmd1aWxkR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlsZC1ncmlkJykhO1xuXG4gICAgdGhpcy5rcGlCaW9kaXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna3BpLWJpb2RpdmVyc2l0eScpITtcbiAgICB0aGlzLmtwaVN1cnZpdmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2twaS1zdXJ2aXZhbCcpITtcbiAgICB0aGlzLmtwaUxpbmVhZ2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2twaS1saW5lYWdlcycpITtcbiAgICB0aGlzLmVudlRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW52LXRlbXAnKSE7XG4gICAgdGhpcy5lbnZPMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbnYtbzInKSE7XG4gICAgdGhpcy5lbnZDYW5vcHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW52LWNhbm9weScpITtcbiAgICB0aGlzLmVudlN1biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbnYtc3VuJykhO1xuXG4gICAgdGhpcy5jcmlzaXNCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLWJhbm5lcicpITtcbiAgICB0aGlzLmNyaXNpc1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyaXNpcy10aXRsZScpITtcbiAgICB0aGlzLmNyaXNpc0Rlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLWRlc2MnKSE7XG4gICAgdGhpcy5jb3JyaWRvckhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29ycmlkb3ItaGludCcpITtcblxuICAgIHRoaXMuYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5QbGF5UGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXlwYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5TaG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hvY2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkNsZWFyUGF0aHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsZWFyLXBhdGhzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5SYWRpYXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJhZGlhdGlvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgY29uc3Qgd2F2ZUNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3YXZlLWNoYXJ0JykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy53YXZlQ2hhcnQgPSBuZXcgV2F2ZUNoYXJ0UmVuZGVyZXIod2F2ZUNhbnZhcyk7XG5cbiAgICB0aGlzLmJ1aWxkRXJhU3RlcHBlcigpO1xuICAgIHRoaXMuYnVpbGRHdWlsZEluc3BlY3RvcigpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRXJhU3RlcHBlcigpOiB2b2lkIHtcbiAgICB0aGlzLmVyYVN0ZXBwZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlcmEgb2YgRVJBUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdlcmEtcGlsbCc7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuPiR7ZXJhLnNob3J0TmFtZX08L3NwYW4+PHNwYW4gY2xhc3M9XCJlcmEtbWFcIj4ke2VyYS5tYX08L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdEVyYShlcmEuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmVyYVN0ZXBwZXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMuZXJhQnV0dG9ucy5zZXQoZXJhLmlkLCBidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHdWlsZEluc3BlY3RvcigpOiB2b2lkIHtcbiAgICB0aGlzLmd1aWxkR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGd1aWxkSWQgb2YgRElTUExBWV9HVUlMRFMpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBHVUlMRFNbZ3VpbGRJZF07XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdndWlsZC1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpbGQtdG9wXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJndWlsZC1uYW1lXCIgc3R5bGU9XCJjb2xvcjoke21ldGEuY29sb3JIZXh9XCI+JHttZXRhLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ3VpbGQtY291bnRcIj4wPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImd1aWxkLW1ldGFcIj5cbiAgICAgICAgICA8c3Bhbj5TcGVjOiAke01hdGgucm91bmQobWV0YS5zcGVjaWFsaXphdGlvbiAqIDEwMCl9JTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImd1aWxkLXN0YXR1c1wiPlN0YWJsZTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlsZC1iYXItYmdcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpbGQtYmFyLWZpbGxcIiBzdHlsZT1cIndpZHRoOjEwMCU7IGJhY2tncm91bmQ6JHttZXRhLmNvbG9ySGV4fVwiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmd1aWxkR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICAgIHRoaXMuZ3VpbGRDYXJkcy5zZXQoZ3VpbGRJZCwge1xuICAgICAgICBjYXJkLFxuICAgICAgICBjb3VudDogY2FyZC5xdWVyeVNlbGVjdG9yKCcuZ3VpbGQtY291bnQnKSBhcyBIVE1MRWxlbWVudCxcbiAgICAgICAgc3RhdHVzOiBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy5ndWlsZC1zdGF0dXMnKSBhcyBIVE1MRWxlbWVudCxcbiAgICAgICAgYmFyOiBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy5ndWlsZC1iYXItZmlsbCcpIGFzIEhUTUxFbGVtZW50LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRHYW1lKCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEFjdGlvbik7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSBzdGFydEFjdGlvbigpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc3RhcnRBY3Rpb24oKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdyJyAmJiB0aGlzLnNpbS5yYWRpYXRpb25SZWFkeSkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlclJhZGlhdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlQYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlUGF1c2UoKSk7XG5cbiAgICB0aGlzLmJ0blNwZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2ltU3BlZWQgPSB0aGlzLnNpbS5zaW1TcGVlZCA9PT0gMSA/IDIgOiAxO1xuICAgICAgdGhpcy51cGRhdGVBbGwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2hvY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0ucGhhc2UgPT09ICdzdGFibGUnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2hvY2snLCAwLjkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgfVxuICAgICAgdGhpcy5zaW0udHJpZ2dlclNob2NrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsZWFyUGF0aHMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5jbGVhckNvcnJpZG9ycygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICAgICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJhZGlhdGlvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudHJpZ2dlclJhZGlhdGlvbigpKTtcblxuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnJlc2V0RWNvc3lzdGVtKCk7XG4gICAgICB0aGlzLnNpbS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIExpc3RlbiB0byBzaW11bGF0aW9uIGV2ZW50c1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZS1jaGFuZ2VkJywgKCkgPT4gdGhpcy51cGRhdGVBbGwoKSk7XG4gICAgdGhpcy5zaW0ub24oJ3NjcmVlbi1jaGFuZ2VkJywgKCkgPT4gdGhpcy51cGRhdGVBbGwoKSk7XG4gICAgdGhpcy5zaW0ub24oJ3Nob2NrLXN0YXJ0ZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3Nob2NrJywgMC44NSk7XG4gICAgICB0aGlzLnVwZGF0ZUFsbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdzaG9jay1lbmRlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZXJhX2NsZWFyJywgMC44KTtcbiAgICAgIHRoaXMudXBkYXRlQWxsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ2NvcnJpZG9yLWNyZWF0ZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvcnJpZG9yJywgMC43NSk7XG4gICAgICB0aGlzLnVwZGF0ZUFsbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdzcGVjaWVzLWV4dGluY3QnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dhcm5pbmcnLCAwLjQ1KTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbigncmFkaWF0aW9uLWJ1cnN0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyYWRpYXRpb24nLCAwLjkpO1xuICAgICAgdGhpcy51cGRhdGVBbGwoKTtcbiAgICB9KTtcblxuICAgIC8vIFRvdWNoLWF3YXJlIGNvcnJpZG9yIGhpbnRcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5jb3JyaWRvckhpbnQudGV4dENvbnRlbnQgPSBpc0NvYXJzZVxuICAgICAgPyAnU3dpcGUgYmlvbWUgXHUyMTkyIHJlZnVnZSdcbiAgICAgIDogJ0RyYWcgYmlvbWUgXHUyMTkyIHJlZnVnZSc7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnNpbS5wYXVzZWQgPSAhdGhpcy5zaW0ucGF1c2VkO1xuICAgIHRoaXMudXBkYXRlQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJSYWRpYXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2ltLnRyaWdnZXJBZGFwdGl2ZVJhZGlhdGlvbigpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUFsbCgpOiB2b2lkIHtcbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgdGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcblxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyU3VtbWFyeSgpO1xuICAgIH1cblxuICAgIGNvbnN0IGVyYSA9IHRoaXMuc2ltLmN1cnJlbnRFcmE7XG5cbiAgICAvLyBFcmEgc3RlcHBlciBwaWxsc1xuICAgIGZvciAoY29uc3QgZSBvZiBFUkFTKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmVyYUJ1dHRvbnMuZ2V0KGUuaWQpO1xuICAgICAgaWYgKCFidG4pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXNDdXJyZW50ID0gZS5pZCA9PT0gZXJhLmlkO1xuICAgICAgY29uc3QgaXNDb21wbGV0ZWQgPSB0aGlzLnNpbS5jb21wbGV0ZWRFcmFzLmhhcyhlLmlkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpc0N1cnJlbnQgJiYgdGhpcy5zaW0ucGhhc2UgIT09ICdzaG9jaycpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3Nob2NraW5nJywgaXNDdXJyZW50ICYmIHRoaXMuc2ltLnBoYXNlID09PSAnc2hvY2snKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdjb21wbGV0ZWQnLCBpc0NvbXBsZXRlZCAmJiAhaXNDdXJyZW50KTtcbiAgICB9XG5cbiAgICAvLyBLUElzXG4gICAgY29uc3QgYWxpdmUgPSB0aGlzLnNpbS5nZXRBbGl2ZVNwZWNpZXMoKTtcbiAgICB0aGlzLmtwaUJpb2Rpdi50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLmJpb2RpdmVyc2l0eX0lYDtcbiAgICB0aGlzLmtwaUJpb2Rpdi5jbGFzc05hbWUgPSBga3BpLXZhbHVlICR7XG4gICAgICB0aGlzLnNpbS5iaW9kaXZlcnNpdHkgPCAzNSA/ICdkYW5nZXInIDogdGhpcy5zaW0uYmlvZGl2ZXJzaXR5IDwgNjUgPyAnd2FybicgOiAnJ1xuICAgIH1gO1xuXG4gICAgdGhpcy5rcGlTdXJ2aXZhbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLnN1cnZpdmFsUmF0ZX0lYDtcbiAgICB0aGlzLmtwaVN1cnZpdmFsLmNsYXNzTmFtZSA9IGBrcGktdmFsdWUgJHtcbiAgICAgIHRoaXMuc2ltLnN1cnZpdmFsUmF0ZSA8IDQ1ID8gJ2RhbmdlcicgOiB0aGlzLnNpbS5zdXJ2aXZhbFJhdGUgPCA3NSA/ICd3YXJuJyA6ICdnb29kJ1xuICAgIH1gO1xuICAgIHRoaXMua3BpTGluZWFnZXMudGV4dENvbnRlbnQgPSBTdHJpbmcoYWxpdmUubGVuZ3RoKTtcblxuICAgIC8vIEVudmlyb25tZW50IHRlbGVtZXRyeVxuICAgIGNvbnN0IHRlbXBWYWwgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLmVudi50ZW1wQyk7XG4gICAgdGhpcy5lbnZUZW1wLnRleHRDb250ZW50ID0gYCR7dGVtcFZhbCA+PSAwID8gJysnIDogJyd9JHt0ZW1wVmFsfVx1MDBCMENgO1xuICAgIHRoaXMuZW52VGVtcC5zdHlsZS5jb2xvciA9IHRlbXBWYWwgPiAyNSA/ICcjZmI3MTg1JyA6IHRlbXBWYWwgPCAxMCA/ICcjMzhiZGY4JyA6ICcjZTZlZGYzJztcblxuICAgIGNvbnN0IG8yVmFsID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5lbnYub2NlYW5PMik7XG4gICAgdGhpcy5lbnZPMi50ZXh0Q29udGVudCA9IGAke28yVmFsfSVgO1xuICAgIHRoaXMuZW52TzIuc3R5bGUuY29sb3IgPSBvMlZhbCA8IDQ1ID8gJyNhNzhiZmEnIDogJyNlNmVkZjMnO1xuXG4gICAgY29uc3QgY2Fub3B5VmFsID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5lbnYuY2Fub3B5TGVhdmVzKTtcbiAgICB0aGlzLmVudkNhbm9weS50ZXh0Q29udGVudCA9IGAke2Nhbm9weVZhbH0lYDtcbiAgICB0aGlzLmVudkNhbm9weS5zdHlsZS5jb2xvciA9IGNhbm9weVZhbCA8IDQ1ID8gJyNmYmJmMjQnIDogJyMzNGQzOTknO1xuXG4gICAgY29uc3Qgc3VuVmFsID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5lbnYuc3VubGlnaHQpO1xuICAgIHRoaXMuZW52U3VuLnRleHRDb250ZW50ID0gYCR7c3VuVmFsfSVgO1xuICAgIHRoaXMuZW52U3VuLnN0eWxlLmNvbG9yID0gc3VuVmFsIDwgNTAgPyAnI2U4NzlmOScgOiAnI2U2ZWRmMyc7XG5cbiAgICAvLyBDb250cm9sc1xuICAgIHRoaXMuYnRuUGxheVBhdXNlLnRleHRDb250ZW50ID0gdGhpcy5zaW0ucGF1c2VkID8gJ1BMQVknIDogJ1BBVVNFJztcbiAgICB0aGlzLmJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uc2ltU3BlZWR9eGA7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnTVVURUQnIDogJ1NGWCBPTic7XG5cbiAgICBpZiAodGhpcy5zaW0ucGhhc2UgPT09ICdzdGFibGUnKSB7XG4gICAgICB0aGlzLmJ0blNob2NrLnRleHRDb250ZW50ID0gJ1RSSUdHRVIgU0hPQ0snO1xuICAgICAgdGhpcy5idG5TaG9jay5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0ucGhhc2UgPT09ICdzaG9jaycpIHtcbiAgICAgIGNvbnN0IHJlbSA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChlcmEuc2hvY2tEdXJhdGlvblNlYyAtIHRoaXMuc2ltLnBoYXNlVGltZXIpKTtcbiAgICAgIHRoaXMuYnRuU2hvY2sudGV4dENvbnRlbnQgPSBgU0hPQ0sgJHtyZW19c2A7XG4gICAgICB0aGlzLmJ0blNob2NrLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5TaG9jay50ZXh0Q29udGVudCA9XG4gICAgICAgIHRoaXMuc2ltLmN1cnJlbnRFcmFJbmRleCA8IEVSQVMubGVuZ3RoIC0gMSA/ICdORVhUIEVSQSBcdTIxOTInIDogJ1ZJRVcgUkVQT1JUJztcbiAgICAgIHRoaXMuYnRuU2hvY2suZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDcmlzaXMgYmFubmVyXG4gICAgdGhpcy5jcmlzaXNCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnYWxlcnQnLCAncmVjb3ZlcnknKTtcbiAgICBpZiAodGhpcy5zaW0ucGhhc2UgPT09ICdzaG9jaycpIHtcbiAgICAgIHRoaXMuY3Jpc2lzQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLmNyaXNpc1RpdGxlLnRleHRDb250ZW50ID0gZXJhLnNob2NrVGl0bGU7XG4gICAgICB0aGlzLmNyaXNpc0Rlc2MudGV4dENvbnRlbnQgPSBlcmEuc2hvY2tTdW1tYXJ5O1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0ucGhhc2UgPT09ICdyZWNvdmVyeScpIHtcbiAgICAgIHRoaXMuY3Jpc2lzQmFubmVyLmNsYXNzTGlzdC5hZGQoJ3JlY292ZXJ5Jyk7XG4gICAgICB0aGlzLmNyaXNpc1RpdGxlLnRleHRDb250ZW50ID0gYCR7ZXJhLm5hbWUudG9VcHBlckNhc2UoKX0gQk9UVExFTkVDSyBTVVJWSVZFRGA7XG4gICAgICB0aGlzLmNyaXNpc0Rlc2MudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5yYWRpYXRpb25SZWFkeVxuICAgICAgICA/ICdFbXB0eSBuaWNoZXMgZGV0ZWN0ZWQhIFRyaWdnZXIgYW4gQWRhcHRpdmUgUmFkaWF0aW9uIEJ1cnN0IHNvIHN1cnZpdmluZyBnZW5lcmFsaXN0cyBkaXZlcnNpZnkgaW50byBuZXcgbGluZWFnZXMuJ1xuICAgICAgICA6ICdOZXcgc3BlY2lhbGl6ZWQgbGluZWFnZXMgYXJlIHJhZGlhdGluZyBhY3Jvc3MgdGhlIGNvbnRpbmVudHMuIEFkdmFuY2UgdG8gdGhlIG5leHQgZ2VvbG9naWNhbCBlcmEgd2hlbiByZWFkeS4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNyaXNpc1RpdGxlLnRleHRDb250ZW50ID0gYCR7ZXJhLm5hbWUudG9VcHBlckNhc2UoKX0gKCR7ZXJhLm1hfSkgXHUyMDE0IFBSRVBBUkVgO1xuICAgICAgdGhpcy5jcmlzaXNEZXNjLnRleHRDb250ZW50ID0gYERyYXcgZ2xvd2luZyBtaWdyYXRpb24gY29ycmlkb3JzIHRvd2FyZCAke1xuICAgICAgICBlcmEuc2FmZVJlZnVnZSA9PT0gJ2hpZ2hsYW5kX3JlZnVnZScgPyAnSGlnaGxhbmQgUmVmdWdlJyA6ICdMdXNoIENhbm9weSdcbiAgICAgIH0sIHRoZW4gY2xpY2sgVFJJR0dFUiBTSE9DSy5gO1xuICAgIH1cblxuICAgIC8vIEVjb2xvZ2ljYWwgTmljaGUgSW5zcGVjdG9yIGNhcmRzXG4gICAgY29uc3QgY291bnRzID0gdGhpcy5zaW0uZ2V0R3VpbGRDb3VudHMoKTtcbiAgICBmb3IgKGNvbnN0IGd1aWxkSWQgb2YgRElTUExBWV9HVUlMRFMpIHtcbiAgICAgIGNvbnN0IHVpID0gdGhpcy5ndWlsZENhcmRzLmdldChndWlsZElkKTtcbiAgICAgIGlmICghdWkpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgbm9kZXMgPSBhbGl2ZS5maWx0ZXIoKHMpID0+IHMuZ3VpbGQgPT09IGd1aWxkSWQpO1xuICAgICAgY29uc3QgYXZnSGVhbHRoID1cbiAgICAgICAgbm9kZXMubGVuZ3RoID4gMFxuICAgICAgICAgID8gbm9kZXMucmVkdWNlKChhLCBuKSA9PiBhICsgbi5oZWFsdGgsIDApIC8gbm9kZXMubGVuZ3RoXG4gICAgICAgICAgOiAwO1xuICAgICAgY29uc3QgYW55UGl2b3RpbmcgPSBub2Rlcy5zb21lKChuKSA9PiBuLnBpdm90ZWRUb1Jvb3RzKTtcbiAgICAgIGNvbnN0IGFueVN0cmVzc2VkID0gbm9kZXMuc29tZSgobikgPT4gbi5zdHJlc3NlZCk7XG4gICAgICBjb25zdCBzdHJlc3NOb3RlID0gbm9kZXMuZmluZCgobikgPT4gbi5zdHJlc3NlZCk/LnN0cmVzc1JlYXNvbiA/PyAnJztcblxuICAgICAgdWkuY291bnQudGV4dENvbnRlbnQgPSBgJHtjb3VudHNbZ3VpbGRJZF19IGhlcmRzYDtcbiAgICAgIHVpLmJhci5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoYXZnSGVhbHRoKX0lYDtcblxuICAgICAgdWkuY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdzdHJlc3NlZCcsIGFueVN0cmVzc2VkKTtcbiAgICAgIHVpLmNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgncGl2b3RpbmcnLCBhbnlQaXZvdGluZyAmJiAhYW55U3RyZXNzZWQpO1xuXG4gICAgICBpZiAobm9kZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHVpLnN0YXR1cy50ZXh0Q29udGVudCA9ICdFWFRJTkNUJztcbiAgICAgICAgdWkuc3RhdHVzLnN0eWxlLmNvbG9yID0gJyNmYjcxODUnO1xuICAgICAgfSBlbHNlIGlmIChhbnlQaXZvdGluZykge1xuICAgICAgICB1aS5zdGF0dXMudGV4dENvbnRlbnQgPSAnUGl2b3Rpbmc6IFJvb3RzL0JhcmsnO1xuICAgICAgICB1aS5zdGF0dXMuc3R5bGUuY29sb3IgPSAnIzIyZDNlZSc7XG4gICAgICB9IGVsc2UgaWYgKGFueVN0cmVzc2VkKSB7XG4gICAgICAgIHVpLnN0YXR1cy50ZXh0Q29udGVudCA9IHN0cmVzc05vdGUgfHwgJ0NvbGxhcHNpbmcnO1xuICAgICAgICB1aS5zdGF0dXMuc3R5bGUuY29sb3IgPSAnI2ZiNzE4NSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB1aS5zdGF0dXMudGV4dENvbnRlbnQgPSAnVGhyaXZpbmcnO1xuICAgICAgICB1aS5zdGF0dXMuc3R5bGUuY29sb3IgPSAnIzM0ZDM5OSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWRhcHRpdmUgUmFkaWF0aW9uIGJ1dHRvblxuICAgIHRoaXMuYnRuUmFkaWF0aW9uLmRpc2FibGVkID0gIXRoaXMuc2ltLnJhZGlhdGlvblJlYWR5O1xuICAgIHRoaXMuYnRuUmFkaWF0aW9uLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgdGhpcy5zaW0ucmFkaWF0aW9uUmVhZHkpO1xuICAgIHRoaXMuYnRuUmFkaWF0aW9uLnRleHRDb250ZW50ID0gdGhpcy5zaW0ucmFkaWF0aW9uUmVhZHlcbiAgICAgID8gJ1x1MjcyNiBUUklHR0VSIEFEQVBUSVZFIFJBRElBVElPTiBCVVJTVCdcbiAgICAgIDogdGhpcy5zaW0ucmFkaWF0aW9uVHJpZ2dlcmVkSW5FcmFcbiAgICAgID8gJ1JBRElBVElPTiBDT01QTEVURSBcdTIwMTQgQURWQU5DRSBFUkEnXG4gICAgICA6ICdBREFQVElWRSBSQURJQVRJT04gKFNVUlZJVkUgU0hPQ0spJztcblxuICAgIC8vIFdhdmUgY2hhcnRcbiAgICB0aGlzLndhdmVDaGFydC5yZW5kZXIodGhpcy5zaW0ud2F2ZUhpc3RvcnkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdW1tYXJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGFsaXZlID0gdGhpcy5zaW0uZ2V0QWxpdmVTcGVjaWVzKCkubGVuZ3RoO1xuICAgIGNvbnN0IHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgICBjb25zdCBzdWJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN1YnRpdGxlJykhO1xuICAgIGNvbnN0IGJpb2RpdkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1iaW9kaXYnKSE7XG4gICAgY29uc3QgZ2VuRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWdlbi1yYXRlJykhO1xuICAgIGNvbnN0IHNwZWNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc3BlYy1yYXRlJykhO1xuICAgIGNvbnN0IGxpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcmEtcmVwb3J0LWxpc3QnKSE7XG5cbiAgICB0aXRsZUVsLnRleHRDb250ZW50ID1cbiAgICAgIGFsaXZlID4gMCA/ICdCSUcgRklWRSBTVFJBVEEgQU5BTFlTSVMgQ09NUExFVEUnIDogJ1RPVEFMIEJJT1NQSEVSRSBDT0xMQVBTRSc7XG4gICAgc3ViRWwudGV4dENvbnRlbnQgPVxuICAgICAgYWxpdmUgPiAwXG4gICAgICAgID8gJ0Fjcm9zcyBmaXZlIGdsb2JhbCBleHRpbmN0aW9uIGJvdHRsZW5lY2tzLCBhZGFwdGFibGUgZ2VuZXJhbGlzdHMgY29uc2lzdGVudGx5IG91dGxhc3RlZCBoeXBlci1zcGVjaWFsaXplZCBhcGV4IGdpYW50cyBhbmQgc2VlZGVkIGVhY2ggc3Vic2VxdWVudCBhZGFwdGl2ZSByYWRpYXRpb24uJ1xuICAgICAgICA6ICdBbGwgbGluZWFnZXMgcGVyaXNoZWQgYmVmb3JlIHJlYWNoaW5nIHRoZSBDZW5vem9pYy4gRHJhdyBtaWdyYXRpb24gY29ycmlkb3JzIGVhcmx5IHRvIGd1aWRlIHZ1bG5lcmFibGUgaGVyZHMgaW50byBIaWdobGFuZCBSZWZ1Z2UuJztcblxuICAgIGJpb2RpdkVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uYmlvZGl2ZXJzaXR5fSVgO1xuICAgIGNvbnN0IGdlblBjdCA9IE1hdGgubWluKFxuICAgICAgMTAwLFxuICAgICAgTWF0aC5yb3VuZChcbiAgICAgICAgKHRoaXMuc2ltLnRvdGFsR2VuZXJhbGlzdFN1cnZpdmFscyAvIE1hdGgubWF4KDEsIHRoaXMuc2ltLnRvdGFsR2VuZXJhbGlzdFN0YXJ0KSkgKiAxMDBcbiAgICAgIClcbiAgICApO1xuICAgIGNvbnN0IHNwZWNQY3QgPSBNYXRoLm1pbihcbiAgICAgIDEwMCxcbiAgICAgIE1hdGgucm91bmQoXG4gICAgICAgICh0aGlzLnNpbS50b3RhbFNwZWNpYWxpc3RTdXJ2aXZhbHMgLyBNYXRoLm1heCgxLCB0aGlzLnNpbS50b3RhbFNwZWNpYWxpc3RTdGFydCkpICogMTAwXG4gICAgICApXG4gICAgKTtcbiAgICBnZW5FbC50ZXh0Q29udGVudCA9IGAke2dlblBjdH0lYDtcbiAgICBzcGVjRWwudGV4dENvbnRlbnQgPSBgJHtzcGVjUGN0fSVgO1xuXG4gICAgbGlzdEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNpbS5lcmFSZXBvcnRzKSB7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnZXJhLXJlcG9ydC1yb3cnO1xuICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4+PHN0cm9uZz4ke3IuZXJhTmFtZX08L3N0cm9uZz4gKCR7ci5tYX0pPC9zcGFuPlxuICAgICAgICA8c3Bhbj5TdXJ2aXZhbDogPHN0cm9uZyBzdHlsZT1cImNvbG9yOiMzNGQzOTlcIj4ke3Iuc3Vydml2YWxSYXRlfSU8L3N0cm9uZz4gXHUyMDIyIEdlbjogJHtyLmdlbmVyYWxpc3RTdXJ2aXZlZH0gfCBTcGVjOiAke3Iuc3BlY2lhbGlzdFN1cnZpdmVkfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBsaXN0RWwuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVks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USxpQkFBaUIsb0JBQW9CLENBQUMsT0FBTztBQUM5RCxTQUFHLGVBQWU7QUFBQSxJQUNwQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixjQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsY0FBTSxRQUFRLE1BQU0sQ0FBQztBQUNyQixlQUFPO0FBQUEsVUFDTCxRQUFRLElBQUk7QUFBQSxVQUNaLE9BQU8sSUFBSTtBQUFBLFVBQ1gsT0FBTyxNQUFNO0FBQUEsVUFDYixLQUFLLElBQUksV0FBVztBQUFBLFVBQ3BCLE9BQU8sSUFBSTtBQUFBLFVBQ1gsY0FBYyxJQUFJO0FBQUEsVUFDbEIsY0FBYyxJQUFJO0FBQUEsVUFDbEIsZ0JBQWdCLE1BQU07QUFBQSxVQUN0QixnQkFBZ0IsSUFBSTtBQUFBLFVBQ3BCLFdBQVcsSUFBSSxVQUFVO0FBQUEsVUFDekIsUUFBUSxRQUFRLEVBQUUsR0FBRyxLQUFLLE1BQU0sTUFBTSxJQUFJLEdBQUksR0FBRyxHQUFHLEtBQUssTUFBTSxNQUFNLElBQUksR0FBSSxFQUFFLElBQUksRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsUUFDbEc7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sU0FBUyxJQUFJO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxNQUFNLENBQUM7QUFDdEQsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxNQUFNO0FBQUEsUUFDakI7QUFDQSxZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUztBQUNiLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxTQUFTO0FBQ2IsWUFBSSxVQUFVO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLFVBQVU7QUFDZCxZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsZUFBZTtBQUNiLFlBQUksYUFBYTtBQUNqQixZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsbUJBQW1CO0FBQ2pCLFlBQUkseUJBQXlCO0FBQzdCLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxVQUFVLE9BQWM7QUFDdEIsWUFBSSxVQUFVLEtBQUs7QUFDbkIsWUFBSSxVQUFVO0FBQUEsTUFDaEI7QUFBQSxNQUNBLGVBQWUsTUFBZSxJQUFhO0FBQ3pDLFlBQUkscUJBQXFCLE1BQU0sRUFBRTtBQUNqQyxZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
