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

  // ../tmp/pf-build-phaser-shim-pnt2xY/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-pnt2xY/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/AtlasScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/linguistics.ts
  var HOMELAND_POS = { nx: 0.4, ny: 0.37 };
  var REGIONS = {
    highland: {
      id: "highland",
      name: "Highland",
      dialect: "Khoric",
      barrier: "Northern Peaks",
      nx: 0.44,
      ny: 0.19,
      color: 12086074,
      hexColor: "#b86b3a"
    },
    archipelago: {
      id: "archipelago",
      name: "Archipelago",
      dialect: "Pelagic",
      barrier: "Eastern Strait",
      nx: 0.74,
      ny: 0.49,
      color: 2849420,
      hexColor: "#2b7a8c"
    },
    valley: {
      id: "valley",
      name: "River Valley",
      dialect: "Deltan",
      barrier: "Western Gorge",
      nx: 0.22,
      ny: 0.72,
      color: 3898708,
      hexColor: "#3b7d54"
    },
    steppe: {
      id: "steppe",
      name: "Steppe",
      dialect: "Veldic",
      barrier: "Southern Ridge",
      nx: 0.62,
      ny: 0.76,
      color: 10910766,
      hexColor: "#a67c2e"
    }
  };
  var REGION_ORDER = ["highland", "archipelago", "valley", "steppe"];
  function applySoundShift(word, rule) {
    return word.split(rule.from).join(rule.to);
  }
  function evolveWordForRegion(protoRoot, regionId, rules, appliedRuleIds) {
    let current = protoRoot;
    for (const rule of rules) {
      if (rule.regionId === regionId && appliedRuleIds.has(rule.id)) {
        current = applySoundShift(current, rule);
      }
    }
    return current;
  }
  function getAttestedWord(era, wordIndex, regionId, appliedRuleIds, tradeApplied) {
    const proto = era.words[wordIndex].root;
    if (tradeApplied) {
      const borrowing = era.borrowings.find(
        (b) => b.wordIndex === wordIndex && b.toRegion === regionId
      );
      if (borrowing) {
        const donorWord = evolveWordForRegion(proto, borrowing.fromRegion, era.rules, appliedRuleIds);
        return { word: donorWord, isLoanword: true, donorRegion: borrowing.fromRegion };
      }
    }
    return {
      word: evolveWordForRegion(proto, regionId, era.rules, appliedRuleIds),
      isLoanword: false,
      donorRegion: null
    };
  }
  var ERAS = [
    {
      id: 1,
      roman: "I",
      name: "The First Split",
      subtitle: "Four migrating tribes cross mountains, rivers, and straits\u2014each developing a distinct sound law.",
      words: [
        {
          id: "e1_pater",
          root: "pater",
          meaning: "father",
          candidates: ["pater", "poter", "patel", "peter"],
          hint: "All four dialects follow their own laws cleanly here! Reverse Highland (o \u2192 a) or Archipelago (l \u2192 r)."
        },
        {
          id: "e1_mater",
          root: "mater",
          meaning: "mother",
          candidates: ["moter", "mater", "meter", "matel"],
          hint: `River Valley shifts a \u2192 e, yet its word has "o" instead of "e"\u2014it borrowed Highland's form!`
        },
        {
          id: "e1_kard",
          root: "kard",
          meaning: "heart",
          candidates: ["kord", "kald", "kard", "kerd"],
          hint: `Archipelago always turns r \u2192 l, yet "kaard" keeps its "r" and has Steppe's doubled "aa"!`
        }
      ],
      rules: [
        {
          id: "e1_r1",
          regionId: "highland",
          label: "a \u2192 o",
          title: "Highland Rounding",
          description: 'Vowel "a" rounds into "o" across the peaks.',
          from: "a",
          to: "o"
        },
        {
          id: "e1_r2",
          regionId: "archipelago",
          label: "r \u2192 l",
          title: "Pelagic Liquid Shift",
          description: 'Trilled "r" softens to "l" on the islands.',
          from: "r",
          to: "l"
        },
        {
          id: "e1_r3",
          regionId: "valley",
          label: "a \u2192 e",
          title: "Deltan Fronting",
          description: 'Low "a" raises toward "e" in the river delta.',
          from: "a",
          to: "e"
        },
        {
          id: "e1_r4",
          regionId: "steppe",
          label: "a \u2192 aa",
          title: "Veldic Lengthening",
          description: 'Open "a" stretches into a long vowel "aa".',
          from: "a",
          to: "aa"
        }
      ],
      borrowings: [
        {
          wordIndex: 1,
          fromRegion: "highland",
          toRegion: "valley",
          routeType: "pass",
          note: 'Highland merchants traded "moter" down into River Valley.'
        },
        {
          wordIndex: 2,
          fromRegion: "steppe",
          toRegion: "archipelago",
          routeType: "sea",
          note: 'Steppe seafarers carried "kaard" across the eastern strait.'
        }
      ]
    },
    {
      id: 2,
      roman: "II",
      name: "Mountain & Sea",
      subtitle: "Generations pass and each dialect stacks two consecutive sound shifts, deepening divergence.",
      words: [
        {
          id: "e2_nokt",
          root: "nokt",
          meaning: "night",
          candidates: ["nokt", "noht", "nekt", "nukd"],
          hint: 'Steppe does not shift k \u2192 h, so "noht" must have arrived by sea from the Archipelago.'
        },
        {
          id: "e2_wodr",
          root: "wodr",
          meaning: "water",
          candidates: ["wudr", "wodr", "wedr", "wotr"],
          hint: `Highland shifts o \u2192 u, yet it says "wedr" with River Valley's "e"!`
        },
        {
          id: "e2_star",
          root: "star",
          meaning: "star",
          candidates: ["sdar", "stal", "stor", "star"],
          hint: 'River Valley shifts s \u2192 sh, not r \u2192 l. "stal" is a maritime loanword from the Archipelago!'
        }
      ],
      rules: [
        {
          id: "e2_r1",
          regionId: "highland",
          label: "t \u2192 d, o \u2192 u",
          title: "Highland Voicing",
          description: 'Stops voice (t \u2192 d) and "o" raises to "u".',
          from: "t",
          to: "d"
        },
        {
          id: "e2_r1b",
          regionId: "highland",
          label: "o \u2192 u",
          title: "Highland Raising",
          description: 'Mid vowel "o" rises to "u".',
          from: "o",
          to: "u"
        },
        {
          id: "e2_r2",
          regionId: "archipelago",
          label: "r \u2192 l",
          title: "Island Lateralization",
          description: '"r" shifts to "l" across the archipelago.',
          from: "r",
          to: "l"
        },
        {
          id: "e2_r2b",
          regionId: "archipelago",
          label: "k \u2192 h",
          title: "Island Spirantization",
          description: 'Hard "k" breathes into "h".',
          from: "k",
          to: "h"
        },
        {
          id: "e2_r3",
          regionId: "valley",
          label: "o \u2192 e",
          title: "Valley Unrounding",
          description: 'Rounded "o" fronts to "e".',
          from: "o",
          to: "e"
        },
        {
          id: "e2_r3b",
          regionId: "valley",
          label: "s \u2192 sh",
          title: "Valley Palatalization",
          description: 'Initial "s" softens to "sh".',
          from: "s",
          to: "sh"
        },
        {
          id: "e2_r4",
          regionId: "steppe",
          label: "d \u2192 t",
          title: "Steppe Devoicing",
          description: 'Voiced "d" hardens to "t".',
          from: "d",
          to: "t"
        },
        {
          id: "e2_r4b",
          regionId: "steppe",
          label: "a \u2192 o",
          title: "Steppe Backing",
          description: 'Open "a" darkens into "o".',
          from: "a",
          to: "o"
        }
      ],
      borrowings: [
        {
          wordIndex: 0,
          fromRegion: "archipelago",
          toRegion: "steppe",
          routeType: "sea",
          note: 'Archipelago navigators brought "noht" to Steppe ports.'
        },
        {
          wordIndex: 1,
          fromRegion: "valley",
          toRegion: "highland",
          routeType: "pass",
          note: 'River Valley traders carried "wedr" up into the Highlands.'
        },
        {
          wordIndex: 2,
          fromRegion: "archipelago",
          toRegion: "valley",
          routeType: "sea",
          note: 'Pelagic astronomers lent "stal" to River Valley harbors.'
        }
      ]
    },
    {
      id: 3,
      roman: "III",
      name: "The Great Trade Web",
      subtitle: "Centuries of maritime and overland commerce entangle all four dialects. Untangle the true etymologies!",
      words: [
        {
          id: "e3_pisk",
          root: "pisk",
          meaning: "fish",
          candidates: ["fisk", "pisk", "pihk", "pisg"],
          hint: 'River Valley has no s \u2192 h shift\u2014its "pihk" was borrowed from Archipelago fishermen!'
        },
        {
          id: "e3_dent",
          root: "dent",
          meaning: "tooth",
          candidates: ["tent", "dind", "demt", "dent"],
          hint: 'Archipelago never shifts n \u2192 m; "demt" came from Steppe caravans.'
        },
        {
          id: "e3_ped",
          root: "ped",
          meaning: "foot",
          candidates: ["fet", "pid", "ped", "fed"],
          hint: 'Steppe does not apply p \u2192 f or d \u2192 t; "fet" is a Highland loanword.'
        },
        {
          id: "e3_sunu",
          root: "sunu",
          meaning: "son",
          candidates: ["sunu", "hono", "sumu", "suno"],
          hint: 'Highland does not shift s \u2192 h or u \u2192 o; "hono" is borrowed from the Archipelago!'
        }
      ],
      rules: [
        {
          id: "e3_r1",
          regionId: "highland",
          label: "p \u2192 f",
          title: "Highland Fricativization",
          description: 'Bilabial "p" softens to "f".',
          from: "p",
          to: "f"
        },
        {
          id: "e3_r1b",
          regionId: "highland",
          label: "d \u2192 t",
          title: "Highland Hardening",
          description: 'Voiced "d" shifts to "t".',
          from: "d",
          to: "t"
        },
        {
          id: "e3_r2",
          regionId: "archipelago",
          label: "s \u2192 h",
          title: "Pelagic Debuccalization",
          description: '"s" softens into breathy "h".',
          from: "s",
          to: "h"
        },
        {
          id: "e3_r2b",
          regionId: "archipelago",
          label: "u \u2192 o",
          title: "Pelagic Lowering",
          description: 'High "u" lowers to "o".',
          from: "u",
          to: "o"
        },
        {
          id: "e3_r3",
          regionId: "valley",
          label: "e \u2192 i",
          title: "Deltan Raising",
          description: 'Mid vowel "e" rises to "i".',
          from: "e",
          to: "i"
        },
        {
          id: "e3_r3b",
          regionId: "valley",
          label: "t \u2192 d",
          title: "Deltan Voicing",
          description: 'Final "t" voices into "d".',
          from: "t",
          to: "d"
        },
        {
          id: "e3_r4",
          regionId: "steppe",
          label: "k \u2192 g",
          title: "Steppe Lenition",
          description: 'Velar "k" voices into "g".',
          from: "k",
          to: "g"
        },
        {
          id: "e3_r4b",
          regionId: "steppe",
          label: "n \u2192 m",
          title: "Steppe Labialization",
          description: 'Nasal "n" shifts to "m".',
          from: "n",
          to: "m"
        }
      ],
      borrowings: [
        {
          wordIndex: 0,
          fromRegion: "archipelago",
          toRegion: "valley",
          routeType: "sea",
          note: 'Island fleets traded "pihk" along the River Valley delta.'
        },
        {
          wordIndex: 1,
          fromRegion: "steppe",
          toRegion: "archipelago",
          routeType: "sea",
          note: 'Steppe bone-carvers introduced "demt" to island markets.'
        },
        {
          wordIndex: 2,
          fromRegion: "highland",
          toRegion: "steppe",
          routeType: "pass",
          note: 'Highland guides brought "fet" to the southern plains.'
        },
        {
          wordIndex: 3,
          fromRegion: "archipelago",
          toRegion: "highland",
          routeType: "sea",
          note: 'Pelagic envoys popularized "hono" in the Highlands.'
        }
      ]
    }
  ];
  var TOTAL_ROOTS = ERAS.reduce((acc, era) => acc + era.words.length, 0);
  function getRegionLawSummary(era, regionId) {
    const regionRules = era.rules.filter((r) => r.regionId === regionId);
    return regionRules.map((r) => `${r.from} \u2192 ${r.to}`).join(", ");
  }

  // src/scenes/AtlasScene.ts
  var AtlasScene = class extends import_phaser.default.Scene {
    bus;
    mapImg;
    compassImg;
    waveGfx;
    pathGfx;
    threadGfx;
    sparkGfx;
    homelandContainer;
    homelandSprite;
    homelandHalo;
    homelandTitle;
    homelandRootText;
    pins = {};
    tradeShip;
    goldenThreads = [];
    activeShipAnim = null;
    shiftPulse = null;
    pops = [];
    waves = [];
    elapsed = 0;
    // Map transform in screen space
    mapRect = { x: 0, y: 0, w: 1280, h: 720, scale: 1 };
    renderState = {
      screen: "title",
      phase: "evolution",
      homelandLabel: "*pater",
      regionWords: {
        highland: "pater",
        archipelago: "pater",
        valley: "pater",
        steppe: "pater"
      },
      flaggedRegion: null,
      solvedCognates: [],
      solvedLoanword: null,
      appliedRegions: /* @__PURE__ */ new Set()
    };
    onResizeBound;
    constructor() {
      super({ key: "AtlasScene" });
    }
    init(data) {
      if (data?.bus) {
        this.bus = data.bus;
      } else if (!this.bus) {
        this.bus = this.registry.get("bus") ?? new eventemitter3_default();
      }
      this.goldenThreads = [];
      this.activeShipAnim = null;
      this.shiftPulse = null;
      this.pops = [];
      this.elapsed = 0;
    }
    preload() {
      this.load.image("atlas_map", "assets/backgrounds/atlas_map.png");
      this.load.image("pin_homeland", "assets/sprites/pin_homeland.png");
      this.load.image("pin_settlement", "assets/sprites/pin_settlement.png");
      this.load.image("trade_ship", "assets/sprites/trade_ship.png");
      this.load.image("compass_rose", "assets/sprites/compass_rose.png");
    }
    create() {
      this.cameras.main.setBackgroundColor("#162e3b");
      this.mapImg = this.add.image(0, 0, "atlas_map").setOrigin(0.5, 0.5).setDepth(0);
      this.waveGfx = this.add.graphics().setDepth(2);
      this.pathGfx = this.add.graphics().setDepth(4);
      this.threadGfx = this.add.graphics().setDepth(6);
      this.sparkGfx = this.add.graphics().setDepth(7);
      this.compassImg = this.add.image(0, 0, "compass_rose").setOrigin(0.5, 0.5).setAlpha(0.72).setDepth(3);
      this.waves = [
        { nx: 0.72, ny: 0.34, phase: 0, speed: 0.34, maxRadius: 42 },
        { nx: 0.85, ny: 0.54, phase: 0.35, speed: 0.28, maxRadius: 50 },
        { nx: 0.75, ny: 0.58, phase: 0.7, speed: 0.32, maxRadius: 38 },
        { nx: 0.1, ny: 0.85, phase: 0.2, speed: 0.26, maxRadius: 54 },
        { nx: 0.11, ny: 0.18, phase: 0.55, speed: 0.3, maxRadius: 46 },
        { nx: 0.9, ny: 0.22, phase: 0.85, speed: 0.29, maxRadius: 44 }
      ];
      this.homelandHalo = this.add.circle(0, 0, 36, 16238920, 0.22);
      this.homelandSprite = this.add.image(0, 0, "pin_homeland").setDisplaySize(64, 64);
      this.homelandTitle = this.add.text(0, 38, "ANCESTRAL HOMELAND", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fff6e0",
        backgroundColor: "#231810d8",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5, 0);
      this.homelandRootText = this.add.text(0, 59, "*pater", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffd972",
        backgroundColor: "#1b3a4be6",
        padding: { x: 8, y: 2 }
      }).setOrigin(0.5, 0);
      this.homelandContainer = this.add.container(0, 0, [
        this.homelandHalo,
        this.homelandSprite,
        this.homelandTitle,
        this.homelandRootText
      ]).setDepth(12);
      this.pins = {};
      for (const id of REGION_ORDER) {
        const info = REGIONS[id];
        const halo = this.add.circle(0, 0, 30, info.color, 0.2);
        const sprite = this.add.image(0, 0, "pin_settlement").setDisplaySize(54, 54).setInteractive({ useHandCursor: true });
        const nameBg = this.add.graphics();
        const nameText = this.add.text(0, 31, info.name.toUpperCase(), {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#2b1f16"
        }).setOrigin(0.5, 0);
        const wordText = this.add.text(0, 47, "pater", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#1b3a4b"
        }).setOrigin(0.5, 0);
        const badgeText = this.add.text(0, -37, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#fff9eb",
          backgroundColor: "#c96a2b",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 0.5).setVisible(false);
        const container = this.add.container(0, 0, [halo, sprite, nameBg, nameText, wordText, badgeText]).setDepth(11);
        sprite.on("pointerdown", () => {
          this.bus.emit("map:region-clicked", id);
        });
        sprite.on("pointerover", () => {
          sprite.setScale(sprite.scaleX * 1.08);
        });
        sprite.on("pointerout", () => {
          this.updatePinSizes();
        });
        this.pins[id] = {
          id,
          container,
          sprite,
          halo,
          nameBg,
          nameText,
          wordText,
          badgeText
        };
      }
      this.tradeShip = this.add.image(0, 0, "trade_ship").setDisplaySize(48, 48).setVisible(false).setDepth(15);
      this.onResizeBound = () => this.layout();
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.layout();
      this.refreshVisuals();
      this.bus.emit("scene:ready");
    }
    /** Convert normalized map coordinates [0..1] into screen coordinates */
    mapToScreen(nx, ny) {
      return {
        x: this.mapRect.x + nx * this.mapRect.w,
        y: this.mapRect.y + ny * this.mapRect.h
      };
    }
    getCurveControlPoint(ax, ay, bx, by, bend = 0.18) {
      const mx = (ax + bx) * 0.5;
      const my = (ay + by) * 0.5;
      const dx = bx - ax;
      const dy = by - ay;
      return {
        x: mx - dy * bend,
        y: my + dx * bend
      };
    }
    layout() {
      if (!this.mapImg) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const folioReserve = this.renderState.screen === "playing" ? Math.min(vw <= 900 || vh <= 460 ? 275 : 340, vw * 0.44) : 0;
      const topReserve = this.renderState.screen === "playing" ? vh <= 460 ? 46 : 58 : 0;
      const availW = Math.max(320, vw - folioReserve);
      const availH = Math.max(240, vh - topReserve);
      const imgW = 2048;
      const imgH = 1024;
      const coverHScale = vh / imgH;
      const fitAvailWScale = availW / (imgW * 0.78);
      const scale = this.renderState.screen === "playing" ? Math.max(coverHScale, Math.min(vw / imgW, fitAvailWScale)) : Math.max(vw / imgW, vh / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const openCenterX = availW * 0.5;
      const openCenterY = topReserve + availH * 0.5;
      let targetImgCenterX = openCenterX + (0.5 - 0.48) * drawW;
      targetImgCenterX = Math.min(targetImgCenterX, drawW * 0.5);
      if (this.renderState.screen !== "playing") {
        targetImgCenterX = import_phaser.default.Math.Clamp(targetImgCenterX, vw - drawW * 0.5, drawW * 0.5);
      }
      const targetImgCenterY = import_phaser.default.Math.Clamp(
        openCenterY + (0.5 - 0.48) * drawH,
        vh - drawH * 0.5,
        drawH * 0.5
      );
      this.mapImg.setPosition(targetImgCenterX, targetImgCenterY).setDisplaySize(drawW, drawH);
      this.mapRect = {
        x: targetImgCenterX - drawW * 0.5,
        y: targetImgCenterY - drawH * 0.5,
        w: drawW,
        h: drawH,
        scale
      };
      const compassSize = import_phaser.default.Math.Clamp(Math.min(availW, availH) * 0.14, 52, 92);
      this.compassImg.setPosition(Math.max(compassSize * 0.65, 42), vh - Math.max(compassSize * 0.65, 44)).setDisplaySize(compassSize, compassSize);
      const hPos = this.mapToScreen(HOMELAND_POS.nx, HOMELAND_POS.ny);
      this.homelandContainer.setPosition(hPos.x, hPos.y);
      for (const id of REGION_ORDER) {
        const pin = this.pins[id];
        if (!pin) continue;
        const info = REGIONS[id];
        const pos = this.mapToScreen(info.nx, info.ny);
        pin.container.setPosition(pos.x, pos.y);
      }
      this.updatePinSizes();
      this.rebuildGoldenThreadCoords();
    }
    updatePinSizes() {
      const compact = this.scale.height <= 460 || this.scale.width <= 900;
      const homeSize = compact ? 46 : 60;
      const pinSize = compact ? 42 : 52;
      if (this.homelandSprite) {
        this.homelandSprite.setDisplaySize(homeSize, homeSize);
        this.homelandHalo.setRadius(homeSize * 0.58);
        this.homelandTitle.setY(homeSize * 0.52);
        this.homelandRootText.setY(homeSize * 0.52 + 21);
      }
      for (const id of REGION_ORDER) {
        const pin = this.pins[id];
        if (!pin) continue;
        pin.sprite.setDisplaySize(pinSize, pinSize);
        pin.halo.setRadius(pinSize * 0.58);
        pin.nameText.setY(pinSize * 0.52 + 2);
        pin.wordText.setY(pinSize * 0.52 + 18);
        pin.badgeText.setY(-pinSize * 0.62);
        this.redrawPinPlate(pin);
      }
    }
    redrawPinPlate(pin) {
      const plateW = Math.max(pin.nameText.width, pin.wordText.width, 74) + 18;
      const plateH = 38;
      const topY = pin.nameText.y - 3;
      const isFlagged = this.renderState.flaggedRegion === pin.id;
      const isSolvedCog = this.renderState.solvedCognates.includes(pin.id);
      const isSolvedLoan = this.renderState.solvedLoanword?.to === pin.id;
      let borderColor = 8019e3;
      let fillColor = 16182228;
      if (isSolvedCog) {
        borderColor = 14261022;
        fillColor = 16774614;
      } else if (isSolvedLoan || isFlagged) {
        borderColor = 13199915;
        fillColor = 16771286;
      }
      pin.nameBg.clear();
      pin.nameBg.fillStyle(fillColor, 0.94);
      pin.nameBg.lineStyle(2, borderColor, 0.95);
      pin.nameBg.fillRoundedRect(-plateW * 0.5, topY, plateW, plateH, 7);
      pin.nameBg.strokeRoundedRect(-plateW * 0.5, topY, plateW, plateH, 7);
    }
    syncState(state) {
      const screenChanged = this.renderState.screen !== state.screen;
      this.renderState = {
        ...state,
        appliedRegions: new Set(state.appliedRegions),
        solvedCognates: [...state.solvedCognates]
      };
      if (screenChanged) {
        this.layout();
      }
      this.refreshVisuals();
    }
    refreshVisuals() {
      if (!this.homelandRootText) return;
      this.homelandRootText.setText(this.renderState.homelandLabel);
      for (const id of REGION_ORDER) {
        const pin = this.pins[id];
        if (!pin) continue;
        const word = this.renderState.regionWords[id] ?? "";
        pin.wordText.setText(word);
        const isFlagged = this.renderState.flaggedRegion === id;
        const isSolvedCog = this.renderState.solvedCognates.includes(id);
        const isSolvedLoan = this.renderState.solvedLoanword?.to === id;
        if (isSolvedCog) {
          pin.badgeText.setText("COGNATE").setBackgroundColor("#b88014").setVisible(true);
          pin.halo.setFillStyle(16238920, 0.42);
        } else if (isSolvedLoan) {
          pin.badgeText.setText("BORROWED").setBackgroundColor("#c96a2b").setVisible(true);
          pin.halo.setFillStyle(13199915, 0.38);
        } else if (isFlagged) {
          pin.badgeText.setText("FLAGGED").setBackgroundColor("#c96a2b").setVisible(true);
          pin.halo.setFillStyle(13199915, 0.35);
        } else {
          pin.badgeText.setVisible(false);
          pin.halo.setFillStyle(REGIONS[id].color, 0.22);
        }
        this.redrawPinPlate(pin);
      }
    }
    triggerShiftPulse(regionId, newWord, ruleLabel) {
      this.shiftPulse = { regionId, t: 0, active: true };
      const info = REGIONS[regionId];
      const pos = this.mapToScreen(info.nx, info.ny);
      this.spawnFloatingPop(pos.x, pos.y - 36, `${ruleLabel}  \u2192  ${newWord}`, "#ffe696");
    }
    triggerTradeShip(fromRegion, toRegion, borrowedWord) {
      const a = this.mapToScreen(REGIONS[fromRegion].nx, REGIONS[fromRegion].ny);
      const b = this.mapToScreen(REGIONS[toRegion].nx, REGIONS[toRegion].ny);
      const ctrl = this.getCurveControlPoint(a.x, a.y, b.x, b.y, 0.24);
      this.activeShipAnim = {
        from: a,
        ctrl,
        to: b,
        t: 0,
        duration: 1.4,
        active: true
      };
      this.tradeShip.setVisible(true).setPosition(a.x, a.y);
      this.spawnFloatingPop(b.x, b.y - 38, `Trade: "${borrowedWord}"`, "#ffb870");
    }
    triggerGoldenThreads(cognates, loanword) {
      this.goldenThreads = [];
      const hPos = this.mapToScreen(HOMELAND_POS.nx, HOMELAND_POS.ny);
      for (const rid of cognates) {
        const rPos = this.mapToScreen(REGIONS[rid].nx, REGIONS[rid].ny);
        const ctrl = this.getCurveControlPoint(hPos.x, hPos.y, rPos.x, rPos.y, 0.16);
        this.goldenThreads.push({
          fromX: hPos.x,
          fromY: hPos.y,
          ctrlX: ctrl.x,
          ctrlY: ctrl.y,
          toX: rPos.x,
          toY: rPos.y,
          progress: 0,
          isLoan: false
        });
      }
      if (loanword) {
        const fromPos = this.mapToScreen(REGIONS[loanword.from].nx, REGIONS[loanword.from].ny);
        const toPos = this.mapToScreen(REGIONS[loanword.to].nx, REGIONS[loanword.to].ny);
        const ctrl = this.getCurveControlPoint(fromPos.x, fromPos.y, toPos.x, toPos.y, 0.24);
        this.goldenThreads.push({
          fromX: fromPos.x,
          fromY: fromPos.y,
          ctrlX: ctrl.x,
          ctrlY: ctrl.y,
          toX: toPos.x,
          toY: toPos.y,
          progress: 0,
          isLoan: true
        });
      }
    }
    clearGoldenThreads() {
      this.goldenThreads = [];
    }
    rebuildGoldenThreadCoords() {
      if (this.goldenThreads.length === 0) return;
      const cognates = this.renderState.solvedCognates;
      const loan = this.renderState.solvedLoanword;
      const prevProgress = this.goldenThreads[0]?.progress ?? 1;
      this.triggerGoldenThreads(cognates, loan);
      for (const th of this.goldenThreads) {
        th.progress = prevProgress;
      }
    }
    spawnFloatingPop(x, y, label, color) {
      const txt = this.add.text(x, y, label, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color,
        backgroundColor: "#1a2630e6",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.pops.push({ text: txt, life: 0, maxLife: 1.85, vy: -24 });
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.compassImg) {
        this.compassImg.setRotation(Math.sin(this.elapsed * 0.35) * 0.08);
      }
      const pulse = 1 + Math.sin(this.elapsed * 2.8) * 0.08;
      if (this.homelandHalo) {
        this.homelandHalo.setScale(pulse);
      }
      for (const id of REGION_ORDER) {
        const pin = this.pins[id];
        if (!pin) continue;
        const isSelected = this.renderState.flaggedRegion === id || this.renderState.solvedCognates.includes(id);
        pin.halo.setScale(isSelected ? 1 + Math.sin(this.elapsed * 4.5) * 0.14 : 1);
      }
      if (this.shiftPulse?.active) {
        this.shiftPulse.t += dt * 1.4;
        if (this.shiftPulse.t >= 1) {
          this.shiftPulse.active = false;
        }
      }
      if (this.activeShipAnim?.active) {
        this.activeShipAnim.t += dt / this.activeShipAnim.duration;
        const t = Math.min(1, this.activeShipAnim.t);
        const { from, ctrl, to } = this.activeShipAnim;
        const inv = 1 - t;
        const x = inv * inv * from.x + 2 * inv * t * ctrl.x + t * t * to.x;
        const y = inv * inv * from.y + 2 * inv * t * ctrl.y + t * t * to.y;
        const dx = 2 * inv * (ctrl.x - from.x) + 2 * t * (to.x - ctrl.x);
        this.tradeShip.setPosition(x, y);
        this.tradeShip.setFlipX(dx < 0);
        this.tradeShip.setRotation(Math.sin(this.elapsed * 7) * 0.08);
        if (this.activeShipAnim.t >= 1.15) {
          this.activeShipAnim.active = false;
          this.tradeShip.setVisible(false);
        }
      }
      for (const th of this.goldenThreads) {
        if (th.progress < 1) {
          th.progress = Math.min(1, th.progress + dt * 1.35);
        }
      }
      for (let i = this.pops.length - 1; i >= 0; i--) {
        const p = this.pops[i];
        p.life += dt;
        p.text.y += p.vy * dt;
        const alpha = p.life < 1.2 ? 1 : Math.max(0, 1 - (p.life - 1.2) / (p.maxLife - 1.2));
        p.text.setAlpha(alpha);
        if (p.life >= p.maxLife) {
          p.text.destroy();
          this.pops.splice(i, 1);
        }
      }
      this.drawWaves();
      this.drawMigrationPaths();
      this.drawGoldenThreads();
    }
    drawWaves() {
      this.waveGfx.clear();
      for (const w of this.waves) {
        const pos = this.mapToScreen(w.nx, w.ny);
        const p = (this.elapsed * w.speed + w.phase) % 1;
        const r = 8 + p * w.maxRadius;
        const alpha = (1 - p) * 0.28;
        this.waveGfx.lineStyle(1.6, 12575467, alpha);
        this.waveGfx.strokeCircle(pos.x, pos.y, r);
        if (p > 0.25) {
          const r2 = 8 + (p - 0.25) % 1 * w.maxRadius;
          this.waveGfx.lineStyle(1.2, 14676727, alpha * 0.65);
          this.waveGfx.strokeCircle(pos.x, pos.y, r2);
        }
      }
    }
    drawMigrationPaths() {
      this.pathGfx.clear();
      const hPos = this.mapToScreen(HOMELAND_POS.nx, HOMELAND_POS.ny);
      for (const id of REGION_ORDER) {
        const rPos = this.mapToScreen(REGIONS[id].nx, REGIONS[id].ny);
        const ctrl = this.getCurveControlPoint(hPos.x, hPos.y, rPos.x, rPos.y, 0.16);
        const applied = this.renderState.appliedRegions.has(id);
        const segments = 24;
        for (let i = 0; i < segments; i += 2) {
          const t0 = i / segments;
          const t1 = Math.min(1, (i + 1.15) / segments);
          const p0 = this.quadPoint(hPos.x, hPos.y, ctrl.x, ctrl.y, rPos.x, rPos.y, t0);
          const p1 = this.quadPoint(hPos.x, hPos.y, ctrl.x, ctrl.y, rPos.x, rPos.y, t1);
          this.pathGfx.lineStyle(applied ? 2.5 : 2, applied ? 2845565 : 6047282, applied ? 0.65 : 0.42);
          this.pathGfx.beginPath();
          this.pathGfx.moveTo(p0.x, p0.y);
          this.pathGfx.lineTo(p1.x, p1.y);
          this.pathGfx.strokePath();
        }
        if (this.shiftPulse?.active && this.shiftPulse.regionId === id) {
          const pt = this.quadPoint(
            hPos.x,
            hPos.y,
            ctrl.x,
            ctrl.y,
            rPos.x,
            rPos.y,
            this.shiftPulse.t
          );
          this.pathGfx.fillStyle(16767346, 0.85);
          this.pathGfx.fillCircle(pt.x, pt.y, 9);
          this.pathGfx.lineStyle(2.5, 16774592, 0.9);
          this.pathGfx.strokeCircle(pt.x, pt.y, 14 + Math.sin(this.shiftPulse.t * Math.PI) * 10);
        }
      }
    }
    drawGoldenThreads() {
      this.threadGfx.clear();
      this.sparkGfx.clear();
      if (this.goldenThreads.length === 0) return;
      for (const th of this.goldenThreads) {
        const steps = 28;
        const maxStep = Math.max(1, Math.floor(steps * th.progress));
        if (th.isLoan) {
          for (let i = 0; i < maxStep; i += 2) {
            const t0 = i / steps;
            const t1 = Math.min(th.progress, (i + 1.1) / steps);
            const p0 = this.quadPoint(th.fromX, th.fromY, th.ctrlX, th.ctrlY, th.toX, th.toY, t0);
            const p1 = this.quadPoint(th.fromX, th.fromY, th.ctrlX, th.ctrlY, th.toX, th.toY, t1);
            this.threadGfx.lineStyle(3, 14250798, 0.9);
            this.threadGfx.beginPath();
            this.threadGfx.moveTo(p0.x, p0.y);
            this.threadGfx.lineTo(p1.x, p1.y);
            this.threadGfx.strokePath();
          }
        } else {
          this.threadGfx.lineStyle(10, 16238920, 0.25 + Math.sin(this.elapsed * 3.2) * 0.08);
          this.strokeQuad(this.threadGfx, th, steps, maxStep);
          this.threadGfx.lineStyle(4.5, 16238920, 0.85);
          this.strokeQuad(this.threadGfx, th, steps, maxStep);
          this.threadGfx.lineStyle(2, 16774863, 0.98);
          this.strokeQuad(this.threadGfx, th, steps, maxStep);
          for (let s = 0; s < 2; s++) {
            const st = (this.elapsed * 0.45 + s * 0.5) % 1 * th.progress;
            const sp = this.quadPoint(th.fromX, th.fromY, th.ctrlX, th.ctrlY, th.toX, th.toY, st);
            this.sparkGfx.fillStyle(16775119, 0.95);
            this.sparkGfx.fillCircle(sp.x, sp.y, 4.2);
            this.sparkGfx.fillStyle(16238920, 0.4);
            this.sparkGfx.fillCircle(sp.x, sp.y, 9);
          }
        }
      }
    }
    strokeQuad(gfx, th, steps, maxStep) {
      gfx.beginPath();
      gfx.moveTo(th.fromX, th.fromY);
      for (let i = 1; i <= maxStep; i++) {
        const t = i / steps;
        const p = this.quadPoint(th.fromX, th.fromY, th.ctrlX, th.ctrlY, th.toX, th.toY, t);
        gfx.lineTo(p.x, p.y);
      }
      gfx.strokePath();
    }
    quadPoint(x0, y0, cx, cy, x1, y1, t) {
      const inv = 1 - t;
      return {
        x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
        y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1
      };
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    bus;
    titleOverlay;
    btnStart;
    uiRoot;
    hudEra;
    hudPhase;
    hudScore;
    hudSolved;
    btnGuide;
    btnMute;
    folioKicker;
    folioTitle;
    folioBody;
    mapToast;
    guideModal;
    btnCloseGuide;
    victoryModal;
    statScore;
    statRoots;
    statAccuracy;
    btnReplay;
    toastTimer = null;
    constructor(bus) {
      this.bus = bus;
      this.titleOverlay = document.getElementById("title-overlay");
      this.btnStart = document.getElementById("btn-start");
      this.uiRoot = document.getElementById("ui-root");
      this.hudEra = document.getElementById("hud-era");
      this.hudPhase = document.getElementById("hud-phase");
      this.hudScore = document.getElementById("hud-score");
      this.hudSolved = document.getElementById("hud-solved");
      this.btnGuide = document.getElementById("btn-guide");
      this.btnMute = document.getElementById("btn-mute");
      this.folioKicker = document.getElementById("folio-kicker");
      this.folioTitle = document.getElementById("folio-title");
      this.folioBody = document.getElementById("folio-body");
      this.mapToast = document.getElementById("map-toast");
      this.guideModal = document.getElementById("guide-modal");
      this.btnCloseGuide = document.getElementById("btn-close-guide");
      this.victoryModal = document.getElementById("victory-modal");
      this.statScore = document.getElementById("stat-score");
      this.statRoots = document.getElementById("stat-roots");
      this.statAccuracy = document.getElementById("stat-accuracy");
      this.btnReplay = document.getElementById("btn-replay");
      this.bindStaticControls();
    }
    bindStaticControls() {
      this.btnStart.addEventListener("click", () => {
        this.bus.emit("ui:start");
      });
      this.btnGuide.addEventListener("click", () => {
        this.bus.emit("ui:click");
        this.guideModal.classList.remove("hidden");
      });
      this.btnCloseGuide.addEventListener("click", () => {
        this.bus.emit("ui:click");
        this.guideModal.classList.add("hidden");
      });
      this.guideModal.addEventListener("click", (e) => {
        if (e.target === this.guideModal) {
          this.guideModal.classList.add("hidden");
        }
      });
      this.btnMute.addEventListener("click", () => {
        this.bus.emit("ui:toggle-mute");
      });
      this.btnReplay.addEventListener("click", () => {
        this.victoryModal.classList.add("hidden");
        this.bus.emit("ui:replay");
      });
    }
    setReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Begin Expedition";
    }
    showToast(html, durationMs = 3600) {
      this.mapToast.innerHTML = html;
      this.mapToast.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.mapToast.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    render(ctx) {
      const { state, isCurrentWordSolved, showHint, isMuted } = ctx;
      const era = ERAS[state.eraIndex] ?? ERAS[0];
      this.btnMute.textContent = isMuted ? "\u2715 Muted" : "\u266A Sound";
      if (state.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.uiRoot.classList.add("hidden");
        this.victoryModal.classList.add("hidden");
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      if (state.screen === "gameover") {
        const accuracy = state.attempts > 0 ? Math.round((state.attempts - state.mistakes) / state.attempts * 100) : 100;
        this.statScore.textContent = `${state.score}`;
        this.statRoots.textContent = `${state.solvedCount}/${TOTAL_ROOTS}`;
        this.statAccuracy.textContent = `${Math.max(0, Math.min(100, accuracy))}%`;
        this.victoryModal.classList.remove("hidden");
      } else {
        this.victoryModal.classList.add("hidden");
      }
      this.hudEra.textContent = `Era ${era.roman} \xB7 ${era.name}`;
      this.hudScore.textContent = `${state.score} PTS`;
      this.hudSolved.textContent = `${state.solvedCount}/${TOTAL_ROOTS} Roots`;
      if (state.phase === "evolution") {
        this.hudPhase.textContent = "Phase 1 \xB7 Evolution";
        this.hudPhase.classList.remove("reconstruct");
        this.renderEvolutionFolio(state);
      } else if (state.phase === "reconstruction") {
        this.hudPhase.textContent = `Phase 2 \xB7 Root ${state.wordIndex + 1}/${era.words.length}`;
        this.hudPhase.classList.add("reconstruct");
        this.renderReconstructionFolio(state, isCurrentWordSolved, showHint);
      } else {
        this.hudPhase.textContent = "Era Complete";
        this.hudPhase.classList.add("reconstruct");
        this.renderEraCompleteFolio(state);
      }
    }
    renderEvolutionFolio(state) {
      const era = ERAS[state.eraIndex];
      const appliedSet = new Set(state.appliedRuleIds);
      const allRulesApplied = era.rules.every((r) => appliedSet.has(r.id));
      this.folioKicker.textContent = `Era ${era.roman} \xB7 Sound-Shift Evolution`;
      this.folioTitle.textContent = era.name;
      const lexiconHtml = era.words.map(
        (w) => `<span class="proto-chip"><strong>*${w.root}</strong> (${w.meaning})</span>`
      ).join("");
      const rulesHtml = era.rules.map((rule) => {
        const applied = appliedSet.has(rule.id);
        const region = REGIONS[rule.regionId];
        return `
          <button class="rule-card ${applied ? "applied" : ""}" data-rule-id="${rule.id}" ${applied ? "disabled" : ""}>
            <div>
              <div class="rule-region">${region.name} (${region.dialect})</div>
              <div class="rule-desc">${rule.title}</div>
            </div>
            <span class="rule-formula">${applied ? "\u2713 " : ""}${rule.from} \u2192 ${rule.to}</span>
          </button>
        `;
      }).join("");
      let actionHtml = "";
      if (!allRulesApplied) {
        actionHtml = `
        <div class="action-row">
          <button id="btn-apply-next" class="btn-primary">Apply Next Shift</button>
        </div>
      `;
      } else if (!state.tradeApplied) {
        actionHtml = `
        <div class="hint-box">
          All sound laws applied! Now watch neighboring dialects engage in <strong>trade borrowing</strong> across mountains and straits.
        </div>
        <button id="btn-trigger-trade" class="btn-primary">Simulate Trade Borrowing</button>
      `;
      } else {
        actionHtml = `
        <div class="hint-box">
          <strong>Trade complete!</strong> Borrowed words have disrupted clean sound laws. Put on your linguist's spectacles to reconstruct the lost proto-roots.
        </div>
        <button id="btn-begin-recon" class="btn-primary">Begin Reconstruction \u2192</button>
      `;
      }
      this.folioBody.innerHTML = `
      <p class="folio-subtitle">${era.subtitle}</p>
      <div>
        <div class="step-label">Ancestral Proto-Lexicon</div>
        <div class="lexicon-strip">${lexiconHtml}</div>
      </div>
      <div>
        <div class="step-label">Click Shift Laws to Evolve Dialects (${state.appliedRuleIds.length}/${era.rules.length})</div>
        <div class="rule-list">${rulesHtml}</div>
      </div>
      ${actionHtml}
    `;
      this.folioBody.querySelectorAll(".rule-card:not(:disabled)").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ruleId = btn.dataset.ruleId;
          if (ruleId) this.bus.emit("ui:apply-rule", ruleId);
        });
      });
      const nextBtn = this.folioBody.querySelector("#btn-apply-next");
      nextBtn?.addEventListener("click", () => this.bus.emit("ui:apply-next-rule"));
      const tradeBtn = this.folioBody.querySelector("#btn-trigger-trade");
      tradeBtn?.addEventListener("click", () => this.bus.emit("ui:trigger-trade"));
      const beginBtn = this.folioBody.querySelector("#btn-begin-recon");
      beginBtn?.addEventListener("click", () => this.bus.emit("ui:begin-reconstruction"));
    }
    renderReconstructionFolio(state, isSolved, showHint) {
      const era = ERAS[state.eraIndex];
      const word = era.words[state.wordIndex];
      const appliedSet = new Set(state.appliedRuleIds);
      const borrowing = era.borrowings.find((b) => b.wordIndex === state.wordIndex) ?? null;
      this.folioKicker.textContent = `Era ${era.roman} \xB7 Historical Reconstruction`;
      this.folioTitle.textContent = `Concept ${state.wordIndex + 1} of ${era.words.length}`;
      const dialectRowsHtml = REGION_ORDER.map((rid) => {
        const info = REGIONS[rid];
        const law = getRegionLawSummary(era, rid);
        const attested = getAttestedWord(era, state.wordIndex, rid, appliedSet, true);
        const isFlagged = state.flaggedRegion === rid;
        let rowClass = "";
        let badgeHtml = "";
        if (isSolved) {
          if (attested.isLoanword) {
            rowClass = "solved-loanword";
            badgeHtml = `<span class="dialect-badge loan">Loanword</span>`;
          } else {
            rowClass = "solved-cognate";
            badgeHtml = `<span class="dialect-badge cog">Cognate</span>`;
          }
        } else if (isFlagged) {
          rowClass = "flagged";
          badgeHtml = `<span class="dialect-badge loan">Flagged Loan</span>`;
        }
        return `
        <button class="dialect-row ${rowClass}" data-region="${rid}" ${isSolved ? "disabled" : ""}>
          <div class="dialect-left">
            <span class="dialect-name">${info.name}</span>
            <span class="dialect-law">Law: ${law}</span>
          </div>
          <div class="dialect-right">
            <span class="dialect-word">${attested.word}</span>
            ${badgeHtml}
          </div>
        </button>
      `;
      }).join("");
      const step1Text = borrowing ? "1. Flag the 1 Loanword (click map pin or dialect below)" : "1. Pure Cognates \u2014 no trade borrowing on this word!";
      const candidatesHtml = word.candidates.map((cand) => {
        const isSelected = state.selectedCandidate === cand;
        let cls = isSelected ? "selected" : "";
        if (isSolved && cand === word.root) cls = "correct";
        return `
          <button class="candidate-btn ${cls}" data-candidate="${cand}" ${isSolved ? "disabled" : ""}>
            *${cand}
          </button>
        `;
      }).join("");
      const treeNodesHtml = era.words.map((w, idx) => {
        const isDone = idx < state.wordIndex || idx === state.wordIndex && isSolved;
        const isActive = idx === state.wordIndex && !isSolved;
        return `<span class="tree-node ${isDone ? "done" : isActive ? "active" : ""}">${isDone ? `*${w.root}` : `#${idx + 1}`}</span>`;
      }).join("");
      const bottomActions = isSolved ? `
        <div class="hint-box" style="border-left-color:#c58d1c;background:rgba(229,179,67,0.18);">
          <strong>*${word.root}</strong> ("${word.meaning}") reconstructed! Golden cognate threads now link the ancestral family tree.
        </div>
        <button id="btn-next-word" class="btn-primary">
          ${state.wordIndex + 1 < era.words.length ? "Next Concept \u2192" : "Complete Era \u2192"}
        </button>
      ` : `
        ${showHint ? `<div class="hint-box"><strong>Linguist Clue:</strong> ${word.hint}</div>` : ""}
        <div class="action-row">
          <button id="btn-hint" class="btn-secondary">Clue</button>
          <button id="btn-verify" class="btn-primary" ${!state.selectedCandidate ? "disabled" : ""}>Reconstruct Root</button>
        </div>
      `;
      this.folioBody.innerHTML = `
      <div class="proto-banner">
        <div>
          <div class="proto-meaning">Meaning: "${word.meaning}"</div>
          <div style="font-size:12px;color:#d6e4ea;">Ancestral Proto-Root</div>
        </div>
        <div class="proto-root-display">${isSolved ? `*${word.root}` : "*?????"}</div>
      </div>

      <div>
        <div class="step-label">${step1Text}</div>
        <div class="dialect-list">${dialectRowsHtml}</div>
      </div>

      <div>
        <div class="step-label">2. Select the Original Proto-Root</div>
        <div class="candidate-grid">${candidatesHtml}</div>
      </div>

      ${bottomActions}

      <div class="tree-strip">
        <span style="font-size:11px;font-family:'SpaceMono',monospace;color:#614b38;">TREE:</span>
        ${treeNodesHtml}
      </div>
    `;
      if (!isSolved) {
        this.folioBody.querySelectorAll(".dialect-row").forEach((btn) => {
          btn.addEventListener("click", () => {
            const rid = btn.dataset.region;
            if (rid) this.bus.emit("ui:toggle-flag-region", rid);
          });
        });
        this.folioBody.querySelectorAll(".candidate-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const cand = btn.dataset.candidate;
            if (cand) this.bus.emit("ui:select-candidate", cand);
          });
        });
        this.folioBody.querySelector("#btn-hint")?.addEventListener("click", () => {
          this.bus.emit("ui:request-hint");
        });
        this.folioBody.querySelector("#btn-verify")?.addEventListener("click", () => {
          this.bus.emit("ui:submit-reconstruction");
        });
      } else {
        this.folioBody.querySelector("#btn-next-word")?.addEventListener("click", () => {
          this.bus.emit("ui:next-word");
        });
      }
    }
    renderEraCompleteFolio(state) {
      const era = ERAS[state.eraIndex];
      const hasNext = state.eraIndex + 1 < ERAS.length;
      this.folioKicker.textContent = `Era ${era.roman} Complete`;
      this.folioTitle.textContent = `${era.name} Mapped`;
      const rootsHtml = era.words.map(
        (w) => `<span class="proto-chip" style="border-color:#c58d1c;background:rgba(229,179,67,0.22);"><strong>*${w.root}</strong> \u2014 "${w.meaning}"</span>`
      ).join("");
      this.folioBody.innerHTML = `
      <p class="folio-subtitle">Every ancestral root from <strong>${era.name}</strong> has been reconstructed and linked across the atlas.</p>
      <div class="lexicon-strip">${rootsHtml}</div>
      <div style="margin-top:8px;">
        <button id="btn-next-era" class="btn-primary">
          ${hasNext ? `Advance to Era ${ERAS[state.eraIndex + 1].roman} \u2192` : "View Grand Etymology Tree \u2192"}
        </button>
      </div>
    `;
      this.folioBody.querySelector("#btn-next-era")?.addEventListener("click", () => {
        this.bus.emit("ui:next-era");
      });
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

  // src/audio/soundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "sound_shift_atlas_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/atlas_bgm.mp3",
        click: "assets/audio/sfx_click.wav",
        shift: "assets/audio/sfx_shift.wav",
        trade: "assets/audio/sfx_trade.wav",
        cognate: "assets/audio/sfx_cognate.wav",
        wrong: "assets/audio/sfx_wrong.wav",
        fanfare: "assets/audio/sfx_fanfare.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playClick() {
      this.audio.unlock();
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.06 });
    }
    playShift() {
      this.audio.unlock();
      this.audio.playSfx("shift", { volume: 0.72, jitter: 0.05 });
    }
    playTrade() {
      this.audio.unlock();
      this.audio.playSfx("trade", { volume: 0.75 });
    }
    playCognate() {
      this.audio.unlock();
      this.audio.playSfx("cognate", { volume: 0.85 });
    }
    playWrong() {
      this.audio.unlock();
      this.audio.playSfx("wrong", { volume: 0.65 });
    }
    playFanfare() {
      this.audio.unlock();
      this.audio.playSfx("fanfare", { volume: 0.85 });
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/main.ts
  var SoundShiftAtlasApp = class {
    bus = new eventemitter3_default();
    sound = new SoundManager();
    hud;
    game;
    scene = null;
    state = {
      screen: "title",
      score: 0,
      lives: 3,
      eraIndex: 0,
      phase: "evolution",
      wordIndex: 0,
      solvedCount: 0,
      totalRoots: TOTAL_ROOTS,
      appliedRuleIds: [],
      tradeApplied: false,
      flaggedRegion: null,
      selectedCandidate: null,
      mistakes: 0,
      attempts: 0,
      player: {
        x: 0.4,
        y: 0.37,
        selectedRegion: null
      }
    };
    isCurrentWordSolved = false;
    showHint = false;
    usedHintOnWord = false;
    paused = false;
    constructor() {
      this.hud = new HudController(this.bus);
      this.bindEvents();
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#162e3b",
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: window.innerWidth,
          height: window.innerHeight
        },
        scene: [AtlasScene]
      };
      this.game = new import_phaser2.default.Game(config);
      this.game.registry.set("bus", this.bus);
      this.game.events.once("ready", () => {
        const canvas = this.game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      });
      this.sound.init().catch(() => {
      });
      this.registerWindowHandle();
    }
    bindEvents() {
      this.bus.on("scene:ready", () => {
        this.scene = this.game.scene.getScene("AtlasScene");
        this.hud.setReady();
        this.syncAll();
      });
      this.bus.on("ui:click", () => {
        this.sound.playClick();
      });
      this.bus.on("ui:toggle-mute", () => {
        this.sound.toggleMute();
        this.renderHud();
      });
      this.bus.on("ui:start", () => {
        this.startGame();
      });
      this.bus.on("ui:replay", () => {
        this.sound.playClick();
        this.resetRun();
        this.state.screen = "playing";
        this.syncAll();
        this.hud.showToast("<strong>Era I:</strong> Click each Sound-Shift Rule Card to evolve the four migrating dialects.");
      });
      this.bus.on("ui:apply-rule", (ruleId) => {
        this.applyRuleById(ruleId);
      });
      this.bus.on("ui:apply-next-rule", () => {
        this.applyNextShift();
      });
      this.bus.on("ui:trigger-trade", () => {
        this.triggerTradeBorrowing();
      });
      this.bus.on("ui:begin-reconstruction", () => {
        this.beginReconstruction();
      });
      this.bus.on("map:region-clicked", (regionId) => {
        this.handleRegionClick(regionId);
      });
      this.bus.on("ui:toggle-flag-region", (regionId) => {
        this.handleRegionClick(regionId);
      });
      this.bus.on("ui:select-candidate", (candidate) => {
        if (this.state.phase !== "reconstruction" || this.isCurrentWordSolved) return;
        this.sound.playClick();
        this.state.selectedCandidate = candidate;
        this.renderHud();
      });
      this.bus.on("ui:request-hint", () => {
        this.sound.playClick();
        this.showHint = true;
        this.usedHintOnWord = true;
        this.renderHud();
      });
      this.bus.on("ui:submit-reconstruction", () => {
        if (this.state.selectedCandidate) {
          this.submitReconstruction(this.state.selectedCandidate);
        }
      });
      this.bus.on("ui:next-word", () => {
        this.sound.playClick();
        this.advanceWord();
      });
      this.bus.on("ui:next-era", () => {
        this.sound.playClick();
        this.advanceEra();
      });
    }
    resetRun() {
      this.state = {
        screen: "title",
        score: 0,
        lives: 3,
        eraIndex: 0,
        phase: "evolution",
        wordIndex: 0,
        solvedCount: 0,
        totalRoots: TOTAL_ROOTS,
        appliedRuleIds: [],
        tradeApplied: false,
        flaggedRegion: null,
        selectedCandidate: null,
        mistakes: 0,
        attempts: 0,
        player: {
          x: 0.4,
          y: 0.37,
          selectedRegion: null
        }
      };
      this.isCurrentWordSolved = false;
      this.showHint = false;
      this.usedHintOnWord = false;
      this.scene?.clearGoldenThreads();
    }
    startGame() {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      if (this.state.screen !== "playing") {
        this.resetRun();
        this.state.screen = "playing";
        this.syncAll();
        this.hud.showToast(
          "<strong>Era I \xB7 The First Split:</strong> Apply Sound-Shift Rules in the Scholar's Folio to watch dialects diverge!"
        );
      }
    }
    applyRuleById(ruleId) {
      if (this.state.phase !== "evolution") return;
      const era = ERAS[this.state.eraIndex];
      const rule = era.rules.find((r) => r.id === ruleId);
      if (!rule || this.state.appliedRuleIds.includes(ruleId)) return;
      this.state.appliedRuleIds.push(ruleId);
      this.sound.playShift();
      const appliedSet = new Set(this.state.appliedRuleIds);
      const previewWord = getAttestedWord(era, 0, rule.regionId, appliedSet, false).word;
      this.scene?.triggerShiftPulse(rule.regionId, previewWord, `${rule.from} \u2192 ${rule.to}`);
      this.hud.showToast(
        `<strong>${REGIONS[rule.regionId].name}</strong> applied <strong>${rule.from} \u2192 ${rule.to}</strong> (${rule.title}).`
      );
      this.syncAll();
    }
    applyNextShift() {
      if (this.state.phase !== "evolution") return;
      const era = ERAS[this.state.eraIndex];
      const nextRule = era.rules.find((r) => !this.state.appliedRuleIds.includes(r.id));
      if (nextRule) {
        this.applyRuleById(nextRule.id);
      } else if (!this.state.tradeApplied) {
        this.triggerTradeBorrowing();
      }
    }
    triggerTradeBorrowing() {
      if (this.state.phase !== "evolution" || this.state.tradeApplied) return;
      const era = ERAS[this.state.eraIndex];
      this.state.tradeApplied = true;
      this.sound.playTrade();
      const firstBorrow = era.borrowings[0];
      if (firstBorrow) {
        const appliedSet = new Set(this.state.appliedRuleIds);
        const borrowedWord = getAttestedWord(
          era,
          firstBorrow.wordIndex,
          firstBorrow.toRegion,
          appliedSet,
          true
        ).word;
        this.scene?.triggerTradeShip(firstBorrow.fromRegion, firstBorrow.toRegion, borrowedWord);
        this.hud.showToast(`<strong>Trade Borrowing!</strong> ${firstBorrow.note}`);
      }
      this.syncAll();
    }
    beginReconstruction() {
      if (this.state.phase !== "evolution") return;
      const era = ERAS[this.state.eraIndex];
      for (const r of era.rules) {
        if (!this.state.appliedRuleIds.includes(r.id)) {
          this.state.appliedRuleIds.push(r.id);
        }
      }
      this.state.tradeApplied = true;
      this.state.phase = "reconstruction";
      this.state.wordIndex = 0;
      this.state.flaggedRegion = null;
      this.state.selectedCandidate = null;
      this.isCurrentWordSolved = false;
      this.showHint = false;
      this.usedHintOnWord = false;
      this.scene?.clearGoldenThreads();
      this.sound.playClick();
      const borrowing = era.borrowings.find((b) => b.wordIndex === 0);
      if (borrowing) {
        this.hud.showToast(
          "<strong>Reconstruction:</strong> Flag the region whose word breaks its sound law, then select the Proto-Root!"
        );
      } else {
        this.hud.showToast(
          "<strong>Warm-Up Root:</strong> No loanwords here\u2014all 4 dialects are true cognates. Reverse a shift law to find the Proto-Root!"
        );
      }
      this.syncAll();
    }
    handleRegionClick(regionId) {
      if (this.state.screen !== "playing") return;
      this.state.player.selectedRegion = regionId;
      this.state.player.x = REGIONS[regionId].nx;
      this.state.player.y = REGIONS[regionId].ny;
      if (this.state.phase === "evolution") {
        const era = ERAS[this.state.eraIndex];
        const nextForRegion = era.rules.find(
          (r) => r.regionId === regionId && !this.state.appliedRuleIds.includes(r.id)
        );
        if (nextForRegion) {
          this.applyRuleById(nextForRegion.id);
        } else {
          this.sound.playClick();
          this.hud.showToast(
            `<strong>${REGIONS[regionId].name}:</strong> All sound shifts already applied for this era.`
          );
        }
        return;
      }
      if (this.state.phase === "reconstruction" && !this.isCurrentWordSolved) {
        this.sound.playClick();
        this.state.flaggedRegion = this.state.flaggedRegion === regionId ? null : regionId;
        this.syncAll();
      }
    }
    submitReconstruction(candidate) {
      if (this.state.phase !== "reconstruction" || this.isCurrentWordSolved) return false;
      const era = ERAS[this.state.eraIndex];
      const word = era.words[this.state.wordIndex];
      const borrowing = era.borrowings.find((b) => b.wordIndex === this.state.wordIndex) ?? null;
      this.state.selectedCandidate = candidate;
      this.state.attempts += 1;
      const expectedLoanRegion = borrowing ? borrowing.toRegion : null;
      const loanCorrect = this.state.flaggedRegion === expectedLoanRegion;
      const rootCorrect = candidate === word.root;
      if (loanCorrect && rootCorrect) {
        this.isCurrentWordSolved = true;
        this.state.solvedCount += 1;
        const points = this.usedHintOnWord ? 100 : 150;
        this.state.score += points;
        this.sound.playCognate();
        const cognates = REGION_ORDER.filter((r) => r !== expectedLoanRegion);
        const loanLink = borrowing ? { to: borrowing.toRegion, from: borrowing.fromRegion } : null;
        this.scene?.triggerGoldenThreads(cognates, loanLink);
        this.hud.showToast(
          `<strong>+*${word.root} ("${word.meaning}")</strong> reconstructed! (+${points} PTS) Golden cognate threads illuminate the atlas.`
        );
        this.syncAll();
        return true;
      }
      this.state.mistakes += 1;
      this.sound.playWrong();
      if (!loanCorrect && expectedLoanRegion !== null) {
        if (this.state.flaggedRegion === null) {
          this.hud.showToast(
            "<strong>Check for a Loanword:</strong> One dialect breaks its regional shift law\u2014click it on the map or folio to flag it!"
          );
        } else {
          this.hud.showToast(
            `<strong>${REGIONS[this.state.flaggedRegion].name}</strong> actually follows its own sound law! Look for a dialect whose word violates its rule.`
          );
        }
      } else if (!loanCorrect && expectedLoanRegion === null) {
        this.hud.showToast(
          "<strong>No Loanword Here:</strong> All four dialects are true cognates on this concept\u2014unflag the region and try again!"
        );
      } else {
        this.hud.showToast(
          `<strong>*${candidate}</strong> doesn't match the regular sound shifts. Reverse a true cognate's law to find the ancestral form!`
        );
      }
      this.syncAll();
      return false;
    }
    advanceWord() {
      const era = ERAS[this.state.eraIndex];
      this.scene?.clearGoldenThreads();
      if (this.state.wordIndex + 1 < era.words.length) {
        this.state.wordIndex += 1;
        this.state.flaggedRegion = null;
        this.state.selectedCandidate = null;
        this.isCurrentWordSolved = false;
        this.showHint = false;
        this.usedHintOnWord = false;
        this.syncAll();
      } else {
        this.state.phase = "era_complete";
        this.sound.playFanfare();
        this.hud.showToast(
          `<strong>Era ${era.roman} Complete!</strong> All ${era.words.length} ancestral roots reconstructed.`
        );
        this.syncAll();
      }
    }
    advanceEra() {
      if (this.state.eraIndex + 1 < ERAS.length) {
        this.state.eraIndex += 1;
        this.state.phase = "evolution";
        this.state.wordIndex = 0;
        this.state.appliedRuleIds = [];
        this.state.tradeApplied = false;
        this.state.flaggedRegion = null;
        this.state.selectedCandidate = null;
        this.isCurrentWordSolved = false;
        this.showHint = false;
        this.usedHintOnWord = false;
        this.scene?.clearGoldenThreads();
        const nextEra = ERAS[this.state.eraIndex];
        this.hud.showToast(
          `<strong>Era ${nextEra.roman} \xB7 ${nextEra.name}:</strong> Apply the new generation of sound-shift laws!`
        );
        this.syncAll();
      } else {
        this.state.screen = "gameover";
        this.sound.playFanfare();
        this.syncAll();
      }
    }
    syncAll() {
      this.syncScene();
      this.renderHud();
    }
    syncScene() {
      if (!this.scene) return;
      const era = ERAS[this.state.eraIndex] ?? ERAS[0];
      const appliedSet = new Set(this.state.appliedRuleIds);
      const activeWordIdx = this.state.phase === "reconstruction" ? this.state.wordIndex : 0;
      const activeWord = era.words[activeWordIdx];
      const regionWords = {};
      for (const rid of REGION_ORDER) {
        regionWords[rid] = getAttestedWord(
          era,
          activeWordIdx,
          rid,
          appliedSet,
          this.state.tradeApplied
        ).word;
      }
      const borrowing = era.borrowings.find((b) => b.wordIndex === activeWordIdx) ?? null;
      const solvedCognates = this.state.phase === "reconstruction" && this.isCurrentWordSolved ? REGION_ORDER.filter((r) => r !== (borrowing?.toRegion ?? null)) : [];
      const solvedLoanword = this.state.phase === "reconstruction" && this.isCurrentWordSolved && borrowing ? { to: borrowing.toRegion, from: borrowing.fromRegion } : null;
      const homelandLabel = this.state.phase === "reconstruction" && !this.isCurrentWordSolved ? "*?????" : `*${activeWord.root}`;
      const appliedRegions = /* @__PURE__ */ new Set();
      for (const r of era.rules) {
        if (appliedSet.has(r.id)) appliedRegions.add(r.regionId);
      }
      this.scene.syncState({
        screen: this.state.screen,
        phase: this.state.phase,
        homelandLabel,
        regionWords,
        flaggedRegion: this.state.flaggedRegion,
        solvedCognates,
        solvedLoanword,
        appliedRegions
      });
    }
    renderHud() {
      this.hud.render({
        state: this.state,
        isCurrentWordSolved: this.isCurrentWordSolved,
        lastFeedback: null,
        showHint: this.showHint,
        isMuted: this.sound.isMuted()
      });
    }
    registerWindowHandle() {
      window.game = {
        get state() {
          return app.state;
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene?.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
          this.game.scene.pause("AtlasScene");
        },
        resume: () => {
          this.paused = false;
          this.game.scene.resume("AtlasScene");
        },
        startGame: () => this.startGame(),
        applyNextShift: () => this.applyNextShift(),
        beginReconstruction: () => this.beginReconstruction(),
        selectRegion: (regionId) => this.handleRegionClick(regionId),
        submitReconstruction: (candidate) => this.submitReconstruction(candidate)
      };
    }
  };
  var app;
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    app = new SoundShiftAtlasApp();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXBudDJ4WS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zY2VuZXMvQXRsYXNTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9saW5ndWlzdGljcy50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NvdW5kTWFuYWdlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEF0bGFzU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9BdGxhc1NjZW5lJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi9hdWRpby9zb3VuZE1hbmFnZXInO1xuaW1wb3J0IHtcbiAgRVJBUyxcbiAgUkVHSU9OUyxcbiAgUkVHSU9OX09SREVSLFxuICBUT1RBTF9ST09UUyxcbiAgZ2V0QXR0ZXN0ZWRXb3JkLFxufSBmcm9tICcuL2RhdGEvbGluZ3Vpc3RpY3MnO1xuaW1wb3J0IHsgR2FtZVN0YXRlU25hcHNob3QsIFJlZ2lvbklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNsYXNzIFNvdW5kU2hpZnRBdGxhc0FwcCB7XG4gIHByaXZhdGUgYnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIHNvdW5kID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuICBwcml2YXRlIGh1ZDogSHVkQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBnYW1lOiBQaGFzZXIuR2FtZTtcbiAgcHJpdmF0ZSBzY2VuZTogQXRsYXNTY2VuZSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90ID0ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMyxcbiAgICBlcmFJbmRleDogMCxcbiAgICBwaGFzZTogJ2V2b2x1dGlvbicsXG4gICAgd29yZEluZGV4OiAwLFxuICAgIHNvbHZlZENvdW50OiAwLFxuICAgIHRvdGFsUm9vdHM6IFRPVEFMX1JPT1RTLFxuICAgIGFwcGxpZWRSdWxlSWRzOiBbXSxcbiAgICB0cmFkZUFwcGxpZWQ6IGZhbHNlLFxuICAgIGZsYWdnZWRSZWdpb246IG51bGwsXG4gICAgc2VsZWN0ZWRDYW5kaWRhdGU6IG51bGwsXG4gICAgbWlzdGFrZXM6IDAsXG4gICAgYXR0ZW1wdHM6IDAsXG4gICAgcGxheWVyOiB7XG4gICAgICB4OiAwLjQsXG4gICAgICB5OiAwLjM3LFxuICAgICAgc2VsZWN0ZWRSZWdpb246IG51bGwsXG4gICAgfSxcbiAgfTtcblxuICBwcml2YXRlIGlzQ3VycmVudFdvcmRTb2x2ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaG93SGludCA9IGZhbHNlO1xuICBwcml2YXRlIHVzZWRIaW50T25Xb3JkID0gZmFsc2U7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5odWQgPSBuZXcgSHVkQ29udHJvbGxlcih0aGlzLmJ1cyk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG5cbiAgICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzE2MmUzYicsXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW0F0bGFzU2NlbmVdLFxuICAgIH07XG5cbiAgICB0aGlzLmdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiAgICB0aGlzLmdhbWUucmVnaXN0cnkuc2V0KCdidXMnLCB0aGlzLmJ1cyk7XG5cbiAgICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgICB0aGlzLmdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgICAgY29uc3QgY2FudmFzID0gdGhpcy5nYW1lLmNhbnZhcztcbiAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNvdW5kLmluaXQoKS5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBBdWRpbyBmYWlsdXJlIG11c3QgbmV2ZXIgYmxvY2sgZ2FtZXBsYXlcbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ1cy5vbignc2NlbmU6cmVhZHknLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lID0gdGhpcy5nYW1lLnNjZW5lLmdldFNjZW5lKCdBdGxhc1NjZW5lJykgYXMgQXRsYXNTY2VuZTtcbiAgICAgIHRoaXMuaHVkLnNldFJlYWR5KCk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd1aTpjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbigndWk6dG9nZ2xlLW11dGUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbigndWk6c3RhcnQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOnJlcGxheScsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnJlc2V0UnVuKCk7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCc8c3Ryb25nPkVyYSBJOjwvc3Ryb25nPiBDbGljayBlYWNoIFNvdW5kLVNoaWZ0IFJ1bGUgQ2FyZCB0byBldm9sdmUgdGhlIGZvdXIgbWlncmF0aW5nIGRpYWxlY3RzLicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOmFwcGx5LXJ1bGUnLCAocnVsZUlkOiBzdHJpbmcpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlSdWxlQnlJZChydWxlSWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOmFwcGx5LW5leHQtcnVsZScsICgpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlOZXh0U2hpZnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd1aTp0cmlnZ2VyLXRyYWRlJywgKCkgPT4ge1xuICAgICAgdGhpcy50cmlnZ2VyVHJhZGVCb3Jyb3dpbmcoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd1aTpiZWdpbi1yZWNvbnN0cnVjdGlvbicsICgpID0+IHtcbiAgICAgIHRoaXMuYmVnaW5SZWNvbnN0cnVjdGlvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ21hcDpyZWdpb24tY2xpY2tlZCcsIChyZWdpb25JZDogUmVnaW9uSWQpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlUmVnaW9uQ2xpY2socmVnaW9uSWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOnRvZ2dsZS1mbGFnLXJlZ2lvbicsIChyZWdpb25JZDogUmVnaW9uSWQpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlUmVnaW9uQ2xpY2socmVnaW9uSWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOnNlbGVjdC1jYW5kaWRhdGUnLCAoY2FuZGlkYXRlOiBzdHJpbmcpID0+IHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAncmVjb25zdHJ1Y3Rpb24nIHx8IHRoaXMuaXNDdXJyZW50V29yZFNvbHZlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRDYW5kaWRhdGUgPSBjYW5kaWRhdGU7XG4gICAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOnJlcXVlc3QtaGludCcsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNob3dIaW50ID0gdHJ1ZTtcbiAgICAgIHRoaXMudXNlZEhpbnRPbldvcmQgPSB0cnVlO1xuICAgICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd1aTpzdWJtaXQtcmVjb25zdHJ1Y3Rpb24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zZWxlY3RlZENhbmRpZGF0ZSkge1xuICAgICAgICB0aGlzLnN1Ym1pdFJlY29uc3RydWN0aW9uKHRoaXMuc3RhdGUuc2VsZWN0ZWRDYW5kaWRhdGUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOm5leHQtd29yZCcsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFkdmFuY2VXb3JkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbigndWk6bmV4dC1lcmEnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5hZHZhbmNlRXJhKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgZXJhSW5kZXg6IDAsXG4gICAgICBwaGFzZTogJ2V2b2x1dGlvbicsXG4gICAgICB3b3JkSW5kZXg6IDAsXG4gICAgICBzb2x2ZWRDb3VudDogMCxcbiAgICAgIHRvdGFsUm9vdHM6IFRPVEFMX1JPT1RTLFxuICAgICAgYXBwbGllZFJ1bGVJZHM6IFtdLFxuICAgICAgdHJhZGVBcHBsaWVkOiBmYWxzZSxcbiAgICAgIGZsYWdnZWRSZWdpb246IG51bGwsXG4gICAgICBzZWxlY3RlZENhbmRpZGF0ZTogbnVsbCxcbiAgICAgIG1pc3Rha2VzOiAwLFxuICAgICAgYXR0ZW1wdHM6IDAsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogMC40LFxuICAgICAgICB5OiAwLjM3LFxuICAgICAgICBzZWxlY3RlZFJlZ2lvbjogbnVsbCxcbiAgICAgIH0sXG4gICAgfTtcbiAgICB0aGlzLmlzQ3VycmVudFdvcmRTb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNob3dIaW50ID0gZmFsc2U7XG4gICAgdGhpcy51c2VkSGludE9uV29yZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NlbmU/LmNsZWFyR29sZGVuVGhyZWFkcygpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZXNldFJ1bigpO1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgICAgJzxzdHJvbmc+RXJhIEkgXHUwMEI3IFRoZSBGaXJzdCBTcGxpdDo8L3N0cm9uZz4gQXBwbHkgU291bmQtU2hpZnQgUnVsZXMgaW4gdGhlIFNjaG9sYXJcXCdzIEZvbGlvIHRvIHdhdGNoIGRpYWxlY3RzIGRpdmVyZ2UhJ1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5UnVsZUJ5SWQocnVsZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ2V2b2x1dGlvbicpIHJldHVybjtcbiAgICBjb25zdCBlcmEgPSBFUkFTW3RoaXMuc3RhdGUuZXJhSW5kZXhdO1xuICAgIGNvbnN0IHJ1bGUgPSBlcmEucnVsZXMuZmluZCgocikgPT4gci5pZCA9PT0gcnVsZUlkKTtcbiAgICBpZiAoIXJ1bGUgfHwgdGhpcy5zdGF0ZS5hcHBsaWVkUnVsZUlkcy5pbmNsdWRlcyhydWxlSWQpKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YXRlLmFwcGxpZWRSdWxlSWRzLnB1c2gocnVsZUlkKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlTaGlmdCgpO1xuXG4gICAgY29uc3QgYXBwbGllZFNldCA9IG5ldyBTZXQodGhpcy5zdGF0ZS5hcHBsaWVkUnVsZUlkcyk7XG4gICAgY29uc3QgcHJldmlld1dvcmQgPSBnZXRBdHRlc3RlZFdvcmQoZXJhLCAwLCBydWxlLnJlZ2lvbklkLCBhcHBsaWVkU2V0LCBmYWxzZSkud29yZDtcbiAgICB0aGlzLnNjZW5lPy50cmlnZ2VyU2hpZnRQdWxzZShydWxlLnJlZ2lvbklkLCBwcmV2aWV3V29yZCwgYCR7cnVsZS5mcm9tfSBcdTIxOTIgJHtydWxlLnRvfWApO1xuICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgIGA8c3Ryb25nPiR7UkVHSU9OU1tydWxlLnJlZ2lvbklkXS5uYW1lfTwvc3Ryb25nPiBhcHBsaWVkIDxzdHJvbmc+JHtydWxlLmZyb219IFx1MjE5MiAke3J1bGUudG99PC9zdHJvbmc+ICgke3J1bGUudGl0bGV9KS5gXG4gICAgKTtcblxuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHVibGljIGFwcGx5TmV4dFNoaWZ0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAnZXZvbHV0aW9uJykgcmV0dXJuO1xuICAgIGNvbnN0IGVyYSA9IEVSQVNbdGhpcy5zdGF0ZS5lcmFJbmRleF07XG4gICAgY29uc3QgbmV4dFJ1bGUgPSBlcmEucnVsZXMuZmluZCgocikgPT4gIXRoaXMuc3RhdGUuYXBwbGllZFJ1bGVJZHMuaW5jbHVkZXMoci5pZCkpO1xuICAgIGlmIChuZXh0UnVsZSkge1xuICAgICAgdGhpcy5hcHBseVJ1bGVCeUlkKG5leHRSdWxlLmlkKTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLnN0YXRlLnRyYWRlQXBwbGllZCkge1xuICAgICAgdGhpcy50cmlnZ2VyVHJhZGVCb3Jyb3dpbmcoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJUcmFkZUJvcnJvd2luZygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ2V2b2x1dGlvbicgfHwgdGhpcy5zdGF0ZS50cmFkZUFwcGxpZWQpIHJldHVybjtcbiAgICBjb25zdCBlcmEgPSBFUkFTW3RoaXMuc3RhdGUuZXJhSW5kZXhdO1xuICAgIHRoaXMuc3RhdGUudHJhZGVBcHBsaWVkID0gdHJ1ZTtcbiAgICB0aGlzLnNvdW5kLnBsYXlUcmFkZSgpO1xuXG4gICAgY29uc3QgZmlyc3RCb3Jyb3cgPSBlcmEuYm9ycm93aW5nc1swXTtcbiAgICBpZiAoZmlyc3RCb3Jyb3cpIHtcbiAgICAgIGNvbnN0IGFwcGxpZWRTZXQgPSBuZXcgU2V0KHRoaXMuc3RhdGUuYXBwbGllZFJ1bGVJZHMpO1xuICAgICAgY29uc3QgYm9ycm93ZWRXb3JkID0gZ2V0QXR0ZXN0ZWRXb3JkKFxuICAgICAgICBlcmEsXG4gICAgICAgIGZpcnN0Qm9ycm93LndvcmRJbmRleCxcbiAgICAgICAgZmlyc3RCb3Jyb3cudG9SZWdpb24sXG4gICAgICAgIGFwcGxpZWRTZXQsXG4gICAgICAgIHRydWVcbiAgICAgICkud29yZDtcbiAgICAgIHRoaXMuc2NlbmU/LnRyaWdnZXJUcmFkZVNoaXAoZmlyc3RCb3Jyb3cuZnJvbVJlZ2lvbiwgZmlyc3RCb3Jyb3cudG9SZWdpb24sIGJvcnJvd2VkV29yZCk7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYDxzdHJvbmc+VHJhZGUgQm9ycm93aW5nITwvc3Ryb25nPiAke2ZpcnN0Qm9ycm93Lm5vdGV9YCk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwdWJsaWMgYmVnaW5SZWNvbnN0cnVjdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ2V2b2x1dGlvbicpIHJldHVybjtcbiAgICBjb25zdCBlcmEgPSBFUkFTW3RoaXMuc3RhdGUuZXJhSW5kZXhdO1xuICAgIC8vIEVuc3VyZSBhbGwgZXJhIHJ1bGVzICYgdHJhZGUgYXJlIGFwcGxpZWQgZXZlbiBpZiBjYWxsZWQgdmlhIGRlYnVnIGhhbmRsZVxuICAgIGZvciAoY29uc3QgciBvZiBlcmEucnVsZXMpIHtcbiAgICAgIGlmICghdGhpcy5zdGF0ZS5hcHBsaWVkUnVsZUlkcy5pbmNsdWRlcyhyLmlkKSkge1xuICAgICAgICB0aGlzLnN0YXRlLmFwcGxpZWRSdWxlSWRzLnB1c2goci5pZCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3RhdGUudHJhZGVBcHBsaWVkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ3JlY29uc3RydWN0aW9uJztcbiAgICB0aGlzLnN0YXRlLndvcmRJbmRleCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5mbGFnZ2VkUmVnaW9uID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQ2FuZGlkYXRlID0gbnVsbDtcbiAgICB0aGlzLmlzQ3VycmVudFdvcmRTb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNob3dIaW50ID0gZmFsc2U7XG4gICAgdGhpcy51c2VkSGludE9uV29yZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NlbmU/LmNsZWFyR29sZGVuVGhyZWFkcygpO1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG5cbiAgICBjb25zdCBib3Jyb3dpbmcgPSBlcmEuYm9ycm93aW5ncy5maW5kKChiKSA9PiBiLndvcmRJbmRleCA9PT0gMCk7XG4gICAgaWYgKGJvcnJvd2luZykge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICAnPHN0cm9uZz5SZWNvbnN0cnVjdGlvbjo8L3N0cm9uZz4gRmxhZyB0aGUgcmVnaW9uIHdob3NlIHdvcmQgYnJlYWtzIGl0cyBzb3VuZCBsYXcsIHRoZW4gc2VsZWN0IHRoZSBQcm90by1Sb290ISdcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgICAgJzxzdHJvbmc+V2FybS1VcCBSb290Ojwvc3Ryb25nPiBObyBsb2Fud29yZHMgaGVyZVx1MjAxNGFsbCA0IGRpYWxlY3RzIGFyZSB0cnVlIGNvZ25hdGVzLiBSZXZlcnNlIGEgc2hpZnQgbGF3IHRvIGZpbmQgdGhlIFByb3RvLVJvb3QhJ1xuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVSZWdpb25DbGljayhyZWdpb25JZDogUmVnaW9uSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUucGxheWVyLnNlbGVjdGVkUmVnaW9uID0gcmVnaW9uSWQ7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIueCA9IFJFR0lPTlNbcmVnaW9uSWRdLm54O1xuICAgIHRoaXMuc3RhdGUucGxheWVyLnkgPSBSRUdJT05TW3JlZ2lvbklkXS5ueTtcblxuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlID09PSAnZXZvbHV0aW9uJykge1xuICAgICAgLy8gQ2xpY2tpbmcgYSByZWdpb24gZHVyaW5nIGV2b2x1dGlvbiBhcHBsaWVzIGl0cyBuZXh0IHVuYXBwbGllZCBydWxlIVxuICAgICAgY29uc3QgZXJhID0gRVJBU1t0aGlzLnN0YXRlLmVyYUluZGV4XTtcbiAgICAgIGNvbnN0IG5leHRGb3JSZWdpb24gPSBlcmEucnVsZXMuZmluZChcbiAgICAgICAgKHIpID0+IHIucmVnaW9uSWQgPT09IHJlZ2lvbklkICYmICF0aGlzLnN0YXRlLmFwcGxpZWRSdWxlSWRzLmluY2x1ZGVzKHIuaWQpXG4gICAgICApO1xuICAgICAgaWYgKG5leHRGb3JSZWdpb24pIHtcbiAgICAgICAgdGhpcy5hcHBseVJ1bGVCeUlkKG5leHRGb3JSZWdpb24uaWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICAgIGA8c3Ryb25nPiR7UkVHSU9OU1tyZWdpb25JZF0ubmFtZX06PC9zdHJvbmc+IEFsbCBzb3VuZCBzaGlmdHMgYWxyZWFkeSBhcHBsaWVkIGZvciB0aGlzIGVyYS5gXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICdyZWNvbnN0cnVjdGlvbicgJiYgIXRoaXMuaXNDdXJyZW50V29yZFNvbHZlZCkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhdGUuZmxhZ2dlZFJlZ2lvbiA9IHRoaXMuc3RhdGUuZmxhZ2dlZFJlZ2lvbiA9PT0gcmVnaW9uSWQgPyBudWxsIDogcmVnaW9uSWQ7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3VibWl0UmVjb25zdHJ1Y3Rpb24oY2FuZGlkYXRlOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ3JlY29uc3RydWN0aW9uJyB8fCB0aGlzLmlzQ3VycmVudFdvcmRTb2x2ZWQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBlcmEgPSBFUkFTW3RoaXMuc3RhdGUuZXJhSW5kZXhdO1xuICAgIGNvbnN0IHdvcmQgPSBlcmEud29yZHNbdGhpcy5zdGF0ZS53b3JkSW5kZXhdO1xuICAgIGNvbnN0IGJvcnJvd2luZyA9IGVyYS5ib3Jyb3dpbmdzLmZpbmQoKGIpID0+IGIud29yZEluZGV4ID09PSB0aGlzLnN0YXRlLndvcmRJbmRleCkgPz8gbnVsbDtcblxuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRDYW5kaWRhdGUgPSBjYW5kaWRhdGU7XG4gICAgdGhpcy5zdGF0ZS5hdHRlbXB0cyArPSAxO1xuXG4gICAgY29uc3QgZXhwZWN0ZWRMb2FuUmVnaW9uID0gYm9ycm93aW5nID8gYm9ycm93aW5nLnRvUmVnaW9uIDogbnVsbDtcbiAgICBjb25zdCBsb2FuQ29ycmVjdCA9IHRoaXMuc3RhdGUuZmxhZ2dlZFJlZ2lvbiA9PT0gZXhwZWN0ZWRMb2FuUmVnaW9uO1xuICAgIGNvbnN0IHJvb3RDb3JyZWN0ID0gY2FuZGlkYXRlID09PSB3b3JkLnJvb3Q7XG5cbiAgICBpZiAobG9hbkNvcnJlY3QgJiYgcm9vdENvcnJlY3QpIHtcbiAgICAgIHRoaXMuaXNDdXJyZW50V29yZFNvbHZlZCA9IHRydWU7XG4gICAgICB0aGlzLnN0YXRlLnNvbHZlZENvdW50ICs9IDE7XG4gICAgICBjb25zdCBwb2ludHMgPSB0aGlzLnVzZWRIaW50T25Xb3JkID8gMTAwIDogMTUwO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBwb2ludHM7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDb2duYXRlKCk7XG5cbiAgICAgIGNvbnN0IGNvZ25hdGVzID0gUkVHSU9OX09SREVSLmZpbHRlcigocikgPT4gciAhPT0gZXhwZWN0ZWRMb2FuUmVnaW9uKTtcbiAgICAgIGNvbnN0IGxvYW5MaW5rID0gYm9ycm93aW5nXG4gICAgICAgID8geyB0bzogYm9ycm93aW5nLnRvUmVnaW9uLCBmcm9tOiBib3Jyb3dpbmcuZnJvbVJlZ2lvbiB9XG4gICAgICAgIDogbnVsbDtcbiAgICAgIHRoaXMuc2NlbmU/LnRyaWdnZXJHb2xkZW5UaHJlYWRzKGNvZ25hdGVzLCBsb2FuTGluayk7XG5cbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgICAgYDxzdHJvbmc+Kyoke3dvcmQucm9vdH0gKFwiJHt3b3JkLm1lYW5pbmd9XCIpPC9zdHJvbmc+IHJlY29uc3RydWN0ZWQhICgrJHtwb2ludHN9IFBUUykgR29sZGVuIGNvZ25hdGUgdGhyZWFkcyBpbGx1bWluYXRlIHRoZSBhdGxhcy5gXG4gICAgICApO1xuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBJbmNvcnJlY3QgZmVlZGJhY2tcbiAgICB0aGlzLnN0YXRlLm1pc3Rha2VzICs9IDE7XG4gICAgdGhpcy5zb3VuZC5wbGF5V3JvbmcoKTtcbiAgICBpZiAoIWxvYW5Db3JyZWN0ICYmIGV4cGVjdGVkTG9hblJlZ2lvbiAhPT0gbnVsbCkge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuZmxhZ2dlZFJlZ2lvbiA9PT0gbnVsbCkge1xuICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoXG4gICAgICAgICAgJzxzdHJvbmc+Q2hlY2sgZm9yIGEgTG9hbndvcmQ6PC9zdHJvbmc+IE9uZSBkaWFsZWN0IGJyZWFrcyBpdHMgcmVnaW9uYWwgc2hpZnQgbGF3XHUyMDE0Y2xpY2sgaXQgb24gdGhlIG1hcCBvciBmb2xpbyB0byBmbGFnIGl0ISdcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgICAgICBgPHN0cm9uZz4ke1JFR0lPTlNbdGhpcy5zdGF0ZS5mbGFnZ2VkUmVnaW9uXS5uYW1lfTwvc3Ryb25nPiBhY3R1YWxseSBmb2xsb3dzIGl0cyBvd24gc291bmQgbGF3ISBMb29rIGZvciBhIGRpYWxlY3Qgd2hvc2Ugd29yZCB2aW9sYXRlcyBpdHMgcnVsZS5gXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICghbG9hbkNvcnJlY3QgJiYgZXhwZWN0ZWRMb2FuUmVnaW9uID09PSBudWxsKSB7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoXG4gICAgICAgICc8c3Ryb25nPk5vIExvYW53b3JkIEhlcmU6PC9zdHJvbmc+IEFsbCBmb3VyIGRpYWxlY3RzIGFyZSB0cnVlIGNvZ25hdGVzIG9uIHRoaXMgY29uY2VwdFx1MjAxNHVuZmxhZyB0aGUgcmVnaW9uIGFuZCB0cnkgYWdhaW4hJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICBgPHN0cm9uZz4qJHtjYW5kaWRhdGV9PC9zdHJvbmc+IGRvZXNuJ3QgbWF0Y2ggdGhlIHJlZ3VsYXIgc291bmQgc2hpZnRzLiBSZXZlcnNlIGEgdHJ1ZSBjb2duYXRlJ3MgbGF3IHRvIGZpbmQgdGhlIGFuY2VzdHJhbCBmb3JtIWBcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVdvcmQoKTogdm9pZCB7XG4gICAgY29uc3QgZXJhID0gRVJBU1t0aGlzLnN0YXRlLmVyYUluZGV4XTtcbiAgICB0aGlzLnNjZW5lPy5jbGVhckdvbGRlblRocmVhZHMoKTtcbiAgICBpZiAodGhpcy5zdGF0ZS53b3JkSW5kZXggKyAxIDwgZXJhLndvcmRzLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGF0ZS53b3JkSW5kZXggKz0gMTtcbiAgICAgIHRoaXMuc3RhdGUuZmxhZ2dlZFJlZ2lvbiA9IG51bGw7XG4gICAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQ2FuZGlkYXRlID0gbnVsbDtcbiAgICAgIHRoaXMuaXNDdXJyZW50V29yZFNvbHZlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zaG93SGludCA9IGZhbHNlO1xuICAgICAgdGhpcy51c2VkSGludE9uV29yZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnZXJhX2NvbXBsZXRlJztcbiAgICAgIHRoaXMuc291bmQucGxheUZhbmZhcmUoKTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgICAgYDxzdHJvbmc+RXJhICR7ZXJhLnJvbWFufSBDb21wbGV0ZSE8L3N0cm9uZz4gQWxsICR7ZXJhLndvcmRzLmxlbmd0aH0gYW5jZXN0cmFsIHJvb3RzIHJlY29uc3RydWN0ZWQuYFxuICAgICAgKTtcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUVyYSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5lcmFJbmRleCArIDEgPCBFUkFTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGF0ZS5lcmFJbmRleCArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9ICdldm9sdXRpb24nO1xuICAgICAgdGhpcy5zdGF0ZS53b3JkSW5kZXggPSAwO1xuICAgICAgdGhpcy5zdGF0ZS5hcHBsaWVkUnVsZUlkcyA9IFtdO1xuICAgICAgdGhpcy5zdGF0ZS50cmFkZUFwcGxpZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RhdGUuZmxhZ2dlZFJlZ2lvbiA9IG51bGw7XG4gICAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQ2FuZGlkYXRlID0gbnVsbDtcbiAgICAgIHRoaXMuaXNDdXJyZW50V29yZFNvbHZlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zaG93SGludCA9IGZhbHNlO1xuICAgICAgdGhpcy51c2VkSGludE9uV29yZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zY2VuZT8uY2xlYXJHb2xkZW5UaHJlYWRzKCk7XG4gICAgICBjb25zdCBuZXh0RXJhID0gRVJBU1t0aGlzLnN0YXRlLmVyYUluZGV4XTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgICAgYDxzdHJvbmc+RXJhICR7bmV4dEVyYS5yb21hbn0gXHUwMEI3ICR7bmV4dEVyYS5uYW1lfTo8L3N0cm9uZz4gQXBwbHkgdGhlIG5ldyBnZW5lcmF0aW9uIG9mIHNvdW5kLXNoaWZ0IGxhd3MhYFxuICAgICAgKTtcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlGYW5mYXJlKCk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2NlbmUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lKSByZXR1cm47XG4gICAgY29uc3QgZXJhID0gRVJBU1t0aGlzLnN0YXRlLmVyYUluZGV4XSA/PyBFUkFTWzBdO1xuICAgIGNvbnN0IGFwcGxpZWRTZXQgPSBuZXcgU2V0KHRoaXMuc3RhdGUuYXBwbGllZFJ1bGVJZHMpO1xuICAgIGNvbnN0IGFjdGl2ZVdvcmRJZHggPSB0aGlzLnN0YXRlLnBoYXNlID09PSAncmVjb25zdHJ1Y3Rpb24nID8gdGhpcy5zdGF0ZS53b3JkSW5kZXggOiAwO1xuICAgIGNvbnN0IGFjdGl2ZVdvcmQgPSBlcmEud29yZHNbYWN0aXZlV29yZElkeF07XG5cbiAgICBjb25zdCByZWdpb25Xb3JkcyA9IHt9IGFzIFJlY29yZDxSZWdpb25JZCwgc3RyaW5nPjtcbiAgICBmb3IgKGNvbnN0IHJpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgIHJlZ2lvbldvcmRzW3JpZF0gPSBnZXRBdHRlc3RlZFdvcmQoXG4gICAgICAgIGVyYSxcbiAgICAgICAgYWN0aXZlV29yZElkeCxcbiAgICAgICAgcmlkLFxuICAgICAgICBhcHBsaWVkU2V0LFxuICAgICAgICB0aGlzLnN0YXRlLnRyYWRlQXBwbGllZFxuICAgICAgKS53b3JkO1xuICAgIH1cblxuICAgIGNvbnN0IGJvcnJvd2luZyA9IGVyYS5ib3Jyb3dpbmdzLmZpbmQoKGIpID0+IGIud29yZEluZGV4ID09PSBhY3RpdmVXb3JkSWR4KSA/PyBudWxsO1xuICAgIGNvbnN0IHNvbHZlZENvZ25hdGVzID1cbiAgICAgIHRoaXMuc3RhdGUucGhhc2UgPT09ICdyZWNvbnN0cnVjdGlvbicgJiYgdGhpcy5pc0N1cnJlbnRXb3JkU29sdmVkXG4gICAgICAgID8gUkVHSU9OX09SREVSLmZpbHRlcigocikgPT4gciAhPT0gKGJvcnJvd2luZz8udG9SZWdpb24gPz8gbnVsbCkpXG4gICAgICAgIDogW107XG4gICAgY29uc3Qgc29sdmVkTG9hbndvcmQgPVxuICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9PT0gJ3JlY29uc3RydWN0aW9uJyAmJiB0aGlzLmlzQ3VycmVudFdvcmRTb2x2ZWQgJiYgYm9ycm93aW5nXG4gICAgICAgID8geyB0bzogYm9ycm93aW5nLnRvUmVnaW9uLCBmcm9tOiBib3Jyb3dpbmcuZnJvbVJlZ2lvbiB9XG4gICAgICAgIDogbnVsbDtcblxuICAgIGNvbnN0IGhvbWVsYW5kTGFiZWwgPVxuICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9PT0gJ3JlY29uc3RydWN0aW9uJyAmJiAhdGhpcy5pc0N1cnJlbnRXb3JkU29sdmVkXG4gICAgICAgID8gJyo/Pz8/PydcbiAgICAgICAgOiBgKiR7YWN0aXZlV29yZC5yb290fWA7XG5cbiAgICBjb25zdCBhcHBsaWVkUmVnaW9ucyA9IG5ldyBTZXQ8UmVnaW9uSWQ+KCk7XG4gICAgZm9yIChjb25zdCByIG9mIGVyYS5ydWxlcykge1xuICAgICAgaWYgKGFwcGxpZWRTZXQuaGFzKHIuaWQpKSBhcHBsaWVkUmVnaW9ucy5hZGQoci5yZWdpb25JZCk7XG4gICAgfVxuXG4gICAgdGhpcy5zY2VuZS5zeW5jU3RhdGUoe1xuICAgICAgc2NyZWVuOiB0aGlzLnN0YXRlLnNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnN0YXRlLnBoYXNlLFxuICAgICAgaG9tZWxhbmRMYWJlbCxcbiAgICAgIHJlZ2lvbldvcmRzLFxuICAgICAgZmxhZ2dlZFJlZ2lvbjogdGhpcy5zdGF0ZS5mbGFnZ2VkUmVnaW9uLFxuICAgICAgc29sdmVkQ29nbmF0ZXMsXG4gICAgICBzb2x2ZWRMb2Fud29yZCxcbiAgICAgIGFwcGxpZWRSZWdpb25zLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWQucmVuZGVyKHtcbiAgICAgIHN0YXRlOiB0aGlzLnN0YXRlLFxuICAgICAgaXNDdXJyZW50V29yZFNvbHZlZDogdGhpcy5pc0N1cnJlbnRXb3JkU29sdmVkLFxuICAgICAgbGFzdEZlZWRiYWNrOiBudWxsLFxuICAgICAgc2hvd0hpbnQ6IHRoaXMuc2hvd0hpbnQsXG4gICAgICBpc011dGVkOiB0aGlzLnNvdW5kLmlzTXV0ZWQoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBhcHAuc3RhdGU7XG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2NlbmU/LnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5nYW1lLnNjZW5lLnBhdXNlKCdBdGxhc1NjZW5lJyk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZ2FtZS5zY2VuZS5yZXN1bWUoJ0F0bGFzU2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBhcHBseU5leHRTaGlmdDogKCkgPT4gdGhpcy5hcHBseU5leHRTaGlmdCgpLFxuICAgICAgYmVnaW5SZWNvbnN0cnVjdGlvbjogKCkgPT4gdGhpcy5iZWdpblJlY29uc3RydWN0aW9uKCksXG4gICAgICBzZWxlY3RSZWdpb246IChyZWdpb25JZDogUmVnaW9uSWQpID0+IHRoaXMuaGFuZGxlUmVnaW9uQ2xpY2socmVnaW9uSWQpLFxuICAgICAgc3VibWl0UmVjb25zdHJ1Y3Rpb246IChjYW5kaWRhdGU6IHN0cmluZykgPT4gdGhpcy5zdWJtaXRSZWNvbnN0cnVjdGlvbihjYW5kaWRhdGUpLFxuICAgIH07XG4gIH1cbn1cblxubGV0IGFwcDogU291bmRTaGlmdEF0bGFzQXBwO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBDb250aW51ZSBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cbiAgYXBwID0gbmV3IFNvdW5kU2hpZnRBdGxhc0FwcCgpO1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEhPTUVMQU5EX1BPUyxcbiAgUkVHSU9OUyxcbiAgUkVHSU9OX09SREVSLFxufSBmcm9tICcuLi9kYXRhL2xpbmd1aXN0aWNzJztcbmltcG9ydCB7IEVyYVBoYXNlLCBSZWdpb25JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFBpblZpc3VhbCB7XG4gIGlkOiBSZWdpb25JZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgaGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgbmFtZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG5hbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgd29yZFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBiYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgR29sZGVuVGhyZWFkIHtcbiAgZnJvbVg6IG51bWJlcjtcbiAgZnJvbVk6IG51bWJlcjtcbiAgY3RybFg6IG51bWJlcjtcbiAgY3RybFk6IG51bWJlcjtcbiAgdG9YOiBudW1iZXI7XG4gIHRvWTogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBpc0xvYW46IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1BvcCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdhdmVSaXBwbGUge1xuICBueDogbnVtYmVyO1xuICBueTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBBdGxhc1JlbmRlclN0YXRlIHtcbiAgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJztcbiAgcGhhc2U6IEVyYVBoYXNlO1xuICBob21lbGFuZExhYmVsOiBzdHJpbmc7XG4gIHJlZ2lvbldvcmRzOiBSZWNvcmQ8UmVnaW9uSWQsIHN0cmluZz47XG4gIGZsYWdnZWRSZWdpb246IFJlZ2lvbklkIHwgbnVsbDtcbiAgc29sdmVkQ29nbmF0ZXM6IFJlZ2lvbklkW107XG4gIHNvbHZlZExvYW53b3JkOiB7IHRvOiBSZWdpb25JZDsgZnJvbTogUmVnaW9uSWQgfSB8IG51bGw7XG4gIGFwcGxpZWRSZWdpb25zOiBTZXQ8UmVnaW9uSWQ+O1xufVxuXG5leHBvcnQgY2xhc3MgQXRsYXNTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYnVzITogRXZlbnRFbWl0dGVyO1xuICBwcml2YXRlIG1hcEltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb21wYXNzSW1nITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgd2F2ZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXRoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRocmVhZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzcGFya0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGhvbWVsYW5kQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBob21lbGFuZFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBob21lbGFuZEhhbG8hOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGhvbWVsYW5kVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBob21lbGFuZFJvb3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwaW5zOiBQYXJ0aWFsPFJlY29yZDxSZWdpb25JZCwgUGluVmlzdWFsPj4gPSB7fTtcbiAgcHJpdmF0ZSB0cmFkZVNoaXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBnb2xkZW5UaHJlYWRzOiBHb2xkZW5UaHJlYWRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZVNoaXBBbmltOiB7XG4gICAgZnJvbTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICAgIGN0cmw6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgICB0bzogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICAgIHQ6IG51bWJlcjtcbiAgICBkdXJhdGlvbjogbnVtYmVyO1xuICAgIGFjdGl2ZTogYm9vbGVhbjtcbiAgfSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc2hpZnRQdWxzZToge1xuICAgIHJlZ2lvbklkOiBSZWdpb25JZDtcbiAgICB0OiBudW1iZXI7XG4gICAgYWN0aXZlOiBib29sZWFuO1xuICB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBwb3BzOiBGbG9hdGluZ1BvcFtdID0gW107XG4gIHByaXZhdGUgd2F2ZXM6IFdhdmVSaXBwbGVbXSA9IFtdO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIC8vIE1hcCB0cmFuc2Zvcm0gaW4gc2NyZWVuIHNwYWNlXG4gIHByaXZhdGUgbWFwUmVjdCA9IHsgeDogMCwgeTogMCwgdzogMTI4MCwgaDogNzIwLCBzY2FsZTogMSB9O1xuXG4gIHByaXZhdGUgcmVuZGVyU3RhdGU6IEF0bGFzUmVuZGVyU3RhdGUgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHBoYXNlOiAnZXZvbHV0aW9uJyxcbiAgICBob21lbGFuZExhYmVsOiAnKnBhdGVyJyxcbiAgICByZWdpb25Xb3Jkczoge1xuICAgICAgaGlnaGxhbmQ6ICdwYXRlcicsXG4gICAgICBhcmNoaXBlbGFnbzogJ3BhdGVyJyxcbiAgICAgIHZhbGxleTogJ3BhdGVyJyxcbiAgICAgIHN0ZXBwZTogJ3BhdGVyJyxcbiAgICB9LFxuICAgIGZsYWdnZWRSZWdpb246IG51bGwsXG4gICAgc29sdmVkQ29nbmF0ZXM6IFtdLFxuICAgIHNvbHZlZExvYW53b3JkOiBudWxsLFxuICAgIGFwcGxpZWRSZWdpb25zOiBuZXcgU2V0PFJlZ2lvbklkPigpLFxuICB9O1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdBdGxhc1NjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YT86IHsgYnVzPzogRXZlbnRFbWl0dGVyIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uYnVzKSB7XG4gICAgICB0aGlzLmJ1cyA9IGRhdGEuYnVzO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuYnVzKSB7XG4gICAgICB0aGlzLmJ1cyA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgnYnVzJykgYXMgRXZlbnRFbWl0dGVyKSA/PyBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gICAgfVxuICAgIHRoaXMuZ29sZGVuVGhyZWFkcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlU2hpcEFuaW0gPSBudWxsO1xuICAgIHRoaXMuc2hpZnRQdWxzZSA9IG51bGw7XG4gICAgdGhpcy5wb3BzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhdGxhc19tYXAnLCAnYXNzZXRzL2JhY2tncm91bmRzL2F0bGFzX21hcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Bpbl9ob21lbGFuZCcsICdhc3NldHMvc3ByaXRlcy9waW5faG9tZWxhbmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaW5fc2V0dGxlbWVudCcsICdhc3NldHMvc3ByaXRlcy9waW5fc2V0dGxlbWVudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYWRlX3NoaXAnLCAnYXNzZXRzL3Nwcml0ZXMvdHJhZGVfc2hpcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbXBhc3Nfcm9zZScsICdhc3NldHMvc3ByaXRlcy9jb21wYXNzX3Jvc2UucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMTYyZTNiJyk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGlsbHVzdHJhdGVkIGF0bGFzIG1hcFxuICAgIHRoaXMubWFwSW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2F0bGFzX21hcCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBHcmFwaGljcyBsYXllcnNcbiAgICB0aGlzLndhdmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucGF0aEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy50aHJlYWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuc3BhcmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gQ29tcGFzcyByb3NlIG9ybmFtZW50IGluIGxvd2VyLWxlZnQgc2VhXG4gICAgdGhpcy5jb21wYXNzSW1nID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY29tcGFzc19yb3NlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QWxwaGEoMC43MilcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIC8vIENvYXN0YWwgd2F2ZSByaXBwbGVzIHBvc2l0aW9uZWQgb3ZlciB0aGUgb2NlYW4gJiBzdHJhaXRzXG4gICAgdGhpcy53YXZlcyA9IFtcbiAgICAgIHsgbng6IDAuNzIsIG55OiAwLjM0LCBwaGFzZTogMC4wLCBzcGVlZDogMC4zNCwgbWF4UmFkaXVzOiA0MiB9LFxuICAgICAgeyBueDogMC44NSwgbnk6IDAuNTQsIHBoYXNlOiAwLjM1LCBzcGVlZDogMC4yOCwgbWF4UmFkaXVzOiA1MCB9LFxuICAgICAgeyBueDogMC43NSwgbnk6IDAuNTgsIHBoYXNlOiAwLjcsIHNwZWVkOiAwLjMyLCBtYXhSYWRpdXM6IDM4IH0sXG4gICAgICB7IG54OiAwLjEwLCBueTogMC44NSwgcGhhc2U6IDAuMiwgc3BlZWQ6IDAuMjYsIG1heFJhZGl1czogNTQgfSxcbiAgICAgIHsgbng6IDAuMTEsIG55OiAwLjE4LCBwaGFzZTogMC41NSwgc3BlZWQ6IDAuMywgbWF4UmFkaXVzOiA0NiB9LFxuICAgICAgeyBueDogMC45MCwgbnk6IDAuMjIsIHBoYXNlOiAwLjg1LCBzcGVlZDogMC4yOSwgbWF4UmFkaXVzOiA0NCB9LFxuICAgIF07XG5cbiAgICAvLyBIb21lbGFuZCBwaW5cbiAgICB0aGlzLmhvbWVsYW5kSGFsbyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAzNiwgMHhmN2M5NDgsIDAuMjIpO1xuICAgIHRoaXMuaG9tZWxhbmRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGluX2hvbWVsYW5kJykuc2V0RGlzcGxheVNpemUoNjQsIDY0KTtcbiAgICB0aGlzLmhvbWVsYW5kVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMzgsICdBTkNFU1RSQUwgSE9NRUxBTkQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmUwJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzIzMTgxMGQ4JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgdGhpcy5ob21lbGFuZFJvb3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDU5LCAnKnBhdGVyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkOTcyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFiM2E0YmU2JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgdGhpcy5ob21lbGFuZENvbnRhaW5lciA9IHRoaXMuYWRkXG4gICAgICAuY29udGFpbmVyKDAsIDAsIFtcbiAgICAgICAgdGhpcy5ob21lbGFuZEhhbG8sXG4gICAgICAgIHRoaXMuaG9tZWxhbmRTcHJpdGUsXG4gICAgICAgIHRoaXMuaG9tZWxhbmRUaXRsZSxcbiAgICAgICAgdGhpcy5ob21lbGFuZFJvb3RUZXh0LFxuICAgICAgXSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICAvLyA0IFJlZ2lvbmFsIHNldHRsZW1lbnQgcGluc1xuICAgIHRoaXMucGlucyA9IHt9O1xuICAgIGZvciAoY29uc3QgaWQgb2YgUkVHSU9OX09SREVSKSB7XG4gICAgICBjb25zdCBpbmZvID0gUkVHSU9OU1tpZF07XG4gICAgICBjb25zdCBoYWxvID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDMwLCBpbmZvLmNvbG9yLCAwLjIpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICdwaW5fc2V0dGxlbWVudCcpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSg1NCwgNTQpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IG5hbWVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBuYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDMxLCBpbmZvLm5hbWUudG9VcHBlckNhc2UoKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMmIxZjE2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgICBjb25zdCB3b3JkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDQ3LCAncGF0ZXInLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzFiM2E0YicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTM3LCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY5ZWInLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNjOTZhMmInLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkXG4gICAgICAgIC5jb250YWluZXIoMCwgMCwgW2hhbG8sIHNwcml0ZSwgbmFtZUJnLCBuYW1lVGV4dCwgd29yZFRleHQsIGJhZGdlVGV4dF0pXG4gICAgICAgIC5zZXREZXB0aCgxMSk7XG5cbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ21hcDpyZWdpb24tY2xpY2tlZCcsIGlkKTtcbiAgICAgIH0pO1xuICAgICAgc3ByaXRlLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgc3ByaXRlLnNldFNjYWxlKHNwcml0ZS5zY2FsZVggKiAxLjA4KTtcbiAgICAgIH0pO1xuICAgICAgc3ByaXRlLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLnVwZGF0ZVBpblNpemVzKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5waW5zW2lkXSA9IHtcbiAgICAgICAgaWQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBoYWxvLFxuICAgICAgICBuYW1lQmcsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICB3b3JkVGV4dCxcbiAgICAgICAgYmFkZ2VUZXh0LFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCB0cmFkZSBzaGlwXG4gICAgdGhpcy50cmFkZVNoaXAgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd0cmFkZV9zaGlwJylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSg0OCwgNDgpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBSZXNpemUgaGFuZGxpbmdcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLmxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXQoKTtcbiAgICB0aGlzLnJlZnJlc2hWaXN1YWxzKCk7XG4gICAgdGhpcy5idXMuZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgfVxuXG4gIC8qKiBDb252ZXJ0IG5vcm1hbGl6ZWQgbWFwIGNvb3JkaW5hdGVzIFswLi4xXSBpbnRvIHNjcmVlbiBjb29yZGluYXRlcyAqL1xuICBwcml2YXRlIG1hcFRvU2NyZWVuKG54OiBudW1iZXIsIG55OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLm1hcFJlY3QueCArIG54ICogdGhpcy5tYXBSZWN0LncsXG4gICAgICB5OiB0aGlzLm1hcFJlY3QueSArIG55ICogdGhpcy5tYXBSZWN0LmgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VydmVDb250cm9sUG9pbnQoXG4gICAgYXg6IG51bWJlcixcbiAgICBheTogbnVtYmVyLFxuICAgIGJ4OiBudW1iZXIsXG4gICAgYnk6IG51bWJlcixcbiAgICBiZW5kID0gMC4xOFxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IG14ID0gKGF4ICsgYngpICogMC41O1xuICAgIGNvbnN0IG15ID0gKGF5ICsgYnkpICogMC41O1xuICAgIGNvbnN0IGR4ID0gYnggLSBheDtcbiAgICBjb25zdCBkeSA9IGJ5IC0gYXk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IG14IC0gZHkgKiBiZW5kLFxuICAgICAgeTogbXkgKyBkeCAqIGJlbmQsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm1hcEltZykgcmV0dXJuO1xuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gUmVzZXJ2ZSByaWdodC1zaWRlIHNwYWNlIGZvciBTY2hvbGFyJ3MgRm9saW8gZHVyaW5nIGdhbWVwbGF5IHNvIGFsbCA1IHBpbnMgc3RheSB1bm9ic3RydWN0ZWRcbiAgICBjb25zdCBmb2xpb1Jlc2VydmUgPVxuICAgICAgdGhpcy5yZW5kZXJTdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJ1xuICAgICAgICA/IE1hdGgubWluKHZ3IDw9IDkwMCB8fCB2aCA8PSA0NjAgPyAyNzUgOiAzNDAsIHZ3ICogMC40NClcbiAgICAgICAgOiAwO1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSB0aGlzLnJlbmRlclN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gKHZoIDw9IDQ2MCA/IDQ2IDogNTgpIDogMDtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDMyMCwgdncgLSBmb2xpb1Jlc2VydmUpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDI0MCwgdmggLSB0b3BSZXNlcnZlKTtcblxuICAgIGNvbnN0IGltZ1cgPSAyMDQ4O1xuICAgIGNvbnN0IGltZ0ggPSAxMDI0O1xuICAgIC8vIFNjYWxlIHRvIGNvdmVyIHZpZXdwb3J0IGhlaWdodCB3aGlsZSBmaXR0aW5nIHRoZSBpbnRlcmFjdGl2ZSBsYW5kbWFzcyBbbnggMC4xNC4uMC44Ml0gaW5zaWRlIGF2YWlsV1xuICAgIGNvbnN0IGNvdmVySFNjYWxlID0gdmggLyBpbWdIO1xuICAgIGNvbnN0IGZpdEF2YWlsV1NjYWxlID0gYXZhaWxXIC8gKGltZ1cgKiAwLjc4KTtcbiAgICBjb25zdCBzY2FsZSA9XG4gICAgICB0aGlzLnJlbmRlclN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnXG4gICAgICAgID8gTWF0aC5tYXgoY292ZXJIU2NhbGUsIE1hdGgubWluKHZ3IC8gaW1nVywgZml0QXZhaWxXU2NhbGUpKVxuICAgICAgICA6IE1hdGgubWF4KHZ3IC8gaW1nVywgdmggLyBpbWdIKTtcblxuICAgIGNvbnN0IGRyYXdXID0gaW1nVyAqIHNjYWxlO1xuICAgIGNvbnN0IGRyYXdIID0gaW1nSCAqIHNjYWxlO1xuXG4gICAgLy8gTWFwIHRoZSBjZW50ZXIgb2Ygb3VyIDUgcGlucyAobnggfjAuNDgsIG55IH4wLjQ4KSB0byB0aGUgY2VudGVyIG9mIHRoZSBvcGVuIHBsYXlmaWVsZFxuICAgIGNvbnN0IG9wZW5DZW50ZXJYID0gYXZhaWxXICogMC41O1xuICAgIGNvbnN0IG9wZW5DZW50ZXJZID0gdG9wUmVzZXJ2ZSArIGF2YWlsSCAqIDAuNTtcblxuICAgIGxldCB0YXJnZXRJbWdDZW50ZXJYID0gb3BlbkNlbnRlclggKyAoMC41IC0gMC40OCkgKiBkcmF3VztcbiAgICAvLyBFbnN1cmUgbGVmdCBlZGdlIG5ldmVyIHNob3dzIGEgZ2FwLCB3aGlsZSBhbGxvd2luZyB0aGUgcmlnaHQgc2lkZSB0byB0dWNrIHVuZGVyIHRoZSBTY2hvbGFyJ3MgRm9saW9cbiAgICB0YXJnZXRJbWdDZW50ZXJYID0gTWF0aC5taW4odGFyZ2V0SW1nQ2VudGVyWCwgZHJhd1cgKiAwLjUpO1xuICAgIGlmICh0aGlzLnJlbmRlclN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0YXJnZXRJbWdDZW50ZXJYID0gUGhhc2VyLk1hdGguQ2xhbXAodGFyZ2V0SW1nQ2VudGVyWCwgdncgLSBkcmF3VyAqIDAuNSwgZHJhd1cgKiAwLjUpO1xuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldEltZ0NlbnRlclkgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIG9wZW5DZW50ZXJZICsgKDAuNSAtIDAuNDgpICogZHJhd0gsXG4gICAgICB2aCAtIGRyYXdIICogMC41LFxuICAgICAgZHJhd0ggKiAwLjVcbiAgICApO1xuXG4gICAgdGhpcy5tYXBJbWcuc2V0UG9zaXRpb24odGFyZ2V0SW1nQ2VudGVyWCwgdGFyZ2V0SW1nQ2VudGVyWSkuc2V0RGlzcGxheVNpemUoZHJhd1csIGRyYXdIKTtcblxuICAgIHRoaXMubWFwUmVjdCA9IHtcbiAgICAgIHg6IHRhcmdldEltZ0NlbnRlclggLSBkcmF3VyAqIDAuNSxcbiAgICAgIHk6IHRhcmdldEltZ0NlbnRlclkgLSBkcmF3SCAqIDAuNSxcbiAgICAgIHc6IGRyYXdXLFxuICAgICAgaDogZHJhd0gsXG4gICAgICBzY2FsZSxcbiAgICB9O1xuXG4gICAgLy8gQ29tcGFzcyByb3NlIGluIGJvdHRvbS1sZWZ0IHNlYVxuICAgIGNvbnN0IGNvbXBhc3NTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC4xNCwgNTIsIDkyKTtcbiAgICB0aGlzLmNvbXBhc3NJbWdcbiAgICAgIC5zZXRQb3NpdGlvbihNYXRoLm1heChjb21wYXNzU2l6ZSAqIDAuNjUsIDQyKSwgdmggLSBNYXRoLm1heChjb21wYXNzU2l6ZSAqIDAuNjUsIDQ0KSlcbiAgICAgIC5zZXREaXNwbGF5U2l6ZShjb21wYXNzU2l6ZSwgY29tcGFzc1NpemUpO1xuXG4gICAgLy8gUG9zaXRpb24gSG9tZWxhbmRcbiAgICBjb25zdCBoUG9zID0gdGhpcy5tYXBUb1NjcmVlbihIT01FTEFORF9QT1MubngsIEhPTUVMQU5EX1BPUy5ueSk7XG4gICAgdGhpcy5ob21lbGFuZENvbnRhaW5lci5zZXRQb3NpdGlvbihoUG9zLngsIGhQb3MueSk7XG5cbiAgICAvLyBQb3NpdGlvbiA0IFJlZ2lvbnNcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgcGluID0gdGhpcy5waW5zW2lkXTtcbiAgICAgIGlmICghcGluKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGluZm8gPSBSRUdJT05TW2lkXTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubWFwVG9TY3JlZW4oaW5mby5ueCwgaW5mby5ueSk7XG4gICAgICBwaW4uY29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQaW5TaXplcygpO1xuICAgIHRoaXMucmVidWlsZEdvbGRlblRocmVhZENvb3JkcygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQaW5TaXplcygpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5zY2FsZS5oZWlnaHQgPD0gNDYwIHx8IHRoaXMuc2NhbGUud2lkdGggPD0gOTAwO1xuICAgIGNvbnN0IGhvbWVTaXplID0gY29tcGFjdCA/IDQ2IDogNjA7XG4gICAgY29uc3QgcGluU2l6ZSA9IGNvbXBhY3QgPyA0MiA6IDUyO1xuXG4gICAgaWYgKHRoaXMuaG9tZWxhbmRTcHJpdGUpIHtcbiAgICAgIHRoaXMuaG9tZWxhbmRTcHJpdGUuc2V0RGlzcGxheVNpemUoaG9tZVNpemUsIGhvbWVTaXplKTtcbiAgICAgIHRoaXMuaG9tZWxhbmRIYWxvLnNldFJhZGl1cyhob21lU2l6ZSAqIDAuNTgpO1xuICAgICAgdGhpcy5ob21lbGFuZFRpdGxlLnNldFkoaG9tZVNpemUgKiAwLjUyKTtcbiAgICAgIHRoaXMuaG9tZWxhbmRSb290VGV4dC5zZXRZKGhvbWVTaXplICogMC41MiArIDIxKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgcGluID0gdGhpcy5waW5zW2lkXTtcbiAgICAgIGlmICghcGluKSBjb250aW51ZTtcbiAgICAgIHBpbi5zcHJpdGUuc2V0RGlzcGxheVNpemUocGluU2l6ZSwgcGluU2l6ZSk7XG4gICAgICBwaW4uaGFsby5zZXRSYWRpdXMocGluU2l6ZSAqIDAuNTgpO1xuICAgICAgcGluLm5hbWVUZXh0LnNldFkocGluU2l6ZSAqIDAuNTIgKyAyKTtcbiAgICAgIHBpbi53b3JkVGV4dC5zZXRZKHBpblNpemUgKiAwLjUyICsgMTgpO1xuICAgICAgcGluLmJhZGdlVGV4dC5zZXRZKC1waW5TaXplICogMC42Mik7XG4gICAgICB0aGlzLnJlZHJhd1BpblBsYXRlKHBpbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdQaW5QbGF0ZShwaW46IFBpblZpc3VhbCk6IHZvaWQge1xuICAgIGNvbnN0IHBsYXRlVyA9IE1hdGgubWF4KHBpbi5uYW1lVGV4dC53aWR0aCwgcGluLndvcmRUZXh0LndpZHRoLCA3NCkgKyAxODtcbiAgICBjb25zdCBwbGF0ZUggPSAzODtcbiAgICBjb25zdCB0b3BZID0gcGluLm5hbWVUZXh0LnkgLSAzO1xuXG4gICAgY29uc3QgaXNGbGFnZ2VkID0gdGhpcy5yZW5kZXJTdGF0ZS5mbGFnZ2VkUmVnaW9uID09PSBwaW4uaWQ7XG4gICAgY29uc3QgaXNTb2x2ZWRDb2cgPSB0aGlzLnJlbmRlclN0YXRlLnNvbHZlZENvZ25hdGVzLmluY2x1ZGVzKHBpbi5pZCk7XG4gICAgY29uc3QgaXNTb2x2ZWRMb2FuID0gdGhpcy5yZW5kZXJTdGF0ZS5zb2x2ZWRMb2Fud29yZD8udG8gPT09IHBpbi5pZDtcblxuICAgIGxldCBib3JkZXJDb2xvciA9IDB4N2E1YzM4O1xuICAgIGxldCBmaWxsQ29sb3IgPSAweGY2ZWJkNDtcbiAgICBpZiAoaXNTb2x2ZWRDb2cpIHtcbiAgICAgIGJvcmRlckNvbG9yID0gMHhkOTliMWU7XG4gICAgICBmaWxsQ29sb3IgPSAweGZmZjVkNjtcbiAgICB9IGVsc2UgaWYgKGlzU29sdmVkTG9hbiB8fCBpc0ZsYWdnZWQpIHtcbiAgICAgIGJvcmRlckNvbG9yID0gMHhjOTZhMmI7XG4gICAgICBmaWxsQ29sb3IgPSAweGZmZThkNjtcbiAgICB9XG5cbiAgICBwaW4ubmFtZUJnLmNsZWFyKCk7XG4gICAgcGluLm5hbWVCZy5maWxsU3R5bGUoZmlsbENvbG9yLCAwLjk0KTtcbiAgICBwaW4ubmFtZUJnLmxpbmVTdHlsZSgyLCBib3JkZXJDb2xvciwgMC45NSk7XG4gICAgcGluLm5hbWVCZy5maWxsUm91bmRlZFJlY3QoLXBsYXRlVyAqIDAuNSwgdG9wWSwgcGxhdGVXLCBwbGF0ZUgsIDcpO1xuICAgIHBpbi5uYW1lQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXRlVyAqIDAuNSwgdG9wWSwgcGxhdGVXLCBwbGF0ZUgsIDcpO1xuICB9XG5cbiAgcHVibGljIHN5bmNTdGF0ZShzdGF0ZTogQXRsYXNSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHNjcmVlbkNoYW5nZWQgPSB0aGlzLnJlbmRlclN0YXRlLnNjcmVlbiAhPT0gc3RhdGUuc2NyZWVuO1xuICAgIHRoaXMucmVuZGVyU3RhdGUgPSB7XG4gICAgICAuLi5zdGF0ZSxcbiAgICAgIGFwcGxpZWRSZWdpb25zOiBuZXcgU2V0KHN0YXRlLmFwcGxpZWRSZWdpb25zKSxcbiAgICAgIHNvbHZlZENvZ25hdGVzOiBbLi4uc3RhdGUuc29sdmVkQ29nbmF0ZXNdLFxuICAgIH07XG4gICAgaWYgKHNjcmVlbkNoYW5nZWQpIHtcbiAgICAgIHRoaXMubGF5b3V0KCk7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFZpc3VhbHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmhvbWVsYW5kUm9vdFRleHQpIHJldHVybjtcbiAgICB0aGlzLmhvbWVsYW5kUm9vdFRleHQuc2V0VGV4dCh0aGlzLnJlbmRlclN0YXRlLmhvbWVsYW5kTGFiZWwpO1xuXG4gICAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgIGNvbnN0IHBpbiA9IHRoaXMucGluc1tpZF07XG4gICAgICBpZiAoIXBpbikgY29udGludWU7XG4gICAgICBjb25zdCB3b3JkID0gdGhpcy5yZW5kZXJTdGF0ZS5yZWdpb25Xb3Jkc1tpZF0gPz8gJyc7XG4gICAgICBwaW4ud29yZFRleHQuc2V0VGV4dCh3b3JkKTtcblxuICAgICAgY29uc3QgaXNGbGFnZ2VkID0gdGhpcy5yZW5kZXJTdGF0ZS5mbGFnZ2VkUmVnaW9uID09PSBpZDtcbiAgICAgIGNvbnN0IGlzU29sdmVkQ29nID0gdGhpcy5yZW5kZXJTdGF0ZS5zb2x2ZWRDb2duYXRlcy5pbmNsdWRlcyhpZCk7XG4gICAgICBjb25zdCBpc1NvbHZlZExvYW4gPSB0aGlzLnJlbmRlclN0YXRlLnNvbHZlZExvYW53b3JkPy50byA9PT0gaWQ7XG5cbiAgICAgIGlmIChpc1NvbHZlZENvZykge1xuICAgICAgICBwaW4uYmFkZ2VUZXh0LnNldFRleHQoJ0NPR05BVEUnKS5zZXRCYWNrZ3JvdW5kQ29sb3IoJyNiODgwMTQnKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBwaW4uaGFsby5zZXRGaWxsU3R5bGUoMHhmN2M5NDgsIDAuNDIpO1xuICAgICAgfSBlbHNlIGlmIChpc1NvbHZlZExvYW4pIHtcbiAgICAgICAgcGluLmJhZGdlVGV4dC5zZXRUZXh0KCdCT1JST1dFRCcpLnNldEJhY2tncm91bmRDb2xvcignI2M5NmEyYicpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHBpbi5oYWxvLnNldEZpbGxTdHlsZSgweGM5NmEyYiwgMC4zOCk7XG4gICAgICB9IGVsc2UgaWYgKGlzRmxhZ2dlZCkge1xuICAgICAgICBwaW4uYmFkZ2VUZXh0LnNldFRleHQoJ0ZMQUdHRUQnKS5zZXRCYWNrZ3JvdW5kQ29sb3IoJyNjOTZhMmInKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBwaW4uaGFsby5zZXRGaWxsU3R5bGUoMHhjOTZhMmIsIDAuMzUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcGluLmJhZGdlVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgcGluLmhhbG8uc2V0RmlsbFN0eWxlKFJFR0lPTlNbaWRdLmNvbG9yLCAwLjIyKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5yZWRyYXdQaW5QbGF0ZShwaW4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2hpZnRQdWxzZShyZWdpb25JZDogUmVnaW9uSWQsIG5ld1dvcmQ6IHN0cmluZywgcnVsZUxhYmVsOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNoaWZ0UHVsc2UgPSB7IHJlZ2lvbklkLCB0OiAwLCBhY3RpdmU6IHRydWUgfTtcbiAgICBjb25zdCBpbmZvID0gUkVHSU9OU1tyZWdpb25JZF07XG4gICAgY29uc3QgcG9zID0gdGhpcy5tYXBUb1NjcmVlbihpbmZvLm54LCBpbmZvLm55KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdQb3AocG9zLngsIHBvcy55IC0gMzYsIGAke3J1bGVMYWJlbH0gIFx1MjE5MiAgJHtuZXdXb3JkfWAsICcjZmZlNjk2Jyk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclRyYWRlU2hpcChmcm9tUmVnaW9uOiBSZWdpb25JZCwgdG9SZWdpb246IFJlZ2lvbklkLCBib3Jyb3dlZFdvcmQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLm1hcFRvU2NyZWVuKFJFR0lPTlNbZnJvbVJlZ2lvbl0ubngsIFJFR0lPTlNbZnJvbVJlZ2lvbl0ubnkpO1xuICAgIGNvbnN0IGIgPSB0aGlzLm1hcFRvU2NyZWVuKFJFR0lPTlNbdG9SZWdpb25dLm54LCBSRUdJT05TW3RvUmVnaW9uXS5ueSk7XG4gICAgY29uc3QgY3RybCA9IHRoaXMuZ2V0Q3VydmVDb250cm9sUG9pbnQoYS54LCBhLnksIGIueCwgYi55LCAwLjI0KTtcbiAgICB0aGlzLmFjdGl2ZVNoaXBBbmltID0ge1xuICAgICAgZnJvbTogYSxcbiAgICAgIGN0cmwsXG4gICAgICB0bzogYixcbiAgICAgIHQ6IDAsXG4gICAgICBkdXJhdGlvbjogMS40LFxuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgIH07XG4gICAgdGhpcy50cmFkZVNoaXAuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihhLngsIGEueSk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nUG9wKGIueCwgYi55IC0gMzgsIGBUcmFkZTogXCIke2JvcnJvd2VkV29yZH1cImAsICcjZmZiODcwJyk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckdvbGRlblRocmVhZHMoXG4gICAgY29nbmF0ZXM6IFJlZ2lvbklkW10sXG4gICAgbG9hbndvcmQ6IHsgdG86IFJlZ2lvbklkOyBmcm9tOiBSZWdpb25JZCB9IHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmdvbGRlblRocmVhZHMgPSBbXTtcbiAgICBjb25zdCBoUG9zID0gdGhpcy5tYXBUb1NjcmVlbihIT01FTEFORF9QT1MubngsIEhPTUVMQU5EX1BPUy5ueSk7XG5cbiAgICBmb3IgKGNvbnN0IHJpZCBvZiBjb2duYXRlcykge1xuICAgICAgY29uc3QgclBvcyA9IHRoaXMubWFwVG9TY3JlZW4oUkVHSU9OU1tyaWRdLm54LCBSRUdJT05TW3JpZF0ubnkpO1xuICAgICAgY29uc3QgY3RybCA9IHRoaXMuZ2V0Q3VydmVDb250cm9sUG9pbnQoaFBvcy54LCBoUG9zLnksIHJQb3MueCwgclBvcy55LCAwLjE2KTtcbiAgICAgIHRoaXMuZ29sZGVuVGhyZWFkcy5wdXNoKHtcbiAgICAgICAgZnJvbVg6IGhQb3MueCxcbiAgICAgICAgZnJvbVk6IGhQb3MueSxcbiAgICAgICAgY3RybFg6IGN0cmwueCxcbiAgICAgICAgY3RybFk6IGN0cmwueSxcbiAgICAgICAgdG9YOiByUG9zLngsXG4gICAgICAgIHRvWTogclBvcy55LFxuICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgaXNMb2FuOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChsb2Fud29yZCkge1xuICAgICAgY29uc3QgZnJvbVBvcyA9IHRoaXMubWFwVG9TY3JlZW4oUkVHSU9OU1tsb2Fud29yZC5mcm9tXS5ueCwgUkVHSU9OU1tsb2Fud29yZC5mcm9tXS5ueSk7XG4gICAgICBjb25zdCB0b1BvcyA9IHRoaXMubWFwVG9TY3JlZW4oUkVHSU9OU1tsb2Fud29yZC50b10ubngsIFJFR0lPTlNbbG9hbndvcmQudG9dLm55KTtcbiAgICAgIGNvbnN0IGN0cmwgPSB0aGlzLmdldEN1cnZlQ29udHJvbFBvaW50KGZyb21Qb3MueCwgZnJvbVBvcy55LCB0b1Bvcy54LCB0b1Bvcy55LCAwLjI0KTtcbiAgICAgIHRoaXMuZ29sZGVuVGhyZWFkcy5wdXNoKHtcbiAgICAgICAgZnJvbVg6IGZyb21Qb3MueCxcbiAgICAgICAgZnJvbVk6IGZyb21Qb3MueSxcbiAgICAgICAgY3RybFg6IGN0cmwueCxcbiAgICAgICAgY3RybFk6IGN0cmwueSxcbiAgICAgICAgdG9YOiB0b1Bvcy54LFxuICAgICAgICB0b1k6IHRvUG9zLnksXG4gICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICBpc0xvYW46IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXJHb2xkZW5UaHJlYWRzKCk6IHZvaWQge1xuICAgIHRoaXMuZ29sZGVuVGhyZWFkcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkR29sZGVuVGhyZWFkQ29vcmRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmdvbGRlblRocmVhZHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgY29nbmF0ZXMgPSB0aGlzLnJlbmRlclN0YXRlLnNvbHZlZENvZ25hdGVzO1xuICAgIGNvbnN0IGxvYW4gPSB0aGlzLnJlbmRlclN0YXRlLnNvbHZlZExvYW53b3JkO1xuICAgIGNvbnN0IHByZXZQcm9ncmVzcyA9IHRoaXMuZ29sZGVuVGhyZWFkc1swXT8ucHJvZ3Jlc3MgPz8gMTtcbiAgICB0aGlzLnRyaWdnZXJHb2xkZW5UaHJlYWRzKGNvZ25hdGVzLCBsb2FuKTtcbiAgICBmb3IgKGNvbnN0IHRoIG9mIHRoaXMuZ29sZGVuVGhyZWFkcykge1xuICAgICAgdGgucHJvZ3Jlc3MgPSBwcmV2UHJvZ3Jlc3M7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nUG9wKHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMjYzMGU2JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5wb3BzLnB1c2goeyB0ZXh0OiB0eHQsIGxpZmU6IDAsIG1heExpZmU6IDEuODUsIHZ5OiAtMjQgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBjb21wYXNzIHJvdGF0aW9uXG4gICAgaWYgKHRoaXMuY29tcGFzc0ltZykge1xuICAgICAgdGhpcy5jb21wYXNzSW1nLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuMzUpICogMC4wOCk7XG4gICAgfVxuXG4gICAgLy8gUHVsc2luZyBoYWxvc1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuOCkgKiAwLjA4O1xuICAgIGlmICh0aGlzLmhvbWVsYW5kSGFsbykge1xuICAgICAgdGhpcy5ob21lbGFuZEhhbG8uc2V0U2NhbGUocHVsc2UpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgcGluID0gdGhpcy5waW5zW2lkXTtcbiAgICAgIGlmICghcGluKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPVxuICAgICAgICB0aGlzLnJlbmRlclN0YXRlLmZsYWdnZWRSZWdpb24gPT09IGlkIHx8IHRoaXMucmVuZGVyU3RhdGUuc29sdmVkQ29nbmF0ZXMuaW5jbHVkZXMoaWQpO1xuICAgICAgcGluLmhhbG8uc2V0U2NhbGUoaXNTZWxlY3RlZCA/IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjUpICogMC4xNCA6IDEpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzaGlmdCBwdWxzZVxuICAgIGlmICh0aGlzLnNoaWZ0UHVsc2U/LmFjdGl2ZSkge1xuICAgICAgdGhpcy5zaGlmdFB1bHNlLnQgKz0gZHQgKiAxLjQ7XG4gICAgICBpZiAodGhpcy5zaGlmdFB1bHNlLnQgPj0gMSkge1xuICAgICAgICB0aGlzLnNoaWZ0UHVsc2UuYWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRyYWRlIHNoaXAgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuYWN0aXZlU2hpcEFuaW0/LmFjdGl2ZSkge1xuICAgICAgdGhpcy5hY3RpdmVTaGlwQW5pbS50ICs9IGR0IC8gdGhpcy5hY3RpdmVTaGlwQW5pbS5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCB0aGlzLmFjdGl2ZVNoaXBBbmltLnQpO1xuICAgICAgY29uc3QgeyBmcm9tLCBjdHJsLCB0byB9ID0gdGhpcy5hY3RpdmVTaGlwQW5pbTtcbiAgICAgIGNvbnN0IGludiA9IDEgLSB0O1xuICAgICAgY29uc3QgeCA9IGludiAqIGludiAqIGZyb20ueCArIDIgKiBpbnYgKiB0ICogY3RybC54ICsgdCAqIHQgKiB0by54O1xuICAgICAgY29uc3QgeSA9IGludiAqIGludiAqIGZyb20ueSArIDIgKiBpbnYgKiB0ICogY3RybC55ICsgdCAqIHQgKiB0by55O1xuICAgICAgY29uc3QgZHggPSAyICogaW52ICogKGN0cmwueCAtIGZyb20ueCkgKyAyICogdCAqICh0by54IC0gY3RybC54KTtcbiAgICAgIHRoaXMudHJhZGVTaGlwLnNldFBvc2l0aW9uKHgsIHkpO1xuICAgICAgdGhpcy50cmFkZVNoaXAuc2V0RmxpcFgoZHggPCAwKTtcbiAgICAgIHRoaXMudHJhZGVTaGlwLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDcpICogMC4wOCk7XG4gICAgICBpZiAodGhpcy5hY3RpdmVTaGlwQW5pbS50ID49IDEuMTUpIHtcbiAgICAgICAgdGhpcy5hY3RpdmVTaGlwQW5pbS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy50cmFkZVNoaXAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGdvbGRlbiB0aHJlYWRzIHByb2dyZXNzXG4gICAgZm9yIChjb25zdCB0aCBvZiB0aGlzLmdvbGRlblRocmVhZHMpIHtcbiAgICAgIGlmICh0aC5wcm9ncmVzcyA8IDEpIHtcbiAgICAgICAgdGgucHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aC5wcm9ncmVzcyArIGR0ICogMS4zNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIHRleHQgcG9wc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBvcHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBvcHNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBwLnRleHQueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IHAubGlmZSA8IDEuMiA/IDEgOiBNYXRoLm1heCgwLCAxIC0gKHAubGlmZSAtIDEuMikgLyAocC5tYXhMaWZlIC0gMS4yKSk7XG4gICAgICBwLnRleHQuc2V0QWxwaGEoYWxwaGEpO1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3BzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRyYXdXYXZlcygpO1xuICAgIHRoaXMuZHJhd01pZ3JhdGlvblBhdGhzKCk7XG4gICAgdGhpcy5kcmF3R29sZGVuVGhyZWFkcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2F2ZXMoKTogdm9pZCB7XG4gICAgdGhpcy53YXZlR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2F2ZXMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubWFwVG9TY3JlZW4ody5ueCwgdy5ueSk7XG4gICAgICBjb25zdCBwID0gKHRoaXMuZWxhcHNlZCAqIHcuc3BlZWQgKyB3LnBoYXNlKSAlIDE7XG4gICAgICBjb25zdCByID0gOCArIHAgKiB3Lm1heFJhZGl1cztcbiAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBwKSAqIDAuMjg7XG4gICAgICB0aGlzLndhdmVHZngubGluZVN0eWxlKDEuNiwgMHhiZmUyZWIsIGFscGhhKTtcbiAgICAgIHRoaXMud2F2ZUdmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCByKTtcbiAgICAgIGlmIChwID4gMC4yNSkge1xuICAgICAgICBjb25zdCByMiA9IDggKyAoKHAgLSAwLjI1KSAlIDEpICogdy5tYXhSYWRpdXM7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5saW5lU3R5bGUoMS4yLCAweGRmZjJmNywgYWxwaGEgKiAwLjY1KTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHIyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdNaWdyYXRpb25QYXRocygpOiB2b2lkIHtcbiAgICB0aGlzLnBhdGhHZnguY2xlYXIoKTtcbiAgICBjb25zdCBoUG9zID0gdGhpcy5tYXBUb1NjcmVlbihIT01FTEFORF9QT1MubngsIEhPTUVMQU5EX1BPUy5ueSk7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgclBvcyA9IHRoaXMubWFwVG9TY3JlZW4oUkVHSU9OU1tpZF0ubngsIFJFR0lPTlNbaWRdLm55KTtcbiAgICAgIGNvbnN0IGN0cmwgPSB0aGlzLmdldEN1cnZlQ29udHJvbFBvaW50KGhQb3MueCwgaFBvcy55LCByUG9zLngsIHJQb3MueSwgMC4xNik7XG4gICAgICBjb25zdCBhcHBsaWVkID0gdGhpcy5yZW5kZXJTdGF0ZS5hcHBsaWVkUmVnaW9ucy5oYXMoaWQpO1xuXG4gICAgICBjb25zdCBzZWdtZW50cyA9IDI0O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdtZW50czsgaSArPSAyKSB7XG4gICAgICAgIGNvbnN0IHQwID0gaSAvIHNlZ21lbnRzO1xuICAgICAgICBjb25zdCB0MSA9IE1hdGgubWluKDEsIChpICsgMS4xNSkgLyBzZWdtZW50cyk7XG4gICAgICAgIGNvbnN0IHAwID0gdGhpcy5xdWFkUG9pbnQoaFBvcy54LCBoUG9zLnksIGN0cmwueCwgY3RybC55LCByUG9zLngsIHJQb3MueSwgdDApO1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMucXVhZFBvaW50KGhQb3MueCwgaFBvcy55LCBjdHJsLngsIGN0cmwueSwgclBvcy54LCByUG9zLnksIHQxKTtcbiAgICAgICAgdGhpcy5wYXRoR2Z4LmxpbmVTdHlsZShhcHBsaWVkID8gMi41IDogMiwgYXBwbGllZCA/IDB4MmI2YjdkIDogMHg1YzQ2MzIsIGFwcGxpZWQgPyAwLjY1IDogMC40Mik7XG4gICAgICAgIHRoaXMucGF0aEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5wYXRoR2Z4Lm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICAgICAgdGhpcy5wYXRoR2Z4LmxpbmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgdGhpcy5wYXRoR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQWN0aXZlIHNoaWZ0IHdhdmUgcHVsc2UgdHJhdmVsaW5nIGFsb25nIHBhdGhcbiAgICAgIGlmICh0aGlzLnNoaWZ0UHVsc2U/LmFjdGl2ZSAmJiB0aGlzLnNoaWZ0UHVsc2UucmVnaW9uSWQgPT09IGlkKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5xdWFkUG9pbnQoXG4gICAgICAgICAgaFBvcy54LFxuICAgICAgICAgIGhQb3MueSxcbiAgICAgICAgICBjdHJsLngsXG4gICAgICAgICAgY3RybC55LFxuICAgICAgICAgIHJQb3MueCxcbiAgICAgICAgICByUG9zLnksXG4gICAgICAgICAgdGhpcy5zaGlmdFB1bHNlLnRcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5wYXRoR2Z4LmZpbGxTdHlsZSgweGZmZDk3MiwgMC44NSk7XG4gICAgICAgIHRoaXMucGF0aEdmeC5maWxsQ2lyY2xlKHB0LngsIHB0LnksIDkpO1xuICAgICAgICB0aGlzLnBhdGhHZngubGluZVN0eWxlKDIuNSwgMHhmZmY1YzAsIDAuOSk7XG4gICAgICAgIHRoaXMucGF0aEdmeC5zdHJva2VDaXJjbGUocHQueCwgcHQueSwgMTQgKyBNYXRoLnNpbih0aGlzLnNoaWZ0UHVsc2UudCAqIE1hdGguUEkpICogMTApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dvbGRlblRocmVhZHMoKTogdm9pZCB7XG4gICAgdGhpcy50aHJlYWRHZnguY2xlYXIoKTtcbiAgICB0aGlzLnNwYXJrR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuZ29sZGVuVGhyZWFkcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGZvciAoY29uc3QgdGggb2YgdGhpcy5nb2xkZW5UaHJlYWRzKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IDI4O1xuICAgICAgY29uc3QgbWF4U3RlcCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3Ioc3RlcHMgKiB0aC5wcm9ncmVzcykpO1xuXG4gICAgICBpZiAodGguaXNMb2FuKSB7XG4gICAgICAgIC8vIERhc2hlZCBhbWJlciB0cmFkZS1ib3Jyb3dpbmcgYXJjXG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbWF4U3RlcDsgaSArPSAyKSB7XG4gICAgICAgICAgY29uc3QgdDAgPSBpIC8gc3RlcHM7XG4gICAgICAgICAgY29uc3QgdDEgPSBNYXRoLm1pbih0aC5wcm9ncmVzcywgKGkgKyAxLjEpIC8gc3RlcHMpO1xuICAgICAgICAgIGNvbnN0IHAwID0gdGhpcy5xdWFkUG9pbnQodGguZnJvbVgsIHRoLmZyb21ZLCB0aC5jdHJsWCwgdGguY3RybFksIHRoLnRvWCwgdGgudG9ZLCB0MCk7XG4gICAgICAgICAgY29uc3QgcDEgPSB0aGlzLnF1YWRQb2ludCh0aC5mcm9tWCwgdGguZnJvbVksIHRoLmN0cmxYLCB0aC5jdHJsWSwgdGgudG9YLCB0aC50b1ksIHQxKTtcbiAgICAgICAgICB0aGlzLnRocmVhZEdmeC5saW5lU3R5bGUoMywgMHhkOTczMmUsIDAuOSk7XG4gICAgICAgICAgdGhpcy50aHJlYWRHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdGhpcy50aHJlYWRHZngubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgICAgICAgIHRoaXMudGhyZWFkR2Z4LmxpbmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgICB0aGlzLnRocmVhZEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEdsb3dpbmcgc29saWQgZ29sZGVuIGNvZ25hdGUgdGhyZWFkIChvdXRlciBnbG93ICsgYnJpZ2h0IGdvbGQgY29yZSlcbiAgICAgICAgdGhpcy50aHJlYWRHZngubGluZVN0eWxlKDEwLCAweGY3Yzk0OCwgMC4yNSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMikgKiAwLjA4KTtcbiAgICAgICAgdGhpcy5zdHJva2VRdWFkKHRoaXMudGhyZWFkR2Z4LCB0aCwgc3RlcHMsIG1heFN0ZXApO1xuXG4gICAgICAgIHRoaXMudGhyZWFkR2Z4LmxpbmVTdHlsZSg0LjUsIDB4ZjdjOTQ4LCAwLjg1KTtcbiAgICAgICAgdGhpcy5zdHJva2VRdWFkKHRoaXMudGhyZWFkR2Z4LCB0aCwgc3RlcHMsIG1heFN0ZXApO1xuXG4gICAgICAgIHRoaXMudGhyZWFkR2Z4LmxpbmVTdHlsZSgyLCAweGZmZjZjZiwgMC45OCk7XG4gICAgICAgIHRoaXMuc3Ryb2tlUXVhZCh0aGlzLnRocmVhZEdmeCwgdGgsIHN0ZXBzLCBtYXhTdGVwKTtcblxuICAgICAgICAvLyBTaGltbWVyaW5nIGdvbGRlbiBzcGFya3MgZmxvd2luZyBhbG9uZyB0aGUgY29nbmF0ZSB0aHJlYWRcbiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCAyOyBzKyspIHtcbiAgICAgICAgICBjb25zdCBzdCA9ICgodGhpcy5lbGFwc2VkICogMC40NSArIHMgKiAwLjUpICUgMSkgKiB0aC5wcm9ncmVzcztcbiAgICAgICAgICBjb25zdCBzcCA9IHRoaXMucXVhZFBvaW50KHRoLmZyb21YLCB0aC5mcm9tWSwgdGguY3RybFgsIHRoLmN0cmxZLCB0aC50b1gsIHRoLnRvWSwgc3QpO1xuICAgICAgICAgIHRoaXMuc3BhcmtHZnguZmlsbFN0eWxlKDB4ZmZmN2NmLCAwLjk1KTtcbiAgICAgICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxDaXJjbGUoc3AueCwgc3AueSwgNC4yKTtcbiAgICAgICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxTdHlsZSgweGY3Yzk0OCwgMC40KTtcbiAgICAgICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxDaXJjbGUoc3AueCwgc3AueSwgOSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZVF1YWQoXG4gICAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgdGg6IEdvbGRlblRocmVhZCxcbiAgICBzdGVwczogbnVtYmVyLFxuICAgIG1heFN0ZXA6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgZ2Z4Lm1vdmVUbyh0aC5mcm9tWCwgdGguZnJvbVkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IG1heFN0ZXA7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnF1YWRQb2ludCh0aC5mcm9tWCwgdGguZnJvbVksIHRoLmN0cmxYLCB0aC5jdHJsWSwgdGgudG9YLCB0aC50b1ksIHQpO1xuICAgICAgZ2Z4LmxpbmVUbyhwLngsIHAueSk7XG4gICAgfVxuICAgIGdmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHF1YWRQb2ludChcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB0OiBudW1iZXJcbiAgKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogaW52ICogaW52ICogeDAgKyAyICogaW52ICogdCAqIGN4ICsgdCAqIHQgKiB4MSxcbiAgICAgIHk6IGludiAqIGludiAqIHkwICsgMiAqIGludiAqIHQgKiBjeSArIHQgKiB0ICogeTEsXG4gICAgfTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRXJhQ29uZmlnLCBSZWdpb25JZCwgUmVnaW9uSW5mbywgU291bmRTaGlmdFJ1bGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBIT01FTEFORF9QT1MgPSB7IG54OiAwLjQwLCBueTogMC4zNyB9O1xuXG5leHBvcnQgY29uc3QgUkVHSU9OUzogUmVjb3JkPFJlZ2lvbklkLCBSZWdpb25JbmZvPiA9IHtcbiAgaGlnaGxhbmQ6IHtcbiAgICBpZDogJ2hpZ2hsYW5kJyxcbiAgICBuYW1lOiAnSGlnaGxhbmQnLFxuICAgIGRpYWxlY3Q6ICdLaG9yaWMnLFxuICAgIGJhcnJpZXI6ICdOb3J0aGVybiBQZWFrcycsXG4gICAgbng6IDAuNDQsXG4gICAgbnk6IDAuMTksXG4gICAgY29sb3I6IDB4Yjg2YjNhLFxuICAgIGhleENvbG9yOiAnI2I4NmIzYScsXG4gIH0sXG4gIGFyY2hpcGVsYWdvOiB7XG4gICAgaWQ6ICdhcmNoaXBlbGFnbycsXG4gICAgbmFtZTogJ0FyY2hpcGVsYWdvJyxcbiAgICBkaWFsZWN0OiAnUGVsYWdpYycsXG4gICAgYmFycmllcjogJ0Vhc3Rlcm4gU3RyYWl0JyxcbiAgICBueDogMC43NCxcbiAgICBueTogMC40OSxcbiAgICBjb2xvcjogMHgyYjdhOGMsXG4gICAgaGV4Q29sb3I6ICcjMmI3YThjJyxcbiAgfSxcbiAgdmFsbGV5OiB7XG4gICAgaWQ6ICd2YWxsZXknLFxuICAgIG5hbWU6ICdSaXZlciBWYWxsZXknLFxuICAgIGRpYWxlY3Q6ICdEZWx0YW4nLFxuICAgIGJhcnJpZXI6ICdXZXN0ZXJuIEdvcmdlJyxcbiAgICBueDogMC4yMixcbiAgICBueTogMC43MixcbiAgICBjb2xvcjogMHgzYjdkNTQsXG4gICAgaGV4Q29sb3I6ICcjM2I3ZDU0JyxcbiAgfSxcbiAgc3RlcHBlOiB7XG4gICAgaWQ6ICdzdGVwcGUnLFxuICAgIG5hbWU6ICdTdGVwcGUnLFxuICAgIGRpYWxlY3Q6ICdWZWxkaWMnLFxuICAgIGJhcnJpZXI6ICdTb3V0aGVybiBSaWRnZScsXG4gICAgbng6IDAuNjIsXG4gICAgbnk6IDAuNzYsXG4gICAgY29sb3I6IDB4YTY3YzJlLFxuICAgIGhleENvbG9yOiAnI2E2N2MyZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUkVHSU9OX09SREVSOiBSZWdpb25JZFtdID0gWydoaWdobGFuZCcsICdhcmNoaXBlbGFnbycsICd2YWxsZXknLCAnc3RlcHBlJ107XG5cbi8qKiBEZXRlcm1pbmlzdGljIHNvdW5kLXNoaWZ0IGFwcGxpY2F0aW9uICovXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlTb3VuZFNoaWZ0KHdvcmQ6IHN0cmluZywgcnVsZTogU291bmRTaGlmdFJ1bGUpOiBzdHJpbmcge1xuICByZXR1cm4gd29yZC5zcGxpdChydWxlLmZyb20pLmpvaW4ocnVsZS50byk7XG59XG5cbi8qKiBBcHBseSBhIHNlcXVlbmNlIG9mIHJ1bGVzIGZvciBvbmUgcmVnaW9uICovXG5leHBvcnQgZnVuY3Rpb24gZXZvbHZlV29yZEZvclJlZ2lvbihcbiAgcHJvdG9Sb290OiBzdHJpbmcsXG4gIHJlZ2lvbklkOiBSZWdpb25JZCxcbiAgcnVsZXM6IFNvdW5kU2hpZnRSdWxlW10sXG4gIGFwcGxpZWRSdWxlSWRzOiBTZXQ8c3RyaW5nPlxuKTogc3RyaW5nIHtcbiAgbGV0IGN1cnJlbnQgPSBwcm90b1Jvb3Q7XG4gIGZvciAoY29uc3QgcnVsZSBvZiBydWxlcykge1xuICAgIGlmIChydWxlLnJlZ2lvbklkID09PSByZWdpb25JZCAmJiBhcHBsaWVkUnVsZUlkcy5oYXMocnVsZS5pZCkpIHtcbiAgICAgIGN1cnJlbnQgPSBhcHBseVNvdW5kU2hpZnQoY3VycmVudCwgcnVsZSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBjdXJyZW50O1xufVxuXG4vKiogR2V0IHRoZSBtb2Rlcm4gYXR0ZXN0ZWQgd29yZCBmb3IgYSByZWdpb24gaW4gYSBnaXZlbiBlcmEgJiB3b3JkSW5kZXgsIGFjY291bnRpbmcgZm9yIHRyYWRlIGJvcnJvd2luZyAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldEF0dGVzdGVkV29yZChcbiAgZXJhOiBFcmFDb25maWcsXG4gIHdvcmRJbmRleDogbnVtYmVyLFxuICByZWdpb25JZDogUmVnaW9uSWQsXG4gIGFwcGxpZWRSdWxlSWRzOiBTZXQ8c3RyaW5nPixcbiAgdHJhZGVBcHBsaWVkOiBib29sZWFuXG4pOiB7IHdvcmQ6IHN0cmluZzsgaXNMb2Fud29yZDogYm9vbGVhbjsgZG9ub3JSZWdpb246IFJlZ2lvbklkIHwgbnVsbCB9IHtcbiAgY29uc3QgcHJvdG8gPSBlcmEud29yZHNbd29yZEluZGV4XS5yb290O1xuICBpZiAodHJhZGVBcHBsaWVkKSB7XG4gICAgY29uc3QgYm9ycm93aW5nID0gZXJhLmJvcnJvd2luZ3MuZmluZChcbiAgICAgIChiKSA9PiBiLndvcmRJbmRleCA9PT0gd29yZEluZGV4ICYmIGIudG9SZWdpb24gPT09IHJlZ2lvbklkXG4gICAgKTtcbiAgICBpZiAoYm9ycm93aW5nKSB7XG4gICAgICBjb25zdCBkb25vcldvcmQgPSBldm9sdmVXb3JkRm9yUmVnaW9uKHByb3RvLCBib3Jyb3dpbmcuZnJvbVJlZ2lvbiwgZXJhLnJ1bGVzLCBhcHBsaWVkUnVsZUlkcyk7XG4gICAgICByZXR1cm4geyB3b3JkOiBkb25vcldvcmQsIGlzTG9hbndvcmQ6IHRydWUsIGRvbm9yUmVnaW9uOiBib3Jyb3dpbmcuZnJvbVJlZ2lvbiB9O1xuICAgIH1cbiAgfVxuICByZXR1cm4ge1xuICAgIHdvcmQ6IGV2b2x2ZVdvcmRGb3JSZWdpb24ocHJvdG8sIHJlZ2lvbklkLCBlcmEucnVsZXMsIGFwcGxpZWRSdWxlSWRzKSxcbiAgICBpc0xvYW53b3JkOiBmYWxzZSxcbiAgICBkb25vclJlZ2lvbjogbnVsbCxcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IEVSQVM6IEVyYUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgcm9tYW46ICdJJyxcbiAgICBuYW1lOiAnVGhlIEZpcnN0IFNwbGl0JyxcbiAgICBzdWJ0aXRsZTogJ0ZvdXIgbWlncmF0aW5nIHRyaWJlcyBjcm9zcyBtb3VudGFpbnMsIHJpdmVycywgYW5kIHN0cmFpdHNcdTIwMTRlYWNoIGRldmVsb3BpbmcgYSBkaXN0aW5jdCBzb3VuZCBsYXcuJyxcbiAgICB3b3JkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2UxX3BhdGVyJyxcbiAgICAgICAgcm9vdDogJ3BhdGVyJyxcbiAgICAgICAgbWVhbmluZzogJ2ZhdGhlcicsXG4gICAgICAgIGNhbmRpZGF0ZXM6IFsncGF0ZXInLCAncG90ZXInLCAncGF0ZWwnLCAncGV0ZXInXSxcbiAgICAgICAgaGludDogJ0FsbCBmb3VyIGRpYWxlY3RzIGZvbGxvdyB0aGVpciBvd24gbGF3cyBjbGVhbmx5IGhlcmUhIFJldmVyc2UgSGlnaGxhbmQgKG8gXHUyMTkyIGEpIG9yIEFyY2hpcGVsYWdvIChsIFx1MjE5MiByKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlMV9tYXRlcicsXG4gICAgICAgIHJvb3Q6ICdtYXRlcicsXG4gICAgICAgIG1lYW5pbmc6ICdtb3RoZXInLFxuICAgICAgICBjYW5kaWRhdGVzOiBbJ21vdGVyJywgJ21hdGVyJywgJ21ldGVyJywgJ21hdGVsJ10sXG4gICAgICAgIGhpbnQ6ICdSaXZlciBWYWxsZXkgc2hpZnRzIGEgXHUyMTkyIGUsIHlldCBpdHMgd29yZCBoYXMgXCJvXCIgaW5zdGVhZCBvZiBcImVcIlx1MjAxNGl0IGJvcnJvd2VkIEhpZ2hsYW5kXFwncyBmb3JtIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UxX2thcmQnLFxuICAgICAgICByb290OiAna2FyZCcsXG4gICAgICAgIG1lYW5pbmc6ICdoZWFydCcsXG4gICAgICAgIGNhbmRpZGF0ZXM6IFsna29yZCcsICdrYWxkJywgJ2thcmQnLCAna2VyZCddLFxuICAgICAgICBoaW50OiAnQXJjaGlwZWxhZ28gYWx3YXlzIHR1cm5zIHIgXHUyMTkyIGwsIHlldCBcImthYXJkXCIga2VlcHMgaXRzIFwiclwiIGFuZCBoYXMgU3RlcHBlXFwncyBkb3VibGVkIFwiYWFcIiEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJ1bGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTFfcjEnLFxuICAgICAgICByZWdpb25JZDogJ2hpZ2hsYW5kJyxcbiAgICAgICAgbGFiZWw6ICdhIFx1MjE5MiBvJyxcbiAgICAgICAgdGl0bGU6ICdIaWdobGFuZCBSb3VuZGluZycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVm93ZWwgXCJhXCIgcm91bmRzIGludG8gXCJvXCIgYWNyb3NzIHRoZSBwZWFrcy4nLFxuICAgICAgICBmcm9tOiAnYScsXG4gICAgICAgIHRvOiAnbycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UxX3IyJyxcbiAgICAgICAgcmVnaW9uSWQ6ICdhcmNoaXBlbGFnbycsXG4gICAgICAgIGxhYmVsOiAnciBcdTIxOTIgbCcsXG4gICAgICAgIHRpdGxlOiAnUGVsYWdpYyBMaXF1aWQgU2hpZnQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1RyaWxsZWQgXCJyXCIgc29mdGVucyB0byBcImxcIiBvbiB0aGUgaXNsYW5kcy4nLFxuICAgICAgICBmcm9tOiAncicsXG4gICAgICAgIHRvOiAnbCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UxX3IzJyxcbiAgICAgICAgcmVnaW9uSWQ6ICd2YWxsZXknLFxuICAgICAgICBsYWJlbDogJ2EgXHUyMTkyIGUnLFxuICAgICAgICB0aXRsZTogJ0RlbHRhbiBGcm9udGluZycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTG93IFwiYVwiIHJhaXNlcyB0b3dhcmQgXCJlXCIgaW4gdGhlIHJpdmVyIGRlbHRhLicsXG4gICAgICAgIGZyb206ICdhJyxcbiAgICAgICAgdG86ICdlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTFfcjQnLFxuICAgICAgICByZWdpb25JZDogJ3N0ZXBwZScsXG4gICAgICAgIGxhYmVsOiAnYSBcdTIxOTIgYWEnLFxuICAgICAgICB0aXRsZTogJ1ZlbGRpYyBMZW5ndGhlbmluZycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnT3BlbiBcImFcIiBzdHJldGNoZXMgaW50byBhIGxvbmcgdm93ZWwgXCJhYVwiLicsXG4gICAgICAgIGZyb206ICdhJyxcbiAgICAgICAgdG86ICdhYScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYm9ycm93aW5nczogW1xuICAgICAge1xuICAgICAgICB3b3JkSW5kZXg6IDEsXG4gICAgICAgIGZyb21SZWdpb246ICdoaWdobGFuZCcsXG4gICAgICAgIHRvUmVnaW9uOiAndmFsbGV5JyxcbiAgICAgICAgcm91dGVUeXBlOiAncGFzcycsXG4gICAgICAgIG5vdGU6ICdIaWdobGFuZCBtZXJjaGFudHMgdHJhZGVkIFwibW90ZXJcIiBkb3duIGludG8gUml2ZXIgVmFsbGV5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkSW5kZXg6IDIsXG4gICAgICAgIGZyb21SZWdpb246ICdzdGVwcGUnLFxuICAgICAgICB0b1JlZ2lvbjogJ2FyY2hpcGVsYWdvJyxcbiAgICAgICAgcm91dGVUeXBlOiAnc2VhJyxcbiAgICAgICAgbm90ZTogJ1N0ZXBwZSBzZWFmYXJlcnMgY2FycmllZCBcImthYXJkXCIgYWNyb3NzIHRoZSBlYXN0ZXJuIHN0cmFpdC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgcm9tYW46ICdJSScsXG4gICAgbmFtZTogJ01vdW50YWluICYgU2VhJyxcbiAgICBzdWJ0aXRsZTogJ0dlbmVyYXRpb25zIHBhc3MgYW5kIGVhY2ggZGlhbGVjdCBzdGFja3MgdHdvIGNvbnNlY3V0aXZlIHNvdW5kIHNoaWZ0cywgZGVlcGVuaW5nIGRpdmVyZ2VuY2UuJyxcbiAgICB3b3JkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2UyX25va3QnLFxuICAgICAgICByb290OiAnbm9rdCcsXG4gICAgICAgIG1lYW5pbmc6ICduaWdodCcsXG4gICAgICAgIGNhbmRpZGF0ZXM6IFsnbm9rdCcsICdub2h0JywgJ25la3QnLCAnbnVrZCddLFxuICAgICAgICBoaW50OiAnU3RlcHBlIGRvZXMgbm90IHNoaWZ0IGsgXHUyMTkyIGgsIHNvIFwibm9odFwiIG11c3QgaGF2ZSBhcnJpdmVkIGJ5IHNlYSBmcm9tIHRoZSBBcmNoaXBlbGFnby4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlMl93b2RyJyxcbiAgICAgICAgcm9vdDogJ3dvZHInLFxuICAgICAgICBtZWFuaW5nOiAnd2F0ZXInLFxuICAgICAgICBjYW5kaWRhdGVzOiBbJ3d1ZHInLCAnd29kcicsICd3ZWRyJywgJ3dvdHInXSxcbiAgICAgICAgaGludDogJ0hpZ2hsYW5kIHNoaWZ0cyBvIFx1MjE5MiB1LCB5ZXQgaXQgc2F5cyBcIndlZHJcIiB3aXRoIFJpdmVyIFZhbGxleVxcJ3MgXCJlXCIhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTJfc3RhcicsXG4gICAgICAgIHJvb3Q6ICdzdGFyJyxcbiAgICAgICAgbWVhbmluZzogJ3N0YXInLFxuICAgICAgICBjYW5kaWRhdGVzOiBbJ3NkYXInLCAnc3RhbCcsICdzdG9yJywgJ3N0YXInXSxcbiAgICAgICAgaGludDogJ1JpdmVyIFZhbGxleSBzaGlmdHMgcyBcdTIxOTIgc2gsIG5vdCByIFx1MjE5MiBsLiBcInN0YWxcIiBpcyBhIG1hcml0aW1lIGxvYW53b3JkIGZyb20gdGhlIEFyY2hpcGVsYWdvIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcnVsZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlMl9yMScsXG4gICAgICAgIHJlZ2lvbklkOiAnaGlnaGxhbmQnLFxuICAgICAgICBsYWJlbDogJ3QgXHUyMTkyIGQsIG8gXHUyMTkyIHUnLFxuICAgICAgICB0aXRsZTogJ0hpZ2hsYW5kIFZvaWNpbmcnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1N0b3BzIHZvaWNlICh0IFx1MjE5MiBkKSBhbmQgXCJvXCIgcmFpc2VzIHRvIFwidVwiLicsXG4gICAgICAgIGZyb206ICd0JyxcbiAgICAgICAgdG86ICdkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTJfcjFiJyxcbiAgICAgICAgcmVnaW9uSWQ6ICdoaWdobGFuZCcsXG4gICAgICAgIGxhYmVsOiAnbyBcdTIxOTIgdScsXG4gICAgICAgIHRpdGxlOiAnSGlnaGxhbmQgUmFpc2luZycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTWlkIHZvd2VsIFwib1wiIHJpc2VzIHRvIFwidVwiLicsXG4gICAgICAgIGZyb206ICdvJyxcbiAgICAgICAgdG86ICd1JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTJfcjInLFxuICAgICAgICByZWdpb25JZDogJ2FyY2hpcGVsYWdvJyxcbiAgICAgICAgbGFiZWw6ICdyIFx1MjE5MiBsJyxcbiAgICAgICAgdGl0bGU6ICdJc2xhbmQgTGF0ZXJhbGl6YXRpb24nLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1wiclwiIHNoaWZ0cyB0byBcImxcIiBhY3Jvc3MgdGhlIGFyY2hpcGVsYWdvLicsXG4gICAgICAgIGZyb206ICdyJyxcbiAgICAgICAgdG86ICdsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTJfcjJiJyxcbiAgICAgICAgcmVnaW9uSWQ6ICdhcmNoaXBlbGFnbycsXG4gICAgICAgIGxhYmVsOiAnayBcdTIxOTIgaCcsXG4gICAgICAgIHRpdGxlOiAnSXNsYW5kIFNwaXJhbnRpemF0aW9uJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdIYXJkIFwia1wiIGJyZWF0aGVzIGludG8gXCJoXCIuJyxcbiAgICAgICAgZnJvbTogJ2snLFxuICAgICAgICB0bzogJ2gnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlMl9yMycsXG4gICAgICAgIHJlZ2lvbklkOiAndmFsbGV5JyxcbiAgICAgICAgbGFiZWw6ICdvIFx1MjE5MiBlJyxcbiAgICAgICAgdGl0bGU6ICdWYWxsZXkgVW5yb3VuZGluZycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnUm91bmRlZCBcIm9cIiBmcm9udHMgdG8gXCJlXCIuJyxcbiAgICAgICAgZnJvbTogJ28nLFxuICAgICAgICB0bzogJ2UnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlMl9yM2InLFxuICAgICAgICByZWdpb25JZDogJ3ZhbGxleScsXG4gICAgICAgIGxhYmVsOiAncyBcdTIxOTIgc2gnLFxuICAgICAgICB0aXRsZTogJ1ZhbGxleSBQYWxhdGFsaXphdGlvbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSW5pdGlhbCBcInNcIiBzb2Z0ZW5zIHRvIFwic2hcIi4nLFxuICAgICAgICBmcm9tOiAncycsXG4gICAgICAgIHRvOiAnc2gnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlMl9yNCcsXG4gICAgICAgIHJlZ2lvbklkOiAnc3RlcHBlJyxcbiAgICAgICAgbGFiZWw6ICdkIFx1MjE5MiB0JyxcbiAgICAgICAgdGl0bGU6ICdTdGVwcGUgRGV2b2ljaW5nJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdWb2ljZWQgXCJkXCIgaGFyZGVucyB0byBcInRcIi4nLFxuICAgICAgICBmcm9tOiAnZCcsXG4gICAgICAgIHRvOiAndCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UyX3I0YicsXG4gICAgICAgIHJlZ2lvbklkOiAnc3RlcHBlJyxcbiAgICAgICAgbGFiZWw6ICdhIFx1MjE5MiBvJyxcbiAgICAgICAgdGl0bGU6ICdTdGVwcGUgQmFja2luZycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnT3BlbiBcImFcIiBkYXJrZW5zIGludG8gXCJvXCIuJyxcbiAgICAgICAgZnJvbTogJ2EnLFxuICAgICAgICB0bzogJ28nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJvcnJvd2luZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgd29yZEluZGV4OiAwLFxuICAgICAgICBmcm9tUmVnaW9uOiAnYXJjaGlwZWxhZ28nLFxuICAgICAgICB0b1JlZ2lvbjogJ3N0ZXBwZScsXG4gICAgICAgIHJvdXRlVHlwZTogJ3NlYScsXG4gICAgICAgIG5vdGU6ICdBcmNoaXBlbGFnbyBuYXZpZ2F0b3JzIGJyb3VnaHQgXCJub2h0XCIgdG8gU3RlcHBlIHBvcnRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkSW5kZXg6IDEsXG4gICAgICAgIGZyb21SZWdpb246ICd2YWxsZXknLFxuICAgICAgICB0b1JlZ2lvbjogJ2hpZ2hsYW5kJyxcbiAgICAgICAgcm91dGVUeXBlOiAncGFzcycsXG4gICAgICAgIG5vdGU6ICdSaXZlciBWYWxsZXkgdHJhZGVycyBjYXJyaWVkIFwid2VkclwiIHVwIGludG8gdGhlIEhpZ2hsYW5kcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZEluZGV4OiAyLFxuICAgICAgICBmcm9tUmVnaW9uOiAnYXJjaGlwZWxhZ28nLFxuICAgICAgICB0b1JlZ2lvbjogJ3ZhbGxleScsXG4gICAgICAgIHJvdXRlVHlwZTogJ3NlYScsXG4gICAgICAgIG5vdGU6ICdQZWxhZ2ljIGFzdHJvbm9tZXJzIGxlbnQgXCJzdGFsXCIgdG8gUml2ZXIgVmFsbGV5IGhhcmJvcnMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHJvbWFuOiAnSUlJJyxcbiAgICBuYW1lOiAnVGhlIEdyZWF0IFRyYWRlIFdlYicsXG4gICAgc3VidGl0bGU6ICdDZW50dXJpZXMgb2YgbWFyaXRpbWUgYW5kIG92ZXJsYW5kIGNvbW1lcmNlIGVudGFuZ2xlIGFsbCBmb3VyIGRpYWxlY3RzLiBVbnRhbmdsZSB0aGUgdHJ1ZSBldHltb2xvZ2llcyEnLFxuICAgIHdvcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTNfcGlzaycsXG4gICAgICAgIHJvb3Q6ICdwaXNrJyxcbiAgICAgICAgbWVhbmluZzogJ2Zpc2gnLFxuICAgICAgICBjYW5kaWRhdGVzOiBbJ2Zpc2snLCAncGlzaycsICdwaWhrJywgJ3Bpc2cnXSxcbiAgICAgICAgaGludDogJ1JpdmVyIFZhbGxleSBoYXMgbm8gcyBcdTIxOTIgaCBzaGlmdFx1MjAxNGl0cyBcInBpaGtcIiB3YXMgYm9ycm93ZWQgZnJvbSBBcmNoaXBlbGFnbyBmaXNoZXJtZW4hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTNfZGVudCcsXG4gICAgICAgIHJvb3Q6ICdkZW50JyxcbiAgICAgICAgbWVhbmluZzogJ3Rvb3RoJyxcbiAgICAgICAgY2FuZGlkYXRlczogWyd0ZW50JywgJ2RpbmQnLCAnZGVtdCcsICdkZW50J10sXG4gICAgICAgIGhpbnQ6ICdBcmNoaXBlbGFnbyBuZXZlciBzaGlmdHMgbiBcdTIxOTIgbTsgXCJkZW10XCIgY2FtZSBmcm9tIFN0ZXBwZSBjYXJhdmFucy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlM19wZWQnLFxuICAgICAgICByb290OiAncGVkJyxcbiAgICAgICAgbWVhbmluZzogJ2Zvb3QnLFxuICAgICAgICBjYW5kaWRhdGVzOiBbJ2ZldCcsICdwaWQnLCAncGVkJywgJ2ZlZCddLFxuICAgICAgICBoaW50OiAnU3RlcHBlIGRvZXMgbm90IGFwcGx5IHAgXHUyMTkyIGYgb3IgZCBcdTIxOTIgdDsgXCJmZXRcIiBpcyBhIEhpZ2hsYW5kIGxvYW53b3JkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UzX3N1bnUnLFxuICAgICAgICByb290OiAnc3VudScsXG4gICAgICAgIG1lYW5pbmc6ICdzb24nLFxuICAgICAgICBjYW5kaWRhdGVzOiBbJ3N1bnUnLCAnaG9ubycsICdzdW11JywgJ3N1bm8nXSxcbiAgICAgICAgaGludDogJ0hpZ2hsYW5kIGRvZXMgbm90IHNoaWZ0IHMgXHUyMTkyIGggb3IgdSBcdTIxOTIgbzsgXCJob25vXCIgaXMgYm9ycm93ZWQgZnJvbSB0aGUgQXJjaGlwZWxhZ28hJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBydWxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2UzX3IxJyxcbiAgICAgICAgcmVnaW9uSWQ6ICdoaWdobGFuZCcsXG4gICAgICAgIGxhYmVsOiAncCBcdTIxOTIgZicsXG4gICAgICAgIHRpdGxlOiAnSGlnaGxhbmQgRnJpY2F0aXZpemF0aW9uJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdCaWxhYmlhbCBcInBcIiBzb2Z0ZW5zIHRvIFwiZlwiLicsXG4gICAgICAgIGZyb206ICdwJyxcbiAgICAgICAgdG86ICdmJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTNfcjFiJyxcbiAgICAgICAgcmVnaW9uSWQ6ICdoaWdobGFuZCcsXG4gICAgICAgIGxhYmVsOiAnZCBcdTIxOTIgdCcsXG4gICAgICAgIHRpdGxlOiAnSGlnaGxhbmQgSGFyZGVuaW5nJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdWb2ljZWQgXCJkXCIgc2hpZnRzIHRvIFwidFwiLicsXG4gICAgICAgIGZyb206ICdkJyxcbiAgICAgICAgdG86ICd0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTNfcjInLFxuICAgICAgICByZWdpb25JZDogJ2FyY2hpcGVsYWdvJyxcbiAgICAgICAgbGFiZWw6ICdzIFx1MjE5MiBoJyxcbiAgICAgICAgdGl0bGU6ICdQZWxhZ2ljIERlYnVjY2FsaXphdGlvbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnXCJzXCIgc29mdGVucyBpbnRvIGJyZWF0aHkgXCJoXCIuJyxcbiAgICAgICAgZnJvbTogJ3MnLFxuICAgICAgICB0bzogJ2gnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlM19yMmInLFxuICAgICAgICByZWdpb25JZDogJ2FyY2hpcGVsYWdvJyxcbiAgICAgICAgbGFiZWw6ICd1IFx1MjE5MiBvJyxcbiAgICAgICAgdGl0bGU6ICdQZWxhZ2ljIExvd2VyaW5nJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdIaWdoIFwidVwiIGxvd2VycyB0byBcIm9cIi4nLFxuICAgICAgICBmcm9tOiAndScsXG4gICAgICAgIHRvOiAnbycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UzX3IzJyxcbiAgICAgICAgcmVnaW9uSWQ6ICd2YWxsZXknLFxuICAgICAgICBsYWJlbDogJ2UgXHUyMTkyIGknLFxuICAgICAgICB0aXRsZTogJ0RlbHRhbiBSYWlzaW5nJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdNaWQgdm93ZWwgXCJlXCIgcmlzZXMgdG8gXCJpXCIuJyxcbiAgICAgICAgZnJvbTogJ2UnLFxuICAgICAgICB0bzogJ2knLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlM19yM2InLFxuICAgICAgICByZWdpb25JZDogJ3ZhbGxleScsXG4gICAgICAgIGxhYmVsOiAndCBcdTIxOTIgZCcsXG4gICAgICAgIHRpdGxlOiAnRGVsdGFuIFZvaWNpbmcnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0ZpbmFsIFwidFwiIHZvaWNlcyBpbnRvIFwiZFwiLicsXG4gICAgICAgIGZyb206ICd0JyxcbiAgICAgICAgdG86ICdkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZTNfcjQnLFxuICAgICAgICByZWdpb25JZDogJ3N0ZXBwZScsXG4gICAgICAgIGxhYmVsOiAnayBcdTIxOTIgZycsXG4gICAgICAgIHRpdGxlOiAnU3RlcHBlIExlbml0aW9uJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdWZWxhciBcImtcIiB2b2ljZXMgaW50byBcImdcIi4nLFxuICAgICAgICBmcm9tOiAnaycsXG4gICAgICAgIHRvOiAnZycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UzX3I0YicsXG4gICAgICAgIHJlZ2lvbklkOiAnc3RlcHBlJyxcbiAgICAgICAgbGFiZWw6ICduIFx1MjE5MiBtJyxcbiAgICAgICAgdGl0bGU6ICdTdGVwcGUgTGFiaWFsaXphdGlvbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTmFzYWwgXCJuXCIgc2hpZnRzIHRvIFwibVwiLicsXG4gICAgICAgIGZyb206ICduJyxcbiAgICAgICAgdG86ICdtJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBib3Jyb3dpbmdzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmRJbmRleDogMCxcbiAgICAgICAgZnJvbVJlZ2lvbjogJ2FyY2hpcGVsYWdvJyxcbiAgICAgICAgdG9SZWdpb246ICd2YWxsZXknLFxuICAgICAgICByb3V0ZVR5cGU6ICdzZWEnLFxuICAgICAgICBub3RlOiAnSXNsYW5kIGZsZWV0cyB0cmFkZWQgXCJwaWhrXCIgYWxvbmcgdGhlIFJpdmVyIFZhbGxleSBkZWx0YS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZEluZGV4OiAxLFxuICAgICAgICBmcm9tUmVnaW9uOiAnc3RlcHBlJyxcbiAgICAgICAgdG9SZWdpb246ICdhcmNoaXBlbGFnbycsXG4gICAgICAgIHJvdXRlVHlwZTogJ3NlYScsXG4gICAgICAgIG5vdGU6ICdTdGVwcGUgYm9uZS1jYXJ2ZXJzIGludHJvZHVjZWQgXCJkZW10XCIgdG8gaXNsYW5kIG1hcmtldHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmRJbmRleDogMixcbiAgICAgICAgZnJvbVJlZ2lvbjogJ2hpZ2hsYW5kJyxcbiAgICAgICAgdG9SZWdpb246ICdzdGVwcGUnLFxuICAgICAgICByb3V0ZVR5cGU6ICdwYXNzJyxcbiAgICAgICAgbm90ZTogJ0hpZ2hsYW5kIGd1aWRlcyBicm91Z2h0IFwiZmV0XCIgdG8gdGhlIHNvdXRoZXJuIHBsYWlucy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZEluZGV4OiAzLFxuICAgICAgICBmcm9tUmVnaW9uOiAnYXJjaGlwZWxhZ28nLFxuICAgICAgICB0b1JlZ2lvbjogJ2hpZ2hsYW5kJyxcbiAgICAgICAgcm91dGVUeXBlOiAnc2VhJyxcbiAgICAgICAgbm90ZTogJ1BlbGFnaWMgZW52b3lzIHBvcHVsYXJpemVkIFwiaG9ub1wiIGluIHRoZSBIaWdobGFuZHMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUT1RBTF9ST09UUyA9IEVSQVMucmVkdWNlKChhY2MsIGVyYSkgPT4gYWNjICsgZXJhLndvcmRzLmxlbmd0aCwgMCk7XG5cbi8qKiBIZWxwZXI6IHN1bW1hcml6ZSBhbGwgcnVsZXMgZm9yIGEgcmVnaW9uIGluIGFuIGVyYSBhcyBhIHNpbmdsZSBjb21wYWN0IHN0cmluZywgZS5nLiBcInAgXHUyMTkyIGYsIGQgXHUyMTkyIHRcIiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFJlZ2lvbkxhd1N1bW1hcnkoZXJhOiBFcmFDb25maWcsIHJlZ2lvbklkOiBSZWdpb25JZCk6IHN0cmluZyB7XG4gIGNvbnN0IHJlZ2lvblJ1bGVzID0gZXJhLnJ1bGVzLmZpbHRlcigocikgPT4gci5yZWdpb25JZCA9PT0gcmVnaW9uSWQpO1xuICByZXR1cm4gcmVnaW9uUnVsZXMubWFwKChyKSA9PiBgJHtyLmZyb219IFx1MjE5MiAke3IudG99YCkuam9pbignLCAnKTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgRVJBUyxcbiAgUkVHSU9OUyxcbiAgUkVHSU9OX09SREVSLFxuICBUT1RBTF9ST09UUyxcbiAgZ2V0QXR0ZXN0ZWRXb3JkLFxuICBnZXRSZWdpb25MYXdTdW1tYXJ5LFxufSBmcm9tICcuLi9kYXRhL2xpbmd1aXN0aWNzJztcbmltcG9ydCB7IEdhbWVTdGF0ZVNuYXBzaG90LCBSZWdpb25JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRSZW5kZXJDb250ZXh0IHtcbiAgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBpc0N1cnJlbnRXb3JkU29sdmVkOiBib29sZWFuO1xuICBsYXN0RmVlZGJhY2s6IHN0cmluZyB8IG51bGw7XG4gIHNob3dIaW50OiBib29sZWFuO1xuICBpc011dGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYnVzOiBFdmVudEVtaXR0ZXI7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdWlSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRFcmE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFBoYXNlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU29sdmVkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZm9saW9LaWNrZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZvbGlvVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZvbGlvQm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFwVG9hc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGd1aWRlTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlR3VpZGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0Um9vdHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRBY2N1cmFjeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGJ1czogRXZlbnRFbWl0dGVyKSB7XG4gICAgdGhpcy5idXMgPSBidXM7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy51aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgICB0aGlzLmh1ZEVyYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZXJhJykhO1xuICAgIHRoaXMuaHVkUGhhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBoYXNlJykhO1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuaHVkU29sdmVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zb2x2ZWQnKSE7XG4gICAgdGhpcy5idG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmZvbGlvS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvbGlvLWtpY2tlcicpITtcbiAgICB0aGlzLmZvbGlvVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9saW8tdGl0bGUnKSE7XG4gICAgdGhpcy5mb2xpb0JvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9saW8tYm9keScpITtcbiAgICB0aGlzLm1hcFRvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hcC10b2FzdCcpITtcbiAgICB0aGlzLmd1aWRlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtbW9kYWwnKSE7XG4gICAgdGhpcy5idG5DbG9zZUd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gICAgdGhpcy5zdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgICB0aGlzLnN0YXRSb290cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXJvb3RzJykhO1xuICAgIHRoaXMuc3RhdEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYWNjdXJhY3knKSE7XG4gICAgdGhpcy5idG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5iaW5kU3RhdGljQ29udHJvbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFN0YXRpY0NvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpzdGFydCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOmNsaWNrJyk7XG4gICAgICB0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpjbGljaycpO1xuICAgICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ndWlkZU1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5ndWlkZU1vZGFsKSB7XG4gICAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOnRvZ2dsZS1tdXRlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5idXMuZW1pdCgndWk6cmVwbGF5Jyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnQmVnaW4gRXhwZWRpdGlvbic7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KGh0bWw6IHN0cmluZywgZHVyYXRpb25NcyA9IDM2MDApOiB2b2lkIHtcbiAgICB0aGlzLm1hcFRvYXN0LmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5tYXBUb2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLm1hcFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKGN0eDogSHVkUmVuZGVyQ29udGV4dCk6IHZvaWQge1xuICAgIGNvbnN0IHsgc3RhdGUsIGlzQ3VycmVudFdvcmRTb2x2ZWQsIHNob3dIaW50LCBpc011dGVkIH0gPSBjdHg7XG4gICAgY29uc3QgZXJhID0gRVJBU1tzdGF0ZS5lcmFJbmRleF0gPz8gRVJBU1swXTtcblxuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IGlzTXV0ZWQgPyAnXHUyNzE1IE11dGVkJyA6ICdcdTI2NkEgU291bmQnO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgICBzdGF0ZS5hdHRlbXB0cyA+IDBcbiAgICAgICAgICA/IE1hdGgucm91bmQoKChzdGF0ZS5hdHRlbXB0cyAtIHN0YXRlLm1pc3Rha2VzKSAvIHN0YXRlLmF0dGVtcHRzKSAqIDEwMClcbiAgICAgICAgICA6IDEwMDtcbiAgICAgIHRoaXMuc3RhdFNjb3JlLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc2NvcmV9YDtcbiAgICAgIHRoaXMuc3RhdFJvb3RzLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc29sdmVkQ291bnR9LyR7VE9UQUxfUk9PVFN9YDtcbiAgICAgIHRoaXMuc3RhdEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBhY2N1cmFjeSkpfSVgO1xuICAgICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMuaHVkRXJhLnRleHRDb250ZW50ID0gYEVyYSAke2VyYS5yb21hbn0gXHUwMEI3ICR7ZXJhLm5hbWV9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc2NvcmV9IFBUU2A7XG4gICAgdGhpcy5odWRTb2x2ZWQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zb2x2ZWRDb3VudH0vJHtUT1RBTF9ST09UU30gUm9vdHNgO1xuXG4gICAgaWYgKHN0YXRlLnBoYXNlID09PSAnZXZvbHV0aW9uJykge1xuICAgICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9ICdQaGFzZSAxIFx1MDBCNyBFdm9sdXRpb24nO1xuICAgICAgdGhpcy5odWRQaGFzZS5jbGFzc0xpc3QucmVtb3ZlKCdyZWNvbnN0cnVjdCcpO1xuICAgICAgdGhpcy5yZW5kZXJFdm9sdXRpb25Gb2xpbyhzdGF0ZSk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3JlY29uc3RydWN0aW9uJykge1xuICAgICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9IGBQaGFzZSAyIFx1MDBCNyBSb290ICR7c3RhdGUud29yZEluZGV4ICsgMX0vJHtlcmEud29yZHMubGVuZ3RofWA7XG4gICAgICB0aGlzLmh1ZFBoYXNlLmNsYXNzTGlzdC5hZGQoJ3JlY29uc3RydWN0Jyk7XG4gICAgICB0aGlzLnJlbmRlclJlY29uc3RydWN0aW9uRm9saW8oc3RhdGUsIGlzQ3VycmVudFdvcmRTb2x2ZWQsIHNob3dIaW50KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9ICdFcmEgQ29tcGxldGUnO1xuICAgICAgdGhpcy5odWRQaGFzZS5jbGFzc0xpc3QuYWRkKCdyZWNvbnN0cnVjdCcpO1xuICAgICAgdGhpcy5yZW5kZXJFcmFDb21wbGV0ZUZvbGlvKHN0YXRlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckV2b2x1dGlvbkZvbGlvKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGVyYSA9IEVSQVNbc3RhdGUuZXJhSW5kZXhdO1xuICAgIGNvbnN0IGFwcGxpZWRTZXQgPSBuZXcgU2V0KHN0YXRlLmFwcGxpZWRSdWxlSWRzKTtcbiAgICBjb25zdCBhbGxSdWxlc0FwcGxpZWQgPSBlcmEucnVsZXMuZXZlcnkoKHIpID0+IGFwcGxpZWRTZXQuaGFzKHIuaWQpKTtcblxuICAgIHRoaXMuZm9saW9LaWNrZXIudGV4dENvbnRlbnQgPSBgRXJhICR7ZXJhLnJvbWFufSBcdTAwQjcgU291bmQtU2hpZnQgRXZvbHV0aW9uYDtcbiAgICB0aGlzLmZvbGlvVGl0bGUudGV4dENvbnRlbnQgPSBlcmEubmFtZTtcblxuICAgIGNvbnN0IGxleGljb25IdG1sID0gZXJhLndvcmRzXG4gICAgICAubWFwKFxuICAgICAgICAodykgPT5cbiAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJwcm90by1jaGlwXCI+PHN0cm9uZz4qJHt3LnJvb3R9PC9zdHJvbmc+ICgke3cubWVhbmluZ30pPC9zcGFuPmBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IHJ1bGVzSHRtbCA9IGVyYS5ydWxlc1xuICAgICAgLm1hcCgocnVsZSkgPT4ge1xuICAgICAgICBjb25zdCBhcHBsaWVkID0gYXBwbGllZFNldC5oYXMocnVsZS5pZCk7XG4gICAgICAgIGNvbnN0IHJlZ2lvbiA9IFJFR0lPTlNbcnVsZS5yZWdpb25JZF07XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInJ1bGUtY2FyZCAke2FwcGxpZWQgPyAnYXBwbGllZCcgOiAnJ31cIiBkYXRhLXJ1bGUtaWQ9XCIke3J1bGUuaWR9XCIgJHtcbiAgICAgICAgICBhcHBsaWVkID8gJ2Rpc2FibGVkJyA6ICcnXG4gICAgICAgIH0+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicnVsZS1yZWdpb25cIj4ke3JlZ2lvbi5uYW1lfSAoJHtyZWdpb24uZGlhbGVjdH0pPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJydWxlLWRlc2NcIj4ke3J1bGUudGl0bGV9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicnVsZS1mb3JtdWxhXCI+JHthcHBsaWVkID8gJ1x1MjcxMyAnIDogJyd9JHtydWxlLmZyb219IFx1MjE5MiAke3J1bGUudG99PC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGxldCBhY3Rpb25IdG1sID0gJyc7XG4gICAgaWYgKCFhbGxSdWxlc0FwcGxpZWQpIHtcbiAgICAgIGFjdGlvbkh0bWwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJhY3Rpb24tcm93XCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1hcHBseS1uZXh0XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiPkFwcGx5IE5leHQgU2hpZnQ8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0gZWxzZSBpZiAoIXN0YXRlLnRyYWRlQXBwbGllZCkge1xuICAgICAgYWN0aW9uSHRtbCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImhpbnQtYm94XCI+XG4gICAgICAgICAgQWxsIHNvdW5kIGxhd3MgYXBwbGllZCEgTm93IHdhdGNoIG5laWdoYm9yaW5nIGRpYWxlY3RzIGVuZ2FnZSBpbiA8c3Ryb25nPnRyYWRlIGJvcnJvd2luZzwvc3Ryb25nPiBhY3Jvc3MgbW91bnRhaW5zIGFuZCBzdHJhaXRzLlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10cmlnZ2VyLXRyYWRlXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiPlNpbXVsYXRlIFRyYWRlIEJvcnJvd2luZzwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgYWN0aW9uSHRtbCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImhpbnQtYm94XCI+XG4gICAgICAgICAgPHN0cm9uZz5UcmFkZSBjb21wbGV0ZSE8L3N0cm9uZz4gQm9ycm93ZWQgd29yZHMgaGF2ZSBkaXNydXB0ZWQgY2xlYW4gc291bmQgbGF3cy4gUHV0IG9uIHlvdXIgbGluZ3Vpc3QncyBzcGVjdGFjbGVzIHRvIHJlY29uc3RydWN0IHRoZSBsb3N0IHByb3RvLXJvb3RzLlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1iZWdpbi1yZWNvblwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIj5CZWdpbiBSZWNvbnN0cnVjdGlvbiBcdTIxOTI8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgdGhpcy5mb2xpb0JvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPHAgY2xhc3M9XCJmb2xpby1zdWJ0aXRsZVwiPiR7ZXJhLnN1YnRpdGxlfTwvcD5cbiAgICAgIDxkaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWxhYmVsXCI+QW5jZXN0cmFsIFByb3RvLUxleGljb248L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxleGljb24tc3RyaXBcIj4ke2xleGljb25IdG1sfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1sYWJlbFwiPkNsaWNrIFNoaWZ0IExhd3MgdG8gRXZvbHZlIERpYWxlY3RzICgke3N0YXRlLmFwcGxpZWRSdWxlSWRzLmxlbmd0aH0vJHtlcmEucnVsZXMubGVuZ3RofSk8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJ1bGUtbGlzdFwiPiR7cnVsZXNIdG1sfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICAke2FjdGlvbkh0bWx9XG4gICAgYDtcblxuICAgIHRoaXMuZm9saW9Cb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucnVsZS1jYXJkOm5vdCg6ZGlzYWJsZWQpJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHJ1bGVJZCA9IGJ0bi5kYXRhc2V0LnJ1bGVJZDtcbiAgICAgICAgaWYgKHJ1bGVJZCkgdGhpcy5idXMuZW1pdCgndWk6YXBwbHktcnVsZScsIHJ1bGVJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGNvbnN0IG5leHRCdG4gPSB0aGlzLmZvbGlvQm9keS5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1hcHBseS1uZXh0Jyk7XG4gICAgbmV4dEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmJ1cy5lbWl0KCd1aTphcHBseS1uZXh0LXJ1bGUnKSk7XG5cbiAgICBjb25zdCB0cmFkZUJ0biA9IHRoaXMuZm9saW9Cb2R5LnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjYnRuLXRyaWdnZXItdHJhZGUnKTtcbiAgICB0cmFkZUJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmJ1cy5lbWl0KCd1aTp0cmlnZ2VyLXRyYWRlJykpO1xuXG4gICAgY29uc3QgYmVnaW5CdG4gPSB0aGlzLmZvbGlvQm9keS5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1iZWdpbi1yZWNvbicpO1xuICAgIGJlZ2luQnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYnVzLmVtaXQoJ3VpOmJlZ2luLXJlY29uc3RydWN0aW9uJykpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSZWNvbnN0cnVjdGlvbkZvbGlvKFxuICAgIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgICBpc1NvbHZlZDogYm9vbGVhbixcbiAgICBzaG93SGludDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBlcmEgPSBFUkFTW3N0YXRlLmVyYUluZGV4XTtcbiAgICBjb25zdCB3b3JkID0gZXJhLndvcmRzW3N0YXRlLndvcmRJbmRleF07XG4gICAgY29uc3QgYXBwbGllZFNldCA9IG5ldyBTZXQoc3RhdGUuYXBwbGllZFJ1bGVJZHMpO1xuICAgIGNvbnN0IGJvcnJvd2luZyA9IGVyYS5ib3Jyb3dpbmdzLmZpbmQoKGIpID0+IGIud29yZEluZGV4ID09PSBzdGF0ZS53b3JkSW5kZXgpID8/IG51bGw7XG5cbiAgICB0aGlzLmZvbGlvS2lja2VyLnRleHRDb250ZW50ID0gYEVyYSAke2VyYS5yb21hbn0gXHUwMEI3IEhpc3RvcmljYWwgUmVjb25zdHJ1Y3Rpb25gO1xuICAgIHRoaXMuZm9saW9UaXRsZS50ZXh0Q29udGVudCA9IGBDb25jZXB0ICR7c3RhdGUud29yZEluZGV4ICsgMX0gb2YgJHtlcmEud29yZHMubGVuZ3RofWA7XG5cbiAgICBjb25zdCBkaWFsZWN0Um93c0h0bWwgPSBSRUdJT05fT1JERVIubWFwKChyaWQpID0+IHtcbiAgICAgIGNvbnN0IGluZm8gPSBSRUdJT05TW3JpZF07XG4gICAgICBjb25zdCBsYXcgPSBnZXRSZWdpb25MYXdTdW1tYXJ5KGVyYSwgcmlkKTtcbiAgICAgIGNvbnN0IGF0dGVzdGVkID0gZ2V0QXR0ZXN0ZWRXb3JkKGVyYSwgc3RhdGUud29yZEluZGV4LCByaWQsIGFwcGxpZWRTZXQsIHRydWUpO1xuICAgICAgY29uc3QgaXNGbGFnZ2VkID0gc3RhdGUuZmxhZ2dlZFJlZ2lvbiA9PT0gcmlkO1xuXG4gICAgICBsZXQgcm93Q2xhc3MgPSAnJztcbiAgICAgIGxldCBiYWRnZUh0bWwgPSAnJztcbiAgICAgIGlmIChpc1NvbHZlZCkge1xuICAgICAgICBpZiAoYXR0ZXN0ZWQuaXNMb2Fud29yZCkge1xuICAgICAgICAgIHJvd0NsYXNzID0gJ3NvbHZlZC1sb2Fud29yZCc7XG4gICAgICAgICAgYmFkZ2VIdG1sID0gYDxzcGFuIGNsYXNzPVwiZGlhbGVjdC1iYWRnZSBsb2FuXCI+TG9hbndvcmQ8L3NwYW4+YDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByb3dDbGFzcyA9ICdzb2x2ZWQtY29nbmF0ZSc7XG4gICAgICAgICAgYmFkZ2VIdG1sID0gYDxzcGFuIGNsYXNzPVwiZGlhbGVjdC1iYWRnZSBjb2dcIj5Db2duYXRlPC9zcGFuPmA7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoaXNGbGFnZ2VkKSB7XG4gICAgICAgIHJvd0NsYXNzID0gJ2ZsYWdnZWQnO1xuICAgICAgICBiYWRnZUh0bWwgPSBgPHNwYW4gY2xhc3M9XCJkaWFsZWN0LWJhZGdlIGxvYW5cIj5GbGFnZ2VkIExvYW48L3NwYW4+YDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImRpYWxlY3Qtcm93ICR7cm93Q2xhc3N9XCIgZGF0YS1yZWdpb249XCIke3JpZH1cIiAke2lzU29sdmVkID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbGVjdC1sZWZ0XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRpYWxlY3QtbmFtZVwiPiR7aW5mby5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGlhbGVjdC1sYXdcIj5MYXc6ICR7bGF3fTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbGVjdC1yaWdodFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkaWFsZWN0LXdvcmRcIj4ke2F0dGVzdGVkLndvcmR9PC9zcGFuPlxuICAgICAgICAgICAgJHtiYWRnZUh0bWx9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIGNvbnN0IHN0ZXAxVGV4dCA9IGJvcnJvd2luZ1xuICAgICAgPyAnMS4gRmxhZyB0aGUgMSBMb2Fud29yZCAoY2xpY2sgbWFwIHBpbiBvciBkaWFsZWN0IGJlbG93KSdcbiAgICAgIDogJzEuIFB1cmUgQ29nbmF0ZXMgXHUyMDE0IG5vIHRyYWRlIGJvcnJvd2luZyBvbiB0aGlzIHdvcmQhJztcblxuICAgIGNvbnN0IGNhbmRpZGF0ZXNIdG1sID0gd29yZC5jYW5kaWRhdGVzXG4gICAgICAubWFwKChjYW5kKSA9PiB7XG4gICAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzdGF0ZS5zZWxlY3RlZENhbmRpZGF0ZSA9PT0gY2FuZDtcbiAgICAgICAgbGV0IGNscyA9IGlzU2VsZWN0ZWQgPyAnc2VsZWN0ZWQnIDogJyc7XG4gICAgICAgIGlmIChpc1NvbHZlZCAmJiBjYW5kID09PSB3b3JkLnJvb3QpIGNscyA9ICdjb3JyZWN0JztcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2FuZGlkYXRlLWJ0biAke2Nsc31cIiBkYXRhLWNhbmRpZGF0ZT1cIiR7Y2FuZH1cIiAke2lzU29sdmVkID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICAgICoke2NhbmR9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgY29uc3QgdHJlZU5vZGVzSHRtbCA9IGVyYS53b3Jkc1xuICAgICAgLm1hcCgodywgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGlzRG9uZSA9IGlkeCA8IHN0YXRlLndvcmRJbmRleCB8fCAoaWR4ID09PSBzdGF0ZS53b3JkSW5kZXggJiYgaXNTb2x2ZWQpO1xuICAgICAgICBjb25zdCBpc0FjdGl2ZSA9IGlkeCA9PT0gc3RhdGUud29yZEluZGV4ICYmICFpc1NvbHZlZDtcbiAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInRyZWUtbm9kZSAke2lzRG9uZSA/ICdkb25lJyA6IGlzQWN0aXZlID8gJ2FjdGl2ZScgOiAnJ31cIj4ke1xuICAgICAgICAgIGlzRG9uZSA/IGAqJHt3LnJvb3R9YCA6IGAjJHtpZHggKyAxfWBcbiAgICAgICAgfTwvc3Bhbj5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IGJvdHRvbUFjdGlvbnMgPSBpc1NvbHZlZFxuICAgICAgPyBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJoaW50LWJveFwiIHN0eWxlPVwiYm9yZGVyLWxlZnQtY29sb3I6I2M1OGQxYztiYWNrZ3JvdW5kOnJnYmEoMjI5LDE3OSw2NywwLjE4KTtcIj5cbiAgICAgICAgICA8c3Ryb25nPioke3dvcmQucm9vdH08L3N0cm9uZz4gKFwiJHt3b3JkLm1lYW5pbmd9XCIpIHJlY29uc3RydWN0ZWQhIEdvbGRlbiBjb2duYXRlIHRocmVhZHMgbm93IGxpbmsgdGhlIGFuY2VzdHJhbCBmYW1pbHkgdHJlZS5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tbmV4dC13b3JkXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiPlxuICAgICAgICAgICR7c3RhdGUud29yZEluZGV4ICsgMSA8IGVyYS53b3Jkcy5sZW5ndGggPyAnTmV4dCBDb25jZXB0IFx1MjE5MicgOiAnQ29tcGxldGUgRXJhIFx1MjE5Mid9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYFxuICAgICAgOiBgXG4gICAgICAgICR7c2hvd0hpbnQgPyBgPGRpdiBjbGFzcz1cImhpbnQtYm94XCI+PHN0cm9uZz5MaW5ndWlzdCBDbHVlOjwvc3Ryb25nPiAke3dvcmQuaGludH08L2Rpdj5gIDogJyd9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJhY3Rpb24tcm93XCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1oaW50XCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCI+Q2x1ZTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdmVyaWZ5XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiICR7XG4gICAgICAgICAgICAhc3RhdGUuc2VsZWN0ZWRDYW5kaWRhdGUgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICB9PlJlY29uc3RydWN0IFJvb3Q8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgdGhpcy5mb2xpb0JvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInByb3RvLWJhbm5lclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm90by1tZWFuaW5nXCI+TWVhbmluZzogXCIke3dvcmQubWVhbmluZ31cIjwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjojZDZlNGVhO1wiPkFuY2VzdHJhbCBQcm90by1Sb290PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicHJvdG8tcm9vdC1kaXNwbGF5XCI+JHtpc1NvbHZlZCA/IGAqJHt3b3JkLnJvb3R9YCA6ICcqPz8/Pz8nfTwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWxhYmVsXCI+JHtzdGVwMVRleHR9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsZWN0LWxpc3RcIj4ke2RpYWxlY3RSb3dzSHRtbH08L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1sYWJlbFwiPjIuIFNlbGVjdCB0aGUgT3JpZ2luYWwgUHJvdG8tUm9vdDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FuZGlkYXRlLWdyaWRcIj4ke2NhbmRpZGF0ZXNIdG1sfTwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgICR7Ym90dG9tQWN0aW9uc31cblxuICAgICAgPGRpdiBjbGFzcz1cInRyZWUtc3RyaXBcIj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTFweDtmb250LWZhbWlseTonU3BhY2VNb25vJyxtb25vc3BhY2U7Y29sb3I6IzYxNGIzODtcIj5UUkVFOjwvc3Bhbj5cbiAgICAgICAgJHt0cmVlTm9kZXNIdG1sfVxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGlmICghaXNTb2x2ZWQpIHtcbiAgICAgIHRoaXMuZm9saW9Cb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZGlhbGVjdC1yb3cnKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHJpZCA9IGJ0bi5kYXRhc2V0LnJlZ2lvbiBhcyBSZWdpb25JZDtcbiAgICAgICAgICBpZiAocmlkKSB0aGlzLmJ1cy5lbWl0KCd1aTp0b2dnbGUtZmxhZy1yZWdpb24nLCByaWQpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmZvbGlvQm9keS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNhbmRpZGF0ZS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGNhbmQgPSBidG4uZGF0YXNldC5jYW5kaWRhdGU7XG4gICAgICAgICAgaWYgKGNhbmQpIHRoaXMuYnVzLmVtaXQoJ3VpOnNlbGVjdC1jYW5kaWRhdGUnLCBjYW5kKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5mb2xpb0JvZHkucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oJyNidG4taGludCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgndWk6cmVxdWVzdC1oaW50Jyk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5mb2xpb0JvZHkucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oJyNidG4tdmVyaWZ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpzdWJtaXQtcmVjb25zdHJ1Y3Rpb24nKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZvbGlvQm9keVxuICAgICAgICAucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oJyNidG4tbmV4dC13b3JkJylcbiAgICAgICAgPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpuZXh0LXdvcmQnKTtcbiAgICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFcmFDb21wbGV0ZUZvbGlvKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGVyYSA9IEVSQVNbc3RhdGUuZXJhSW5kZXhdO1xuICAgIGNvbnN0IGhhc05leHQgPSBzdGF0ZS5lcmFJbmRleCArIDEgPCBFUkFTLmxlbmd0aDtcbiAgICB0aGlzLmZvbGlvS2lja2VyLnRleHRDb250ZW50ID0gYEVyYSAke2VyYS5yb21hbn0gQ29tcGxldGVgO1xuICAgIHRoaXMuZm9saW9UaXRsZS50ZXh0Q29udGVudCA9IGAke2VyYS5uYW1lfSBNYXBwZWRgO1xuXG4gICAgY29uc3Qgcm9vdHNIdG1sID0gZXJhLndvcmRzXG4gICAgICAubWFwKFxuICAgICAgICAodykgPT5cbiAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJwcm90by1jaGlwXCIgc3R5bGU9XCJib3JkZXItY29sb3I6I2M1OGQxYztiYWNrZ3JvdW5kOnJnYmEoMjI5LDE3OSw2NywwLjIyKTtcIj48c3Ryb25nPioke3cucm9vdH08L3N0cm9uZz4gXHUyMDE0IFwiJHt3Lm1lYW5pbmd9XCI8L3NwYW4+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5mb2xpb0JvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPHAgY2xhc3M9XCJmb2xpby1zdWJ0aXRsZVwiPkV2ZXJ5IGFuY2VzdHJhbCByb290IGZyb20gPHN0cm9uZz4ke2VyYS5uYW1lfTwvc3Ryb25nPiBoYXMgYmVlbiByZWNvbnN0cnVjdGVkIGFuZCBsaW5rZWQgYWNyb3NzIHRoZSBhdGxhcy48L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibGV4aWNvbi1zdHJpcFwiPiR7cm9vdHNIdG1sfTwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6OHB4O1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW5leHQtZXJhXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiPlxuICAgICAgICAgICR7aGFzTmV4dCA/IGBBZHZhbmNlIHRvIEVyYSAke0VSQVNbc3RhdGUuZXJhSW5kZXggKyAxXS5yb21hbn0gXHUyMTkyYCA6ICdWaWV3IEdyYW5kIEV0eW1vbG9neSBUcmVlIFx1MjE5Mid9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuZm9saW9Cb2R5LnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjYnRuLW5leHQtZXJhJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgndWk6bmV4dC1lcmEnKTtcbiAgICB9KTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc291bmRfc2hpZnRfYXRsYXNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYXRsYXNfYmdtLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIHNoaWZ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9zaGlmdC53YXYnLFxuICAgICAgdHJhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3RyYWRlLndhdicsXG4gICAgICBjb2duYXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb2duYXRlLndhdicsXG4gICAgICB3cm9uZzogJ2Fzc2V0cy9hdWRpby9zZnhfd3Jvbmcud2F2JyxcbiAgICAgIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHBsYXlTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2hpZnQnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheVRyYWRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0cmFkZScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcGxheUNvZ25hdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvZ25hdGUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlXcm9uZygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd3JvbmcnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgfVxuXG4gIHBsYXlGYW5mYXJlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYW5mYXJlJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVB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O0FBQzlCLGlCQUFLLE9BQU8sZUFBZSxFQUFFO0FBQUEsVUFDL0I7QUFBQSxRQUNGO0FBQUEsUUFDQSxPQUFPLE1BQU07QUFDWCxlQUFLLFNBQVM7QUFDZCxlQUFLLEtBQUssTUFBTSxNQUFNLFlBQVk7QUFBQSxRQUNwQztBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxTQUFTO0FBQ2QsZUFBSyxLQUFLLE1BQU0sT0FBTyxZQUFZO0FBQUEsUUFDckM7QUFBQSxRQUNBLFdBQVcsTUFBTSxLQUFLLFVBQVU7QUFBQSxRQUNoQyxnQkFBZ0IsTUFBTSxLQUFLLGVBQWU7QUFBQSxRQUMxQyxxQkFBcUIsTUFBTSxLQUFLLG9CQUFvQjtBQUFBLFFBQ3BELGNBQWMsQ0FBQyxhQUF1QixLQUFLLGtCQUFrQixRQUFRO0FBQUEsUUFDckUsc0JBQXNCLENBQUMsY0FBc0IsS0FBSyxxQkFBcUIsU0FBUztBQUFBLE1BQ2xGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFJO0FBRUosaUJBQWUsT0FBc0I7QUFDbkMsUUFBSSxTQUFTLFNBQVMsU0FBUyxNQUFNLE9BQU87QUFDMUMsVUFBSTtBQUNGLGNBQU0sU0FBUyxNQUFNO0FBQUEsTUFDdkIsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsVUFBTSxJQUFJLG1CQUFtQjtBQUFBLEVBQy9CO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
