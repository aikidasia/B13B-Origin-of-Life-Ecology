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

  // ../tmp/pf-build-phaser-shim-wnfYtx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-wnfYtx/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/MigrationScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/campaigns.ts
  var ATLANTIC_CONTINENTS = [
    {
      name: "Greenland",
      points: [
        { x: 0.29, y: 0.04 },
        { x: 0.43, y: 0.03 },
        { x: 0.46, y: 0.11 },
        { x: 0.39, y: 0.17 },
        { x: 0.32, y: 0.15 },
        { x: 0.28, y: 0.09 }
      ]
    },
    {
      name: "North America",
      points: [
        { x: 0.01, y: 0.08 },
        { x: 0.22, y: 0.09 },
        { x: 0.27, y: 0.19 },
        { x: 0.24, y: 0.3 },
        { x: 0.15, y: 0.37 },
        { x: 0.1, y: 0.45 },
        { x: 0.01, y: 0.44 }
      ]
    },
    {
      name: "South America",
      points: [
        { x: 0.16, y: 0.48 },
        { x: 0.29, y: 0.51 },
        { x: 0.36, y: 0.6 },
        { x: 0.32, y: 0.72 },
        { x: 0.25, y: 0.84 },
        { x: 0.19, y: 0.85 },
        { x: 0.16, y: 0.72 },
        { x: 0.13, y: 0.57 }
      ]
    },
    {
      name: "Europe",
      points: [
        { x: 0.6, y: 0.07 },
        { x: 0.86, y: 0.05 },
        { x: 0.98, y: 0.12 },
        { x: 0.96, y: 0.29 },
        { x: 0.74, y: 0.32 },
        { x: 0.63, y: 0.28 },
        { x: 0.58, y: 0.18 }
      ]
    },
    {
      name: "Africa",
      points: [
        { x: 0.61, y: 0.36 },
        { x: 0.86, y: 0.36 },
        { x: 0.96, y: 0.5 },
        { x: 0.88, y: 0.76 },
        { x: 0.77, y: 0.82 },
        { x: 0.7, y: 0.68 },
        { x: 0.66, y: 0.55 },
        { x: 0.56, y: 0.47 }
      ]
    },
    {
      name: "Antarctica",
      points: [
        { x: 0.02, y: 0.94 },
        { x: 0.22, y: 0.91 },
        { x: 0.46, y: 0.93 },
        { x: 0.72, y: 0.91 },
        { x: 0.98, y: 0.93 },
        { x: 0.98, y: 0.99 },
        { x: 0.02, y: 0.99 }
      ]
    }
  ];
  var NORTH_AMERICA_CONTINENTS = [
    {
      name: "North America",
      points: [
        { x: 0.04, y: 0.05 },
        { x: 0.45, y: 0.04 },
        { x: 0.82, y: 0.08 },
        { x: 0.94, y: 0.2 },
        { x: 0.86, y: 0.38 },
        { x: 0.77, y: 0.53 },
        { x: 0.72, y: 0.66 },
        { x: 0.61, y: 0.64 },
        { x: 0.54, y: 0.71 },
        { x: 0.55, y: 0.84 },
        { x: 0.63, y: 0.94 },
        { x: 0.46, y: 0.95 },
        { x: 0.36, y: 0.82 },
        { x: 0.24, y: 0.67 },
        { x: 0.14, y: 0.5 },
        { x: 0.07, y: 0.28 }
      ]
    },
    {
      name: "Great Lakes",
      points: [
        { x: 0.58, y: 0.29 },
        { x: 0.69, y: 0.28 },
        { x: 0.72, y: 0.34 },
        { x: 0.65, y: 0.38 },
        { x: 0.56, y: 0.35 }
      ]
    }
  ];
  var CAMPAIGNS = {
    tern: {
      id: "tern",
      name: "Arctic Tern",
      subtitle: "70,000 km Pole-to-Pole Odyssey",
      totalDistanceKm: 7e4,
      initialFlockSize: 16,
      baseSpeed: 225,
      turnRate: 6.2,
      fatDrainPerSec: 2.85,
      primaryColor: 5040383,
      accentColor: 15268863,
      legs: [
        {
          id: "tern-leg-1",
          index: 0,
          badge: "Leg 1 / 3",
          name: "Arctic Cliffs \u2192 West Africa",
          season: "Late Summer",
          distanceKm: 2e4,
          worldWidth: 2600,
          worldHeight: 1600,
          start: { x: 340, y: 240 },
          goal: { x: 2220, y: 1280 },
          goalName: "Canary Upwelling",
          goalRadius: 96,
          ambientWind: { x: 24, y: 14 },
          sunBaseAngleDeg: 145,
          briefing: "Ride the North Atlantic jet streams southeast toward the rich Canary Current wetlands.",
          jetStreams: [
            {
              id: "t1-j1",
              points: [{ x: 460, y: 310 }, { x: 860, y: 470 }, { x: 1240, y: 540 }],
              width: 82,
              strength: 185,
              phaseOffset: 0.2,
              oscillationAmp: 36,
              oscillationFreq: 0.55
            },
            {
              id: "t1-j2",
              points: [{ x: 1320, y: 690 }, { x: 1700, y: 880 }, { x: 2060, y: 1120 }],
              width: 86,
              strength: 195,
              phaseOffset: 1.8,
              oscillationAmp: 44,
              oscillationFreq: 0.48
            },
            {
              id: "t1-j3-secret",
              points: [{ x: 960, y: 840 }, { x: 1420, y: 1090 }, { x: 1920, y: 1240 }],
              width: 78,
              strength: 215,
              phaseOffset: 0.9,
              oscillationAmp: 28,
              oscillationFreq: 0.6,
              hiddenUntilScouted: true
            }
          ],
          stopovers: [
            { id: "t1-s1", name: "Azores Shoals", x: 1060, y: 620, radius: 74, kind: "wetland" },
            { id: "t1-s2", name: "Madeira Lagoon", x: 1690, y: 1020, radius: 74, kind: "wetland" }
          ],
          cities: [
            { id: "t1-c1", name: "Lisbon Skyglow", x: 1420, y: 530, radius: 112, intensity: 1 },
            { id: "t1-c2", name: "Casablanca Port", x: 1940, y: 890, radius: 118, intensity: 1.05 }
          ],
          storms: [
            {
              id: "t1-st1",
              name: "North Atlantic Gale",
              startX: 780,
              startY: 780,
              endX: 1160,
              endY: 280,
              radius: 108,
              speed: 0.45,
              phase: 0
            },
            {
              id: "t1-st2",
              name: "Subtropical Squall",
              startX: 1520,
              startY: 1260,
              endX: 1860,
              endY: 640,
              radius: 112,
              speed: 0.5,
              phase: 2.1
            }
          ]
        },
        {
          id: "tern-leg-2",
          index: 1,
          badge: "Leg 2 / 3",
          name: "South Atlantic \u2192 Antarctic Pack Ice",
          season: "Austral Spring",
          distanceKm: 15e3,
          worldWidth: 2700,
          worldHeight: 1650,
          start: { x: 360, y: 260 },
          goal: { x: 2340, y: 1360 },
          goalName: "Weddell Sea Pack Ice",
          goalRadius: 96,
          ambientWind: { x: 18, y: 26 },
          sunBaseAngleDeg: 185,
          briefing: "Cross the Roaring Forties and dodge Southern Ocean cyclones to reach Antarctic summer feeding grounds.",
          jetStreams: [
            {
              id: "t2-j1",
              points: [{ x: 480, y: 360 }, { x: 890, y: 520 }, { x: 1300, y: 740 }],
              width: 82,
              strength: 195,
              phaseOffset: 0.4,
              oscillationAmp: 46,
              oscillationFreq: 0.62
            },
            {
              id: "t2-j2",
              points: [{ x: 1420, y: 820 }, { x: 1820, y: 1040 }, { x: 2210, y: 1230 }],
              width: 84,
              strength: 210,
              phaseOffset: 2.2,
              oscillationAmp: 50,
              oscillationFreq: 0.55
            },
            {
              id: "t2-j3-secret",
              points: [{ x: 1050, y: 1050 }, { x: 1580, y: 1250 }, { x: 2120, y: 1340 }],
              width: 78,
              strength: 225,
              phaseOffset: 1.2,
              oscillationAmp: 32,
              oscillationFreq: 0.68,
              hiddenUntilScouted: true
            }
          ],
          stopovers: [
            { id: "t2-s1", name: "Ascension Reef", x: 1080, y: 690, radius: 72, kind: "wetland" },
            { id: "t2-s2", name: "South Georgia Krill Bank", x: 1780, y: 1120, radius: 74, kind: "wetland" }
          ],
          cities: [
            { id: "t2-c1", name: "Cape Town Beacon", x: 1480, y: 600, radius: 118, intensity: 1.1 },
            { id: "t2-c2", name: "Southern Port Array", x: 1960, y: 900, radius: 112, intensity: 1.05 }
          ],
          storms: [
            {
              id: "t2-st1",
              name: "Roaring Forties Front",
              startX: 840,
              startY: 960,
              endX: 1220,
              endY: 360,
              radius: 118,
              speed: 0.56,
              phase: 0.6
            },
            {
              id: "t2-st2",
              name: "Antarctic Cyclone",
              startX: 1560,
              startY: 1360,
              endX: 1980,
              endY: 740,
              radius: 124,
              speed: 0.58,
              phase: 2.6
            },
            {
              id: "t2-st3",
              name: "Polar Vortex Squall",
              startX: 2040,
              startY: 1420,
              endX: 2220,
              endY: 980,
              radius: 102,
              speed: 0.62,
              phase: 1.4
            }
          ]
        },
        {
          id: "tern-leg-3",
          index: 2,
          badge: "Leg 3 / 3",
          name: "Antarctic Autumn \u2192 Arctic Breeding Grounds",
          season: "Boreal Spring",
          distanceKm: 35e3,
          worldWidth: 2800,
          worldHeight: 1700,
          start: { x: 340, y: 1420 },
          goal: { x: 2440, y: 270 },
          goalName: "Greenland Breeding Cliffs",
          goalRadius: 98,
          ambientWind: { x: 22, y: -18 },
          sunBaseAngleDeg: 58,
          briefing: "Complete the 70,000 km S-curve return voyage! Catch the northbound Atlantic trade winds back to the Arctic.",
          jetStreams: [
            {
              id: "t3-j1",
              points: [{ x: 460, y: 1320 }, { x: 880, y: 1090 }, { x: 1260, y: 980 }],
              width: 84,
              strength: 205,
              phaseOffset: 0,
              oscillationAmp: 46,
              oscillationFreq: 0.58
            },
            {
              id: "t3-j2",
              points: [{ x: 1360, y: 910 }, { x: 1740, y: 690 }, { x: 2240, y: 390 }],
              width: 86,
              strength: 215,
              phaseOffset: 1.9,
              oscillationAmp: 48,
              oscillationFreq: 0.62
            },
            {
              id: "t3-j3-secret",
              points: [{ x: 1020, y: 740 }, { x: 1560, y: 470 }, { x: 2180, y: 290 }],
              width: 80,
              strength: 230,
              phaseOffset: 2.7,
              oscillationAmp: 34,
              oscillationFreq: 0.65,
              hiddenUntilScouted: true
            }
          ],
          stopovers: [
            { id: "t3-s1", name: "Falkland Kelp Beds", x: 960, y: 1120, radius: 74, kind: "wetland" },
            { id: "t3-s2", name: "Sargasso Drift", x: 1620, y: 760, radius: 74, kind: "wetland" },
            { id: "t3-s3", name: "Icelandic Fjord", x: 2080, y: 480, radius: 72, kind: "wetland" }
          ],
          cities: [
            { id: "t3-c1", name: "Rio Coastal Glow", x: 1280, y: 1150, radius: 118, intensity: 1.1 },
            { id: "t3-c2", name: "East Coast Megalopolis", x: 1680, y: 460, radius: 126, intensity: 1.15 }
          ],
          storms: [
            {
              id: "t3-st1",
              name: "Equatorial Convergence",
              startX: 1140,
              startY: 640,
              endX: 1480,
              endY: 1060,
              radius: 116,
              speed: 0.58,
              phase: 0.5
            },
            {
              id: "t3-st2",
              name: "Gulf Stream Tempest",
              startX: 1840,
              startY: 980,
              endX: 2060,
              endY: 420,
              radius: 122,
              speed: 0.64,
              phase: 2.2
            }
          ]
        }
      ]
    },
    monarch: {
      id: "monarch",
      name: "Monarch Butterfly",
      subtitle: "4-Generation Continental Relay",
      totalDistanceKm: 1e4,
      initialFlockSize: 18,
      baseSpeed: 205,
      turnRate: 6.8,
      fatDrainPerSec: 2.95,
      primaryColor: 16754237,
      accentColor: 16770216,
      legs: [
        {
          id: "monarch-gen-1",
          index: 0,
          badge: "Gen 1 / 4",
          name: "Oyamel Forests \u2192 Texas Milkweed",
          season: "Early Spring",
          distanceKm: 2200,
          worldWidth: 2400,
          worldHeight: 1500,
          start: { x: 420, y: 1240 },
          goal: { x: 2020, y: 310 },
          goalName: "Texas Milkweed Prairies",
          goalRadius: 94,
          ambientWind: { x: 18, y: -14 },
          sunBaseAngleDeg: 78,
          briefing: "Generation 1 awakens in Mexico. Follow your sun-azimuth clock northeast to blooming Texas milkweed.",
          jetStreams: [
            {
              id: "m1-j1",
              points: [{ x: 540, y: 1120 }, { x: 960, y: 890 }, { x: 1380, y: 690 }],
              width: 82,
              strength: 175,
              phaseOffset: 0.3,
              oscillationAmp: 34,
              oscillationFreq: 0.52
            },
            {
              id: "m1-j2",
              points: [{ x: 1440, y: 640 }, { x: 1720, y: 490 }, { x: 1940, y: 370 }],
              width: 78,
              strength: 180,
              phaseOffset: 2,
              oscillationAmp: 36,
              oscillationFreq: 0.58
            },
            {
              id: "m1-j3-secret",
              points: [{ x: 960, y: 1080 }, { x: 1460, y: 920 }, { x: 1860, y: 540 }],
              width: 76,
              strength: 200,
              phaseOffset: 1.1,
              oscillationAmp: 28,
              oscillationFreq: 0.6,
              hiddenUntilScouted: true
            }
          ],
          stopovers: [
            { id: "m1-s1", name: "Sierra Madre Nectar", x: 1020, y: 860, radius: 74, kind: "milkweed" },
            { id: "m1-s2", name: "Rio Grande Blooms", x: 1540, y: 610, radius: 74, kind: "milkweed" }
          ],
          cities: [
            { id: "m1-c1", name: "Monterrey Lights", x: 1220, y: 1010, radius: 112, intensity: 1 },
            { id: "m1-c2", name: "Gulf Metro Sprawl", x: 1760, y: 740, radius: 116, intensity: 1.05 }
          ],
          storms: [
            {
              id: "m1-st1",
              name: "Spring Gulf Squall",
              startX: 1240,
              startY: 420,
              endX: 1460,
              endY: 860,
              radius: 104,
              speed: 0.48,
              phase: 0.4
            }
          ]
        },
        {
          id: "monarch-gen-2",
          index: 1,
          badge: "Gen 2 / 4",
          name: "Central Plains \u2192 Great Lakes",
          season: "Late Spring",
          distanceKm: 2400,
          worldWidth: 2500,
          worldHeight: 1550,
          start: { x: 380, y: 1260 },
          goal: { x: 2120, y: 290 },
          goalName: "Great Lakes Meadows",
          goalRadius: 94,
          ambientWind: { x: 20, y: -16 },
          sunBaseAngleDeg: 64,
          briefing: "Generation 2 crosses the Central Flyway. Use Split Flock to thread past bright metropolitan light mazes.",
          jetStreams: [
            {
              id: "m2-j1",
              points: [{ x: 520, y: 1150 }, { x: 960, y: 920 }, { x: 1360, y: 780 }],
              width: 80,
              strength: 185,
              phaseOffset: 0.8,
              oscillationAmp: 40,
              oscillationFreq: 0.56
            },
            {
              id: "m2-j2",
              points: [{ x: 1450, y: 710 }, { x: 1790, y: 510 }, { x: 2060, y: 360 }],
              width: 82,
              strength: 195,
              phaseOffset: 2.3,
              oscillationAmp: 42,
              oscillationFreq: 0.6
            },
            {
              id: "m2-j3-secret",
              points: [{ x: 920, y: 720 }, { x: 1380, y: 450 }, { x: 1920, y: 310 }],
              width: 78,
              strength: 210,
              phaseOffset: 1.5,
              oscillationAmp: 30,
              oscillationFreq: 0.65,
              hiddenUntilScouted: true
            }
          ],
          stopovers: [
            { id: "m2-s1", name: "Tallgrass Milkweed", x: 1040, y: 880, radius: 72, kind: "milkweed" },
            { id: "m2-s2", name: "Prairie River Strip", x: 1640, y: 580, radius: 72, kind: "milkweed" }
          ],
          cities: [
            { id: "m2-c1", name: "Dallas-Fort Worth Maze", x: 1020, y: 1120, radius: 118, intensity: 1.08 },
            { id: "m2-c2", name: "Midwest Hub Lights", x: 1520, y: 840, radius: 122, intensity: 1.12 },
            { id: "m2-c3", name: "Lakeshore Grid", x: 1890, y: 560, radius: 110, intensity: 1.05 }
          ],
          storms: [
            {
              id: "m2-st1",
              name: "Plains Supercell",
              startX: 1160,
              startY: 500,
              endX: 1420,
              endY: 960,
              radius: 114,
              speed: 0.56,
              phase: 0.2
            },
            {
              id: "m2-st2",
              name: "Great Lakes Squall",
              startX: 1720,
              startY: 280,
              endX: 1960,
              endY: 740,
              radius: 108,
              speed: 0.54,
              phase: 2
            }
          ]
        },
        {
          id: "monarch-gen-3",
          index: 2,
          badge: "Gen 3 / 4",
          name: "Northern Meadows \u2192 Boreal Edge",
          season: "High Summer",
          distanceKm: 1800,
          worldWidth: 2450,
          worldHeight: 1500,
          start: { x: 380, y: 1180 },
          goal: { x: 2080, y: 310 },
          goalName: "Northern Milkweed Sanctuary",
          goalRadius: 94,
          ambientWind: { x: 16, y: -12 },
          sunBaseAngleDeg: 45,
          briefing: "Generation 3 expands to peak northern summer range. Refuel at wildflowers and send scouts ahead.",
          jetStreams: [
            {
              id: "m3-j1",
              points: [{ x: 520, y: 1060 }, { x: 960, y: 810 }, { x: 1380, y: 650 }],
              width: 82,
              strength: 185,
              phaseOffset: 0.5,
              oscillationAmp: 42,
              oscillationFreq: 0.58
            },
            {
              id: "m3-j2",
              points: [{ x: 1460, y: 610 }, { x: 1760, y: 470 }, { x: 2010, y: 350 }],
              width: 80,
              strength: 190,
              phaseOffset: 2.1,
              oscillationAmp: 38,
              oscillationFreq: 0.6
            },
            {
              id: "m3-j3-secret",
              points: [{ x: 1060, y: 1020 }, { x: 1520, y: 840 }, { x: 1960, y: 490 }],
              width: 78,
              strength: 215,
              phaseOffset: 1,
              oscillationAmp: 32,
              oscillationFreq: 0.64,
              hiddenUntilScouted: true
            }
          ],
          stopovers: [
            { id: "m3-s1", name: "Clover Valley", x: 1060, y: 780, radius: 74, kind: "milkweed" },
            { id: "m3-s2", name: "Birch Meadow", x: 1620, y: 540, radius: 74, kind: "milkweed" }
          ],
          cities: [
            { id: "m3-c1", name: "St. Lawrence Corridor", x: 1400, y: 820, radius: 118, intensity: 1.1 },
            { id: "m3-c2", name: "Northern Industrial Park", x: 1780, y: 660, radius: 110, intensity: 1.05 }
          ],
          storms: [
            {
              id: "m3-st1",
              name: "Summer Derecho",
              startX: 900,
              startY: 440,
              endX: 1280,
              endY: 960,
              radius: 116,
              speed: 0.58,
              phase: 1.1
            },
            {
              id: "m3-st2",
              name: "Boreal Thunderhead",
              startX: 1680,
              startY: 260,
              endX: 1960,
              endY: 720,
              radius: 112,
              speed: 0.6,
              phase: 2.8
            }
          ]
        },
        {
          id: "monarch-gen-4",
          index: 3,
          badge: "Gen 4 / 4",
          name: "Super Generation \u2192 Oyamel Return",
          season: "Autumn",
          distanceKm: 3600,
          worldWidth: 2800,
          worldHeight: 1680,
          start: { x: 2420, y: 280 },
          goal: { x: 380, y: 1380 },
          goalName: "Oyamel Fir Overwintering Forest",
          goalRadius: 98,
          ambientWind: { x: -24, y: 18 },
          sunBaseAngleDeg: 222,
          briefing: "The legendary 4th Super Generation flies 3,600 km south in a single epic autumn push back to the Oyamel sanctuary!",
          jetStreams: [
            {
              id: "m4-j1",
              points: [{ x: 2260, y: 360 }, { x: 1820, y: 590 }, { x: 1460, y: 760 }],
              width: 84,
              strength: 205,
              phaseOffset: 0.2,
              oscillationAmp: 46,
              oscillationFreq: 0.6
            },
            {
              id: "m4-j2",
              points: [{ x: 1360, y: 840 }, { x: 960, y: 1090 }, { x: 520, y: 1310 }],
              width: 86,
              strength: 215,
              phaseOffset: 1.7,
              oscillationAmp: 48,
              oscillationFreq: 0.64
            },
            {
              id: "m4-j3-secret",
              points: [{ x: 1880, y: 880 }, { x: 1320, y: 1160 }, { x: 640, y: 1350 }],
              width: 80,
              strength: 230,
              phaseOffset: 2.5,
              oscillationAmp: 34,
              oscillationFreq: 0.68,
              hiddenUntilScouted: true
            }
          ],
          stopovers: [
            { id: "m4-s1", name: "Ozark Autumn Aster", x: 1740, y: 660, radius: 74, kind: "milkweed" },
            { id: "m4-s2", name: "Hill Country Goldenrod", x: 1140, y: 980, radius: 74, kind: "milkweed" },
            { id: "m4-s3", name: "Sierra Foothills", x: 740, y: 1210, radius: 72, kind: "milkweed" }
          ],
          cities: [
            { id: "m4-c1", name: "Heartland Metro Grid", x: 1520, y: 540, radius: 122, intensity: 1.12 },
            { id: "m4-c2", name: "Texas Corridor Glow", x: 1180, y: 1220, radius: 124, intensity: 1.15 },
            { id: "m4-c3", name: "Highland City Lights", x: 760, y: 940, radius: 114, intensity: 1.08 }
          ],
          storms: [
            {
              id: "m4-st1",
              name: "Autumn Cold Front",
              startX: 1960,
              startY: 840,
              endX: 1620,
              endY: 360,
              radius: 118,
              speed: 0.6,
              phase: 0.3
            },
            {
              id: "m4-st2",
              name: "Gulf Tropical Storm",
              startX: 1380,
              startY: 1340,
              endX: 1020,
              endY: 740,
              radius: 124,
              speed: 0.62,
              phase: 2
            }
          ]
        }
      ]
    }
  };

  // src/scenes/MigrationScene.ts
  var MigrationScene = class extends import_phaser.default.Scene {
    sfx;
    hooks;
    screenState = "title";
    species = "tern";
    legIndex = 0;
    campaign = CAMPAIGNS.tern;
    leg = CAMPAIGNS.tern.legs[0];
    // Simulation state
    simTime = 0;
    paused = false;
    score = 0;
    fat = 100;
    flockSize = 16;
    maxFlockSize = 16;
    playerX = 340;
    playerY = 240;
    playerVx = 0;
    playerVy = 0;
    playerAngle = 0;
    isSplit = false;
    splitTimeLeft = 0;
    splitCooldown = 0;
    scoutRevealTimer = 0;
    scoutCooldown = 0;
    scout = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 4.5,
      pingTimer: 0,
      rings: []
    };
    inJetstream = false;
    inStopover = false;
    inCity = false;
    inStorm = false;
    stormDamageCooldown = 0;
    statusTimer = 0;
    statusMessage = "";
    statusTone = "neutral";
    trail = [];
    trailSampleTimer = 0;
    windParticles = [];
    flockMembers = [];
    refuelSparkles = [];
    // Input state
    cursors;
    keys;
    pointerDown = false;
    pointerScreenX = 0;
    pointerScreenY = 0;
    // Graphics layers
    mapBgGfx;
    dynamicGfx;
    flockGfx;
    minimapGfx;
    worldLabels = [];
    hudEmitAccum = 0;
    resizeHandler;
    constructor() {
      super({ key: "MigrationScene" });
    }
    configure(sound, hooks) {
      this.sfx = sound;
      this.hooks = hooks;
    }
    init() {
      this.paused = false;
      this.simTime = 0;
      this.pointerDown = false;
    }
    create() {
      this.cameras.main.setBackgroundColor("#061120");
      this.mapBgGfx = this.add.graphics().setDepth(0);
      this.dynamicGfx = this.add.graphics().setDepth(10);
      this.flockGfx = this.add.graphics().setDepth(20);
      this.minimapGfx = this.add.graphics().setDepth(50).setScrollFactor(0);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          E: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E)
        };
        this.keys.SPACE.on("down", () => {
          if (this.screenState === "playing") this.triggerSplitFlock();
        });
        this.keys.E.on("down", () => {
          if (this.screenState === "playing") this.triggerSendScout();
        });
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screenState !== "playing") return;
        this.sfx?.unlockAndStartBgm();
        this.pointerDown = true;
        this.pointerScreenX = pointer.x;
        this.pointerScreenY = pointer.y;
      });
      this.input.on("pointermove", (pointer) => {
        this.pointerScreenX = pointer.x;
        this.pointerScreenY = pointer.y;
      });
      this.input.on("pointerup", () => {
        this.pointerDown = false;
      });
      this.resizeHandler = (gameSize) => {
        this.applyResponsiveZoom(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.applyResponsiveZoom(this.scale.width, this.scale.height);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.clearWorldLabels();
      });
      this.loadLeg("tern", 0, false);
      this.screenState = "title";
    }
    applyResponsiveZoom(w, h) {
      const cam = this.cameras?.main;
      if (!cam) return;
      const baseZoom = Math.min(w / 1280, h / 720);
      const clamped = import_phaser.default.Math.Clamp(baseZoom * 1.04, 0.58, 1.15);
      cam.setZoom(clamped);
    }
    startCampaign(species) {
      this.sfx?.unlockAndStartBgm();
      this.sfx?.playClick();
      this.score = 0;
      this.loadLeg(species, 0, true);
    }
    startNextLeg() {
      this.sfx?.playClick();
      const nextIdx = this.legIndex + 1;
      if (nextIdx < this.campaign.legs.length) {
        this.loadLeg(this.species, nextIdx, true);
      } else {
        this.returnToTitle();
      }
    }
    retryCurrentLeg() {
      this.sfx?.playClick();
      this.loadLeg(this.species, this.legIndex, true);
    }
    returnToTitle() {
      this.screenState = "title";
      this.pointerDown = false;
      this.clearWorldLabels();
    }
    setPaused(p) {
      this.paused = p;
    }
    loadLeg(species, legIdx, playImmediately) {
      this.species = species;
      this.campaign = CAMPAIGNS[species];
      this.legIndex = import_phaser.default.Math.Clamp(legIdx, 0, this.campaign.legs.length - 1);
      this.leg = this.campaign.legs[this.legIndex];
      this.playerX = this.leg.start.x;
      this.playerY = this.leg.start.y;
      const dx = this.leg.goal.x - this.leg.start.x;
      const dy = this.leg.goal.y - this.leg.start.y;
      this.playerAngle = Math.atan2(dy, dx);
      this.playerVx = Math.cos(this.playerAngle) * this.campaign.baseSpeed * 0.5;
      this.playerVy = Math.sin(this.playerAngle) * this.campaign.baseSpeed * 0.5;
      this.fat = 100;
      this.maxFlockSize = this.campaign.initialFlockSize;
      this.flockSize = this.maxFlockSize;
      this.isSplit = false;
      this.splitTimeLeft = 0;
      this.splitCooldown = 0;
      this.scoutRevealTimer = 0;
      this.scoutCooldown = 0;
      this.scout.active = false;
      this.scout.rings = [];
      this.inJetstream = false;
      this.inStopover = false;
      this.inCity = false;
      this.inStorm = false;
      this.stormDamageCooldown = 0;
      this.trail = [{ x: this.playerX, y: this.playerY, inJet: false, split: false }];
      this.refuelSparkles = [];
      this.pointerDown = false;
      this.initFlockMembers();
      this.initWindParticles();
      this.drawStaticMapBackdrop();
      if (playImmediately) {
        this.rebuildWorldLabels();
      } else {
        this.clearWorldLabels();
      }
      this.cameras.main.setBounds(0, 0, this.leg.worldWidth, this.leg.worldHeight);
      this.cameras.main.centerOn(this.playerX, this.playerY);
      if (playImmediately) {
        this.screenState = "playing";
        this.setStatus(this.leg.briefing, "neutral", 4.5);
        this.emitHud();
      }
    }
    initFlockMembers() {
      this.flockMembers = [];
      for (let i = 0; i < this.maxFlockSize; i++) {
        const ring = i === 0 ? 0 : 1 + Math.floor((i - 1) / 5);
        const ang = i * 2.39996 % (Math.PI * 2);
        const dist = ring * 13 + i % 3 * 4;
        this.flockMembers.push({
          offsetX: Math.cos(ang) * dist,
          offsetY: Math.sin(ang) * dist,
          x: this.playerX + Math.cos(ang) * dist,
          y: this.playerY + Math.sin(ang) * dist,
          angle: this.playerAngle,
          phase: i * 0.72,
          subGroup: i % 3
        });
      }
    }
    initWindParticles() {
      this.windParticles = [];
      const count = 240;
      for (let i = 0; i < count; i++) {
        this.windParticles.push({
          x: Math.random() * this.leg.worldWidth,
          y: Math.random() * this.leg.worldHeight,
          vx: 0,
          vy: 0,
          life: Math.random() * 2.6,
          maxLife: 1.8 + Math.random() * 1.6,
          inJet: false
        });
      }
    }
    clearWorldLabels() {
      for (const lbl of this.worldLabels) {
        lbl.text.destroy();
      }
      this.worldLabels = [];
    }
    rebuildWorldLabels() {
      this.clearWorldLabels();
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#d9f8ee",
        backgroundColor: "rgba(5, 18, 34, 0.78)",
        padding: { x: 6, y: 3 }
      };
      for (const st of this.leg.stopovers) {
        const t = this.add.text(st.x, st.y + st.radius + 14, `${st.kind === "milkweed" ? "\u273F" : "\u25C8"} ${st.name}`, labelStyle).setOrigin(0.5, 0).setDepth(15);
        this.worldLabels.push({ text: t, kind: "stopover" });
      }
      for (const city of this.leg.cities) {
        const t = this.add.text(city.x, city.y + city.radius + 10, `\u26A1 ${city.name}`, {
          ...labelStyle,
          color: "#ffd0e0",
          backgroundColor: "rgba(34, 10, 26, 0.78)"
        }).setOrigin(0.5, 0).setDepth(15);
        this.worldLabels.push({ text: t, kind: "city" });
      }
      const goalLbl = this.add.text(this.leg.goal.x, this.leg.goal.y - this.leg.goalRadius - 18, `\u2605 ${this.leg.goalName}`, {
        ...labelStyle,
        fontSize: "15px",
        color: "#ffe89e",
        backgroundColor: "rgba(10, 28, 48, 0.88)"
      }).setOrigin(0.5, 1).setDepth(16);
      this.worldLabels.push({ text: goalLbl, kind: "goal" });
    }
    drawStaticMapBackdrop() {
      const g = this.mapBgGfx;
      g.clear();
      const w = this.leg.worldWidth;
      const h = this.leg.worldHeight;
      g.fillStyle(397600, 1);
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) {
        const y = h / 6 * i;
        g.fillStyle(i % 2 === 0 ? 529961 : 463651, 0.55);
        g.fillRect(0, y, w, h / 6);
      }
      g.lineStyle(1, 1454671, 0.45);
      const stepX = 160;
      const stepY = 160;
      for (let x = stepX; x < w; x += stepX) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.strokePath();
      }
      for (let y = stepY; y < h; y += stepY) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.strokePath();
      }
      g.lineStyle(1.5, 2513280, 0.42);
      [0.18, 0.5, 0.82].forEach((ratio) => {
        const y = h * ratio;
        for (let x = 0; x < w; x += 28) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(Math.min(x + 14, w), y);
          g.strokePath();
        }
      });
      const continents = this.species === "tern" ? ATLANTIC_CONTINENTS : NORTH_AMERICA_CONTINENTS;
      for (const poly of continents) {
        const pts = poly.points.map((p) => ({ x: p.x * w, y: p.y * h }));
        g.lineStyle(6, 1920115, 0.25);
        g.beginPath();
        pts.forEach((p, idx) => idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
        g.closePath();
        g.strokePath();
        const isWaterFeature = poly.name === "Great Lakes";
        g.fillStyle(isWaterFeature ? 533053 : 926523, 0.94);
        g.beginPath();
        pts.forEach((p, idx) => idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
        g.closePath();
        g.fillPath();
        g.lineStyle(1.8, isWaterFeature ? 3901114 : 2975894, 0.78);
        g.beginPath();
        pts.forEach((p, idx) => idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
        g.closePath();
        g.strokePath();
      }
      const routePts = [
        this.leg.start,
        ...this.leg.stopovers.map((s) => ({ x: s.x, y: s.y })),
        this.leg.goal
      ];
      const arcColor = this.species === "tern" ? 5040383 : 16758861;
      g.lineStyle(2, arcColor, 0.28);
      for (let i = 0; i < routePts.length - 1; i++) {
        const a = routePts[i];
        const b = routePts[i + 1];
        const dist = import_phaser.default.Math.Distance.Between(a.x, a.y, b.x, b.y);
        const steps = Math.max(8, Math.floor(dist / 26));
        for (let s = 0; s < steps; s += 2) {
          const t0 = s / steps;
          const t1 = Math.min(1, (s + 1) / steps);
          g.beginPath();
          g.moveTo(import_phaser.default.Math.Linear(a.x, b.x, t0), import_phaser.default.Math.Linear(a.y, b.y, t0));
          g.lineTo(import_phaser.default.Math.Linear(a.x, b.x, t1), import_phaser.default.Math.Linear(a.y, b.y, t1));
          g.strokePath();
        }
      }
    }
    triggerSplitFlock() {
      if (this.screenState !== "playing") return;
      if (this.isSplit) {
        this.isSplit = false;
        this.splitCooldown = 1.6;
        this.sfx?.playSplitFlutter();
        return;
      }
      if (this.splitCooldown > 0 || this.fat < 10) return;
      this.fat = Math.max(1, this.fat - 8);
      this.isSplit = true;
      this.splitTimeLeft = 3.5;
      this.sfx?.playSplitFlutter();
      this.setStatus("SPLIT FLOCK \u2014 AGILE HAZARD DODGE", "boost", 2.4);
      if (navigator.vibrate) navigator.vibrate(15);
    }
    triggerSendScout() {
      if (this.screenState !== "playing") return;
      if (this.scout.active) return;
      if (!this.inStopover && this.scoutCooldown > 0) return;
      const dx = this.leg.goal.x - this.playerX;
      const dy = this.leg.goal.y - this.playerY;
      const len = Math.hypot(dx, dy) || 1;
      this.scout = {
        active: true,
        x: this.playerX,
        y: this.playerY,
        vx: dx / len * 520,
        vy: dy / len * 520,
        life: 0,
        maxLife: 3.8,
        pingTimer: 0,
        rings: [{ x: this.playerX, y: this.playerY, radius: 14, alpha: 0.95 }]
      };
      this.scoutRevealTimer = 18;
      this.scoutCooldown = this.inStopover ? 6 : 16;
      this.score += 120;
      this.sfx?.playScoutPing();
      this.setStatus("ADVANCE SCOUT DISPATCHED \u2014 HIDDEN WINDS & STORMS REVEALED", "scout", 3.4);
    }
    setStatus(msg, tone, durationSec) {
      this.statusMessage = msg;
      this.statusTone = tone;
      this.statusTimer = durationSec;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      if (this.paused) return;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.screenState === "title") {
        this.updateWindParticles(dt);
        const cx = this.leg.worldWidth * 0.48 + Math.cos(this.simTime * 0.16) * 320;
        const cy = this.leg.worldHeight * 0.48 + Math.sin(this.simTime * 0.13) * 190;
        this.cameras.main.centerOn(cx, cy);
        this.renderDynamicWorld();
        return;
      }
      if (this.screenState !== "playing") {
        this.updateWindParticles(dt);
        this.renderDynamicWorld();
        return;
      }
      if (this.splitCooldown > 0) this.splitCooldown = Math.max(0, this.splitCooldown - dt);
      if (this.scoutCooldown > 0) this.scoutCooldown = Math.max(0, this.scoutCooldown - dt);
      if (this.scoutRevealTimer > 0) this.scoutRevealTimer = Math.max(0, this.scoutRevealTimer - dt);
      if (this.stormDamageCooldown > 0) this.stormDamageCooldown = Math.max(0, this.stormDamageCooldown - dt);
      if (this.statusTimer > 0) {
        this.statusTimer = Math.max(0, this.statusTimer - dt);
        if (this.statusTimer === 0) this.statusMessage = "";
      }
      if (this.isSplit) {
        this.splitTimeLeft -= dt;
        this.fat = Math.max(0, this.fat - 1.15 * dt);
        if (this.splitTimeLeft <= 0) {
          this.isSplit = false;
          this.splitCooldown = 2;
          this.sfx?.playSplitFlutter();
        }
      }
      const steer = this.readSteeringInput();
      const windInfo = this.sampleWind(this.playerX, this.playerY);
      const wasInJet = this.inJetstream;
      this.inJetstream = windInfo.inJet;
      if (this.inJetstream && !wasInJet) {
        this.sfx?.playJetstreamWhoosh();
        this.setStatus("JET STREAM LOCK \u2014 SPEED BOOST & FAT SAVED", "boost", 2);
      }
      let activeStopover = false;
      for (const st of this.leg.stopovers) {
        const dist = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, st.x, st.y);
        if (dist <= st.radius + 14) {
          activeStopover = true;
          const prevFat = this.fat;
          this.fat = Math.min(100, this.fat + 36 * dt);
          this.scoutCooldown = Math.min(this.scoutCooldown, 0);
          if (prevFat < 98 && Math.random() < 0.35) {
            this.refuelSparkles.push({
              x: this.playerX + (Math.random() - 0.5) * 44,
              y: this.playerY + (Math.random() - 0.5) * 44,
              vy: -32 - Math.random() * 26,
              alpha: 1,
              color: st.kind === "milkweed" ? 16765545 : 4125339
            });
          }
          if (!this.inStopover) {
            this.sfx?.playRefuelChime();
            this.setStatus(
              `REFUELING AT ${st.name.toUpperCase()} \u2014 PRESS E TO SEND SCOUT`,
              "refuel",
              2.6
            );
          }
          break;
        }
      }
      this.inStopover = activeStopover;
      let cityPullX = 0;
      let cityPullY = 0;
      let activeCity = false;
      for (const city of this.leg.cities) {
        const dx = city.x - this.playerX;
        const dy = city.y - this.playerY;
        const dist = Math.hypot(dx, dy);
        const effRadius = this.isSplit ? city.radius * 0.72 : city.radius;
        if (dist < effRadius) {
          activeCity = true;
          const factor = (1 - dist / effRadius) * city.intensity;
          const resist = this.isSplit ? 0.35 : 1;
          const ang = Math.atan2(dy, dx) + Math.sin(this.simTime * 5.2) * 0.9;
          cityPullX += Math.cos(ang) * 115 * factor * resist;
          cityPullY += Math.sin(ang) * 115 * factor * resist;
          this.fat = Math.max(0, this.fat - 4.4 * factor * resist * dt);
          if (!this.inCity) {
            this.sfx?.playCityStatic();
            this.setStatus("CITY SKYGLOW \u2014 COMPASS DISORIENTED! SPLIT FLOCK", "warn", 2.2);
          }
        }
      }
      this.inCity = activeCity;
      let stormPushX = 0;
      let stormPushY = 0;
      let activeStorm = false;
      for (const st of this.leg.storms) {
        const pos = this.getStormPosition(st);
        const dx = this.playerX - pos.x;
        const dy = this.playerY - pos.y;
        const dist = Math.hypot(dx, dy);
        const effRadius = this.isSplit ? st.radius * 0.7 : st.radius;
        if (dist < effRadius) {
          activeStorm = true;
          const factor = 1 - dist / effRadius;
          const resist = this.isSplit ? 0.36 : 1;
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          stormPushX += (nx * 190 - ny * 150) * factor * resist;
          stormPushY += (ny * 190 + nx * 150) * factor * resist;
          this.fat = Math.max(0, this.fat - 5.2 * factor * resist * dt);
          if (!this.inStorm) {
            this.sfx?.playStormWarning();
            this.setStatus("SEVERE STORM FRONT \u2014 SPLIT FLOCK TO WEAVE CLEAR", "warn", 2.4);
          }
          if (!this.isSplit && dist < st.radius * 0.62 && this.stormDamageCooldown <= 0) {
            this.flockSize = Math.max(0, this.flockSize - 1);
            this.stormDamageCooldown = 1.15;
            this.cameras.main.shake(180, 6e-3);
            if (navigator.vibrate) navigator.vibrate(25);
          }
        }
      }
      this.inStorm = activeStorm;
      const solarWave = 0.5 + 0.5 * Math.sin(this.simTime * 0.45);
      const solarBonus = solarWave > 0.72 ? 1.1 : 1;
      const speedMult = (this.isSplit ? 1.14 : 1) * (this.inJetstream ? 1.55 : 1) * solarBonus;
      const targetSpeed = this.campaign.baseSpeed * speedMult;
      if (steer.active) {
        const desiredAngle = Math.atan2(steer.y, steer.x);
        const turnRate = this.campaign.turnRate * (this.isSplit ? 1.35 : 1);
        this.playerAngle = import_phaser.default.Math.Angle.RotateTo(this.playerAngle, desiredAngle, turnRate * dt);
      }
      const thrustX = Math.cos(this.playerAngle) * targetSpeed;
      const thrustY = Math.sin(this.playerAngle) * targetSpeed;
      const desiredVx = thrustX + windInfo.vx + cityPullX + stormPushX;
      const desiredVy = thrustY + windInfo.vy + cityPullY + stormPushY;
      const blend = Math.min(1, dt * 6.5);
      this.playerVx = import_phaser.default.Math.Linear(this.playerVx, desiredVx, blend);
      this.playerVy = import_phaser.default.Math.Linear(this.playerVy, desiredVy, blend);
      const prevX = this.playerX;
      const prevY = this.playerY;
      this.playerX = import_phaser.default.Math.Clamp(this.playerX + this.playerVx * dt, 36, this.leg.worldWidth - 36);
      this.playerY = import_phaser.default.Math.Clamp(this.playerY + this.playerVy * dt, 36, this.leg.worldHeight - 36);
      if (!this.inStopover) {
        const jetDiscount = this.inJetstream ? 0.35 : 1;
        this.fat = Math.max(0, this.fat - this.campaign.fatDrainPerSec * jetDiscount * dt);
      }
      const prevDist = import_phaser.default.Math.Distance.Between(prevX, prevY, this.leg.goal.x, this.leg.goal.y);
      const currDist = import_phaser.default.Math.Distance.Between(this.playerX, this.playerY, this.leg.goal.x, this.leg.goal.y);
      const gainedProgress = Math.max(0, prevDist - currDist);
      this.score += gainedProgress * (this.inJetstream ? 0.45 : 0.25);
      this.updateFlockMembers(dt);
      this.trailSampleTimer += dt;
      if (this.trailSampleTimer >= 0.06) {
        this.trailSampleTimer = 0;
        this.trail.push({
          x: this.playerX,
          y: this.playerY,
          inJet: this.inJetstream,
          split: this.isSplit
        });
        if (this.trail.length > 95) this.trail.shift();
      }
      this.updateScout(dt);
      this.updateWindParticles(dt);
      this.updateSparkles(dt);
      const lookX = this.playerX + this.playerVx * 0.22;
      const lookY = this.playerY + this.playerVy * 0.22;
      const cam = this.cameras.main;
      cam.scrollX = import_phaser.default.Math.Linear(cam.scrollX, lookX - cam.width * 0.5, Math.min(1, dt * 5.2));
      cam.scrollY = import_phaser.default.Math.Linear(cam.scrollY, lookY - cam.height * 0.5, Math.min(1, dt * 5.2));
      if (currDist <= this.leg.goalRadius + 16) {
        this.handleLegComplete();
        return;
      }
      if (this.fat <= 0 || this.flockSize <= 0) {
        this.handleGameOver(
          this.fat <= 0 ? "Your flock exhausted its fat reserves before reaching the sanctuary." : "Severe storms scattered the entire flock before reaching safety."
        );
        return;
      }
      this.renderDynamicWorld();
      this.renderMinimap();
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.065) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
    }
    readSteeringInput() {
      let ix = 0;
      let iy = 0;
      if (this.cursors?.left.isDown || this.keys?.A.isDown) ix -= 1;
      if (this.cursors?.right.isDown || this.keys?.D.isDown) ix += 1;
      if (this.cursors?.up.isDown || this.keys?.W.isDown) iy -= 1;
      if (this.cursors?.down.isDown || this.keys?.S.isDown) iy += 1;
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          const ax = pad.axes[0] ?? 0;
          const ay = pad.axes[1] ?? 0;
          if (Math.hypot(ax, ay) > 0.22) {
            ix += ax;
            iy += ay;
          }
          if (pad.buttons[0]?.pressed && !this.isSplit && this.splitCooldown <= 0) {
            this.triggerSplitFlock();
          }
          if (pad.buttons[2]?.pressed && !this.scout.active && (this.inStopover || this.scoutCooldown <= 0)) {
            this.triggerSendScout();
          }
          break;
        }
      }
      if (Math.hypot(ix, iy) > 0.1) {
        const len = Math.hypot(ix, iy);
        return { x: ix / len, y: iy / len, active: true };
      }
      if (this.pointerDown) {
        const worldPt = this.cameras.main.getWorldPoint(this.pointerScreenX, this.pointerScreenY);
        const dx = worldPt.x - this.playerX;
        const dy = worldPt.y - this.playerY;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          return { x: dx / dist, y: dy / dist, active: true };
        }
      }
      return { x: 0, y: 0, active: false };
    }
    getShiftedJetPoints(js) {
      const shift = Math.sin(this.simTime * js.oscillationFreq + js.phaseOffset) * js.oscillationAmp;
      const p0 = { x: js.points[0].x + shift * 0.18, y: js.points[0].y + shift * 0.45 };
      const p1 = { x: js.points[1].x + shift * 0.48, y: js.points[1].y + shift };
      const p2 = { x: js.points[2].x + shift * 0.18, y: js.points[2].y + shift * 0.45 };
      const samples = 10;
      const out = [];
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const u = 1 - t;
        out.push({
          x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
          y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
        });
      }
      return out;
    }
    sampleWind(x, y) {
      let vx = this.leg.ambientWind.x;
      let vy = this.leg.ambientWind.y;
      let inJet = false;
      for (const js of this.leg.jetStreams) {
        if (js.hiddenUntilScouted && this.scoutRevealTimer <= 0) continue;
        const pts = this.getShiftedJetPoints(js);
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const segDx = b.x - a.x;
          const segDy = b.y - a.y;
          const segLenSq = segDx * segDx + segDy * segDy || 1;
          const t = import_phaser.default.Math.Clamp(((x - a.x) * segDx + (y - a.y) * segDy) / segLenSq, 0, 1);
          const projX = a.x + segDx * t;
          const projY = a.y + segDy * t;
          const dist = Math.hypot(x - projX, y - projY);
          if (dist < js.width) {
            const falloff = 1 - dist / js.width;
            const segLen = Math.sqrt(segLenSq);
            vx += segDx / segLen * js.strength * (0.55 + 0.45 * falloff);
            vy += segDy / segLen * js.strength * (0.55 + 0.45 * falloff);
            inJet = true;
          }
        }
      }
      return { vx, vy, inJet };
    }
    getStormPosition(st) {
      const t = 0.5 + 0.5 * Math.sin(this.simTime * st.speed + st.phase);
      return {
        x: import_phaser.default.Math.Linear(st.startX, st.endX, t),
        y: import_phaser.default.Math.Linear(st.startY, st.endY, t)
      };
    }
    updateFlockMembers(dt) {
      const activeCount = Math.min(this.flockSize, this.flockMembers.length);
      const perpX = -Math.sin(this.playerAngle);
      const perpY = Math.cos(this.playerAngle);
      const fwdX = Math.cos(this.playerAngle);
      const fwdY = Math.sin(this.playerAngle);
      for (let i = 0; i < activeCount; i++) {
        const m = this.flockMembers[i];
        let targetX = this.playerX + m.offsetX;
        let targetY = this.playerY + m.offsetY;
        if (this.isSplit) {
          const lateral = m.subGroup === 0 ? -44 : m.subGroup === 2 ? 44 : 0;
          const forward = m.subGroup === 1 ? 26 : -14;
          targetX = this.playerX + perpX * lateral + fwdX * forward + m.offsetX * 0.42;
          targetY = this.playerY + perpY * lateral + fwdY * forward + m.offsetY * 0.42;
        }
        const lerp = Math.min(1, dt * (this.isSplit ? 9.5 : 7));
        m.x = import_phaser.default.Math.Linear(m.x, targetX, lerp);
        m.y = import_phaser.default.Math.Linear(m.y, targetY, lerp);
        m.angle = import_phaser.default.Math.Angle.RotateTo(m.angle, this.playerAngle, dt * 9);
      }
    }
    updateScout(dt) {
      if (!this.scout.active) return;
      this.scout.life += dt;
      this.scout.x += this.scout.vx * dt;
      this.scout.y += this.scout.vy * dt;
      this.scout.pingTimer += dt;
      if (this.scout.pingTimer >= 0.42) {
        this.scout.pingTimer = 0;
        this.scout.rings.push({ x: this.scout.x, y: this.scout.y, radius: 14, alpha: 0.9 });
      }
      for (const r of this.scout.rings) {
        r.radius += 220 * dt;
        r.alpha = Math.max(0, r.alpha - 0.85 * dt);
      }
      this.scout.rings = this.scout.rings.filter((r) => r.alpha > 0.02);
      if (this.scout.life >= this.scout.maxLife) {
        this.scout.active = false;
      }
    }
    updateWindParticles(dt) {
      const w = this.leg.worldWidth;
      const h = this.leg.worldHeight;
      for (const p of this.windParticles) {
        p.life += dt;
        if (p.life >= p.maxLife || p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
          p.x = Math.random() * w;
          p.y = Math.random() * h;
          p.life = 0;
          p.maxLife = 1.6 + Math.random() * 1.6;
        }
        const sample = this.sampleWind(p.x, p.y);
        p.vx = sample.vx * 1.15;
        p.vy = sample.vy * 1.15;
        p.inJet = sample.inJet;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    updateSparkles(dt) {
      for (const s of this.refuelSparkles) {
        s.y += s.vy * dt;
        s.alpha -= 1.2 * dt;
      }
      this.refuelSparkles = this.refuelSparkles.filter((s) => s.alpha > 0.02);
    }
    handleLegComplete() {
      this.screenState = this.legIndex >= this.campaign.legs.length - 1 ? "campaign_complete" : "leg_complete";
      this.pointerDown = false;
      const bonus = Math.round(this.fat * 10 + this.flockSize * 50);
      this.score += bonus;
      this.sfx?.playGoalFanfare();
      this.emitHud();
      this.hooks?.onLegComplete({
        species: this.species,
        legIndex: this.legIndex,
        isFinalLeg: this.legIndex >= this.campaign.legs.length - 1,
        distanceKm: this.leg.distanceKm,
        fatPct: Math.round(this.fat),
        flockSize: this.flockSize,
        score: Math.round(this.score),
        legName: this.leg.name,
        goalName: this.leg.goalName
      });
    }
    handleGameOver(reason) {
      this.screenState = "gameover";
      this.pointerDown = false;
      this.sfx?.playFailTone();
      this.emitHud();
      const totalDist = import_phaser.default.Math.Distance.Between(
        this.leg.start.x,
        this.leg.start.y,
        this.leg.goal.x,
        this.leg.goal.y
      );
      const remDist = import_phaser.default.Math.Distance.Between(
        this.playerX,
        this.playerY,
        this.leg.goal.x,
        this.leg.goal.y
      );
      const progress = import_phaser.default.Math.Clamp(1 - remDist / (totalDist || 1), 0, 1);
      this.hooks?.onGameOver({
        species: this.species,
        legIndex: this.legIndex,
        reason,
        distanceFlownKm: Math.round(this.leg.distanceKm * progress),
        fatPct: Math.round(this.fat),
        flockSize: this.flockSize,
        score: Math.round(this.score)
      });
    }
    renderDynamicWorld() {
      const g = this.dynamicGfx;
      g.clear();
      for (const js of this.leg.jetStreams) {
        if (js.hiddenUntilScouted && this.scoutRevealTimer <= 0) continue;
        const pts = this.getShiftedJetPoints(js);
        const isSecret = Boolean(js.hiddenUntilScouted);
        const baseColor = isSecret ? 16765276 : this.species === "tern" ? 4056063 : 16757324;
        g.lineStyle(js.width * 1.18, baseColor, isSecret ? 0.14 : 0.1);
        this.strokePolyline(g, pts);
        g.lineStyle(js.width * 0.56, baseColor, isSecret ? 0.24 : 0.17);
        this.strokePolyline(g, pts);
        g.lineStyle(2.5, baseColor, 0.55);
        this.strokePolyline(g, pts);
        const totalSegs = pts.length - 1;
        const chevronCount = 6;
        for (let c = 0; c < chevronCount; c++) {
          const u = (c / chevronCount + this.simTime * 0.28) % 1;
          const scaled = u * totalSegs;
          const idx = Math.min(totalSegs - 1, Math.floor(scaled));
          const localT = scaled - idx;
          const a = pts[idx];
          const b = pts[idx + 1];
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          const cx = import_phaser.default.Math.Linear(a.x, b.x, localT);
          const cy = import_phaser.default.Math.Linear(a.y, b.y, localT);
          this.drawChevron(g, cx, cy, ang, 10, baseColor, 0.75);
        }
      }
      for (const p of this.windParticles) {
        const fade = Math.sin(p.life / p.maxLife * Math.PI);
        const col = p.inJet ? this.species === "tern" ? 10287103 : 16769162 : 5674692;
        const alpha = (p.inJet ? 0.78 : 0.34) * fade;
        const tailScale = p.inJet ? 0.14 : 0.22;
        g.lineStyle(p.inJet ? 2.2 : 1.3, col, alpha);
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * tailScale, p.y - p.vy * tailScale);
        g.strokePath();
      }
      for (const st of this.leg.stopovers) {
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 3.1);
        const col = st.kind === "milkweed" ? 16762443 : 4125339;
        g.fillStyle(col, 0.11 + pulse * 0.06);
        g.fillCircle(st.x, st.y, st.radius);
        g.lineStyle(2, col, 0.72);
        g.strokeCircle(st.x, st.y, st.radius);
        g.lineStyle(1.5, col, 0.35 + pulse * 0.25);
        g.strokeCircle(st.x, st.y, st.radius * (0.65 + pulse * 0.22));
        g.fillStyle(col, 0.9);
        if (st.kind === "milkweed") {
          for (let k = 0; k < 5; k++) {
            const a = k / 5 * Math.PI * 2 + this.simTime * 0.35;
            g.fillCircle(st.x + Math.cos(a) * 8, st.y + Math.sin(a) * 8, 4.2);
          }
          g.fillStyle(16774604, 1);
          g.fillCircle(st.x, st.y, 4);
        } else {
          g.strokeCircle(st.x, st.y, 12);
          g.fillCircle(st.x, st.y, 5);
        }
      }
      for (const city of this.leg.cities) {
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 4.2);
        g.fillStyle(12078335, 0.11);
        g.fillCircle(city.x, city.y, city.radius);
        g.fillStyle(16748098, 0.14 + pulse * 0.05);
        g.fillCircle(city.x, city.y, city.radius * 0.68);
        g.lineStyle(1.6, 16740518, 0.55);
        g.strokeCircle(city.x, city.y, city.radius);
        g.lineStyle(1.2, 16765565, 0.48);
        const gridR = city.radius * 0.56;
        for (let off = -gridR; off <= gridR; off += 18) {
          const span = Math.sqrt(Math.max(0, gridR * gridR - off * off));
          g.beginPath();
          g.moveTo(city.x - span, city.y + off);
          g.lineTo(city.x + span, city.y + off);
          g.strokePath();
          g.beginPath();
          g.moveTo(city.x + off, city.y - span);
          g.lineTo(city.x + off, city.y + span);
          g.strokePath();
        }
        if (this.scoutRevealTimer > 0) {
          g.lineStyle(2, 4125339, 0.45);
          g.strokeCircle(city.x, city.y, city.radius + 26);
        }
      }
      for (const st of this.leg.storms) {
        const pos = this.getStormPosition(st);
        g.lineStyle(
          this.scoutRevealTimer > 0 ? 2.4 : 1.2,
          this.scoutRevealTimer > 0 ? 16758861 : 16735354,
          this.scoutRevealTimer > 0 ? 0.65 : 0.22
        );
        g.beginPath();
        g.moveTo(st.startX, st.startY);
        g.lineTo(st.endX, st.endY);
        g.strokePath();
        g.fillStyle(16726116, 0.14);
        g.fillCircle(pos.x, pos.y, st.radius);
        g.fillStyle(10168575, 0.16);
        g.fillCircle(pos.x, pos.y, st.radius * 0.62);
        g.lineStyle(2, 16735354, 0.72);
        g.strokeCircle(pos.x, pos.y, st.radius);
        g.lineStyle(2.4, 16751536, 0.65);
        for (let arm = 0; arm < 3; arm++) {
          const baseA = this.simTime * 2.8 + arm * Math.PI * 2 / 3;
          g.beginPath();
          for (let step = 0; step <= 10; step++) {
            const frac = step / 10;
            const r = 14 + frac * (st.radius * 0.82);
            const a = baseA + frac * 2.1;
            const sx = pos.x + Math.cos(a) * r;
            const sy = pos.y + Math.sin(a) * r;
            if (step === 0) g.moveTo(sx, sy);
            else g.lineTo(sx, sy);
          }
          g.strokePath();
        }
      }
      const gp = this.leg.goal;
      const gPulse = 0.5 + 0.5 * Math.sin(this.simTime * 3.5);
      g.fillStyle(5040383, 0.13 + gPulse * 0.06);
      g.fillCircle(gp.x, gp.y, this.leg.goalRadius);
      g.lineStyle(2.8, 16770180, 0.88);
      g.strokeCircle(gp.x, gp.y, this.leg.goalRadius);
      g.lineStyle(1.8, 5040383, 0.5 + gPulse * 0.35);
      g.strokeCircle(gp.x, gp.y, this.leg.goalRadius * (0.55 + gPulse * 0.32));
      g.fillStyle(16770180, 0.95);
      g.fillCircle(gp.x, gp.y, 8);
      if (this.scout.active || this.scout.rings.length > 0) {
        for (const r of this.scout.rings) {
          g.lineStyle(2.2, 16764764, r.alpha);
          g.strokeCircle(r.x, r.y, r.radius);
        }
        if (this.scout.active) {
          const sang = Math.atan2(this.scout.vy, this.scout.vx);
          g.fillStyle(16770964, 1);
          g.fillCircle(this.scout.x, this.scout.y, 7);
          this.drawChevron(g, this.scout.x, this.scout.y, sang, 14, 16765276, 1);
        }
      }
      this.renderFlockAndCompass();
    }
    renderFlockAndCompass() {
      const fg = this.flockGfx;
      fg.clear();
      if (this.screenState === "title") return;
      for (let i = 1; i < this.trail.length; i++) {
        const a = this.trail[i - 1];
        const b = this.trail[i];
        const frac = i / this.trail.length;
        const col = b.inJet ? 8321023 : this.species === "tern" ? 5040383 : 16754750;
        fg.lineStyle(b.inJet ? 5.5 * frac : 3.2 * frac, col, frac * (b.inJet ? 0.78 : 0.52));
        fg.beginPath();
        fg.moveTo(a.x, a.y);
        fg.lineTo(b.x, b.y);
        fg.strokePath();
      }
      const compassR = this.isSplit ? 68 : 48;
      const goalAng = Math.atan2(this.leg.goal.y - this.playerY, this.leg.goal.x - this.playerX);
      const jitter = this.inCity ? Math.sin(this.simTime * 19) * 0.75 : 0;
      const displayAng = goalAng + jitter;
      const compassCol = this.inCity ? 14248959 : this.inJetstream ? 8321023 : 5040383;
      fg.lineStyle(1.4, compassCol, 0.35);
      fg.strokeCircle(this.playerX, this.playerY, compassR);
      fg.lineStyle(3.2, compassCol, 0.9);
      fg.beginPath();
      fg.arc(this.playerX, this.playerY, compassR, displayAng - 0.32, displayAng + 0.32, false);
      fg.strokePath();
      const pipX = this.playerX + Math.cos(displayAng) * (compassR + 9);
      const pipY = this.playerY + Math.sin(displayAng) * (compassR + 9);
      fg.fillStyle(compassCol, 0.95);
      fg.fillCircle(pipX, pipY, 4);
      const sunRad = import_phaser.default.Math.DegToRad(this.getSunAngleDeg() - 90);
      const sunX = this.playerX + Math.cos(sunRad) * (compassR - 7);
      const sunY = this.playerY + Math.sin(sunRad) * (compassR - 7);
      fg.fillStyle(16764764, 0.85);
      fg.fillCircle(sunX, sunY, 3.2);
      for (const s of this.refuelSparkles) {
        fg.fillStyle(s.color, s.alpha);
        fg.fillCircle(s.x, s.y, 3);
      }
      const activeCount = Math.min(this.flockSize, this.flockMembers.length);
      for (let i = 0; i < activeCount; i++) {
        const m = this.flockMembers[i];
        const flap = Math.sin(this.simTime * (this.species === "monarch" ? 14 : 11) + m.phase);
        const isLeader = i === 0;
        if (this.species === "tern") {
          this.drawTernSprite(fg, m.x, m.y, m.angle, flap, isLeader ? 1.2 : 0.9);
        } else {
          this.drawMonarchSprite(fg, m.x, m.y, m.angle, flap, isLeader ? 1.22 : 0.92);
        }
      }
    }
    drawTernSprite(g, x, y, angle, flap, scale) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const span = (12 + flap * 3.5) * scale;
      const sweep = (-3.5 - flap * 1.4) * scale;
      const pt = (fwd, side) => ({
        x: x + cos * fwd - sin * side,
        y: y + sin * fwd + cos * side
      });
      const pBeak = pt(9.5 * scale, 0);
      const pLeftWing = pt(sweep, span);
      const pLeftMid = pt(-2.2 * scale, 3.2 * scale);
      const pLeftTail = pt(-9.5 * scale, 2.4 * scale);
      const pTailNotch = pt(-6.2 * scale, 0);
      const pRightTail = pt(-9.5 * scale, -2.4 * scale);
      const pRightMid = pt(-2.2 * scale, -3.2 * scale);
      const pRightWing = pt(sweep, -span);
      g.fillStyle(this.inJetstream ? 12516607 : 15924479, 0.96);
      g.beginPath();
      g.moveTo(pBeak.x, pBeak.y);
      g.lineTo(pLeftWing.x, pLeftWing.y);
      g.lineTo(pLeftMid.x, pLeftMid.y);
      g.lineTo(pLeftTail.x, pLeftTail.y);
      g.lineTo(pTailNotch.x, pTailNotch.y);
      g.lineTo(pRightTail.x, pRightTail.y);
      g.lineTo(pRightMid.x, pRightMid.y);
      g.lineTo(pRightWing.x, pRightWing.y);
      g.closePath();
      g.fillPath();
      g.lineStyle(1, 5040383, 0.85);
      g.strokePath();
    }
    drawMonarchSprite(g, x, y, angle, flap, scale) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const span = (7.5 + Math.abs(flap) * 4.2) * scale;
      const pNose = { x: x + cos * 6 * scale, y: y + sin * 6 * scale };
      const pLeftF = { x: x + cos * 2 - sin * span, y: y + sin * 2 + cos * span };
      const pLeftB = { x: x - cos * 5 - sin * (span * 0.72), y: y - sin * 5 + cos * (span * 0.72) };
      const pRightF = { x: x + cos * 2 + sin * span, y: y + sin * 2 - cos * span };
      const pRightB = { x: x - cos * 5 + sin * (span * 0.72), y: y - sin * 5 - cos * (span * 0.72) };
      const pTail = { x: x - cos * 6 * scale, y: y - sin * 6 * scale };
      g.fillStyle(16751398, 0.96);
      g.beginPath();
      g.moveTo(pNose.x, pNose.y);
      g.lineTo(pLeftF.x, pLeftF.y);
      g.lineTo(pLeftB.x, pLeftB.y);
      g.lineTo(pTail.x, pTail.y);
      g.lineTo(pRightB.x, pRightB.y);
      g.lineTo(pRightF.x, pRightF.y);
      g.closePath();
      g.fillPath();
      g.lineStyle(1.1, 16770208, 0.9);
      g.strokePath();
    }
    renderMinimap() {
      const mg = this.minimapGfx;
      mg.clear();
      if (this.screenState !== "playing") return;
      const viewW = this.scale.width;
      const viewH = this.scale.height;
      if (viewH < 430) return;
      const mapW = viewW < 820 ? 128 : 164;
      const mapH = Math.round(mapW * (this.leg.worldHeight / this.leg.worldWidth));
      const ox = 16;
      const oy = viewH - mapH - 16;
      mg.fillStyle(332066, 0.84);
      mg.fillRoundedRect(ox, oy, mapW, mapH, 10);
      mg.lineStyle(1.2, 3902148, 0.55);
      mg.strokeRoundedRect(ox, oy, mapW, mapH, 10);
      const sx = mapW / this.leg.worldWidth;
      const sy = mapH / this.leg.worldHeight;
      for (const st of this.leg.stopovers) {
        mg.fillStyle(st.kind === "milkweed" ? 16762443 : 4125339, 0.9);
        mg.fillCircle(ox + st.x * sx, oy + st.y * sy, 3);
      }
      for (const c of this.leg.cities) {
        mg.fillStyle(12078335, 0.55);
        mg.fillCircle(ox + c.x * sx, oy + c.y * sy, Math.max(3.5, c.radius * sx));
      }
      for (const st of this.leg.storms) {
        const p = this.getStormPosition(st);
        mg.fillStyle(16730734, 0.72);
        mg.fillCircle(ox + p.x * sx, oy + p.y * sy, Math.max(3.5, st.radius * sx));
      }
      mg.fillStyle(16770180, 1);
      mg.fillCircle(ox + this.leg.goal.x * sx, oy + this.leg.goal.y * sy, 4.5);
      mg.fillStyle(this.species === "tern" ? 5040383 : 16755259, 1);
      mg.fillCircle(ox + this.playerX * sx, oy + this.playerY * sy, 4);
    }
    strokePolyline(g, pts) {
      g.beginPath();
      pts.forEach((p, idx) => idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.strokePath();
    }
    drawChevron(g, x, y, angle, size, color, alpha) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const tipX = x + cos * size * 0.6;
      const tipY = y + sin * size * 0.6;
      const leftX = x - cos * size * 0.5 - sin * size * 0.55;
      const leftY = y - sin * size * 0.5 + cos * size * 0.55;
      const rightX = x - cos * size * 0.5 + sin * size * 0.55;
      const rightY = y - sin * size * 0.5 - cos * size * 0.55;
      g.lineStyle(2, color, alpha);
      g.beginPath();
      g.moveTo(leftX, leftY);
      g.lineTo(tipX, tipY);
      g.lineTo(rightX, rightY);
      g.strokePath();
    }
    getSunAngleDeg() {
      return (this.leg.sunBaseAngleDeg + this.simTime * 5.5) % 360;
    }
    getDistanceRemainingKm() {
      const totalWorld = import_phaser.default.Math.Distance.Between(
        this.leg.start.x,
        this.leg.start.y,
        this.leg.goal.x,
        this.leg.goal.y
      );
      const remWorld = import_phaser.default.Math.Distance.Between(
        this.playerX,
        this.playerY,
        this.leg.goal.x,
        this.leg.goal.y
      );
      const ratio = import_phaser.default.Math.Clamp(remWorld / (totalWorld || 1), 0, 1);
      return {
        remainingKm: this.leg.distanceKm * ratio,
        progress01: 1 - ratio
      };
    }
    emitHud() {
      const { remainingKm, progress01 } = this.getDistanceRemainingKm();
      this.hooks?.onHudUpdate({
        species: this.species,
        speciesName: this.campaign.name,
        legBadge: this.leg.badge,
        legName: this.leg.name,
        distanceRemainingKm: remainingKm,
        distanceTotalKm: this.leg.distanceKm,
        progress01,
        fatPct: this.fat,
        flockSize: this.flockSize,
        maxFlockSize: this.maxFlockSize,
        score: this.score,
        season: this.leg.season,
        sunAngleDeg: this.getSunAngleDeg(),
        inJetstream: this.inJetstream,
        inStopover: this.inStopover,
        inCity: this.inCity,
        inStorm: this.inStorm,
        isSplit: this.isSplit,
        splitTimeLeft: this.splitTimeLeft,
        splitCooldown: this.splitCooldown,
        scoutActive: this.scoutRevealTimer > 0,
        scoutCooldown: this.scoutCooldown,
        statusMessage: this.statusMessage,
        statusTone: this.statusTone
      });
    }
    getStateSnapshot() {
      const { remainingKm } = this.getDistanceRemainingKm();
      const mappedScreen = this.screenState === "leg_complete" || this.screenState === "campaign_complete" ? "playing" : this.screenState;
      return {
        screen: mappedScreen,
        species: this.species,
        legIndex: this.legIndex,
        score: Math.round(this.score),
        lives: this.flockSize,
        fat: Math.round(this.fat),
        distanceRemainingKm: Math.round(remainingKm),
        player: {
          x: Math.round(this.playerX),
          y: Math.round(this.playerY),
          vx: Math.round(this.playerVx),
          vy: Math.round(this.playerVy),
          isSplit: this.isSplit,
          inJetstream: this.inJetstream,
          inStopover: this.inStopover
        }
      };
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

  // src/sound.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    lastJetWhooshAt = 0;
    lastRefuelChimeAt = 0;
    lastStormWarnAt = 0;
    lastCityStaticAt = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: "jetstream_wayfarers_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/bgm_migration.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.45, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtx() {
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || this.audio.isMuted()) return null;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {
        });
      }
      return { ctx, out };
    }
    playClick() {
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.exponentialRampToValueAtTime(980, t + 0.055);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.065);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.07);
    }
    playJetstreamWhoosh() {
      const now = performance.now();
      if (now - this.lastJetWhooshAt < 650) return;
      this.lastJetWhooshAt = now;
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      const duration = 0.52;
      const bufLen = Math.floor(ctx.sampleRate * duration);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.7;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.setValueAtTime(2.6, t);
      filter.frequency.setValueAtTime(340, t);
      filter.frequency.exponentialRampToValueAtTime(1450, t + 0.22);
      filter.frequency.exponentialRampToValueAtTime(520, t + duration);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.12);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(t);
      noise.stop(t + duration);
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, t);
      osc.frequency.exponentialRampToValueAtTime(783.99, t + 0.3);
      og.gain.setValueAtTime(1e-3, t);
      og.gain.linearRampToValueAtTime(0.06, t + 0.08);
      og.gain.exponentialRampToValueAtTime(1e-3, t + 0.36);
      osc.connect(og);
      og.connect(out);
      osc.start(t);
      osc.stop(t + 0.38);
    }
    playRefuelChime() {
      const now = performance.now();
      if (now - this.lastRefuelChimeAt < 550) return;
      this.lastRefuelChimeAt = now;
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.12, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.34);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    }
    playScoutPing() {
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      [880, 1318.5].forEach((freq, idx) => {
        const start = t + idx * 0.1;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.06, start + 0.35);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.48);
      });
    }
    playSplitFlutter() {
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      for (let i = 0; i < 4; i++) {
        const start = t + i * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(360 + i * 95, start);
        osc.frequency.exponentialRampToValueAtTime(220 + i * 70, start + 0.05);
        gain.gain.setValueAtTime(0.13, start);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.06);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.065);
      }
    }
    playStormWarning() {
      const now = performance.now();
      if (now - this.lastStormWarnAt < 900) return;
      this.lastStormWarnAt = now;
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(98, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.35);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(240, t);
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.38);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.4);
    }
    playCityStatic() {
      const now = performance.now();
      if (now - this.lastCityStaticAt < 950) return;
      this.lastCityStaticAt = now;
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(290, t);
      osc.frequency.linearRampToValueAtTime(245, t + 0.14);
      osc.frequency.linearRampToValueAtTime(310, t + 0.26);
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.3);
    }
    playGoalFanfare() {
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.095;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.55);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    }
    playFailTone() {
      const r = this.getCtx();
      if (!r) return;
      const { ctx, out } = r;
      const t = ctx.currentTime;
      const notes = [349.23, 311.13, 261.63];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.13;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.36);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.4);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/ui.ts
  var UIController = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = this.req("title-overlay");
      this.hudLayer = this.req("hud-layer");
      this.modalOverlay = this.req("modal-overlay");
      this.modalCard = this.req("modal-card");
      this.bestTernEl = this.req("best-tern");
      this.bestMonarchEl = this.req("best-monarch");
      this.controlsStripEl = this.req("controls-strip");
      this.hudSpeciesEl = this.req("hud-species");
      this.hudGenPillEl = this.req("hud-gen-pill");
      this.hudLegNameEl = this.req("hud-leg-name");
      this.hudDistanceEl = this.req("hud-distance");
      this.hudProgressFillEl = this.req("hud-progress-fill");
      this.hudFatValEl = this.req("hud-fat-val");
      this.hudFatFillEl = this.req("hud-fat-fill");
      this.hudFlockValEl = this.req("hud-flock-val");
      this.hudScoreValEl = this.req("hud-score-val");
      this.hudSeasonEl = this.req("hud-season");
      this.hudSunAngleEl = this.req("hud-sun-angle");
      this.sunNeedleEl = document.getElementById("sun-needle");
      this.statusPillEl = this.req("status-pill");
      this.btnSplit = this.req("btn-split");
      this.subSplitEl = this.req("sub-split");
      this.keySplitEl = this.req("key-split");
      this.btnScout = this.req("btn-scout");
      this.subScoutEl = this.req("sub-scout");
      this.keyScoutEl = this.req("key-scout");
      this.iconSoundOn = this.req("icon-sound-on");
      this.iconSoundOff = this.req("icon-sound-off");
      this.modalKickerEl = this.req("modal-kicker");
      this.modalTitleEl = this.req("modal-title");
      this.modalBodyEl = this.req("modal-body");
      this.modalStat1El = this.req("modal-stat-1");
      this.modalLbl1El = this.req("modal-lbl-1");
      this.modalStat2El = this.req("modal-stat-2");
      this.modalLbl2El = this.req("modal-lbl-2");
      this.modalStat3El = this.req("modal-stat-3");
      this.modalLbl3El = this.req("modal-lbl-3");
      this.btnModalPrimary = this.req("btn-modal-primary");
      this.btnModalSecondary = this.req("btn-modal-secondary");
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.applyPointerCopy();
      this.bindEvents();
    }
    callbacks;
    titleOverlay;
    hudLayer;
    modalOverlay;
    modalCard;
    bestTernEl;
    bestMonarchEl;
    controlsStripEl;
    hudSpeciesEl;
    hudGenPillEl;
    hudLegNameEl;
    hudDistanceEl;
    hudProgressFillEl;
    hudFatValEl;
    hudFatFillEl;
    hudFlockValEl;
    hudScoreValEl;
    hudSeasonEl;
    hudSunAngleEl;
    sunNeedleEl;
    statusPillEl;
    btnSplit;
    subSplitEl;
    keySplitEl;
    btnScout;
    subScoutEl;
    keyScoutEl;
    iconSoundOn;
    iconSoundOff;
    modalKickerEl;
    modalTitleEl;
    modalBodyEl;
    modalStat1El;
    modalLbl1El;
    modalStat2El;
    modalLbl2El;
    modalStat3El;
    modalLbl3El;
    btnModalPrimary;
    btnModalSecondary;
    isCoarsePointer;
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing UI element #${id}`);
      return el;
    }
    applyPointerCopy() {
      if (this.isCoarsePointer) {
        this.controlsStripEl.innerHTML = "<span><strong>Steer:</strong> Touch & Drag anywhere</span><span><strong>Split Flock:</strong> Tap Split button</span><span><strong>Send Scout:</strong> Tap Scout at sanctuaries</span>";
        this.keySplitEl.classList.add("hidden");
        this.keyScoutEl.classList.add("hidden");
      }
    }
    bindEvents() {
      this.req("btn-start-tern").addEventListener("click", () => {
        this.callbacks.onStartCampaign("tern");
      });
      this.req("btn-start-monarch").addEventListener("click", () => {
        this.callbacks.onStartCampaign("monarch");
      });
      this.btnSplit.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onSplitFlock();
      });
      this.btnScout.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onSendScout();
      });
      this.req("btn-mute").addEventListener("click", (e) => {
        e.stopPropagation();
        const muted = this.callbacks.onToggleMute();
        this.setMutedVisual(muted);
      });
      this.req("btn-menu").addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onOpenMenu();
      });
      this.btnModalPrimary.addEventListener("click", () => {
        this.callbacks.onModalPrimary();
      });
      this.btnModalSecondary.addEventListener("click", () => {
        this.callbacks.onModalSecondary();
      });
    }
    setMutedVisual(muted) {
      this.iconSoundOn.classList.toggle("hidden", muted);
      this.iconSoundOff.classList.toggle("hidden", !muted);
    }
    updateSaveBadges(save) {
      this.bestTernEl.textContent = save.completedTern ? `Cleared \xB7 ${save.bestScoreTern.toLocaleString()}` : `Best: ${save.bestScoreTern.toLocaleString()}`;
      this.bestMonarchEl.textContent = save.completedMonarch ? `Cleared \xB7 ${save.bestScoreMonarch.toLocaleString()}` : `Best: ${save.bestScoreMonarch.toLocaleString()}`;
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudLayer.classList.add("hidden");
      this.modalOverlay.classList.add("hidden");
    }
    showHud() {
      this.titleOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.modalOverlay.classList.add("hidden");
    }
    showModal(opts) {
      this.modalCard.classList.toggle("fail", Boolean(opts.isFailure));
      this.modalKickerEl.textContent = opts.kicker;
      this.modalTitleEl.textContent = opts.title;
      this.modalBodyEl.textContent = opts.body;
      const s0 = opts.stats[0] ?? { value: "-", label: "" };
      const s1 = opts.stats[1] ?? { value: "-", label: "" };
      const s2 = opts.stats[2] ?? { value: "-", label: "" };
      this.modalStat1El.textContent = s0.value;
      this.modalLbl1El.textContent = s0.label;
      this.modalStat2El.textContent = s1.value;
      this.modalLbl2El.textContent = s1.label;
      this.modalStat3El.textContent = s2.value;
      this.modalLbl3El.textContent = s2.label;
      this.btnModalPrimary.textContent = opts.primaryLabel;
      this.btnModalSecondary.textContent = opts.secondaryLabel;
      this.modalOverlay.classList.remove("hidden");
    }
    hideModal() {
      this.modalOverlay.classList.add("hidden");
    }
    updateHud(h) {
      this.hudSpeciesEl.textContent = h.speciesName;
      this.hudSpeciesEl.classList.toggle("monarch", h.species === "monarch");
      this.hudGenPillEl.textContent = h.legBadge;
      this.hudLegNameEl.textContent = h.legName;
      this.hudDistanceEl.textContent = `${Math.max(0, Math.round(h.distanceRemainingKm)).toLocaleString()} km`;
      this.hudProgressFillEl.style.width = `${Math.round(Math.max(0, Math.min(1, h.progress01)) * 100)}%`;
      const fat = Math.max(0, Math.min(100, Math.round(h.fatPct)));
      this.hudFatValEl.textContent = `${fat}%`;
      this.hudFatFillEl.style.width = `${fat}%`;
      if (fat > 55) {
        this.hudFatFillEl.style.backgroundColor = "#3ef29b";
      } else if (fat > 26) {
        this.hudFatFillEl.style.backgroundColor = "#ffb84d";
      } else {
        this.hudFatFillEl.style.backgroundColor = "#ff5c7a";
      }
      this.hudFlockValEl.textContent = `${h.flockSize}/${h.maxFlockSize}`;
      this.hudScoreValEl.textContent = Math.round(h.score).toLocaleString();
      this.hudSeasonEl.textContent = h.season;
      const normAngle = (Math.round(h.sunAngleDeg) % 360 + 360) % 360;
      this.hudSunAngleEl.textContent = `SUN ${normAngle}\xB0`;
      if (this.sunNeedleEl) {
        this.sunNeedleEl.setAttribute("transform", `rotate(${normAngle} 20 20)`);
      }
      this.btnSplit.classList.toggle("active", h.isSplit);
      if (h.isSplit) {
        this.btnSplit.disabled = false;
        this.subSplitEl.textContent = `Active \xB7 ${h.splitTimeLeft.toFixed(1)}s left`;
      } else if (h.splitCooldown > 0.05) {
        this.btnSplit.disabled = true;
        this.subSplitEl.textContent = `Regrouping \xB7 ${h.splitCooldown.toFixed(1)}s`;
      } else if (h.fatPct < 10) {
        this.btnSplit.disabled = true;
        this.subSplitEl.textContent = "Need 10% fat reserves";
      } else {
        this.btnSplit.disabled = false;
        this.subSplitEl.textContent = "Dodge hazards \xB7 -8% fat";
      }
      const scoutReady = h.scoutCooldown <= 0.05 || h.inStopover;
      this.btnScout.disabled = !scoutReady && !h.scoutActive;
      this.btnScout.classList.toggle("scout-ready", h.inStopover && !h.scoutActive);
      this.btnScout.classList.toggle("active", h.scoutActive);
      if (h.scoutActive) {
        this.subScoutEl.textContent = "Recon active \xB7 paths lit";
      } else if (h.inStopover) {
        this.subScoutEl.textContent = "Stopover Ready! Send ahead";
      } else if (h.scoutCooldown > 0.05) {
        this.subScoutEl.textContent = `Ready in ${Math.ceil(h.scoutCooldown)}s (or stopover)`;
      } else {
        this.subScoutEl.textContent = "Reveal tailwinds & storms";
      }
      if (h.statusMessage) {
        this.statusPillEl.textContent = h.statusMessage;
        this.statusPillEl.className = `visible ${h.statusTone}`;
      } else {
        this.statusPillEl.className = "";
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "jetstream_wayfarers_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScoreTern: 0,
    bestScoreMonarch: 0,
    completedTern: false,
    completedMonarch: false
  };
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const rawSave = await loadState(SAVE_KEY, DEFAULT_SAVE);
    const saveData = {
      schemaVersion: 1,
      bestScoreTern: Number.isFinite(rawSave?.bestScoreTern) ? Number(rawSave.bestScoreTern) : 0,
      bestScoreMonarch: Number.isFinite(rawSave?.bestScoreMonarch) ? Number(rawSave.bestScoreMonarch) : 0,
      completedTern: Boolean(rawSave?.completedTern),
      completedMonarch: Boolean(rawSave?.completedMonarch)
    };
    const sound = new SoundEngine();
    void sound.preload();
    let modalAction = "menu";
    const scene = new MigrationScene();
    const ui = new UIController({
      onStartCampaign: (species) => {
        ui.showHud();
        scene.startCampaign(species);
      },
      onSplitFlock: () => {
        scene.triggerSplitFlock();
      },
      onSendScout: () => {
        scene.triggerSendScout();
      },
      onToggleMute: () => sound.toggleMute(),
      onOpenMenu: () => {
        sound.playClick();
        scene.returnToTitle();
        ui.updateSaveBadges(saveData);
        ui.showTitle();
      },
      onModalPrimary: () => {
        ui.hideModal();
        if (modalAction === "next") {
          scene.startNextLeg();
        } else if (modalAction === "retry") {
          scene.retryCurrentLeg();
        } else {
          scene.returnToTitle();
          ui.updateSaveBadges(saveData);
          ui.showTitle();
        }
      },
      onModalSecondary: () => {
        sound.playClick();
        ui.hideModal();
        scene.returnToTitle();
        ui.updateSaveBadges(saveData);
        ui.showTitle();
      }
    });
    ui.setMutedVisual(sound.isMuted());
    ui.updateSaveBadges(saveData);
    const persistProgress = async (species, score, completed) => {
      if (species === "tern") {
        saveData.bestScoreTern = Math.max(saveData.bestScoreTern, score);
        if (completed) saveData.completedTern = true;
      } else {
        saveData.bestScoreMonarch = Math.max(saveData.bestScoreMonarch, score);
        if (completed) saveData.completedMonarch = true;
      }
      ui.updateSaveBadges(saveData);
      await saveState(SAVE_KEY, saveData);
    };
    scene.configure(sound, {
      onHudUpdate: (hud) => ui.updateHud(hud),
      onLegComplete: (summary) => {
        void persistProgress(summary.species, summary.score, summary.isFinalLeg);
        if (summary.isFinalLeg) {
          modalAction = "menu";
          ui.showModal({
            kicker: summary.species === "tern" ? "70,000 KM COMPLETE" : "4 GENERATIONS COMPLETE",
            title: "Migration Triumph",
            body: `Your ${summary.species === "tern" ? "Arctic Tern flock" : "Monarch Super Generation"} reached ${summary.goalName} and completed the full seasonal cycle!`,
            stats: [
              { value: `${summary.distanceKm.toLocaleString()} km`, label: "Final Leg" },
              { value: `${summary.fatPct}%`, label: "Fat Left" },
              { value: summary.score.toLocaleString(), label: "Final Score" }
            ],
            primaryLabel: "Campaign Select",
            secondaryLabel: "Replay",
            isFailure: false
          });
        } else {
          modalAction = "next";
          ui.showModal({
            kicker: summary.species === "tern" ? "Leg Complete" : "Generation Complete",
            title: summary.goalName,
            body: `Reached ${summary.goalName} with ${summary.fatPct}% fat reserves and ${summary.flockSize} flock members ready for the next leg.`,
            stats: [
              { value: `${summary.distanceKm.toLocaleString()} km`, label: "Flown" },
              { value: `${summary.fatPct}%`, label: "Fat Left" },
              { value: `${summary.flockSize}`, label: "Flock Size" }
            ],
            primaryLabel: summary.species === "tern" ? "Next Leg" : "Next Generation",
            secondaryLabel: "Campaigns",
            isFailure: false
          });
        }
      },
      onGameOver: (summary) => {
        void persistProgress(summary.species, summary.score, false);
        modalAction = "retry";
        ui.showModal({
          kicker: "Migration Halted",
          title: "Flock Stranded",
          body: summary.reason,
          stats: [
            { value: `${summary.distanceFlownKm.toLocaleString()} km`, label: "Flown" },
            { value: `${summary.fatPct}%`, label: "Fat Left" },
            { value: `${summary.flockSize}`, label: "Flock Size" }
          ],
          primaryLabel: "Retry Leg",
          secondaryLabel: "Campaigns",
          isFailure: true
        });
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#061120",
      antialias: true,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      scene.setPaused(true);
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      scene.setPaused(false);
    });
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startCampaign(species) {
        ui.showHud();
        scene.startCampaign(species);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXduZll0eC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9NaWdyYXRpb25TY2VuZS50cyIsICIuLi9zcmMvY2FtcGFpZ25zLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3NvdW5kLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTWlncmF0aW9uU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NaWdyYXRpb25TY2VuZSc7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4vc291bmQnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhLCBTcGVjaWVzSWQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnamV0c3RyZWFtX3dheWZhcmVyc19zYXZlX3YxJztcbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZVRlcm46IDAsXG4gIGJlc3RTY29yZU1vbmFyY2g6IDAsXG4gIGNvbXBsZXRlZFRlcm46IGZhbHNlLFxuICBjb21wbGV0ZWRNb25hcmNoOiBmYWxzZSxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgcmF3U2F2ZSA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGNvbnN0IHNhdmVEYXRhOiBTYXZlRGF0YSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGJlc3RTY29yZVRlcm46IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlPy5iZXN0U2NvcmVUZXJuKSA/IE51bWJlcihyYXdTYXZlLmJlc3RTY29yZVRlcm4pIDogMCxcbiAgICBiZXN0U2NvcmVNb25hcmNoOiBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZT8uYmVzdFNjb3JlTW9uYXJjaClcbiAgICAgID8gTnVtYmVyKHJhd1NhdmUuYmVzdFNjb3JlTW9uYXJjaClcbiAgICAgIDogMCxcbiAgICBjb21wbGV0ZWRUZXJuOiBCb29sZWFuKHJhd1NhdmU/LmNvbXBsZXRlZFRlcm4pLFxuICAgIGNvbXBsZXRlZE1vbmFyY2g6IEJvb2xlYW4ocmF3U2F2ZT8uY29tcGxldGVkTW9uYXJjaCksXG4gIH07XG5cbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgbGV0IG1vZGFsQWN0aW9uOiAnbmV4dCcgfCAncmV0cnknIHwgJ21lbnUnID0gJ21lbnUnO1xuICBjb25zdCBzY2VuZSA9IG5ldyBNaWdyYXRpb25TY2VuZSgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IFVJQ29udHJvbGxlcih7XG4gICAgb25TdGFydENhbXBhaWduOiAoc3BlY2llczogU3BlY2llc0lkKSA9PiB7XG4gICAgICB1aS5zaG93SHVkKCk7XG4gICAgICBzY2VuZS5zdGFydENhbXBhaWduKHNwZWNpZXMpO1xuICAgIH0sXG4gICAgb25TcGxpdEZsb2NrOiAoKSA9PiB7XG4gICAgICBzY2VuZS50cmlnZ2VyU3BsaXRGbG9jaygpO1xuICAgIH0sXG4gICAgb25TZW5kU2NvdXQ6ICgpID0+IHtcbiAgICAgIHNjZW5lLnRyaWdnZXJTZW5kU2NvdXQoKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gc291bmQudG9nZ2xlTXV0ZSgpLFxuICAgIG9uT3Blbk1lbnU6ICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgc2NlbmUucmV0dXJuVG9UaXRsZSgpO1xuICAgICAgdWkudXBkYXRlU2F2ZUJhZGdlcyhzYXZlRGF0YSk7XG4gICAgICB1aS5zaG93VGl0bGUoKTtcbiAgICB9LFxuICAgIG9uTW9kYWxQcmltYXJ5OiAoKSA9PiB7XG4gICAgICB1aS5oaWRlTW9kYWwoKTtcbiAgICAgIGlmIChtb2RhbEFjdGlvbiA9PT0gJ25leHQnKSB7XG4gICAgICAgIHNjZW5lLnN0YXJ0TmV4dExlZygpO1xuICAgICAgfSBlbHNlIGlmIChtb2RhbEFjdGlvbiA9PT0gJ3JldHJ5Jykge1xuICAgICAgICBzY2VuZS5yZXRyeUN1cnJlbnRMZWcoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNjZW5lLnJldHVyblRvVGl0bGUoKTtcbiAgICAgICAgdWkudXBkYXRlU2F2ZUJhZGdlcyhzYXZlRGF0YSk7XG4gICAgICAgIHVpLnNob3dUaXRsZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25Nb2RhbFNlY29uZGFyeTogKCkgPT4ge1xuICAgICAgc291bmQucGxheUNsaWNrKCk7XG4gICAgICB1aS5oaWRlTW9kYWwoKTtcbiAgICAgIHNjZW5lLnJldHVyblRvVGl0bGUoKTtcbiAgICAgIHVpLnVwZGF0ZVNhdmVCYWRnZXMoc2F2ZURhdGEpO1xuICAgICAgdWkuc2hvd1RpdGxlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2V0TXV0ZWRWaXN1YWwoc291bmQuaXNNdXRlZCgpKTtcbiAgdWkudXBkYXRlU2F2ZUJhZGdlcyhzYXZlRGF0YSk7XG5cbiAgY29uc3QgcGVyc2lzdFByb2dyZXNzID0gYXN5bmMgKHNwZWNpZXM6IFNwZWNpZXNJZCwgc2NvcmU6IG51bWJlciwgY29tcGxldGVkOiBib29sZWFuKSA9PiB7XG4gICAgaWYgKHNwZWNpZXMgPT09ICd0ZXJuJykge1xuICAgICAgc2F2ZURhdGEuYmVzdFNjb3JlVGVybiA9IE1hdGgubWF4KHNhdmVEYXRhLmJlc3RTY29yZVRlcm4sIHNjb3JlKTtcbiAgICAgIGlmIChjb21wbGV0ZWQpIHNhdmVEYXRhLmNvbXBsZXRlZFRlcm4gPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICBzYXZlRGF0YS5iZXN0U2NvcmVNb25hcmNoID0gTWF0aC5tYXgoc2F2ZURhdGEuYmVzdFNjb3JlTW9uYXJjaCwgc2NvcmUpO1xuICAgICAgaWYgKGNvbXBsZXRlZCkgc2F2ZURhdGEuY29tcGxldGVkTW9uYXJjaCA9IHRydWU7XG4gICAgfVxuICAgIHVpLnVwZGF0ZVNhdmVCYWRnZXMoc2F2ZURhdGEpO1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgc2F2ZURhdGEpO1xuICB9O1xuXG4gIHNjZW5lLmNvbmZpZ3VyZShzb3VuZCwge1xuICAgIG9uSHVkVXBkYXRlOiAoaHVkKSA9PiB1aS51cGRhdGVIdWQoaHVkKSxcbiAgICBvbkxlZ0NvbXBsZXRlOiAoc3VtbWFyeSkgPT4ge1xuICAgICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3Moc3VtbWFyeS5zcGVjaWVzLCBzdW1tYXJ5LnNjb3JlLCBzdW1tYXJ5LmlzRmluYWxMZWcpO1xuICAgICAgaWYgKHN1bW1hcnkuaXNGaW5hbExlZykge1xuICAgICAgICBtb2RhbEFjdGlvbiA9ICdtZW51JztcbiAgICAgICAgdWkuc2hvd01vZGFsKHtcbiAgICAgICAgICBraWNrZXI6IHN1bW1hcnkuc3BlY2llcyA9PT0gJ3Rlcm4nID8gJzcwLDAwMCBLTSBDT01QTEVURScgOiAnNCBHRU5FUkFUSU9OUyBDT01QTEVURScsXG4gICAgICAgICAgdGl0bGU6ICdNaWdyYXRpb24gVHJpdW1waCcsXG4gICAgICAgICAgYm9keTogYFlvdXIgJHtzdW1tYXJ5LnNwZWNpZXMgPT09ICd0ZXJuJyA/ICdBcmN0aWMgVGVybiBmbG9jaycgOiAnTW9uYXJjaCBTdXBlciBHZW5lcmF0aW9uJ30gcmVhY2hlZCAke3N1bW1hcnkuZ29hbE5hbWV9IGFuZCBjb21wbGV0ZWQgdGhlIGZ1bGwgc2Vhc29uYWwgY3ljbGUhYCxcbiAgICAgICAgICBzdGF0czogW1xuICAgICAgICAgICAgeyB2YWx1ZTogYCR7c3VtbWFyeS5kaXN0YW5jZUttLnRvTG9jYWxlU3RyaW5nKCl9IGttYCwgbGFiZWw6ICdGaW5hbCBMZWcnIH0sXG4gICAgICAgICAgICB7IHZhbHVlOiBgJHtzdW1tYXJ5LmZhdFBjdH0lYCwgbGFiZWw6ICdGYXQgTGVmdCcgfSxcbiAgICAgICAgICAgIHsgdmFsdWU6IHN1bW1hcnkuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKSwgbGFiZWw6ICdGaW5hbCBTY29yZScgfSxcbiAgICAgICAgICBdLFxuICAgICAgICAgIHByaW1hcnlMYWJlbDogJ0NhbXBhaWduIFNlbGVjdCcsXG4gICAgICAgICAgc2Vjb25kYXJ5TGFiZWw6ICdSZXBsYXknLFxuICAgICAgICAgIGlzRmFpbHVyZTogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbW9kYWxBY3Rpb24gPSAnbmV4dCc7XG4gICAgICAgIHVpLnNob3dNb2RhbCh7XG4gICAgICAgICAga2lja2VyOiBzdW1tYXJ5LnNwZWNpZXMgPT09ICd0ZXJuJyA/ICdMZWcgQ29tcGxldGUnIDogJ0dlbmVyYXRpb24gQ29tcGxldGUnLFxuICAgICAgICAgIHRpdGxlOiBzdW1tYXJ5LmdvYWxOYW1lLFxuICAgICAgICAgIGJvZHk6IGBSZWFjaGVkICR7c3VtbWFyeS5nb2FsTmFtZX0gd2l0aCAke3N1bW1hcnkuZmF0UGN0fSUgZmF0IHJlc2VydmVzIGFuZCAke3N1bW1hcnkuZmxvY2tTaXplfSBmbG9jayBtZW1iZXJzIHJlYWR5IGZvciB0aGUgbmV4dCBsZWcuYCxcbiAgICAgICAgICBzdGF0czogW1xuICAgICAgICAgICAgeyB2YWx1ZTogYCR7c3VtbWFyeS5kaXN0YW5jZUttLnRvTG9jYWxlU3RyaW5nKCl9IGttYCwgbGFiZWw6ICdGbG93bicgfSxcbiAgICAgICAgICAgIHsgdmFsdWU6IGAke3N1bW1hcnkuZmF0UGN0fSVgLCBsYWJlbDogJ0ZhdCBMZWZ0JyB9LFxuICAgICAgICAgICAgeyB2YWx1ZTogYCR7c3VtbWFyeS5mbG9ja1NpemV9YCwgbGFiZWw6ICdGbG9jayBTaXplJyB9LFxuICAgICAgICAgIF0sXG4gICAgICAgICAgcHJpbWFyeUxhYmVsOiBzdW1tYXJ5LnNwZWNpZXMgPT09ICd0ZXJuJyA/ICdOZXh0IExlZycgOiAnTmV4dCBHZW5lcmF0aW9uJyxcbiAgICAgICAgICBzZWNvbmRhcnlMYWJlbDogJ0NhbXBhaWducycsXG4gICAgICAgICAgaXNGYWlsdXJlOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvbkdhbWVPdmVyOiAoc3VtbWFyeSkgPT4ge1xuICAgICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3Moc3VtbWFyeS5zcGVjaWVzLCBzdW1tYXJ5LnNjb3JlLCBmYWxzZSk7XG4gICAgICBtb2RhbEFjdGlvbiA9ICdyZXRyeSc7XG4gICAgICB1aS5zaG93TW9kYWwoe1xuICAgICAgICBraWNrZXI6ICdNaWdyYXRpb24gSGFsdGVkJyxcbiAgICAgICAgdGl0bGU6ICdGbG9jayBTdHJhbmRlZCcsXG4gICAgICAgIGJvZHk6IHN1bW1hcnkucmVhc29uLFxuICAgICAgICBzdGF0czogW1xuICAgICAgICAgIHsgdmFsdWU6IGAke3N1bW1hcnkuZGlzdGFuY2VGbG93bkttLnRvTG9jYWxlU3RyaW5nKCl9IGttYCwgbGFiZWw6ICdGbG93bicgfSxcbiAgICAgICAgICB7IHZhbHVlOiBgJHtzdW1tYXJ5LmZhdFBjdH0lYCwgbGFiZWw6ICdGYXQgTGVmdCcgfSxcbiAgICAgICAgICB7IHZhbHVlOiBgJHtzdW1tYXJ5LmZsb2NrU2l6ZX1gLCBsYWJlbDogJ0Zsb2NrIFNpemUnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHByaW1hcnlMYWJlbDogJ1JldHJ5IExlZycsXG4gICAgICAgIHNlY29uZGFyeUxhYmVsOiAnQ2FtcGFpZ25zJyxcbiAgICAgICAgaXNGYWlsdXJlOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYxMTIwJyxcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgaGVpZ2h0OiAnMTAwJScsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gV2ViR0wgY29udGV4dCBsb3NzIHJlc2lsaWVuY2VcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gIH0pO1xuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydENhbXBhaWduKHNwZWNpZXM6IFNwZWNpZXNJZCkge1xuICAgICAgdWkuc2hvd0h1ZCgpO1xuICAgICAgc2NlbmUuc3RhcnRDYW1wYWlnbihzcGVjaWVzKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIEFUTEFOVElDX0NPTlRJTkVOVFMsXG4gIENBTVBBSUdOUyxcbiAgTk9SVEhfQU1FUklDQV9DT05USU5FTlRTLFxufSBmcm9tICcuLi9jYW1wYWlnbnMnO1xuaW1wb3J0IHR5cGUgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4uL3NvdW5kJztcbmltcG9ydCB0eXBlIHtcbiAgQ2FtcGFpZ25Db25maWcsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBIdWRTbmFwc2hvdCxcbiAgSmV0U3RyZWFtRGVmLFxuICBMZWdDb25maWcsXG4gIFNjcmVlblN0YXRlLFxuICBTcGVjaWVzSWQsXG4gIFZlYzIsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFdpbmRQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgaW5KZXQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBGbG9ja01lbWJlciB7XG4gIG9mZnNldFg6IG51bWJlcjtcbiAgb2Zmc2V0WTogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3ViR3JvdXA6IG51bWJlcjsgLy8gMCwgMSwgMiBmb3Igc3BsaXQtZmxvY2sgZm9ybWF0aW9uXG59XG5cbmludGVyZmFjZSBTY291dEVudGl0eSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBwaW5nVGltZXI6IG51bWJlcjtcbiAgcmluZ3M6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHJhZGl1czogbnVtYmVyOyBhbHBoYTogbnVtYmVyIH0+O1xufVxuXG5pbnRlcmZhY2UgV29ybGRMYWJlbCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBraW5kOiAnc3RvcG92ZXInIHwgJ2NpdHknIHwgJ2dvYWwnO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE1pZ3JhdGlvblNjZW5lSG9va3Mge1xuICBvbkh1ZFVwZGF0ZTogKGh1ZDogSHVkU25hcHNob3QpID0+IHZvaWQ7XG4gIG9uTGVnQ29tcGxldGU6IChzdW1tYXJ5OiB7XG4gICAgc3BlY2llczogU3BlY2llc0lkO1xuICAgIGxlZ0luZGV4OiBudW1iZXI7XG4gICAgaXNGaW5hbExlZzogYm9vbGVhbjtcbiAgICBkaXN0YW5jZUttOiBudW1iZXI7XG4gICAgZmF0UGN0OiBudW1iZXI7XG4gICAgZmxvY2tTaXplOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBsZWdOYW1lOiBzdHJpbmc7XG4gICAgZ29hbE5hbWU6IHN0cmluZztcbiAgfSkgPT4gdm9pZDtcbiAgb25HYW1lT3ZlcjogKHN1bW1hcnk6IHtcbiAgICBzcGVjaWVzOiBTcGVjaWVzSWQ7XG4gICAgbGVnSW5kZXg6IG51bWJlcjtcbiAgICByZWFzb246IHN0cmluZztcbiAgICBkaXN0YW5jZUZsb3duS206IG51bWJlcjtcbiAgICBmYXRQY3Q6IG51bWJlcjtcbiAgICBmbG9ja1NpemU6IG51bWJlcjtcbiAgICBzY29yZTogbnVtYmVyO1xuICB9KSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTWlncmF0aW9uU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNmeCE6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIGhvb2tzITogTWlncmF0aW9uU2NlbmVIb29rcztcblxuICBwcml2YXRlIHNjcmVlblN0YXRlOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc3BlY2llczogU3BlY2llc0lkID0gJ3Rlcm4nO1xuICBwcml2YXRlIGxlZ0luZGV4ID0gMDtcbiAgcHJpdmF0ZSBjYW1wYWlnbjogQ2FtcGFpZ25Db25maWcgPSBDQU1QQUlHTlMudGVybjtcbiAgcHJpdmF0ZSBsZWc6IExlZ0NvbmZpZyA9IENBTVBBSUdOUy50ZXJuLmxlZ3NbMF07XG5cbiAgLy8gU2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBmYXQgPSAxMDA7XG4gIHByaXZhdGUgZmxvY2tTaXplID0gMTY7XG4gIHByaXZhdGUgbWF4RmxvY2tTaXplID0gMTY7XG5cbiAgcHJpdmF0ZSBwbGF5ZXJYID0gMzQwO1xuICBwcml2YXRlIHBsYXllclkgPSAyNDA7XG4gIHByaXZhdGUgcGxheWVyVnggPSAwO1xuICBwcml2YXRlIHBsYXllclZ5ID0gMDtcbiAgcHJpdmF0ZSBwbGF5ZXJBbmdsZSA9IDA7XG5cbiAgcHJpdmF0ZSBpc1NwbGl0ID0gZmFsc2U7XG4gIHByaXZhdGUgc3BsaXRUaW1lTGVmdCA9IDA7XG4gIHByaXZhdGUgc3BsaXRDb29sZG93biA9IDA7XG5cbiAgcHJpdmF0ZSBzY291dFJldmVhbFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzY291dENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBzY291dDogU2NvdXRFbnRpdHkgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICB4OiAwLFxuICAgIHk6IDAsXG4gICAgdng6IDAsXG4gICAgdnk6IDAsXG4gICAgbGlmZTogMCxcbiAgICBtYXhMaWZlOiA0LjUsXG4gICAgcGluZ1RpbWVyOiAwLFxuICAgIHJpbmdzOiBbXSxcbiAgfTtcblxuICBwcml2YXRlIGluSmV0c3RyZWFtID0gZmFsc2U7XG4gIHByaXZhdGUgaW5TdG9wb3ZlciA9IGZhbHNlO1xuICBwcml2YXRlIGluQ2l0eSA9IGZhbHNlO1xuICBwcml2YXRlIGluU3Rvcm0gPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdG9ybURhbWFnZUNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBzdGF0dXNUaW1lciA9IDA7XG4gIHByaXZhdGUgc3RhdHVzTWVzc2FnZSA9ICcnO1xuICBwcml2YXRlIHN0YXR1c1RvbmU6IEh1ZFNuYXBzaG90WydzdGF0dXNUb25lJ10gPSAnbmV1dHJhbCc7XG5cbiAgcHJpdmF0ZSB0cmFpbDogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgaW5KZXQ6IGJvb2xlYW47IHNwbGl0OiBib29sZWFuIH0+ID0gW107XG4gIHByaXZhdGUgdHJhaWxTYW1wbGVUaW1lciA9IDA7XG4gIHByaXZhdGUgd2luZFBhcnRpY2xlczogV2luZFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9ja01lbWJlcnM6IEZsb2NrTWVtYmVyW10gPSBbXTtcbiAgcHJpdmF0ZSByZWZ1ZWxTcGFya2xlczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdnk6IG51bWJlcjsgYWxwaGE6IG51bWJlcjsgY29sb3I6IG51bWJlciB9PiA9IFtdO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXM/OiB7XG4gICAgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBBOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTUEFDRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHBvaW50ZXJEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgcG9pbnRlclNjcmVlblggPSAwO1xuICBwcml2YXRlIHBvaW50ZXJTY3JlZW5ZID0gMDtcblxuICAvLyBHcmFwaGljcyBsYXllcnNcbiAgcHJpdmF0ZSBtYXBCZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkeW5hbWljR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZsb2NrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1pbmltYXBHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd29ybGRMYWJlbHM6IFdvcmxkTGFiZWxbXSA9IFtdO1xuXG4gIHByaXZhdGUgaHVkRW1pdEFjY3VtID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWlncmF0aW9uU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZShzb3VuZDogU291bmRFbmdpbmUsIGhvb2tzOiBNaWdyYXRpb25TY2VuZUhvb2tzKTogdm9pZCB7XG4gICAgdGhpcy5zZnggPSBzb3VuZDtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwNjExMjAnKTtcblxuICAgIC8vIENyZWF0ZSBsYXllcmVkIHZlY3RvciBncmFwaGljc1xuICAgIHRoaXMubWFwQmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZHluYW1pY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuZmxvY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLm1pbmltYXBHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUwKS5zZXRTY3JvbGxGYWN0b3IoMCk7XG5cbiAgICAvLyBLZXlib2FyZCBiaW5kaW5nc1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBTUEFDRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgICAgfTtcbiAgICAgIHRoaXMua2V5cy5TUEFDRS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykgdGhpcy50cmlnZ2VyU3BsaXRGbG9jaygpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMuRS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykgdGhpcy50cmlnZ2VyU2VuZFNjb3V0KCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyIC8gdG91Y2ggc3RlZXJpbmdcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zZng/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duID0gdHJ1ZTtcbiAgICAgIHRoaXMucG9pbnRlclNjcmVlblggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLnBvaW50ZXJTY3JlZW5ZID0gcG9pbnRlci55O1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJTY3JlZW5YID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyU2NyZWVuWSA9IHBvaW50ZXIueTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGNhbWVyYSBsYXlvdXRcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlSZXNwb25zaXZlWm9vbShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5hcHBseVJlc3BvbnNpdmVab29tKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgdGhpcy5jbGVhcldvcmxkTGFiZWxzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBCb290IGludG8gbGl2ZSBhbmltYXRlZCB0aXRsZSBiYWNrZHJvcFxuICAgIHRoaXMubG9hZExlZygndGVybicsIDAsIGZhbHNlKTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlSZXNwb25zaXZlWm9vbSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcz8ubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIC8vIFNsaWdodGx5IHdpZGVyIHZpZXcgb24gc21hbGxlciBzY3JlZW5zIHNvIGhhemFyZHMgYW5kIGpldCBzdHJlYW1zIHN0YXkgcmVhZGFibGVcbiAgICBjb25zdCBiYXNlWm9vbSA9IE1hdGgubWluKHcgLyAxMjgwLCBoIC8gNzIwKTtcbiAgICBjb25zdCBjbGFtcGVkID0gUGhhc2VyLk1hdGguQ2xhbXAoYmFzZVpvb20gKiAxLjA0LCAwLjU4LCAxLjE1KTtcbiAgICBjYW0uc2V0Wm9vbShjbGFtcGVkKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydENhbXBhaWduKHNwZWNpZXM6IFNwZWNpZXNJZCk6IHZvaWQge1xuICAgIHRoaXMuc2Z4Py51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2Z4Py5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxvYWRMZWcoc3BlY2llcywgMCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0TGVnKCk6IHZvaWQge1xuICAgIHRoaXMuc2Z4Py5wbGF5Q2xpY2soKTtcbiAgICBjb25zdCBuZXh0SWR4ID0gdGhpcy5sZWdJbmRleCArIDE7XG4gICAgaWYgKG5leHRJZHggPCB0aGlzLmNhbXBhaWduLmxlZ3MubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRMZWcodGhpcy5zcGVjaWVzLCBuZXh0SWR4LCB0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZXR1cm5Ub1RpdGxlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJldHJ5Q3VycmVudExlZygpOiB2b2lkIHtcbiAgICB0aGlzLnNmeD8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5sb2FkTGVnKHRoaXMuc3BlY2llcywgdGhpcy5sZWdJbmRleCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgcmV0dXJuVG9UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhcldvcmxkTGFiZWxzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwcml2YXRlIGxvYWRMZWcoc3BlY2llczogU3BlY2llc0lkLCBsZWdJZHg6IG51bWJlciwgcGxheUltbWVkaWF0ZWx5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zcGVjaWVzID0gc3BlY2llcztcbiAgICB0aGlzLmNhbXBhaWduID0gQ0FNUEFJR05TW3NwZWNpZXNdO1xuICAgIHRoaXMubGVnSW5kZXggPSBQaGFzZXIuTWF0aC5DbGFtcChsZWdJZHgsIDAsIHRoaXMuY2FtcGFpZ24ubGVncy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLmxlZyA9IHRoaXMuY2FtcGFpZ24ubGVnc1t0aGlzLmxlZ0luZGV4XTtcblxuICAgIHRoaXMucGxheWVyWCA9IHRoaXMubGVnLnN0YXJ0Lng7XG4gICAgdGhpcy5wbGF5ZXJZID0gdGhpcy5sZWcuc3RhcnQueTtcbiAgICBjb25zdCBkeCA9IHRoaXMubGVnLmdvYWwueCAtIHRoaXMubGVnLnN0YXJ0Lng7XG4gICAgY29uc3QgZHkgPSB0aGlzLmxlZy5nb2FsLnkgLSB0aGlzLmxlZy5zdGFydC55O1xuICAgIHRoaXMucGxheWVyQW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgdGhpcy5wbGF5ZXJWeCA9IE1hdGguY29zKHRoaXMucGxheWVyQW5nbGUpICogdGhpcy5jYW1wYWlnbi5iYXNlU3BlZWQgKiAwLjU7XG4gICAgdGhpcy5wbGF5ZXJWeSA9IE1hdGguc2luKHRoaXMucGxheWVyQW5nbGUpICogdGhpcy5jYW1wYWlnbi5iYXNlU3BlZWQgKiAwLjU7XG5cbiAgICB0aGlzLmZhdCA9IDEwMDtcbiAgICB0aGlzLm1heEZsb2NrU2l6ZSA9IHRoaXMuY2FtcGFpZ24uaW5pdGlhbEZsb2NrU2l6ZTtcbiAgICB0aGlzLmZsb2NrU2l6ZSA9IHRoaXMubWF4RmxvY2tTaXplO1xuICAgIHRoaXMuaXNTcGxpdCA9IGZhbHNlO1xuICAgIHRoaXMuc3BsaXRUaW1lTGVmdCA9IDA7XG4gICAgdGhpcy5zcGxpdENvb2xkb3duID0gMDtcbiAgICB0aGlzLnNjb3V0UmV2ZWFsVGltZXIgPSAwO1xuICAgIHRoaXMuc2NvdXRDb29sZG93biA9IDA7XG4gICAgdGhpcy5zY291dC5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3V0LnJpbmdzID0gW107XG4gICAgdGhpcy5pbkpldHN0cmVhbSA9IGZhbHNlO1xuICAgIHRoaXMuaW5TdG9wb3ZlciA9IGZhbHNlO1xuICAgIHRoaXMuaW5DaXR5ID0gZmFsc2U7XG4gICAgdGhpcy5pblN0b3JtID0gZmFsc2U7XG4gICAgdGhpcy5zdG9ybURhbWFnZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLnRyYWlsID0gW3sgeDogdGhpcy5wbGF5ZXJYLCB5OiB0aGlzLnBsYXllclksIGluSmV0OiBmYWxzZSwgc3BsaXQ6IGZhbHNlIH1dO1xuICAgIHRoaXMucmVmdWVsU3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG5cbiAgICB0aGlzLmluaXRGbG9ja01lbWJlcnMoKTtcbiAgICB0aGlzLmluaXRXaW5kUGFydGljbGVzKCk7XG4gICAgdGhpcy5kcmF3U3RhdGljTWFwQmFja2Ryb3AoKTtcbiAgICBpZiAocGxheUltbWVkaWF0ZWx5KSB7XG4gICAgICB0aGlzLnJlYnVpbGRXb3JsZExhYmVscygpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNsZWFyV29ybGRMYWJlbHMoKTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgdGhpcy5sZWcud29ybGRXaWR0aCwgdGhpcy5sZWcud29ybGRIZWlnaHQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKTtcblxuICAgIGlmIChwbGF5SW1tZWRpYXRlbHkpIHtcbiAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgICB0aGlzLnNldFN0YXR1cyh0aGlzLmxlZy5icmllZmluZywgJ25ldXRyYWwnLCA0LjUpO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0RmxvY2tNZW1iZXJzKCk6IHZvaWQge1xuICAgIHRoaXMuZmxvY2tNZW1iZXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm1heEZsb2NrU2l6ZTsgaSsrKSB7XG4gICAgICBjb25zdCByaW5nID0gaSA9PT0gMCA/IDAgOiAxICsgTWF0aC5mbG9vcigoaSAtIDEpIC8gNSk7XG4gICAgICBjb25zdCBhbmcgPSAoaSAqIDIuMzk5OTYpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgIGNvbnN0IGRpc3QgPSByaW5nICogMTMgKyAoaSAlIDMpICogNDtcbiAgICAgIHRoaXMuZmxvY2tNZW1iZXJzLnB1c2goe1xuICAgICAgICBvZmZzZXRYOiBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgb2Zmc2V0WTogTWF0aC5zaW4oYW5nKSAqIGRpc3QsXG4gICAgICAgIHg6IHRoaXMucGxheWVyWCArIE1hdGguY29zKGFuZykgKiBkaXN0LFxuICAgICAgICB5OiB0aGlzLnBsYXllclkgKyBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgYW5nbGU6IHRoaXMucGxheWVyQW5nbGUsXG4gICAgICAgIHBoYXNlOiBpICogMC43MixcbiAgICAgICAgc3ViR3JvdXA6IGkgJSAzLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0V2luZFBhcnRpY2xlcygpOiB2b2lkIHtcbiAgICB0aGlzLndpbmRQYXJ0aWNsZXMgPSBbXTtcbiAgICBjb25zdCBjb3VudCA9IDI0MDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMud2luZFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMubGVnLndvcmxkV2lkdGgsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiB0aGlzLmxlZy53b3JsZEhlaWdodCxcbiAgICAgICAgdng6IDAsXG4gICAgICAgIHZ5OiAwLFxuICAgICAgICBsaWZlOiBNYXRoLnJhbmRvbSgpICogMi42LFxuICAgICAgICBtYXhMaWZlOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMS42LFxuICAgICAgICBpbkpldDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyV29ybGRMYWJlbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy53b3JsZExhYmVscykge1xuICAgICAgbGJsLnRleHQuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLndvcmxkTGFiZWxzID0gW107XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRXb3JsZExhYmVscygpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyV29ybGRMYWJlbHMoKTtcbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZDlmOGVlJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNSwgMTgsIDM0LCAwLjc4KScsXG4gICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLmxlZy5zdG9wb3ZlcnMpIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChzdC54LCBzdC55ICsgc3QucmFkaXVzICsgMTQsIGAke3N0LmtpbmQgPT09ICdtaWxrd2VlZCcgPyAnXHUyNzNGJyA6ICdcdTI1QzgnfSAke3N0Lm5hbWV9YCwgbGFiZWxTdHlsZSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgICB0aGlzLndvcmxkTGFiZWxzLnB1c2goeyB0ZXh0OiB0LCBraW5kOiAnc3RvcG92ZXInIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgY2l0eSBvZiB0aGlzLmxlZy5jaXRpZXMpIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjaXR5LngsIGNpdHkueSArIGNpdHkucmFkaXVzICsgMTAsIGBcdTI2QTEgJHtjaXR5Lm5hbWV9YCwge1xuICAgICAgICAgIC4uLmxhYmVsU3R5bGUsXG4gICAgICAgICAgY29sb3I6ICcjZmZkMGUwJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDM0LCAxMCwgMjYsIDAuNzgpJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgICB0aGlzLndvcmxkTGFiZWxzLnB1c2goeyB0ZXh0OiB0LCBraW5kOiAnY2l0eScgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgZ29hbExibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0aGlzLmxlZy5nb2FsLngsIHRoaXMubGVnLmdvYWwueSAtIHRoaXMubGVnLmdvYWxSYWRpdXMgLSAxOCwgYFx1MjYwNSAke3RoaXMubGVnLmdvYWxOYW1lfWAsIHtcbiAgICAgICAgLi4ubGFiZWxTdHlsZSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlODllJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMCwgMjgsIDQ4LCAwLjg4KScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMud29ybGRMYWJlbHMucHVzaCh7IHRleHQ6IGdvYWxMYmwsIGtpbmQ6ICdnb2FsJyB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXRpY01hcEJhY2tkcm9wKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLm1hcEJnR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLmxlZy53b3JsZFdpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmxlZy53b3JsZEhlaWdodDtcblxuICAgIC8vIERlZXAgYmF0aHltZXRyaWMgb2NlYW4gYmFzZVxuICAgIGcuZmlsbFN0eWxlKDB4MDYxMTIwLCAxKTtcbiAgICBnLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGxhdC9sb24gYmF0aHltZXRyeSBiYW5kc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gKGggLyA2KSAqIGk7XG4gICAgICBnLmZpbGxTdHlsZShpICUgMiA9PT0gMCA/IDB4MDgxNjI5IDogMHgwNzEzMjMsIDAuNTUpO1xuICAgICAgZy5maWxsUmVjdCgwLCB5LCB3LCBoIC8gNik7XG4gICAgfVxuXG4gICAgLy8gR3JhdGljdWxlIGdyaWQgKGxhdGl0dWRlICYgbG9uZ2l0dWRlIGxpbmVzKVxuICAgIGcubGluZVN0eWxlKDEsIDB4MTYzMjRmLCAwLjQ1KTtcbiAgICBjb25zdCBzdGVwWCA9IDE2MDtcbiAgICBjb25zdCBzdGVwWSA9IDE2MDtcbiAgICBmb3IgKGxldCB4ID0gc3RlcFg7IHggPCB3OyB4ICs9IHN0ZXBYKSB7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeCwgMCk7XG4gICAgICBnLmxpbmVUbyh4LCBoKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gc3RlcFk7IHkgPCBoOyB5ICs9IHN0ZXBZKSB7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oMCwgeSk7XG4gICAgICBnLmxpbmVUbyh3LCB5KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBBcmN0aWMvRXF1YXRvci9Ucm9waWMgYWNjZW50IGxpbmVzXG4gICAgZy5saW5lU3R5bGUoMS41LCAweDI2NTk4MCwgMC40Mik7XG4gICAgWzAuMTgsIDAuNSwgMC44Ml0uZm9yRWFjaCgocmF0aW8pID0+IHtcbiAgICAgIGNvbnN0IHkgPSBoICogcmF0aW87XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHc7IHggKz0gMjgpIHtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGcubGluZVRvKE1hdGgubWluKHggKyAxNCwgdyksIHkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFN0eWxpemVkIHZlY3RvciBjb250aW5lbnRzXG4gICAgY29uc3QgY29udGluZW50cyA9XG4gICAgICB0aGlzLnNwZWNpZXMgPT09ICd0ZXJuJyA/IEFUTEFOVElDX0NPTlRJTkVOVFMgOiBOT1JUSF9BTUVSSUNBX0NPTlRJTkVOVFM7XG4gICAgZm9yIChjb25zdCBwb2x5IG9mIGNvbnRpbmVudHMpIHtcbiAgICAgIGNvbnN0IHB0cyA9IHBvbHkucG9pbnRzLm1hcCgocCkgPT4gKHsgeDogcC54ICogdywgeTogcC55ICogaCB9KSk7XG4gICAgICAvLyBPdXRlciBjb2FzdGFsIGdsb3dcbiAgICAgIGcubGluZVN0eWxlKDYsIDB4MWQ0YzczLCAwLjI1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBwdHMuZm9yRWFjaCgocCwgaWR4KSA9PiAoaWR4ID09PSAwID8gZy5tb3ZlVG8ocC54LCBwLnkpIDogZy5saW5lVG8ocC54LCBwLnkpKSk7XG4gICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIExhbmRtYXNzIGZpbGxcbiAgICAgIGNvbnN0IGlzV2F0ZXJGZWF0dXJlID0gcG9seS5uYW1lID09PSAnR3JlYXQgTGFrZXMnO1xuICAgICAgZy5maWxsU3R5bGUoaXNXYXRlckZlYXR1cmUgPyAweDA4MjIzZCA6IDB4MGUyMzNiLCAwLjk0KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBwdHMuZm9yRWFjaCgocCwgaWR4KSA9PiAoaWR4ID09PSAwID8gZy5tb3ZlVG8ocC54LCBwLnkpIDogZy5saW5lVG8ocC54LCBwLnkpKSk7XG4gICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgZy5maWxsUGF0aCgpO1xuXG4gICAgICAvLyBDcmlzcCBzaG9yZWxpbmUgdmVjdG9yIHN0cm9rZVxuICAgICAgZy5saW5lU3R5bGUoMS44LCBpc1dhdGVyRmVhdHVyZSA/IDB4M2I4NmJhIDogMHgyZDY4OTYsIDAuNzgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIHB0cy5mb3JFYWNoKChwLCBpZHgpID0+IChpZHggPT09IDAgPyBnLm1vdmVUbyhwLngsIHAueSkgOiBnLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBMdW1pbm91cyBwbGFubmVkIG1pZ3JhdG9yeSBmbGlnaHQgYXJjIChkYXNoZWQgY3VydmUgdGhyb3VnaCBzdGFydCAtPiBzdG9wb3ZlcnMgLT4gZ29hbClcbiAgICBjb25zdCByb3V0ZVB0czogVmVjMltdID0gW1xuICAgICAgdGhpcy5sZWcuc3RhcnQsXG4gICAgICAuLi50aGlzLmxlZy5zdG9wb3ZlcnMubWFwKChzKSA9PiAoeyB4OiBzLngsIHk6IHMueSB9KSksXG4gICAgICB0aGlzLmxlZy5nb2FsLFxuICAgIF07XG4gICAgY29uc3QgYXJjQ29sb3IgPSB0aGlzLnNwZWNpZXMgPT09ICd0ZXJuJyA/IDB4NGNlOGZmIDogMHhmZmI4NGQ7XG4gICAgZy5saW5lU3R5bGUoMiwgYXJjQ29sb3IsIDAuMjgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcm91dGVQdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gcm91dGVQdHNbaV07XG4gICAgICBjb25zdCBiID0gcm91dGVQdHNbaSArIDFdO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oYS54LCBhLnksIGIueCwgYi55KTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoOCwgTWF0aC5mbG9vcihkaXN0IC8gMjYpKTtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc3RlcHM7IHMgKz0gMikge1xuICAgICAgICBjb25zdCB0MCA9IHMgLyBzdGVwcztcbiAgICAgICAgY29uc3QgdDEgPSBNYXRoLm1pbigxLCAocyArIDEpIC8gc3RlcHMpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhQaGFzZXIuTWF0aC5MaW5lYXIoYS54LCBiLngsIHQwKSwgUGhhc2VyLk1hdGguTGluZWFyKGEueSwgYi55LCB0MCkpO1xuICAgICAgICBnLmxpbmVUbyhQaGFzZXIuTWF0aC5MaW5lYXIoYS54LCBiLngsIHQxKSwgUGhhc2VyLk1hdGguTGluZWFyKGEueSwgYi55LCB0MSkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNwbGl0RmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmlzU3BsaXQpIHtcbiAgICAgIC8vIEFsbG93IGVhcmx5IHJlZ3JvdXBcbiAgICAgIHRoaXMuaXNTcGxpdCA9IGZhbHNlO1xuICAgICAgdGhpcy5zcGxpdENvb2xkb3duID0gMS42O1xuICAgICAgdGhpcy5zZng/LnBsYXlTcGxpdEZsdXR0ZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3BsaXRDb29sZG93biA+IDAgfHwgdGhpcy5mYXQgPCAxMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5mYXQgPSBNYXRoLm1heCgxLCB0aGlzLmZhdCAtIDgpO1xuICAgIHRoaXMuaXNTcGxpdCA9IHRydWU7XG4gICAgdGhpcy5zcGxpdFRpbWVMZWZ0ID0gMy41O1xuICAgIHRoaXMuc2Z4Py5wbGF5U3BsaXRGbHV0dGVyKCk7XG4gICAgdGhpcy5zZXRTdGF0dXMoJ1NQTElUIEZMT0NLIFx1MjAxNCBBR0lMRSBIQVpBUkQgRE9ER0UnLCAnYm9vc3QnLCAyLjQpO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTUpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTZW5kU2NvdXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNjb3V0LmFjdGl2ZSkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5pblN0b3BvdmVyICYmIHRoaXMuc2NvdXRDb29sZG93biA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IGR4ID0gdGhpcy5sZWcuZ29hbC54IC0gdGhpcy5wbGF5ZXJYO1xuICAgIGNvbnN0IGR5ID0gdGhpcy5sZWcuZ29hbC55IC0gdGhpcy5wbGF5ZXJZO1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuXG4gICAgdGhpcy5zY291dCA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIHg6IHRoaXMucGxheWVyWCxcbiAgICAgIHk6IHRoaXMucGxheWVyWSxcbiAgICAgIHZ4OiAoZHggLyBsZW4pICogNTIwLFxuICAgICAgdnk6IChkeSAvIGxlbikgKiA1MjAsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMy44LFxuICAgICAgcGluZ1RpbWVyOiAwLFxuICAgICAgcmluZ3M6IFt7IHg6IHRoaXMucGxheWVyWCwgeTogdGhpcy5wbGF5ZXJZLCByYWRpdXM6IDE0LCBhbHBoYTogMC45NSB9XSxcbiAgICB9O1xuICAgIHRoaXMuc2NvdXRSZXZlYWxUaW1lciA9IDE4O1xuICAgIHRoaXMuc2NvdXRDb29sZG93biA9IHRoaXMuaW5TdG9wb3ZlciA/IDYgOiAxNjtcbiAgICB0aGlzLnNjb3JlICs9IDEyMDtcbiAgICB0aGlzLnNmeD8ucGxheVNjb3V0UGluZygpO1xuICAgIHRoaXMuc2V0U3RhdHVzKCdBRFZBTkNFIFNDT1VUIERJU1BBVENIRUQgXHUyMDE0IEhJRERFTiBXSU5EUyAmIFNUT1JNUyBSRVZFQUxFRCcsICdzY291dCcsIDMuNCk7XG4gIH1cblxuICBwcml2YXRlIHNldFN0YXR1cyhtc2c6IHN0cmluZywgdG9uZTogSHVkU25hcHNob3RbJ3N0YXR1c1RvbmUnXSwgZHVyYXRpb25TZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IG1zZztcbiAgICB0aGlzLnN0YXR1c1RvbmUgPSB0b25lO1xuICAgIHRoaXMuc3RhdHVzVGltZXIgPSBkdXJhdGlvblNlYztcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBsaXZpbmcgdGl0bGUtc2NyZWVuIGNhbWVyYSBzd2VlcCBvdmVyIHRoZSBhY3RpdmUgQXRsYW50aWMgd2luZCBtYXBcbiAgICAgIHRoaXMudXBkYXRlV2luZFBhcnRpY2xlcyhkdCk7XG4gICAgICBjb25zdCBjeCA9XG4gICAgICAgIHRoaXMubGVnLndvcmxkV2lkdGggKiAwLjQ4ICsgTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMC4xNikgKiAzMjA7XG4gICAgICBjb25zdCBjeSA9XG4gICAgICAgIHRoaXMubGVnLndvcmxkSGVpZ2h0ICogMC40OCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuMTMpICogMTkwO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24oY3gsIGN5KTtcbiAgICAgIHRoaXMucmVuZGVyRHluYW1pY1dvcmxkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51cGRhdGVXaW5kUGFydGljbGVzKGR0KTtcbiAgICAgIHRoaXMucmVuZGVyRHluYW1pY1dvcmxkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ29vbGRvd25zICYgdGltZXJzXG4gICAgaWYgKHRoaXMuc3BsaXRDb29sZG93biA+IDApIHRoaXMuc3BsaXRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc3BsaXRDb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5zY291dENvb2xkb3duID4gMCkgdGhpcy5zY291dENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zY291dENvb2xkb3duIC0gZHQpO1xuICAgIGlmICh0aGlzLnNjb3V0UmV2ZWFsVGltZXIgPiAwKSB0aGlzLnNjb3V0UmV2ZWFsVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3V0UmV2ZWFsVGltZXIgLSBkdCk7XG4gICAgaWYgKHRoaXMuc3Rvcm1EYW1hZ2VDb29sZG93biA+IDApIHRoaXMuc3Rvcm1EYW1hZ2VDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc3Rvcm1EYW1hZ2VDb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5zdGF0dXNUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc3RhdHVzVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXR1c1RpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuc3RhdHVzVGltZXIgPT09IDApIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICcnO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmlzU3BsaXQpIHtcbiAgICAgIHRoaXMuc3BsaXRUaW1lTGVmdCAtPSBkdDtcbiAgICAgIHRoaXMuZmF0ID0gTWF0aC5tYXgoMCwgdGhpcy5mYXQgLSAxLjE1ICogZHQpO1xuICAgICAgaWYgKHRoaXMuc3BsaXRUaW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuaXNTcGxpdCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNwbGl0Q29vbGRvd24gPSAyLjA7XG4gICAgICAgIHRoaXMuc2Z4Py5wbGF5U3BsaXRGbHV0dGVyKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVhZCBzdGVlcmluZyBpbnB1dCAoV0FTRC9BcnJvd3MgKyBQb2ludGVyL1RvdWNoICsgR2FtZXBhZClcbiAgICBjb25zdCBzdGVlciA9IHRoaXMucmVhZFN0ZWVyaW5nSW5wdXQoKTtcblxuICAgIC8vIEV2YWx1YXRlIHdpbmQgZmllbGQgKGFtYmllbnQgKyBzaGlmdGluZyBqZXQgc3RyZWFtcylcbiAgICBjb25zdCB3aW5kSW5mbyA9IHRoaXMuc2FtcGxlV2luZCh0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSk7XG4gICAgY29uc3Qgd2FzSW5KZXQgPSB0aGlzLmluSmV0c3RyZWFtO1xuICAgIHRoaXMuaW5KZXRzdHJlYW0gPSB3aW5kSW5mby5pbkpldDtcbiAgICBpZiAodGhpcy5pbkpldHN0cmVhbSAmJiAhd2FzSW5KZXQpIHtcbiAgICAgIHRoaXMuc2Z4Py5wbGF5SmV0c3RyZWFtV2hvb3NoKCk7XG4gICAgICB0aGlzLnNldFN0YXR1cygnSkVUIFNUUkVBTSBMT0NLIFx1MjAxNCBTUEVFRCBCT09TVCAmIEZBVCBTQVZFRCcsICdib29zdCcsIDIuMCk7XG4gICAgfVxuXG4gICAgLy8gRXZhbHVhdGUgc3RvcG92ZXJzIChyZWZ1ZWwgKyBzY291dCByZWZyZXNoKVxuICAgIGxldCBhY3RpdmVTdG9wb3ZlciA9IGZhbHNlO1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5sZWcuc3RvcG92ZXJzKSB7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgc3QueCwgc3QueSk7XG4gICAgICBpZiAoZGlzdCA8PSBzdC5yYWRpdXMgKyAxNCkge1xuICAgICAgICBhY3RpdmVTdG9wb3ZlciA9IHRydWU7XG4gICAgICAgIGNvbnN0IHByZXZGYXQgPSB0aGlzLmZhdDtcbiAgICAgICAgdGhpcy5mYXQgPSBNYXRoLm1pbigxMDAsIHRoaXMuZmF0ICsgMzYgKiBkdCk7XG4gICAgICAgIHRoaXMuc2NvdXRDb29sZG93biA9IE1hdGgubWluKHRoaXMuc2NvdXRDb29sZG93biwgMCk7XG4gICAgICAgIGlmIChwcmV2RmF0IDwgOTggJiYgTWF0aC5yYW5kb20oKSA8IDAuMzUpIHtcbiAgICAgICAgICB0aGlzLnJlZnVlbFNwYXJrbGVzLnB1c2goe1xuICAgICAgICAgICAgeDogdGhpcy5wbGF5ZXJYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDQsXG4gICAgICAgICAgICB5OiB0aGlzLnBsYXllclkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NCxcbiAgICAgICAgICAgIHZ5OiAtMzIgLSBNYXRoLnJhbmRvbSgpICogMjYsXG4gICAgICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgICAgIGNvbG9yOiBzdC5raW5kID09PSAnbWlsa3dlZWQnID8gMHhmZmQyNjkgOiAweDNlZjI5YixcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoIXRoaXMuaW5TdG9wb3Zlcikge1xuICAgICAgICAgIHRoaXMuc2Z4Py5wbGF5UmVmdWVsQ2hpbWUoKTtcbiAgICAgICAgICB0aGlzLnNldFN0YXR1cyhcbiAgICAgICAgICAgIGBSRUZVRUxJTkcgQVQgJHtzdC5uYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAxNCBQUkVTUyBFIFRPIFNFTkQgU0NPVVRgLFxuICAgICAgICAgICAgJ3JlZnVlbCcsXG4gICAgICAgICAgICAyLjZcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmluU3RvcG92ZXIgPSBhY3RpdmVTdG9wb3ZlcjtcblxuICAgIC8vIEV2YWx1YXRlIGxpZ2h0LXBvbGx1dGVkIGNpdGllcyAoY29tcGFzcyBkaXNvcmllbnRhdGlvbiArIGZhdCBkcmFpbilcbiAgICBsZXQgY2l0eVB1bGxYID0gMDtcbiAgICBsZXQgY2l0eVB1bGxZID0gMDtcbiAgICBsZXQgYWN0aXZlQ2l0eSA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgY2l0eSBvZiB0aGlzLmxlZy5jaXRpZXMpIHtcbiAgICAgIGNvbnN0IGR4ID0gY2l0eS54IC0gdGhpcy5wbGF5ZXJYO1xuICAgICAgY29uc3QgZHkgPSBjaXR5LnkgLSB0aGlzLnBsYXllclk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgZWZmUmFkaXVzID0gdGhpcy5pc1NwbGl0ID8gY2l0eS5yYWRpdXMgKiAwLjcyIDogY2l0eS5yYWRpdXM7XG4gICAgICBpZiAoZGlzdCA8IGVmZlJhZGl1cykge1xuICAgICAgICBhY3RpdmVDaXR5ID0gdHJ1ZTtcbiAgICAgICAgY29uc3QgZmFjdG9yID0gKDEgLSBkaXN0IC8gZWZmUmFkaXVzKSAqIGNpdHkuaW50ZW5zaXR5O1xuICAgICAgICBjb25zdCByZXNpc3QgPSB0aGlzLmlzU3BsaXQgPyAwLjM1IDogMS4wO1xuICAgICAgICAvLyBTd2lybGluZyBkaXNvcmllbnRhdGlvbiBwdWxsIHRvd2FyZCBicmlnaHQgdXJiYW4gbGlnaHRzXG4gICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoZHksIGR4KSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUuMikgKiAwLjk7XG4gICAgICAgIGNpdHlQdWxsWCArPSBNYXRoLmNvcyhhbmcpICogMTE1ICogZmFjdG9yICogcmVzaXN0O1xuICAgICAgICBjaXR5UHVsbFkgKz0gTWF0aC5zaW4oYW5nKSAqIDExNSAqIGZhY3RvciAqIHJlc2lzdDtcbiAgICAgICAgdGhpcy5mYXQgPSBNYXRoLm1heCgwLCB0aGlzLmZhdCAtIDQuNCAqIGZhY3RvciAqIHJlc2lzdCAqIGR0KTtcbiAgICAgICAgaWYgKCF0aGlzLmluQ2l0eSkge1xuICAgICAgICAgIHRoaXMuc2Z4Py5wbGF5Q2l0eVN0YXRpYygpO1xuICAgICAgICAgIHRoaXMuc2V0U3RhdHVzKCdDSVRZIFNLWUdMT1cgXHUyMDE0IENPTVBBU1MgRElTT1JJRU5URUQhIFNQTElUIEZMT0NLJywgJ3dhcm4nLCAyLjIpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuaW5DaXR5ID0gYWN0aXZlQ2l0eTtcblxuICAgIC8vIEV2YWx1YXRlIG1vdmluZyBzZXZlcmUgc3Rvcm1zXG4gICAgbGV0IHN0b3JtUHVzaFggPSAwO1xuICAgIGxldCBzdG9ybVB1c2hZID0gMDtcbiAgICBsZXQgYWN0aXZlU3Rvcm0gPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMubGVnLnN0b3Jtcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRTdG9ybVBvc2l0aW9uKHN0KTtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5wbGF5ZXJYIC0gcG9zLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucGxheWVyWSAtIHBvcy55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGNvbnN0IGVmZlJhZGl1cyA9IHRoaXMuaXNTcGxpdCA/IHN0LnJhZGl1cyAqIDAuNyA6IHN0LnJhZGl1cztcbiAgICAgIGlmIChkaXN0IDwgZWZmUmFkaXVzKSB7XG4gICAgICAgIGFjdGl2ZVN0b3JtID0gdHJ1ZTtcbiAgICAgICAgY29uc3QgZmFjdG9yID0gMSAtIGRpc3QgLyBlZmZSYWRpdXM7XG4gICAgICAgIGNvbnN0IHJlc2lzdCA9IHRoaXMuaXNTcGxpdCA/IDAuMzYgOiAxLjA7XG4gICAgICAgIGNvbnN0IG54ID0gZHggLyAoZGlzdCB8fCAxKTtcbiAgICAgICAgY29uc3QgbnkgPSBkeSAvIChkaXN0IHx8IDEpO1xuICAgICAgICAvLyBUYW5nZW50aWFsIHN3aXJsICsgb3V0d2FyZCBndXN0XG4gICAgICAgIHN0b3JtUHVzaFggKz0gKG54ICogMTkwIC0gbnkgKiAxNTApICogZmFjdG9yICogcmVzaXN0O1xuICAgICAgICBzdG9ybVB1c2hZICs9IChueSAqIDE5MCArIG54ICogMTUwKSAqIGZhY3RvciAqIHJlc2lzdDtcbiAgICAgICAgdGhpcy5mYXQgPSBNYXRoLm1heCgwLCB0aGlzLmZhdCAtIDUuMiAqIGZhY3RvciAqIHJlc2lzdCAqIGR0KTtcblxuICAgICAgICBpZiAoIXRoaXMuaW5TdG9ybSkge1xuICAgICAgICAgIHRoaXMuc2Z4Py5wbGF5U3Rvcm1XYXJuaW5nKCk7XG4gICAgICAgICAgdGhpcy5zZXRTdGF0dXMoJ1NFVkVSRSBTVE9STSBGUk9OVCBcdTIwMTQgU1BMSVQgRkxPQ0sgVE8gV0VBVkUgQ0xFQVInLCAnd2FybicsIDIuNCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGbG9jayBhdHRyaXRpb24gaWYgZGVlcCBpbiBzdG9ybSBjb3JlIHdpdGhvdXQgc3BsaXR0aW5nXG4gICAgICAgIGlmICghdGhpcy5pc1NwbGl0ICYmIGRpc3QgPCBzdC5yYWRpdXMgKiAwLjYyICYmIHRoaXMuc3Rvcm1EYW1hZ2VDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5mbG9ja1NpemUgPSBNYXRoLm1heCgwLCB0aGlzLmZsb2NrU2l6ZSAtIDEpO1xuICAgICAgICAgIHRoaXMuc3Rvcm1EYW1hZ2VDb29sZG93biA9IDEuMTU7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwNik7XG4gICAgICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgyNSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5pblN0b3JtID0gYWN0aXZlU3Rvcm07XG5cbiAgICAvLyBTZWFzb25hbCBzb2xhci9qZXRzdHJlYW0gYm9udXMgd2F2ZSAocGVyaW9kaWMgYWxpZ25tZW50KVxuICAgIGNvbnN0IHNvbGFyV2F2ZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuNDUpO1xuICAgIGNvbnN0IHNvbGFyQm9udXMgPSBzb2xhcldhdmUgPiAwLjcyID8gMS4xIDogMS4wO1xuXG4gICAgLy8gU3RlZXJpbmcgdmVsb2NpdHkgY2FsY3VsYXRpb25cbiAgICBjb25zdCBzcGVlZE11bHQgPSAodGhpcy5pc1NwbGl0ID8gMS4xNCA6IDEuMCkgKiAodGhpcy5pbkpldHN0cmVhbSA/IDEuNTUgOiAxLjApICogc29sYXJCb251cztcbiAgICBjb25zdCB0YXJnZXRTcGVlZCA9IHRoaXMuY2FtcGFpZ24uYmFzZVNwZWVkICogc3BlZWRNdWx0O1xuXG4gICAgaWYgKHN0ZWVyLmFjdGl2ZSkge1xuICAgICAgY29uc3QgZGVzaXJlZEFuZ2xlID0gTWF0aC5hdGFuMihzdGVlci55LCBzdGVlci54KTtcbiAgICAgIGNvbnN0IHR1cm5SYXRlID0gdGhpcy5jYW1wYWlnbi50dXJuUmF0ZSAqICh0aGlzLmlzU3BsaXQgPyAxLjM1IDogMS4wKTtcbiAgICAgIHRoaXMucGxheWVyQW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5Sb3RhdGVUbyh0aGlzLnBsYXllckFuZ2xlLCBkZXNpcmVkQW5nbGUsIHR1cm5SYXRlICogZHQpO1xuICAgIH1cblxuICAgIGNvbnN0IHRocnVzdFggPSBNYXRoLmNvcyh0aGlzLnBsYXllckFuZ2xlKSAqIHRhcmdldFNwZWVkO1xuICAgIGNvbnN0IHRocnVzdFkgPSBNYXRoLnNpbih0aGlzLnBsYXllckFuZ2xlKSAqIHRhcmdldFNwZWVkO1xuXG4gICAgLy8gQ29tYmluZSB0aHJ1c3QgKyB3aW5kIGRyaWZ0ICsgaGF6YXJkIGZvcmNlcyBzbW9vdGhseVxuICAgIGNvbnN0IGRlc2lyZWRWeCA9IHRocnVzdFggKyB3aW5kSW5mby52eCArIGNpdHlQdWxsWCArIHN0b3JtUHVzaFg7XG4gICAgY29uc3QgZGVzaXJlZFZ5ID0gdGhydXN0WSArIHdpbmRJbmZvLnZ5ICsgY2l0eVB1bGxZICsgc3Rvcm1QdXNoWTtcbiAgICBjb25zdCBibGVuZCA9IE1hdGgubWluKDEsIGR0ICogNi41KTtcbiAgICB0aGlzLnBsYXllclZ4ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucGxheWVyVngsIGRlc2lyZWRWeCwgYmxlbmQpO1xuICAgIHRoaXMucGxheWVyVnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5wbGF5ZXJWeSwgZGVzaXJlZFZ5LCBibGVuZCk7XG5cbiAgICBjb25zdCBwcmV2WCA9IHRoaXMucGxheWVyWDtcbiAgICBjb25zdCBwcmV2WSA9IHRoaXMucGxheWVyWTtcbiAgICB0aGlzLnBsYXllclggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllclggKyB0aGlzLnBsYXllclZ4ICogZHQsIDM2LCB0aGlzLmxlZy53b3JsZFdpZHRoIC0gMzYpO1xuICAgIHRoaXMucGxheWVyWSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyWSArIHRoaXMucGxheWVyVnkgKiBkdCwgMzYsIHRoaXMubGVnLndvcmxkSGVpZ2h0IC0gMzYpO1xuXG4gICAgLy8gRmF0IGJ1cm4gKGdyZWF0bHkgcmVkdWNlZCBpbiBqZXQgc3RyZWFtcywgaGFsdGVkIGluIHN0b3BvdmVycylcbiAgICBpZiAoIXRoaXMuaW5TdG9wb3Zlcikge1xuICAgICAgY29uc3QgamV0RGlzY291bnQgPSB0aGlzLmluSmV0c3RyZWFtID8gMC4zNSA6IDEuMDtcbiAgICAgIHRoaXMuZmF0ID0gTWF0aC5tYXgoMCwgdGhpcy5mYXQgLSB0aGlzLmNhbXBhaWduLmZhdERyYWluUGVyU2VjICogamV0RGlzY291bnQgKiBkdCk7XG4gICAgfVxuXG4gICAgLy8gU2NvcmUgaW5jcmVtZW50cyBmb3IgZm9yd2FyZCBwcm9ncmVzcyArIGpldHN0cmVhbSByaWRpbmdcbiAgICBjb25zdCBwcmV2RGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHJldlgsIHByZXZZLCB0aGlzLmxlZy5nb2FsLngsIHRoaXMubGVnLmdvYWwueSk7XG4gICAgY29uc3QgY3VyckRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZLCB0aGlzLmxlZy5nb2FsLngsIHRoaXMubGVnLmdvYWwueSk7XG4gICAgY29uc3QgZ2FpbmVkUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCBwcmV2RGlzdCAtIGN1cnJEaXN0KTtcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZFByb2dyZXNzICogKHRoaXMuaW5KZXRzdHJlYW0gPyAwLjQ1IDogMC4yNSk7XG5cbiAgICAvLyBVcGRhdGUgZmxvY2sgYm9pZCBtZW1iZXJzXG4gICAgdGhpcy51cGRhdGVGbG9ja01lbWJlcnMoZHQpO1xuXG4gICAgLy8gVXBkYXRlIHRyYWlsIHJpYmJvblxuICAgIHRoaXMudHJhaWxTYW1wbGVUaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy50cmFpbFNhbXBsZVRpbWVyID49IDAuMDYpIHtcbiAgICAgIHRoaXMudHJhaWxTYW1wbGVUaW1lciA9IDA7XG4gICAgICB0aGlzLnRyYWlsLnB1c2goe1xuICAgICAgICB4OiB0aGlzLnBsYXllclgsXG4gICAgICAgIHk6IHRoaXMucGxheWVyWSxcbiAgICAgICAgaW5KZXQ6IHRoaXMuaW5KZXRzdHJlYW0sXG4gICAgICAgIHNwbGl0OiB0aGlzLmlzU3BsaXQsXG4gICAgICB9KTtcbiAgICAgIGlmICh0aGlzLnRyYWlsLmxlbmd0aCA+IDk1KSB0aGlzLnRyYWlsLnNoaWZ0KCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFkdmFuY2Ugc2NvdXRcbiAgICB0aGlzLnVwZGF0ZVNjb3V0KGR0KTtcblxuICAgIC8vIFVwZGF0ZSB3aW5kIHBhcnRpY2xlcyAmIHJlZnVlbCBzcGFya2xlc1xuICAgIHRoaXMudXBkYXRlV2luZFBhcnRpY2xlcyhkdCk7XG4gICAgdGhpcy51cGRhdGVTcGFya2xlcyhkdCk7XG5cbiAgICAvLyBTbW9vdGggY2FtZXJhIGZvbGxvdyB3aXRoIHNsaWdodCBsb29rLWFoZWFkXG4gICAgY29uc3QgbG9va1ggPSB0aGlzLnBsYXllclggKyB0aGlzLnBsYXllclZ4ICogMC4yMjtcbiAgICBjb25zdCBsb29rWSA9IHRoaXMucGxheWVyWSArIHRoaXMucGxheWVyVnkgKiAwLjIyO1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNhbS5zY3JvbGxYID0gUGhhc2VyLk1hdGguTGluZWFyKGNhbS5zY3JvbGxYLCBsb29rWCAtIGNhbS53aWR0aCAqIDAuNSwgTWF0aC5taW4oMSwgZHQgKiA1LjIpKTtcbiAgICBjYW0uc2Nyb2xsWSA9IFBoYXNlci5NYXRoLkxpbmVhcihjYW0uc2Nyb2xsWSwgbG9va1kgLSBjYW0uaGVpZ2h0ICogMC41LCBNYXRoLm1pbigxLCBkdCAqIDUuMikpO1xuXG4gICAgLy8gQ2hlY2sgV2luIC8gTG9zcyBjb25kaXRpb25zXG4gICAgaWYgKGN1cnJEaXN0IDw9IHRoaXMubGVnLmdvYWxSYWRpdXMgKyAxNikge1xuICAgICAgdGhpcy5oYW5kbGVMZWdDb21wbGV0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5mYXQgPD0gMCB8fCB0aGlzLmZsb2NrU2l6ZSA8PSAwKSB7XG4gICAgICB0aGlzLmhhbmRsZUdhbWVPdmVyKFxuICAgICAgICB0aGlzLmZhdCA8PSAwXG4gICAgICAgICAgPyAnWW91ciBmbG9jayBleGhhdXN0ZWQgaXRzIGZhdCByZXNlcnZlcyBiZWZvcmUgcmVhY2hpbmcgdGhlIHNhbmN0dWFyeS4nXG4gICAgICAgICAgOiAnU2V2ZXJlIHN0b3JtcyBzY2F0dGVyZWQgdGhlIGVudGlyZSBmbG9jayBiZWZvcmUgcmVhY2hpbmcgc2FmZXR5LidcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIGxpdmUgZnJhbWVcbiAgICB0aGlzLnJlbmRlckR5bmFtaWNXb3JsZCgpO1xuICAgIHRoaXMucmVuZGVyTWluaW1hcCgpO1xuXG4gICAgLy8gVGhyb3R0bGUgSFVEIERPTSB1cGRhdGVzIHRvIH4xNUh6IGZvciBjcmlzcCBzbW9vdGggcGVyZm9ybWFuY2VcbiAgICB0aGlzLmh1ZEVtaXRBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRFbWl0QWNjdW0gPj0gMC4wNjUpIHtcbiAgICAgIHRoaXMuaHVkRW1pdEFjY3VtID0gMDtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVhZFN0ZWVyaW5nSW5wdXQoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYWN0aXZlOiBib29sZWFuIH0ge1xuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duIHx8IHRoaXMua2V5cz8uQS5pc0Rvd24pIGl4IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cz8uRC5pc0Rvd24pIGl4ICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5cz8uVy5pc0Rvd24pIGl5IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlzPy5TLmlzRG93bikgaXkgKz0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmIChwYWRzKSB7XG4gICAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgICBjb25zdCBheSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KGF4LCBheSkgPiAwLjIyKSB7XG4gICAgICAgICAgaXggKz0gYXg7XG4gICAgICAgICAgaXkgKz0gYXk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkICYmICF0aGlzLmlzU3BsaXQgJiYgdGhpcy5zcGxpdENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJTcGxpdEZsb2NrKCk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzJdPy5wcmVzc2VkICYmICF0aGlzLnNjb3V0LmFjdGl2ZSAmJiAodGhpcy5pblN0b3BvdmVyIHx8IHRoaXMuc2NvdXRDb29sZG93biA8PSAwKSkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlclNlbmRTY291dCgpO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChNYXRoLmh5cG90KGl4LCBpeSkgPiAwLjEpIHtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoaXgsIGl5KTtcbiAgICAgIHJldHVybiB7IHg6IGl4IC8gbGVuLCB5OiBpeSAvIGxlbiwgYWN0aXZlOiB0cnVlIH07XG4gICAgfVxuXG4gICAgLy8gUG9pbnRlciAvIFRvdWNoIGhvbGQgc3RlZXJpbmcgdG93YXJkIHdvcmxkIHBvaW50XG4gICAgaWYgKHRoaXMucG9pbnRlckRvd24pIHtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHRoaXMucG9pbnRlclNjcmVlblgsIHRoaXMucG9pbnRlclNjcmVlblkpO1xuICAgICAgY29uc3QgZHggPSB3b3JsZFB0LnggLSB0aGlzLnBsYXllclg7XG4gICAgICBjb25zdCBkeSA9IHdvcmxkUHQueSAtIHRoaXMucGxheWVyWTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA+IDE0KSB7XG4gICAgICAgIHJldHVybiB7IHg6IGR4IC8gZGlzdCwgeTogZHkgLyBkaXN0LCBhY3RpdmU6IHRydWUgfTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4geyB4OiAwLCB5OiAwLCBhY3RpdmU6IGZhbHNlIH07XG4gIH1cblxuICBwcml2YXRlIGdldFNoaWZ0ZWRKZXRQb2ludHMoanM6IEpldFN0cmVhbURlZik6IFZlYzJbXSB7XG4gICAgY29uc3Qgc2hpZnQgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiBqcy5vc2NpbGxhdGlvbkZyZXEgKyBqcy5waGFzZU9mZnNldCkgKiBqcy5vc2NpbGxhdGlvbkFtcDtcbiAgICBjb25zdCBwMCA9IHsgeDoganMucG9pbnRzWzBdLnggKyBzaGlmdCAqIDAuMTgsIHk6IGpzLnBvaW50c1swXS55ICsgc2hpZnQgKiAwLjQ1IH07XG4gICAgY29uc3QgcDEgPSB7IHg6IGpzLnBvaW50c1sxXS54ICsgc2hpZnQgKiAwLjQ4LCB5OiBqcy5wb2ludHNbMV0ueSArIHNoaWZ0IH07XG4gICAgY29uc3QgcDIgPSB7IHg6IGpzLnBvaW50c1syXS54ICsgc2hpZnQgKiAwLjE4LCB5OiBqcy5wb2ludHNbMl0ueSArIHNoaWZ0ICogMC40NSB9O1xuICAgIGNvbnN0IHNhbXBsZXMgPSAxMDtcbiAgICBjb25zdCBvdXQ6IFZlYzJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZXM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzYW1wbGVzO1xuICAgICAgY29uc3QgdSA9IDEgLSB0O1xuICAgICAgb3V0LnB1c2goe1xuICAgICAgICB4OiB1ICogdSAqIHAwLnggKyAyICogdSAqIHQgKiBwMS54ICsgdCAqIHQgKiBwMi54LFxuICAgICAgICB5OiB1ICogdSAqIHAwLnkgKyAyICogdSAqIHQgKiBwMS55ICsgdCAqIHQgKiBwMi55LFxuICAgICAgfSk7XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwcml2YXRlIHNhbXBsZVdpbmQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXI7IGluSmV0OiBib29sZWFuIH0ge1xuICAgIGxldCB2eCA9IHRoaXMubGVnLmFtYmllbnRXaW5kLng7XG4gICAgbGV0IHZ5ID0gdGhpcy5sZWcuYW1iaWVudFdpbmQueTtcbiAgICBsZXQgaW5KZXQgPSBmYWxzZTtcblxuICAgIGZvciAoY29uc3QganMgb2YgdGhpcy5sZWcuamV0U3RyZWFtcykge1xuICAgICAgaWYgKGpzLmhpZGRlblVudGlsU2NvdXRlZCAmJiB0aGlzLnNjb3V0UmV2ZWFsVGltZXIgPD0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBwdHMgPSB0aGlzLmdldFNoaWZ0ZWRKZXRQb2ludHMoanMpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSBwdHNbaV07XG4gICAgICAgIGNvbnN0IGIgPSBwdHNbaSArIDFdO1xuICAgICAgICBjb25zdCBzZWdEeCA9IGIueCAtIGEueDtcbiAgICAgICAgY29uc3Qgc2VnRHkgPSBiLnkgLSBhLnk7XG4gICAgICAgIGNvbnN0IHNlZ0xlblNxID0gc2VnRHggKiBzZWdEeCArIHNlZ0R5ICogc2VnRHkgfHwgMTtcbiAgICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKCgoeCAtIGEueCkgKiBzZWdEeCArICh5IC0gYS55KSAqIHNlZ0R5KSAvIHNlZ0xlblNxLCAwLCAxKTtcbiAgICAgICAgY29uc3QgcHJvalggPSBhLnggKyBzZWdEeCAqIHQ7XG4gICAgICAgIGNvbnN0IHByb2pZID0gYS55ICsgc2VnRHkgKiB0O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4IC0gcHJvalgsIHkgLSBwcm9qWSk7XG4gICAgICAgIGlmIChkaXN0IDwganMud2lkdGgpIHtcbiAgICAgICAgICBjb25zdCBmYWxsb2ZmID0gMSAtIGRpc3QgLyBqcy53aWR0aDtcbiAgICAgICAgICBjb25zdCBzZWdMZW4gPSBNYXRoLnNxcnQoc2VnTGVuU3EpO1xuICAgICAgICAgIHZ4ICs9IChzZWdEeCAvIHNlZ0xlbikgKiBqcy5zdHJlbmd0aCAqICgwLjU1ICsgMC40NSAqIGZhbGxvZmYpO1xuICAgICAgICAgIHZ5ICs9IChzZWdEeSAvIHNlZ0xlbikgKiBqcy5zdHJlbmd0aCAqICgwLjU1ICsgMC40NSAqIGZhbGxvZmYpO1xuICAgICAgICAgIGluSmV0ID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB7IHZ4LCB2eSwgaW5KZXQgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3Rvcm1Qb3NpdGlvbihzdDogTGVnQ29uZmlnWydzdG9ybXMnXVtudW1iZXJdKTogVmVjMiB7XG4gICAgY29uc3QgdCA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIHN0LnNwZWVkICsgc3QucGhhc2UpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBQaGFzZXIuTWF0aC5MaW5lYXIoc3Quc3RhcnRYLCBzdC5lbmRYLCB0KSxcbiAgICAgIHk6IFBoYXNlci5NYXRoLkxpbmVhcihzdC5zdGFydFksIHN0LmVuZFksIHQpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsb2NrTWVtYmVycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlQ291bnQgPSBNYXRoLm1pbih0aGlzLmZsb2NrU2l6ZSwgdGhpcy5mbG9ja01lbWJlcnMubGVuZ3RoKTtcbiAgICBjb25zdCBwZXJwWCA9IC1NYXRoLnNpbih0aGlzLnBsYXllckFuZ2xlKTtcbiAgICBjb25zdCBwZXJwWSA9IE1hdGguY29zKHRoaXMucGxheWVyQW5nbGUpO1xuICAgIGNvbnN0IGZ3ZFggPSBNYXRoLmNvcyh0aGlzLnBsYXllckFuZ2xlKTtcbiAgICBjb25zdCBmd2RZID0gTWF0aC5zaW4odGhpcy5wbGF5ZXJBbmdsZSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFjdGl2ZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmZsb2NrTWVtYmVyc1tpXTtcbiAgICAgIGxldCB0YXJnZXRYID0gdGhpcy5wbGF5ZXJYICsgbS5vZmZzZXRYO1xuICAgICAgbGV0IHRhcmdldFkgPSB0aGlzLnBsYXllclkgKyBtLm9mZnNldFk7XG5cbiAgICAgIGlmICh0aGlzLmlzU3BsaXQpIHtcbiAgICAgICAgLy8gMyBkaXN0aW5jdCBhZ2lsZSBzdWItZmxvY2tzIChsZWZ0LCBjZW50ZXIgdmFuZ3VhcmQsIHJpZ2h0KVxuICAgICAgICBjb25zdCBsYXRlcmFsID0gbS5zdWJHcm91cCA9PT0gMCA/IC00NCA6IG0uc3ViR3JvdXAgPT09IDIgPyA0NCA6IDA7XG4gICAgICAgIGNvbnN0IGZvcndhcmQgPSBtLnN1Ykdyb3VwID09PSAxID8gMjYgOiAtMTQ7XG4gICAgICAgIHRhcmdldFggPSB0aGlzLnBsYXllclggKyBwZXJwWCAqIGxhdGVyYWwgKyBmd2RYICogZm9yd2FyZCArIG0ub2Zmc2V0WCAqIDAuNDI7XG4gICAgICAgIHRhcmdldFkgPSB0aGlzLnBsYXllclkgKyBwZXJwWSAqIGxhdGVyYWwgKyBmd2RZICogZm9yd2FyZCArIG0ub2Zmc2V0WSAqIDAuNDI7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxlcnAgPSBNYXRoLm1pbigxLCBkdCAqICh0aGlzLmlzU3BsaXQgPyA5LjUgOiA3LjApKTtcbiAgICAgIG0ueCA9IFBoYXNlci5NYXRoLkxpbmVhcihtLngsIHRhcmdldFgsIGxlcnApO1xuICAgICAgbS55ID0gUGhhc2VyLk1hdGguTGluZWFyKG0ueSwgdGFyZ2V0WSwgbGVycCk7XG4gICAgICBtLmFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuUm90YXRlVG8obS5hbmdsZSwgdGhpcy5wbGF5ZXJBbmdsZSwgZHQgKiA5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNjb3V0KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NvdXQuYWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy5zY291dC5saWZlICs9IGR0O1xuICAgIHRoaXMuc2NvdXQueCArPSB0aGlzLnNjb3V0LnZ4ICogZHQ7XG4gICAgdGhpcy5zY291dC55ICs9IHRoaXMuc2NvdXQudnkgKiBkdDtcbiAgICB0aGlzLnNjb3V0LnBpbmdUaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5zY291dC5waW5nVGltZXIgPj0gMC40Mikge1xuICAgICAgdGhpcy5zY291dC5waW5nVGltZXIgPSAwO1xuICAgICAgdGhpcy5zY291dC5yaW5ncy5wdXNoKHsgeDogdGhpcy5zY291dC54LCB5OiB0aGlzLnNjb3V0LnksIHJhZGl1czogMTQsIGFscGhhOiAwLjkgfSk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNjb3V0LnJpbmdzKSB7XG4gICAgICByLnJhZGl1cyArPSAyMjAgKiBkdDtcbiAgICAgIHIuYWxwaGEgPSBNYXRoLm1heCgwLCByLmFscGhhIC0gMC44NSAqIGR0KTtcbiAgICB9XG4gICAgdGhpcy5zY291dC5yaW5ncyA9IHRoaXMuc2NvdXQucmluZ3MuZmlsdGVyKChyKSA9PiByLmFscGhhID4gMC4wMik7XG4gICAgaWYgKHRoaXMuc2NvdXQubGlmZSA+PSB0aGlzLnNjb3V0Lm1heExpZmUpIHtcbiAgICAgIHRoaXMuc2NvdXQuYWN0aXZlID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5sZWcud29ybGRXaWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5sZWcud29ybGRIZWlnaHQ7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMud2luZFBhcnRpY2xlcykge1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUgfHwgcC54IDwgMCB8fCBwLnggPiB3IHx8IHAueSA8IDAgfHwgcC55ID4gaCkge1xuICAgICAgICBwLnggPSBNYXRoLnJhbmRvbSgpICogdztcbiAgICAgICAgcC55ID0gTWF0aC5yYW5kb20oKSAqIGg7XG4gICAgICAgIHAubGlmZSA9IDA7XG4gICAgICAgIHAubWF4TGlmZSA9IDEuNiArIE1hdGgucmFuZG9tKCkgKiAxLjY7XG4gICAgICB9XG4gICAgICBjb25zdCBzYW1wbGUgPSB0aGlzLnNhbXBsZVdpbmQocC54LCBwLnkpO1xuICAgICAgcC52eCA9IHNhbXBsZS52eCAqIDEuMTU7XG4gICAgICBwLnZ5ID0gc2FtcGxlLnZ5ICogMS4xNTtcbiAgICAgIHAuaW5KZXQgPSBzYW1wbGUuaW5KZXQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNwYXJrbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5yZWZ1ZWxTcGFya2xlcykge1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMuYWxwaGEgLT0gMS4yICogZHQ7XG4gICAgfVxuICAgIHRoaXMucmVmdWVsU3BhcmtsZXMgPSB0aGlzLnJlZnVlbFNwYXJrbGVzLmZpbHRlcigocykgPT4gcy5hbHBoYSA+IDAuMDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMZWdDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID1cbiAgICAgIHRoaXMubGVnSW5kZXggPj0gdGhpcy5jYW1wYWlnbi5sZWdzLmxlbmd0aCAtIDEgPyAnY2FtcGFpZ25fY29tcGxldGUnIDogJ2xlZ19jb21wbGV0ZSc7XG4gICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICAgIGNvbnN0IGJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLmZhdCAqIDEwICsgdGhpcy5mbG9ja1NpemUgKiA1MCk7XG4gICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICB0aGlzLnNmeD8ucGxheUdvYWxGYW5mYXJlKCk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgdGhpcy5ob29rcz8ub25MZWdDb21wbGV0ZSh7XG4gICAgICBzcGVjaWVzOiB0aGlzLnNwZWNpZXMsXG4gICAgICBsZWdJbmRleDogdGhpcy5sZWdJbmRleCxcbiAgICAgIGlzRmluYWxMZWc6IHRoaXMubGVnSW5kZXggPj0gdGhpcy5jYW1wYWlnbi5sZWdzLmxlbmd0aCAtIDEsXG4gICAgICBkaXN0YW5jZUttOiB0aGlzLmxlZy5kaXN0YW5jZUttLFxuICAgICAgZmF0UGN0OiBNYXRoLnJvdW5kKHRoaXMuZmF0KSxcbiAgICAgIGZsb2NrU2l6ZTogdGhpcy5mbG9ja1NpemUsXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIGxlZ05hbWU6IHRoaXMubGVnLm5hbWUsXG4gICAgICBnb2FsTmFtZTogdGhpcy5sZWcuZ29hbE5hbWUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUdhbWVPdmVyKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICAgIHRoaXMuc2Z4Py5wbGF5RmFpbFRvbmUoKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICBjb25zdCB0b3RhbERpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgdGhpcy5sZWcuc3RhcnQueCxcbiAgICAgIHRoaXMubGVnLnN0YXJ0LnksXG4gICAgICB0aGlzLmxlZy5nb2FsLngsXG4gICAgICB0aGlzLmxlZy5nb2FsLnlcbiAgICApO1xuICAgIGNvbnN0IHJlbURpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgdGhpcy5wbGF5ZXJYLFxuICAgICAgdGhpcy5wbGF5ZXJZLFxuICAgICAgdGhpcy5sZWcuZ29hbC54LFxuICAgICAgdGhpcy5sZWcuZ29hbC55XG4gICAgKTtcbiAgICBjb25zdCBwcm9ncmVzcyA9IFBoYXNlci5NYXRoLkNsYW1wKDEgLSByZW1EaXN0IC8gKHRvdGFsRGlzdCB8fCAxKSwgMCwgMSk7XG4gICAgdGhpcy5ob29rcz8ub25HYW1lT3Zlcih7XG4gICAgICBzcGVjaWVzOiB0aGlzLnNwZWNpZXMsXG4gICAgICBsZWdJbmRleDogdGhpcy5sZWdJbmRleCxcbiAgICAgIHJlYXNvbixcbiAgICAgIGRpc3RhbmNlRmxvd25LbTogTWF0aC5yb3VuZCh0aGlzLmxlZy5kaXN0YW5jZUttICogcHJvZ3Jlc3MpLFxuICAgICAgZmF0UGN0OiBNYXRoLnJvdW5kKHRoaXMuZmF0KSxcbiAgICAgIGZsb2NrU2l6ZTogdGhpcy5mbG9ja1NpemUsXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pY1dvcmxkKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmR5bmFtaWNHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gU2hpZnRpbmcgSmV0IFN0cmVhbXNcbiAgICBmb3IgKGNvbnN0IGpzIG9mIHRoaXMubGVnLmpldFN0cmVhbXMpIHtcbiAgICAgIGlmIChqcy5oaWRkZW5VbnRpbFNjb3V0ZWQgJiYgdGhpcy5zY291dFJldmVhbFRpbWVyIDw9IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcHRzID0gdGhpcy5nZXRTaGlmdGVkSmV0UG9pbnRzKGpzKTtcbiAgICAgIGNvbnN0IGlzU2VjcmV0ID0gQm9vbGVhbihqcy5oaWRkZW5VbnRpbFNjb3V0ZWQpO1xuICAgICAgY29uc3QgYmFzZUNvbG9yID0gaXNTZWNyZXQgPyAweGZmZDE1YyA6IHRoaXMuc3BlY2llcyA9PT0gJ3Rlcm4nID8gMHgzZGUzZmYgOiAweGZmYjI0YztcblxuICAgICAgLy8gU29mdCB3aWRlIGx1bWlub3VzIHJpYmJvblxuICAgICAgZy5saW5lU3R5bGUoanMud2lkdGggKiAxLjE4LCBiYXNlQ29sb3IsIGlzU2VjcmV0ID8gMC4xNCA6IDAuMSk7XG4gICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHB0cyk7XG4gICAgICBnLmxpbmVTdHlsZShqcy53aWR0aCAqIDAuNTYsIGJhc2VDb2xvciwgaXNTZWNyZXQgPyAwLjI0IDogMC4xNyk7XG4gICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHB0cyk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIGJhc2VDb2xvciwgMC41NSk7XG4gICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHB0cyk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGRpcmVjdGlvbmFsIGNoZXZyb25zIGZsb3dpbmcgYWxvbmcgamV0IHN0cmVhbVxuICAgICAgY29uc3QgdG90YWxTZWdzID0gcHRzLmxlbmd0aCAtIDE7XG4gICAgICBjb25zdCBjaGV2cm9uQ291bnQgPSA2O1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjaGV2cm9uQ291bnQ7IGMrKykge1xuICAgICAgICBjb25zdCB1ID0gKChjIC8gY2hldnJvbkNvdW50KSArICh0aGlzLnNpbVRpbWUgKiAwLjI4KSkgJSAxO1xuICAgICAgICBjb25zdCBzY2FsZWQgPSB1ICogdG90YWxTZWdzO1xuICAgICAgICBjb25zdCBpZHggPSBNYXRoLm1pbih0b3RhbFNlZ3MgLSAxLCBNYXRoLmZsb29yKHNjYWxlZCkpO1xuICAgICAgICBjb25zdCBsb2NhbFQgPSBzY2FsZWQgLSBpZHg7XG4gICAgICAgIGNvbnN0IGEgPSBwdHNbaWR4XTtcbiAgICAgICAgY29uc3QgYiA9IHB0c1tpZHggKyAxXTtcbiAgICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihiLnkgLSBhLnksIGIueCAtIGEueCk7XG4gICAgICAgIGNvbnN0IGN4ID0gUGhhc2VyLk1hdGguTGluZWFyKGEueCwgYi54LCBsb2NhbFQpO1xuICAgICAgICBjb25zdCBjeSA9IFBoYXNlci5NYXRoLkxpbmVhcihhLnksIGIueSwgbG9jYWxUKTtcbiAgICAgICAgdGhpcy5kcmF3Q2hldnJvbihnLCBjeCwgY3ksIGFuZywgMTAsIGJhc2VDb2xvciwgMC43NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQW5pbWF0ZWQgV2luZC1TdHJlYW1saW5lIFBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLndpbmRQYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLnNpbigocC5saWZlIC8gcC5tYXhMaWZlKSAqIE1hdGguUEkpO1xuICAgICAgY29uc3QgY29sID0gcC5pbkpldCA/ICh0aGlzLnNwZWNpZXMgPT09ICd0ZXJuJyA/IDB4OWNmN2ZmIDogMHhmZmUwOGEpIDogMHg1Njk2YzQ7XG4gICAgICBjb25zdCBhbHBoYSA9IChwLmluSmV0ID8gMC43OCA6IDAuMzQpICogZmFkZTtcbiAgICAgIGNvbnN0IHRhaWxTY2FsZSA9IHAuaW5KZXQgPyAwLjE0IDogMC4yMjtcbiAgICAgIGcubGluZVN0eWxlKHAuaW5KZXQgPyAyLjIgOiAxLjMsIGNvbCwgYWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHAueCwgcC55KTtcbiAgICAgIGcubGluZVRvKHAueCAtIHAudnggKiB0YWlsU2NhbGUsIHAueSAtIHAudnkgKiB0YWlsU2NhbGUpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMy4gUmVmdWVsaW5nIFN0b3BvdmVycyAoV2V0bGFuZHMgLyBNaWxrd2VlZClcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMubGVnLnN0b3BvdmVycykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjEpO1xuICAgICAgY29uc3QgY29sID0gc3Qua2luZCA9PT0gJ21pbGt3ZWVkJyA/IDB4ZmZjNjRiIDogMHgzZWYyOWI7XG4gICAgICBnLmZpbGxTdHlsZShjb2wsIDAuMTEgKyBwdWxzZSAqIDAuMDYpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN0LngsIHN0LnksIHN0LnJhZGl1cyk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCBjb2wsIDAuNzIpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoc3QueCwgc3QueSwgc3QucmFkaXVzKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgY29sLCAwLjM1ICsgcHVsc2UgKiAwLjI1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHN0LngsIHN0LnksIHN0LnJhZGl1cyAqICgwLjY1ICsgcHVsc2UgKiAwLjIyKSk7XG5cbiAgICAgIC8vIENlbnRlciBzYW5jdHVhcnkgaWNvblxuICAgICAgZy5maWxsU3R5bGUoY29sLCAwLjkpO1xuICAgICAgaWYgKHN0LmtpbmQgPT09ICdtaWxrd2VlZCcpIHtcbiAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA1OyBrKyspIHtcbiAgICAgICAgICBjb25zdCBhID0gKGsgLyA1KSAqIE1hdGguUEkgKiAyICsgdGhpcy5zaW1UaW1lICogMC4zNTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoc3QueCArIE1hdGguY29zKGEpICogOCwgc3QueSArIE1hdGguc2luKGEpICogOCwgNC4yKTtcbiAgICAgICAgfVxuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZjVjYywgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzdC54LCBzdC55LCA0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHN0LngsIHN0LnksIDEyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHN0LngsIHN0LnksIDUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIExpZ2h0LVBvbGx1dGVkIENpdGllc1xuICAgIGZvciAoY29uc3QgY2l0eSBvZiB0aGlzLmxlZy5jaXRpZXMpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNC4yKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4Yjg0Y2ZmLCAwLjExKTtcbiAgICAgIGcuZmlsbENpcmNsZShjaXR5LngsIGNpdHkueSwgY2l0eS5yYWRpdXMpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZjhlNDIsIDAuMTQgKyBwdWxzZSAqIDAuMDUpO1xuICAgICAgZy5maWxsQ2lyY2xlKGNpdHkueCwgY2l0eS55LCBjaXR5LnJhZGl1cyAqIDAuNjgpO1xuICAgICAgZy5saW5lU3R5bGUoMS42LCAweGZmNzBhNiwgMC41NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjaXR5LngsIGNpdHkueSwgY2l0eS5yYWRpdXMpO1xuXG4gICAgICAvLyBVcmJhbiBzdHJlZXQtZ3JpZCBtYXplIGxpbmVzXG4gICAgICBnLmxpbmVTdHlsZSgxLjIsIDB4ZmZkMjdkLCAwLjQ4KTtcbiAgICAgIGNvbnN0IGdyaWRSID0gY2l0eS5yYWRpdXMgKiAwLjU2O1xuICAgICAgZm9yIChsZXQgb2ZmID0gLWdyaWRSOyBvZmYgPD0gZ3JpZFI7IG9mZiArPSAxOCkge1xuICAgICAgICBjb25zdCBzcGFuID0gTWF0aC5zcXJ0KE1hdGgubWF4KDAsIGdyaWRSICogZ3JpZFIgLSBvZmYgKiBvZmYpKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oY2l0eS54IC0gc3BhbiwgY2l0eS55ICsgb2ZmKTtcbiAgICAgICAgZy5saW5lVG8oY2l0eS54ICsgc3BhbiwgY2l0eS55ICsgb2ZmKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGNpdHkueCArIG9mZiwgY2l0eS55IC0gc3Bhbik7XG4gICAgICAgIGcubGluZVRvKGNpdHkueCArIG9mZiwgY2l0eS55ICsgc3Bhbik7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBzY291dCBhY3RpdmUsIGhpZ2hsaWdodCBzYWZlIG91dGVyIGJ5cGFzcyBjb3JyaWRvclxuICAgICAgaWYgKHRoaXMuc2NvdXRSZXZlYWxUaW1lciA+IDApIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHgzZWYyOWIsIDAuNDUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShjaXR5LngsIGNpdHkueSwgY2l0eS5yYWRpdXMgKyAyNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gU2V2ZXJlIE1vdmluZyBTdG9ybXNcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMubGVnLnN0b3Jtcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRTdG9ybVBvc2l0aW9uKHN0KTtcblxuICAgICAgLy8gUHJlZGljdGVkIHN0b3JtIHRyYWNrIChzdWJ0bGUgbm9ybWFsbHksIGx1bWlub3VzIGFtYmVyIHdoZW4gc2NvdXRlZClcbiAgICAgIGcubGluZVN0eWxlKFxuICAgICAgICB0aGlzLnNjb3V0UmV2ZWFsVGltZXIgPiAwID8gMi40IDogMS4yLFxuICAgICAgICB0aGlzLnNjb3V0UmV2ZWFsVGltZXIgPiAwID8gMHhmZmI4NGQgOiAweGZmNWM3YSxcbiAgICAgICAgdGhpcy5zY291dFJldmVhbFRpbWVyID4gMCA/IDAuNjUgOiAwLjIyXG4gICAgICApO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHN0LnN0YXJ0WCwgc3Quc3RhcnRZKTtcbiAgICAgIGcubGluZVRvKHN0LmVuZFgsIHN0LmVuZFkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFN3aXJsaW5nIHN0b3JtIGJvZHlcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmYzODY0LCAwLjE0KTtcbiAgICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIHN0LnJhZGl1cyk7XG4gICAgICBnLmZpbGxTdHlsZSgweDliMjhmZiwgMC4xNik7XG4gICAgICBnLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCBzdC5yYWRpdXMgKiAwLjYyKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmY1YzdhLCAwLjcyKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgc3QucmFkaXVzKTtcblxuICAgICAgLy8gUm90YXRpbmcgY3ljbG9uZSBzcGlyYWwgYXJtc1xuICAgICAgZy5saW5lU3R5bGUoMi40LCAweGZmOWJiMCwgMC42NSk7XG4gICAgICBmb3IgKGxldCBhcm0gPSAwOyBhcm0gPCAzOyBhcm0rKykge1xuICAgICAgICBjb25zdCBiYXNlQSA9IHRoaXMuc2ltVGltZSAqIDIuOCArIChhcm0gKiBNYXRoLlBJICogMikgLyAzO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBmb3IgKGxldCBzdGVwID0gMDsgc3RlcCA8PSAxMDsgc3RlcCsrKSB7XG4gICAgICAgICAgY29uc3QgZnJhYyA9IHN0ZXAgLyAxMDtcbiAgICAgICAgICBjb25zdCByID0gMTQgKyBmcmFjICogKHN0LnJhZGl1cyAqIDAuODIpO1xuICAgICAgICAgIGNvbnN0IGEgPSBiYXNlQSArIGZyYWMgKiAyLjE7XG4gICAgICAgICAgY29uc3Qgc3ggPSBwb3MueCArIE1hdGguY29zKGEpICogcjtcbiAgICAgICAgICBjb25zdCBzeSA9IHBvcy55ICsgTWF0aC5zaW4oYSkgKiByO1xuICAgICAgICAgIGlmIChzdGVwID09PSAwKSBnLm1vdmVUbyhzeCwgc3kpO1xuICAgICAgICAgIGVsc2UgZy5saW5lVG8oc3gsIHN5KTtcbiAgICAgICAgfVxuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBEZXN0aW5hdGlvbiBCcmVlZGluZyAvIE92ZXJ3aW50ZXJpbmcgU2FuY3R1YXJ5XG4gICAgY29uc3QgZ3AgPSB0aGlzLmxlZy5nb2FsO1xuICAgIGNvbnN0IGdQdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuNSk7XG4gICAgZy5maWxsU3R5bGUoMHg0Y2U4ZmYsIDAuMTMgKyBnUHVsc2UgKiAwLjA2KTtcbiAgICBnLmZpbGxDaXJjbGUoZ3AueCwgZ3AueSwgdGhpcy5sZWcuZ29hbFJhZGl1cyk7XG4gICAgZy5saW5lU3R5bGUoMi44LCAweGZmZTQ4NCwgMC44OCk7XG4gICAgZy5zdHJva2VDaXJjbGUoZ3AueCwgZ3AueSwgdGhpcy5sZWcuZ29hbFJhZGl1cyk7XG4gICAgZy5saW5lU3R5bGUoMS44LCAweDRjZThmZiwgMC41ICsgZ1B1bHNlICogMC4zNSk7XG4gICAgZy5zdHJva2VDaXJjbGUoZ3AueCwgZ3AueSwgdGhpcy5sZWcuZ29hbFJhZGl1cyAqICgwLjU1ICsgZ1B1bHNlICogMC4zMikpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZlNDg0LCAwLjk1KTtcbiAgICBnLmZpbGxDaXJjbGUoZ3AueCwgZ3AueSwgOCk7XG5cbiAgICAvLyA3LiBBZHZhbmNlIFNjb3V0ICYgU29uYXIgUmluZ3NcbiAgICBpZiAodGhpcy5zY291dC5hY3RpdmUgfHwgdGhpcy5zY291dC5yaW5ncy5sZW5ndGggPiAwKSB7XG4gICAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5zY291dC5yaW5ncykge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4ZmZjZjVjLCByLmFscGhhKTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUoci54LCByLnksIHIucmFkaXVzKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjb3V0LmFjdGl2ZSkge1xuICAgICAgICBjb25zdCBzYW5nID0gTWF0aC5hdGFuMih0aGlzLnNjb3V0LnZ5LCB0aGlzLnNjb3V0LnZ4KTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmU3OTQsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUodGhpcy5zY291dC54LCB0aGlzLnNjb3V0LnksIDcpO1xuICAgICAgICB0aGlzLmRyYXdDaGV2cm9uKGcsIHRoaXMuc2NvdXQueCwgdGhpcy5zY291dC55LCBzYW5nLCAxNCwgMHhmZmQxNWMsIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDguIEx1bWlub3VzIEZsaWdodCBUcmFpbCAmIEZsb2NrXG4gICAgdGhpcy5yZW5kZXJGbG9ja0FuZENvbXBhc3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRmxvY2tBbmRDb21wYXNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGZnID0gdGhpcy5mbG9ja0dmeDtcbiAgICBmZy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSByZXR1cm47XG5cbiAgICAvLyBMdW1pbm91cyBtaWdyYXRvcnkgZmxpZ2h0IHRyYWlsIGJlaGluZCBmbG9ja1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHRoaXMudHJhaWxbaSAtIDFdO1xuICAgICAgY29uc3QgYiA9IHRoaXMudHJhaWxbaV07XG4gICAgICBjb25zdCBmcmFjID0gaSAvIHRoaXMudHJhaWwubGVuZ3RoO1xuICAgICAgY29uc3QgY29sID0gYi5pbkpldFxuICAgICAgICA/IDB4N2VmN2ZmXG4gICAgICAgIDogdGhpcy5zcGVjaWVzID09PSAndGVybidcbiAgICAgICAgPyAweDRjZThmZlxuICAgICAgICA6IDB4ZmZhODNlO1xuICAgICAgZmcubGluZVN0eWxlKGIuaW5KZXQgPyA1LjUgKiBmcmFjIDogMy4yICogZnJhYywgY29sLCBmcmFjICogKGIuaW5KZXQgPyAwLjc4IDogMC41MikpO1xuICAgICAgZmcuYmVnaW5QYXRoKCk7XG4gICAgICBmZy5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgZmcubGluZVRvKGIueCwgYi55KTtcbiAgICAgIGZnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBEaWVnZXRpYyBHZW9tYWduZXRpYyBDb21wYXNzIEFyYyAmIFN1bi1BemltdXRoIEN1ZSBhcm91bmQgZmxvY2tcbiAgICBjb25zdCBjb21wYXNzUiA9IHRoaXMuaXNTcGxpdCA/IDY4IDogNDg7XG4gICAgY29uc3QgZ29hbEFuZyA9IE1hdGguYXRhbjIodGhpcy5sZWcuZ29hbC55IC0gdGhpcy5wbGF5ZXJZLCB0aGlzLmxlZy5nb2FsLnggLSB0aGlzLnBsYXllclgpO1xuICAgIGNvbnN0IGppdHRlciA9IHRoaXMuaW5DaXR5ID8gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTkpICogMC43NSA6IDA7XG4gICAgY29uc3QgZGlzcGxheUFuZyA9IGdvYWxBbmcgKyBqaXR0ZXI7XG4gICAgY29uc3QgY29tcGFzc0NvbCA9IHRoaXMuaW5DaXR5ID8gMHhkOTZiZmYgOiB0aGlzLmluSmV0c3RyZWFtID8gMHg3ZWY3ZmYgOiAweDRjZThmZjtcblxuICAgIGZnLmxpbmVTdHlsZSgxLjQsIGNvbXBhc3NDb2wsIDAuMzUpO1xuICAgIGZnLnN0cm9rZUNpcmNsZSh0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgY29tcGFzc1IpO1xuXG4gICAgLy8gT3B0aW1hbCBoZWFkaW5nIGFyYyBzZWdtZW50XG4gICAgZmcubGluZVN0eWxlKDMuMiwgY29tcGFzc0NvbCwgMC45KTtcbiAgICBmZy5iZWdpblBhdGgoKTtcbiAgICBmZy5hcmModGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclksIGNvbXBhc3NSLCBkaXNwbGF5QW5nIC0gMC4zMiwgZGlzcGxheUFuZyArIDAuMzIsIGZhbHNlKTtcbiAgICBmZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBQb2ludGVyIHBpcCBvbiBnZW9tYWduZXRpYyBhcmNcbiAgICBjb25zdCBwaXBYID0gdGhpcy5wbGF5ZXJYICsgTWF0aC5jb3MoZGlzcGxheUFuZykgKiAoY29tcGFzc1IgKyA5KTtcbiAgICBjb25zdCBwaXBZID0gdGhpcy5wbGF5ZXJZICsgTWF0aC5zaW4oZGlzcGxheUFuZykgKiAoY29tcGFzc1IgKyA5KTtcbiAgICBmZy5maWxsU3R5bGUoY29tcGFzc0NvbCwgMC45NSk7XG4gICAgZmcuZmlsbENpcmNsZShwaXBYLCBwaXBZLCA0KTtcblxuICAgIC8vIFN1bi1BemltdXRoIHNvbGFyIGN1ZSBwaXAgKHdhcm0gZ29sZClcbiAgICBjb25zdCBzdW5SYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCh0aGlzLmdldFN1bkFuZ2xlRGVnKCkgLSA5MCk7XG4gICAgY29uc3Qgc3VuWCA9IHRoaXMucGxheWVyWCArIE1hdGguY29zKHN1blJhZCkgKiAoY29tcGFzc1IgLSA3KTtcbiAgICBjb25zdCBzdW5ZID0gdGhpcy5wbGF5ZXJZICsgTWF0aC5zaW4oc3VuUmFkKSAqIChjb21wYXNzUiAtIDcpO1xuICAgIGZnLmZpbGxTdHlsZSgweGZmY2Y1YywgMC44NSk7XG4gICAgZmcuZmlsbENpcmNsZShzdW5YLCBzdW5ZLCAzLjIpO1xuXG4gICAgLy8gUmVmdWVsIHNwYXJrbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMucmVmdWVsU3BhcmtsZXMpIHtcbiAgICAgIGZnLmZpbGxTdHlsZShzLmNvbG9yLCBzLmFscGhhKTtcbiAgICAgIGZnLmZpbGxDaXJjbGUocy54LCBzLnksIDMpO1xuICAgIH1cblxuICAgIC8vIERyYXcgaW5kaXZpZHVhbCBhbmltYXRlZCBmbG9jayBtZW1iZXJzXG4gICAgY29uc3QgYWN0aXZlQ291bnQgPSBNYXRoLm1pbih0aGlzLmZsb2NrU2l6ZSwgdGhpcy5mbG9ja01lbWJlcnMubGVuZ3RoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFjdGl2ZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmZsb2NrTWVtYmVyc1tpXTtcbiAgICAgIGNvbnN0IGZsYXAgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAodGhpcy5zcGVjaWVzID09PSAnbW9uYXJjaCcgPyAxNCA6IDExKSArIG0ucGhhc2UpO1xuICAgICAgY29uc3QgaXNMZWFkZXIgPSBpID09PSAwO1xuICAgICAgaWYgKHRoaXMuc3BlY2llcyA9PT0gJ3Rlcm4nKSB7XG4gICAgICAgIHRoaXMuZHJhd1Rlcm5TcHJpdGUoZmcsIG0ueCwgbS55LCBtLmFuZ2xlLCBmbGFwLCBpc0xlYWRlciA/IDEuMiA6IDAuOSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRyYXdNb25hcmNoU3ByaXRlKGZnLCBtLngsIG0ueSwgbS5hbmdsZSwgZmxhcCwgaXNMZWFkZXIgPyAxLjIyIDogMC45Mik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGVyblNwcml0ZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBhbmdsZTogbnVtYmVyLFxuICAgIGZsYXA6IG51bWJlcixcbiAgICBzY2FsZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihhbmdsZSk7XG4gICAgY29uc3Qgc3BhbiA9ICgxMiArIGZsYXAgKiAzLjUpICogc2NhbGU7XG4gICAgY29uc3Qgc3dlZXAgPSAoLTMuNSAtIGZsYXAgKiAxLjQpICogc2NhbGU7XG5cbiAgICBjb25zdCBwdCA9IChmd2Q6IG51bWJlciwgc2lkZTogbnVtYmVyKSA9PiAoe1xuICAgICAgeDogeCArIGNvcyAqIGZ3ZCAtIHNpbiAqIHNpZGUsXG4gICAgICB5OiB5ICsgc2luICogZndkICsgY29zICogc2lkZSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHBCZWFrID0gcHQoOS41ICogc2NhbGUsIDApO1xuICAgIGNvbnN0IHBMZWZ0V2luZyA9IHB0KHN3ZWVwLCBzcGFuKTtcbiAgICBjb25zdCBwTGVmdE1pZCA9IHB0KC0yLjIgKiBzY2FsZSwgMy4yICogc2NhbGUpO1xuICAgIGNvbnN0IHBMZWZ0VGFpbCA9IHB0KC05LjUgKiBzY2FsZSwgMi40ICogc2NhbGUpO1xuICAgIGNvbnN0IHBUYWlsTm90Y2ggPSBwdCgtNi4yICogc2NhbGUsIDApO1xuICAgIGNvbnN0IHBSaWdodFRhaWwgPSBwdCgtOS41ICogc2NhbGUsIC0yLjQgKiBzY2FsZSk7XG4gICAgY29uc3QgcFJpZ2h0TWlkID0gcHQoLTIuMiAqIHNjYWxlLCAtMy4yICogc2NhbGUpO1xuICAgIGNvbnN0IHBSaWdodFdpbmcgPSBwdChzd2VlcCwgLXNwYW4pO1xuXG4gICAgZy5maWxsU3R5bGUodGhpcy5pbkpldHN0cmVhbSA/IDB4YmVmY2ZmIDogMHhmMmZjZmYsIDAuOTYpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocEJlYWsueCwgcEJlYWsueSk7XG4gICAgZy5saW5lVG8ocExlZnRXaW5nLngsIHBMZWZ0V2luZy55KTtcbiAgICBnLmxpbmVUbyhwTGVmdE1pZC54LCBwTGVmdE1pZC55KTtcbiAgICBnLmxpbmVUbyhwTGVmdFRhaWwueCwgcExlZnRUYWlsLnkpO1xuICAgIGcubGluZVRvKHBUYWlsTm90Y2gueCwgcFRhaWxOb3RjaC55KTtcbiAgICBnLmxpbmVUbyhwUmlnaHRUYWlsLngsIHBSaWdodFRhaWwueSk7XG4gICAgZy5saW5lVG8ocFJpZ2h0TWlkLngsIHBSaWdodE1pZC55KTtcbiAgICBnLmxpbmVUbyhwUmlnaHRXaW5nLngsIHBSaWdodFdpbmcueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZSgxLCAweDRjZThmZiwgMC44NSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNb25hcmNoU3ByaXRlKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgZmxhcDogbnVtYmVyLFxuICAgIHNjYWxlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICBjb25zdCBzcGFuID0gKDcuNSArIE1hdGguYWJzKGZsYXApICogNC4yKSAqIHNjYWxlO1xuXG4gICAgY29uc3QgcE5vc2UgPSB7IHg6IHggKyBjb3MgKiA2ICogc2NhbGUsIHk6IHkgKyBzaW4gKiA2ICogc2NhbGUgfTtcbiAgICBjb25zdCBwTGVmdEYgPSB7IHg6IHggKyBjb3MgKiAyIC0gc2luICogc3BhbiwgeTogeSArIHNpbiAqIDIgKyBjb3MgKiBzcGFuIH07XG4gICAgY29uc3QgcExlZnRCID0geyB4OiB4IC0gY29zICogNSAtIHNpbiAqIChzcGFuICogMC43MiksIHk6IHkgLSBzaW4gKiA1ICsgY29zICogKHNwYW4gKiAwLjcyKSB9O1xuICAgIGNvbnN0IHBSaWdodEYgPSB7IHg6IHggKyBjb3MgKiAyICsgc2luICogc3BhbiwgeTogeSArIHNpbiAqIDIgLSBjb3MgKiBzcGFuIH07XG4gICAgY29uc3QgcFJpZ2h0QiA9IHsgeDogeCAtIGNvcyAqIDUgKyBzaW4gKiAoc3BhbiAqIDAuNzIpLCB5OiB5IC0gc2luICogNSAtIGNvcyAqIChzcGFuICogMC43MikgfTtcbiAgICBjb25zdCBwVGFpbCA9IHsgeDogeCAtIGNvcyAqIDYgKiBzY2FsZSwgeTogeSAtIHNpbiAqIDYgKiBzY2FsZSB9O1xuXG4gICAgZy5maWxsU3R5bGUoMHhmZjliMjYsIDAuOTYpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocE5vc2UueCwgcE5vc2UueSk7XG4gICAgZy5saW5lVG8ocExlZnRGLngsIHBMZWZ0Ri55KTtcbiAgICBnLmxpbmVUbyhwTGVmdEIueCwgcExlZnRCLnkpO1xuICAgIGcubGluZVRvKHBUYWlsLngsIHBUYWlsLnkpO1xuICAgIGcubGluZVRvKHBSaWdodEIueCwgcFJpZ2h0Qi55KTtcbiAgICBnLmxpbmVUbyhwUmlnaHRGLngsIHBSaWdodEYueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZSgxLjEsIDB4ZmZlNGEwLCAwLjkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNaW5pbWFwKCk6IHZvaWQge1xuICAgIGNvbnN0IG1nID0gdGhpcy5taW5pbWFwR2Z4O1xuICAgIG1nLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgdmlld1cgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgLy8gSGlkZSBtaW5pbWFwIG9uIHVsdHJhLWNvbXBhY3QgaGVpZ2h0cyBzbyBib3R0b20gbGVmdCBzdGF5cyBzcG90bGVzc1xuICAgIGlmICh2aWV3SCA8IDQzMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbWFwVyA9IHZpZXdXIDwgODIwID8gMTI4IDogMTY0O1xuICAgIGNvbnN0IG1hcEggPSBNYXRoLnJvdW5kKG1hcFcgKiAodGhpcy5sZWcud29ybGRIZWlnaHQgLyB0aGlzLmxlZy53b3JsZFdpZHRoKSk7XG4gICAgY29uc3Qgb3ggPSAxNjtcbiAgICBjb25zdCBveSA9IHZpZXdIIC0gbWFwSCAtIDE2O1xuXG4gICAgbWcuZmlsbFN0eWxlKDB4MDUxMTIyLCAwLjg0KTtcbiAgICBtZy5maWxsUm91bmRlZFJlY3Qob3gsIG95LCBtYXBXLCBtYXBILCAxMCk7XG4gICAgbWcubGluZVN0eWxlKDEuMiwgMHgzYjhhYzQsIDAuNTUpO1xuICAgIG1nLnN0cm9rZVJvdW5kZWRSZWN0KG94LCBveSwgbWFwVywgbWFwSCwgMTApO1xuXG4gICAgY29uc3Qgc3ggPSBtYXBXIC8gdGhpcy5sZWcud29ybGRXaWR0aDtcbiAgICBjb25zdCBzeSA9IG1hcEggLyB0aGlzLmxlZy53b3JsZEhlaWdodDtcblxuICAgIC8vIFN0b3BvdmVyc1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5sZWcuc3RvcG92ZXJzKSB7XG4gICAgICBtZy5maWxsU3R5bGUoc3Qua2luZCA9PT0gJ21pbGt3ZWVkJyA/IDB4ZmZjNjRiIDogMHgzZWYyOWIsIDAuOSk7XG4gICAgICBtZy5maWxsQ2lyY2xlKG94ICsgc3QueCAqIHN4LCBveSArIHN0LnkgKiBzeSwgMyk7XG4gICAgfVxuXG4gICAgLy8gQ2l0aWVzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMubGVnLmNpdGllcykge1xuICAgICAgbWcuZmlsbFN0eWxlKDB4Yjg0Y2ZmLCAwLjU1KTtcbiAgICAgIG1nLmZpbGxDaXJjbGUob3ggKyBjLnggKiBzeCwgb3kgKyBjLnkgKiBzeSwgTWF0aC5tYXgoMy41LCBjLnJhZGl1cyAqIHN4KSk7XG4gICAgfVxuXG4gICAgLy8gTW92aW5nIHN0b3Jtc1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5sZWcuc3Rvcm1zKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5nZXRTdG9ybVBvc2l0aW9uKHN0KTtcbiAgICAgIG1nLmZpbGxTdHlsZSgweGZmNGE2ZSwgMC43Mik7XG4gICAgICBtZy5maWxsQ2lyY2xlKG94ICsgcC54ICogc3gsIG95ICsgcC55ICogc3ksIE1hdGgubWF4KDMuNSwgc3QucmFkaXVzICogc3gpKTtcbiAgICB9XG5cbiAgICAvLyBHb2FsXG4gICAgbWcuZmlsbFN0eWxlKDB4ZmZlNDg0LCAxKTtcbiAgICBtZy5maWxsQ2lyY2xlKG94ICsgdGhpcy5sZWcuZ29hbC54ICogc3gsIG95ICsgdGhpcy5sZWcuZ29hbC55ICogc3ksIDQuNSk7XG5cbiAgICAvLyBGbG9ja1xuICAgIG1nLmZpbGxTdHlsZSh0aGlzLnNwZWNpZXMgPT09ICd0ZXJuJyA/IDB4NGNlOGZmIDogMHhmZmFhM2IsIDEpO1xuICAgIG1nLmZpbGxDaXJjbGUob3ggKyB0aGlzLnBsYXllclggKiBzeCwgb3kgKyB0aGlzLnBsYXllclkgKiBzeSwgNCk7XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZVBvbHlsaW5lKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgcHRzOiBWZWMyW10pOiB2b2lkIHtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIHB0cy5mb3JFYWNoKChwLCBpZHgpID0+IChpZHggPT09IDAgPyBnLm1vdmVUbyhwLngsIHAueSkgOiBnLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NoZXZyb24oXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgYW5nbGU6IG51bWJlcixcbiAgICBzaXplOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihhbmdsZSk7XG4gICAgY29uc3QgdGlwWCA9IHggKyBjb3MgKiBzaXplICogMC42O1xuICAgIGNvbnN0IHRpcFkgPSB5ICsgc2luICogc2l6ZSAqIDAuNjtcbiAgICBjb25zdCBsZWZ0WCA9IHggLSBjb3MgKiBzaXplICogMC41IC0gc2luICogc2l6ZSAqIDAuNTU7XG4gICAgY29uc3QgbGVmdFkgPSB5IC0gc2luICogc2l6ZSAqIDAuNSArIGNvcyAqIHNpemUgKiAwLjU1O1xuICAgIGNvbnN0IHJpZ2h0WCA9IHggLSBjb3MgKiBzaXplICogMC41ICsgc2luICogc2l6ZSAqIDAuNTU7XG4gICAgY29uc3QgcmlnaHRZID0geSAtIHNpbiAqIHNpemUgKiAwLjUgLSBjb3MgKiBzaXplICogMC41NTtcblxuICAgIGcubGluZVN0eWxlKDIsIGNvbG9yLCBhbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhsZWZ0WCwgbGVmdFkpO1xuICAgIGcubGluZVRvKHRpcFgsIHRpcFkpO1xuICAgIGcubGluZVRvKHJpZ2h0WCwgcmlnaHRZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3VuQW5nbGVEZWcoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gKHRoaXMubGVnLnN1bkJhc2VBbmdsZURlZyArIHRoaXMuc2ltVGltZSAqIDUuNSkgJSAzNjA7XG4gIH1cblxuICBwcml2YXRlIGdldERpc3RhbmNlUmVtYWluaW5nS20oKTogeyByZW1haW5pbmdLbTogbnVtYmVyOyBwcm9ncmVzczAxOiBudW1iZXIgfSB7XG4gICAgY29uc3QgdG90YWxXb3JsZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICB0aGlzLmxlZy5zdGFydC54LFxuICAgICAgdGhpcy5sZWcuc3RhcnQueSxcbiAgICAgIHRoaXMubGVnLmdvYWwueCxcbiAgICAgIHRoaXMubGVnLmdvYWwueVxuICAgICk7XG4gICAgY29uc3QgcmVtV29ybGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgdGhpcy5wbGF5ZXJYLFxuICAgICAgdGhpcy5wbGF5ZXJZLFxuICAgICAgdGhpcy5sZWcuZ29hbC54LFxuICAgICAgdGhpcy5sZWcuZ29hbC55XG4gICAgKTtcbiAgICBjb25zdCByYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHJlbVdvcmxkIC8gKHRvdGFsV29ybGQgfHwgMSksIDAsIDEpO1xuICAgIHJldHVybiB7XG4gICAgICByZW1haW5pbmdLbTogdGhpcy5sZWcuZGlzdGFuY2VLbSAqIHJhdGlvLFxuICAgICAgcHJvZ3Jlc3MwMTogMSAtIHJhdGlvLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyByZW1haW5pbmdLbSwgcHJvZ3Jlc3MwMSB9ID0gdGhpcy5nZXREaXN0YW5jZVJlbWFpbmluZ0ttKCk7XG4gICAgdGhpcy5ob29rcz8ub25IdWRVcGRhdGUoe1xuICAgICAgc3BlY2llczogdGhpcy5zcGVjaWVzLFxuICAgICAgc3BlY2llc05hbWU6IHRoaXMuY2FtcGFpZ24ubmFtZSxcbiAgICAgIGxlZ0JhZGdlOiB0aGlzLmxlZy5iYWRnZSxcbiAgICAgIGxlZ05hbWU6IHRoaXMubGVnLm5hbWUsXG4gICAgICBkaXN0YW5jZVJlbWFpbmluZ0ttOiByZW1haW5pbmdLbSxcbiAgICAgIGRpc3RhbmNlVG90YWxLbTogdGhpcy5sZWcuZGlzdGFuY2VLbSxcbiAgICAgIHByb2dyZXNzMDEsXG4gICAgICBmYXRQY3Q6IHRoaXMuZmF0LFxuICAgICAgZmxvY2tTaXplOiB0aGlzLmZsb2NrU2l6ZSxcbiAgICAgIG1heEZsb2NrU2l6ZTogdGhpcy5tYXhGbG9ja1NpemUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHNlYXNvbjogdGhpcy5sZWcuc2Vhc29uLFxuICAgICAgc3VuQW5nbGVEZWc6IHRoaXMuZ2V0U3VuQW5nbGVEZWcoKSxcbiAgICAgIGluSmV0c3RyZWFtOiB0aGlzLmluSmV0c3RyZWFtLFxuICAgICAgaW5TdG9wb3ZlcjogdGhpcy5pblN0b3BvdmVyLFxuICAgICAgaW5DaXR5OiB0aGlzLmluQ2l0eSxcbiAgICAgIGluU3Rvcm06IHRoaXMuaW5TdG9ybSxcbiAgICAgIGlzU3BsaXQ6IHRoaXMuaXNTcGxpdCxcbiAgICAgIHNwbGl0VGltZUxlZnQ6IHRoaXMuc3BsaXRUaW1lTGVmdCxcbiAgICAgIHNwbGl0Q29vbGRvd246IHRoaXMuc3BsaXRDb29sZG93bixcbiAgICAgIHNjb3V0QWN0aXZlOiB0aGlzLnNjb3V0UmV2ZWFsVGltZXIgPiAwLFxuICAgICAgc2NvdXRDb29sZG93bjogdGhpcy5zY291dENvb2xkb3duLFxuICAgICAgc3RhdHVzTWVzc2FnZTogdGhpcy5zdGF0dXNNZXNzYWdlLFxuICAgICAgc3RhdHVzVG9uZTogdGhpcy5zdGF0dXNUb25lLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHsgcmVtYWluaW5nS20gfSA9IHRoaXMuZ2V0RGlzdGFuY2VSZW1haW5pbmdLbSgpO1xuICAgIGNvbnN0IG1hcHBlZFNjcmVlbjogU2NyZWVuU3RhdGUgPVxuICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2xlZ19jb21wbGV0ZScgfHwgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2NhbXBhaWduX2NvbXBsZXRlJ1xuICAgICAgICA/ICdwbGF5aW5nJ1xuICAgICAgICA6IHRoaXMuc2NyZWVuU3RhdGU7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogbWFwcGVkU2NyZWVuLFxuICAgICAgc3BlY2llczogdGhpcy5zcGVjaWVzLFxuICAgICAgbGVnSW5kZXg6IHRoaXMubGVnSW5kZXgsXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIGxpdmVzOiB0aGlzLmZsb2NrU2l6ZSxcbiAgICAgIGZhdDogTWF0aC5yb3VuZCh0aGlzLmZhdCksXG4gICAgICBkaXN0YW5jZVJlbWFpbmluZ0ttOiBNYXRoLnJvdW5kKHJlbWFpbmluZ0ttKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJZKSxcbiAgICAgICAgdng6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJWeCksXG4gICAgICAgIHZ5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyVnkpLFxuICAgICAgICBpc1NwbGl0OiB0aGlzLmlzU3BsaXQsXG4gICAgICAgIGluSmV0c3RyZWFtOiB0aGlzLmluSmV0c3RyZWFtLFxuICAgICAgICBpblN0b3BvdmVyOiB0aGlzLmluU3RvcG92ZXIsXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENhbXBhaWduQ29uZmlnLCBDb250aW5lbnRQb2x5LCBTcGVjaWVzSWQgfSBmcm9tICcuL3R5cGVzJztcblxuLy8gU3R5bGl6ZWQgY2FydG9ncmFwaGljIGNvbnRpbmVudHMgZm9yIHRoZSBBdGxhbnRpYyBQb2xlLXRvLVBvbGUgcHJvamVjdGlvbiAoQXJjdGljIFRlcm4pXG5leHBvcnQgY29uc3QgQVRMQU5USUNfQ09OVElORU5UUzogQ29udGluZW50UG9seVtdID0gW1xuICB7XG4gICAgbmFtZTogJ0dyZWVubGFuZCcsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDAuMjksIHk6IDAuMDQgfSwgeyB4OiAwLjQzLCB5OiAwLjAzIH0sIHsgeDogMC40NiwgeTogMC4xMSB9LFxuICAgICAgeyB4OiAwLjM5LCB5OiAwLjE3IH0sIHsgeDogMC4zMiwgeTogMC4xNSB9LCB7IHg6IDAuMjgsIHk6IDAuMDkgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ05vcnRoIEFtZXJpY2EnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjAxLCB5OiAwLjA4IH0sIHsgeDogMC4yMiwgeTogMC4wOSB9LCB7IHg6IDAuMjcsIHk6IDAuMTkgfSxcbiAgICAgIHsgeDogMC4yNCwgeTogMC4zMCB9LCB7IHg6IDAuMTUsIHk6IDAuMzcgfSwgeyB4OiAwLjEwLCB5OiAwLjQ1IH0sXG4gICAgICB7IHg6IDAuMDEsIHk6IDAuNDQgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ1NvdXRoIEFtZXJpY2EnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjE2LCB5OiAwLjQ4IH0sIHsgeDogMC4yOSwgeTogMC41MSB9LCB7IHg6IDAuMzYsIHk6IDAuNjAgfSxcbiAgICAgIHsgeDogMC4zMiwgeTogMC43MiB9LCB7IHg6IDAuMjUsIHk6IDAuODQgfSwgeyB4OiAwLjE5LCB5OiAwLjg1IH0sXG4gICAgICB7IHg6IDAuMTYsIHk6IDAuNzIgfSwgeyB4OiAwLjEzLCB5OiAwLjU3IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdFdXJvcGUnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjYwLCB5OiAwLjA3IH0sIHsgeDogMC44NiwgeTogMC4wNSB9LCB7IHg6IDAuOTgsIHk6IDAuMTIgfSxcbiAgICAgIHsgeDogMC45NiwgeTogMC4yOSB9LCB7IHg6IDAuNzQsIHk6IDAuMzIgfSwgeyB4OiAwLjYzLCB5OiAwLjI4IH0sXG4gICAgICB7IHg6IDAuNTgsIHk6IDAuMTggfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0FmcmljYScsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDAuNjEsIHk6IDAuMzYgfSwgeyB4OiAwLjg2LCB5OiAwLjM2IH0sIHsgeDogMC45NiwgeTogMC41MCB9LFxuICAgICAgeyB4OiAwLjg4LCB5OiAwLjc2IH0sIHsgeDogMC43NywgeTogMC44MiB9LCB7IHg6IDAuNzAsIHk6IDAuNjggfSxcbiAgICAgIHsgeDogMC42NiwgeTogMC41NSB9LCB7IHg6IDAuNTYsIHk6IDAuNDcgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0FudGFyY3RpY2EnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjAyLCB5OiAwLjk0IH0sIHsgeDogMC4yMiwgeTogMC45MSB9LCB7IHg6IDAuNDYsIHk6IDAuOTMgfSxcbiAgICAgIHsgeDogMC43MiwgeTogMC45MSB9LCB7IHg6IDAuOTgsIHk6IDAuOTMgfSwgeyB4OiAwLjk4LCB5OiAwLjk5IH0sXG4gICAgICB7IHg6IDAuMDIsIHk6IDAuOTkgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuLy8gU3R5bGl6ZWQgTm9ydGggQW1lcmljYW4gY29udGluZW50IHNpbGhvdWV0dGUgZm9yIE1vbmFyY2ggQnV0dGVyZmx5IDQtR2VuZXJhdGlvbiBSZWxheVxuZXhwb3J0IGNvbnN0IE5PUlRIX0FNRVJJQ0FfQ09OVElORU5UUzogQ29udGluZW50UG9seVtdID0gW1xuICB7XG4gICAgbmFtZTogJ05vcnRoIEFtZXJpY2EnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjA0LCB5OiAwLjA1IH0sIHsgeDogMC40NSwgeTogMC4wNCB9LCB7IHg6IDAuODIsIHk6IDAuMDggfSxcbiAgICAgIHsgeDogMC45NCwgeTogMC4yMCB9LCB7IHg6IDAuODYsIHk6IDAuMzggfSwgeyB4OiAwLjc3LCB5OiAwLjUzIH0sXG4gICAgICB7IHg6IDAuNzIsIHk6IDAuNjYgfSwgeyB4OiAwLjYxLCB5OiAwLjY0IH0sIHsgeDogMC41NCwgeTogMC43MSB9LFxuICAgICAgeyB4OiAwLjU1LCB5OiAwLjg0IH0sIHsgeDogMC42MywgeTogMC45NCB9LCB7IHg6IDAuNDYsIHk6IDAuOTUgfSxcbiAgICAgIHsgeDogMC4zNiwgeTogMC44MiB9LCB7IHg6IDAuMjQsIHk6IDAuNjcgfSwgeyB4OiAwLjE0LCB5OiAwLjUwIH0sXG4gICAgICB7IHg6IDAuMDcsIHk6IDAuMjggfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0dyZWF0IExha2VzJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMC41OCwgeTogMC4yOSB9LCB7IHg6IDAuNjksIHk6IDAuMjggfSwgeyB4OiAwLjcyLCB5OiAwLjM0IH0sXG4gICAgICB7IHg6IDAuNjUsIHk6IDAuMzggfSwgeyB4OiAwLjU2LCB5OiAwLjM1IH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDQU1QQUlHTlM6IFJlY29yZDxTcGVjaWVzSWQsIENhbXBhaWduQ29uZmlnPiA9IHtcbiAgdGVybjoge1xuICAgIGlkOiAndGVybicsXG4gICAgbmFtZTogJ0FyY3RpYyBUZXJuJyxcbiAgICBzdWJ0aXRsZTogJzcwLDAwMCBrbSBQb2xlLXRvLVBvbGUgT2R5c3NleScsXG4gICAgdG90YWxEaXN0YW5jZUttOiA3MDAwMCxcbiAgICBpbml0aWFsRmxvY2tTaXplOiAxNixcbiAgICBiYXNlU3BlZWQ6IDIyNSxcbiAgICB0dXJuUmF0ZTogNi4yLFxuICAgIGZhdERyYWluUGVyU2VjOiAyLjg1LFxuICAgIHByaW1hcnlDb2xvcjogMHg0Y2U4ZmYsXG4gICAgYWNjZW50Q29sb3I6IDB4ZThmYmZmLFxuICAgIGxlZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0ZXJuLWxlZy0xJyxcbiAgICAgICAgaW5kZXg6IDAsXG4gICAgICAgIGJhZGdlOiAnTGVnIDEgLyAzJyxcbiAgICAgICAgbmFtZTogJ0FyY3RpYyBDbGlmZnMgXHUyMTkyIFdlc3QgQWZyaWNhJyxcbiAgICAgICAgc2Vhc29uOiAnTGF0ZSBTdW1tZXInLFxuICAgICAgICBkaXN0YW5jZUttOiAyMDAwMCxcbiAgICAgICAgd29ybGRXaWR0aDogMjYwMCxcbiAgICAgICAgd29ybGRIZWlnaHQ6IDE2MDAsXG4gICAgICAgIHN0YXJ0OiB7IHg6IDM0MCwgeTogMjQwIH0sXG4gICAgICAgIGdvYWw6IHsgeDogMjIyMCwgeTogMTI4MCB9LFxuICAgICAgICBnb2FsTmFtZTogJ0NhbmFyeSBVcHdlbGxpbmcnLFxuICAgICAgICBnb2FsUmFkaXVzOiA5NixcbiAgICAgICAgYW1iaWVudFdpbmQ6IHsgeDogMjQsIHk6IDE0IH0sXG4gICAgICAgIHN1bkJhc2VBbmdsZURlZzogMTQ1LFxuICAgICAgICBicmllZmluZzogJ1JpZGUgdGhlIE5vcnRoIEF0bGFudGljIGpldCBzdHJlYW1zIHNvdXRoZWFzdCB0b3dhcmQgdGhlIHJpY2ggQ2FuYXJ5IEN1cnJlbnQgd2V0bGFuZHMuJyxcbiAgICAgICAgamV0U3RyZWFtczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndDEtajEnLFxuICAgICAgICAgICAgcG9pbnRzOiBbeyB4OiA0NjAsIHk6IDMxMCB9LCB7IHg6IDg2MCwgeTogNDcwIH0sIHsgeDogMTI0MCwgeTogNTQwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDgyLFxuICAgICAgICAgICAgc3RyZW5ndGg6IDE4NSxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAwLjIsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogMzYsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNTUsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QxLWoyJyxcbiAgICAgICAgICAgIHBvaW50czogW3sgeDogMTMyMCwgeTogNjkwIH0sIHsgeDogMTcwMCwgeTogODgwIH0sIHsgeDogMjA2MCwgeTogMTEyMCB9XSxcbiAgICAgICAgICAgIHdpZHRoOiA4NixcbiAgICAgICAgICAgIHN0cmVuZ3RoOiAxOTUsXG4gICAgICAgICAgICBwaGFzZU9mZnNldDogMS44LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25BbXA6IDQ0LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25GcmVxOiAwLjQ4LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0MS1qMy1zZWNyZXQnLFxuICAgICAgICAgICAgcG9pbnRzOiBbeyB4OiA5NjAsIHk6IDg0MCB9LCB7IHg6IDE0MjAsIHk6IDEwOTAgfSwgeyB4OiAxOTIwLCB5OiAxMjQwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDc4LFxuICAgICAgICAgICAgc3RyZW5ndGg6IDIxNSxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAwLjksXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogMjgsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNixcbiAgICAgICAgICAgIGhpZGRlblVudGlsU2NvdXRlZDogdHJ1ZSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBzdG9wb3ZlcnM6IFtcbiAgICAgICAgICB7IGlkOiAndDEtczEnLCBuYW1lOiAnQXpvcmVzIFNob2FscycsIHg6IDEwNjAsIHk6IDYyMCwgcmFkaXVzOiA3NCwga2luZDogJ3dldGxhbmQnIH0sXG4gICAgICAgICAgeyBpZDogJ3QxLXMyJywgbmFtZTogJ01hZGVpcmEgTGFnb29uJywgeDogMTY5MCwgeTogMTAyMCwgcmFkaXVzOiA3NCwga2luZDogJ3dldGxhbmQnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNpdGllczogW1xuICAgICAgICAgIHsgaWQ6ICd0MS1jMScsIG5hbWU6ICdMaXNib24gU2t5Z2xvdycsIHg6IDE0MjAsIHk6IDUzMCwgcmFkaXVzOiAxMTIsIGludGVuc2l0eTogMS4wIH0sXG4gICAgICAgICAgeyBpZDogJ3QxLWMyJywgbmFtZTogJ0Nhc2FibGFuY2EgUG9ydCcsIHg6IDE5NDAsIHk6IDg5MCwgcmFkaXVzOiAxMTgsIGludGVuc2l0eTogMS4wNSB9LFxuICAgICAgICBdLFxuICAgICAgICBzdG9ybXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QxLXN0MScsXG4gICAgICAgICAgICBuYW1lOiAnTm9ydGggQXRsYW50aWMgR2FsZScsXG4gICAgICAgICAgICBzdGFydFg6IDc4MCwgc3RhcnRZOiA3ODAsXG4gICAgICAgICAgICBlbmRYOiAxMTYwLCBlbmRZOiAyODAsXG4gICAgICAgICAgICByYWRpdXM6IDEwOCxcbiAgICAgICAgICAgIHNwZWVkOiAwLjQ1LFxuICAgICAgICAgICAgcGhhc2U6IDAuMCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndDEtc3QyJyxcbiAgICAgICAgICAgIG5hbWU6ICdTdWJ0cm9waWNhbCBTcXVhbGwnLFxuICAgICAgICAgICAgc3RhcnRYOiAxNTIwLCBzdGFydFk6IDEyNjAsXG4gICAgICAgICAgICBlbmRYOiAxODYwLCBlbmRZOiA2NDAsXG4gICAgICAgICAgICByYWRpdXM6IDExMixcbiAgICAgICAgICAgIHNwZWVkOiAwLjUsXG4gICAgICAgICAgICBwaGFzZTogMi4xLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Rlcm4tbGVnLTInLFxuICAgICAgICBpbmRleDogMSxcbiAgICAgICAgYmFkZ2U6ICdMZWcgMiAvIDMnLFxuICAgICAgICBuYW1lOiAnU291dGggQXRsYW50aWMgXHUyMTkyIEFudGFyY3RpYyBQYWNrIEljZScsXG4gICAgICAgIHNlYXNvbjogJ0F1c3RyYWwgU3ByaW5nJyxcbiAgICAgICAgZGlzdGFuY2VLbTogMTUwMDAsXG4gICAgICAgIHdvcmxkV2lkdGg6IDI3MDAsXG4gICAgICAgIHdvcmxkSGVpZ2h0OiAxNjUwLFxuICAgICAgICBzdGFydDogeyB4OiAzNjAsIHk6IDI2MCB9LFxuICAgICAgICBnb2FsOiB7IHg6IDIzNDAsIHk6IDEzNjAgfSxcbiAgICAgICAgZ29hbE5hbWU6ICdXZWRkZWxsIFNlYSBQYWNrIEljZScsXG4gICAgICAgIGdvYWxSYWRpdXM6IDk2LFxuICAgICAgICBhbWJpZW50V2luZDogeyB4OiAxOCwgeTogMjYgfSxcbiAgICAgICAgc3VuQmFzZUFuZ2xlRGVnOiAxODUsXG4gICAgICAgIGJyaWVmaW5nOiAnQ3Jvc3MgdGhlIFJvYXJpbmcgRm9ydGllcyBhbmQgZG9kZ2UgU291dGhlcm4gT2NlYW4gY3ljbG9uZXMgdG8gcmVhY2ggQW50YXJjdGljIHN1bW1lciBmZWVkaW5nIGdyb3VuZHMuJyxcbiAgICAgICAgamV0U3RyZWFtczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndDItajEnLFxuICAgICAgICAgICAgcG9pbnRzOiBbeyB4OiA0ODAsIHk6IDM2MCB9LCB7IHg6IDg5MCwgeTogNTIwIH0sIHsgeDogMTMwMCwgeTogNzQwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDgyLFxuICAgICAgICAgICAgc3RyZW5ndGg6IDE5NSxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAwLjQsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogNDYsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNjIsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QyLWoyJyxcbiAgICAgICAgICAgIHBvaW50czogW3sgeDogMTQyMCwgeTogODIwIH0sIHsgeDogMTgyMCwgeTogMTA0MCB9LCB7IHg6IDIyMTAsIHk6IDEyMzAgfV0sXG4gICAgICAgICAgICB3aWR0aDogODQsXG4gICAgICAgICAgICBzdHJlbmd0aDogMjEwLFxuICAgICAgICAgICAgcGhhc2VPZmZzZXQ6IDIuMixcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uQW1wOiA1MCxcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uRnJlcTogMC41NSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndDItajMtc2VjcmV0JyxcbiAgICAgICAgICAgIHBvaW50czogW3sgeDogMTA1MCwgeTogMTA1MCB9LCB7IHg6IDE1ODAsIHk6IDEyNTAgfSwgeyB4OiAyMTIwLCB5OiAxMzQwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDc4LFxuICAgICAgICAgICAgc3RyZW5ndGg6IDIyNSxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAxLjIsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogMzIsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNjgsXG4gICAgICAgICAgICBoaWRkZW5VbnRpbFNjb3V0ZWQ6IHRydWUsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3RvcG92ZXJzOiBbXG4gICAgICAgICAgeyBpZDogJ3QyLXMxJywgbmFtZTogJ0FzY2Vuc2lvbiBSZWVmJywgeDogMTA4MCwgeTogNjkwLCByYWRpdXM6IDcyLCBraW5kOiAnd2V0bGFuZCcgfSxcbiAgICAgICAgICB7IGlkOiAndDItczInLCBuYW1lOiAnU291dGggR2VvcmdpYSBLcmlsbCBCYW5rJywgeDogMTc4MCwgeTogMTEyMCwgcmFkaXVzOiA3NCwga2luZDogJ3dldGxhbmQnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNpdGllczogW1xuICAgICAgICAgIHsgaWQ6ICd0Mi1jMScsIG5hbWU6ICdDYXBlIFRvd24gQmVhY29uJywgeDogMTQ4MCwgeTogNjAwLCByYWRpdXM6IDExOCwgaW50ZW5zaXR5OiAxLjEgfSxcbiAgICAgICAgICB7IGlkOiAndDItYzInLCBuYW1lOiAnU291dGhlcm4gUG9ydCBBcnJheScsIHg6IDE5NjAsIHk6IDkwMCwgcmFkaXVzOiAxMTIsIGludGVuc2l0eTogMS4wNSB9LFxuICAgICAgICBdLFxuICAgICAgICBzdG9ybXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QyLXN0MScsXG4gICAgICAgICAgICBuYW1lOiAnUm9hcmluZyBGb3J0aWVzIEZyb250JyxcbiAgICAgICAgICAgIHN0YXJ0WDogODQwLCBzdGFydFk6IDk2MCxcbiAgICAgICAgICAgIGVuZFg6IDEyMjAsIGVuZFk6IDM2MCxcbiAgICAgICAgICAgIHJhZGl1czogMTE4LFxuICAgICAgICAgICAgc3BlZWQ6IDAuNTYsXG4gICAgICAgICAgICBwaGFzZTogMC42LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0Mi1zdDInLFxuICAgICAgICAgICAgbmFtZTogJ0FudGFyY3RpYyBDeWNsb25lJyxcbiAgICAgICAgICAgIHN0YXJ0WDogMTU2MCwgc3RhcnRZOiAxMzYwLFxuICAgICAgICAgICAgZW5kWDogMTk4MCwgZW5kWTogNzQwLFxuICAgICAgICAgICAgcmFkaXVzOiAxMjQsXG4gICAgICAgICAgICBzcGVlZDogMC41OCxcbiAgICAgICAgICAgIHBoYXNlOiAyLjYsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QyLXN0MycsXG4gICAgICAgICAgICBuYW1lOiAnUG9sYXIgVm9ydGV4IFNxdWFsbCcsXG4gICAgICAgICAgICBzdGFydFg6IDIwNDAsIHN0YXJ0WTogMTQyMCxcbiAgICAgICAgICAgIGVuZFg6IDIyMjAsIGVuZFk6IDk4MCxcbiAgICAgICAgICAgIHJhZGl1czogMTAyLFxuICAgICAgICAgICAgc3BlZWQ6IDAuNjIsXG4gICAgICAgICAgICBwaGFzZTogMS40LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Rlcm4tbGVnLTMnLFxuICAgICAgICBpbmRleDogMixcbiAgICAgICAgYmFkZ2U6ICdMZWcgMyAvIDMnLFxuICAgICAgICBuYW1lOiAnQW50YXJjdGljIEF1dHVtbiBcdTIxOTIgQXJjdGljIEJyZWVkaW5nIEdyb3VuZHMnLFxuICAgICAgICBzZWFzb246ICdCb3JlYWwgU3ByaW5nJyxcbiAgICAgICAgZGlzdGFuY2VLbTogMzUwMDAsXG4gICAgICAgIHdvcmxkV2lkdGg6IDI4MDAsXG4gICAgICAgIHdvcmxkSGVpZ2h0OiAxNzAwLFxuICAgICAgICBzdGFydDogeyB4OiAzNDAsIHk6IDE0MjAgfSxcbiAgICAgICAgZ29hbDogeyB4OiAyNDQwLCB5OiAyNzAgfSxcbiAgICAgICAgZ29hbE5hbWU6ICdHcmVlbmxhbmQgQnJlZWRpbmcgQ2xpZmZzJyxcbiAgICAgICAgZ29hbFJhZGl1czogOTgsXG4gICAgICAgIGFtYmllbnRXaW5kOiB7IHg6IDIyLCB5OiAtMTggfSxcbiAgICAgICAgc3VuQmFzZUFuZ2xlRGVnOiA1OCxcbiAgICAgICAgYnJpZWZpbmc6ICdDb21wbGV0ZSB0aGUgNzAsMDAwIGttIFMtY3VydmUgcmV0dXJuIHZveWFnZSEgQ2F0Y2ggdGhlIG5vcnRoYm91bmQgQXRsYW50aWMgdHJhZGUgd2luZHMgYmFjayB0byB0aGUgQXJjdGljLicsXG4gICAgICAgIGpldFN0cmVhbXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QzLWoxJyxcbiAgICAgICAgICAgIHBvaW50czogW3sgeDogNDYwLCB5OiAxMzIwIH0sIHsgeDogODgwLCB5OiAxMDkwIH0sIHsgeDogMTI2MCwgeTogOTgwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDg0LFxuICAgICAgICAgICAgc3RyZW5ndGg6IDIwNSxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAwLjAsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogNDYsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNTgsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QzLWoyJyxcbiAgICAgICAgICAgIHBvaW50czogW3sgeDogMTM2MCwgeTogOTEwIH0sIHsgeDogMTc0MCwgeTogNjkwIH0sIHsgeDogMjI0MCwgeTogMzkwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDg2LFxuICAgICAgICAgICAgc3RyZW5ndGg6IDIxNSxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAxLjksXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogNDgsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNjIsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QzLWozLXNlY3JldCcsXG4gICAgICAgICAgICBwb2ludHM6IFt7IHg6IDEwMjAsIHk6IDc0MCB9LCB7IHg6IDE1NjAsIHk6IDQ3MCB9LCB7IHg6IDIxODAsIHk6IDI5MCB9XSxcbiAgICAgICAgICAgIHdpZHRoOiA4MCxcbiAgICAgICAgICAgIHN0cmVuZ3RoOiAyMzAsXG4gICAgICAgICAgICBwaGFzZU9mZnNldDogMi43LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25BbXA6IDM0LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25GcmVxOiAwLjY1LFxuICAgICAgICAgICAgaGlkZGVuVW50aWxTY291dGVkOiB0cnVlLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN0b3BvdmVyczogW1xuICAgICAgICAgIHsgaWQ6ICd0My1zMScsIG5hbWU6ICdGYWxrbGFuZCBLZWxwIEJlZHMnLCB4OiA5NjAsIHk6IDExMjAsIHJhZGl1czogNzQsIGtpbmQ6ICd3ZXRsYW5kJyB9LFxuICAgICAgICAgIHsgaWQ6ICd0My1zMicsIG5hbWU6ICdTYXJnYXNzbyBEcmlmdCcsIHg6IDE2MjAsIHk6IDc2MCwgcmFkaXVzOiA3NCwga2luZDogJ3dldGxhbmQnIH0sXG4gICAgICAgICAgeyBpZDogJ3QzLXMzJywgbmFtZTogJ0ljZWxhbmRpYyBGam9yZCcsIHg6IDIwODAsIHk6IDQ4MCwgcmFkaXVzOiA3Miwga2luZDogJ3dldGxhbmQnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNpdGllczogW1xuICAgICAgICAgIHsgaWQ6ICd0My1jMScsIG5hbWU6ICdSaW8gQ29hc3RhbCBHbG93JywgeDogMTI4MCwgeTogMTE1MCwgcmFkaXVzOiAxMTgsIGludGVuc2l0eTogMS4xIH0sXG4gICAgICAgICAgeyBpZDogJ3QzLWMyJywgbmFtZTogJ0Vhc3QgQ29hc3QgTWVnYWxvcG9saXMnLCB4OiAxNjgwLCB5OiA0NjAsIHJhZGl1czogMTI2LCBpbnRlbnNpdHk6IDEuMTUgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Rvcm1zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0My1zdDEnLFxuICAgICAgICAgICAgbmFtZTogJ0VxdWF0b3JpYWwgQ29udmVyZ2VuY2UnLFxuICAgICAgICAgICAgc3RhcnRYOiAxMTQwLCBzdGFydFk6IDY0MCxcbiAgICAgICAgICAgIGVuZFg6IDE0ODAsIGVuZFk6IDEwNjAsXG4gICAgICAgICAgICByYWRpdXM6IDExNixcbiAgICAgICAgICAgIHNwZWVkOiAwLjU4LFxuICAgICAgICAgICAgcGhhc2U6IDAuNSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndDMtc3QyJyxcbiAgICAgICAgICAgIG5hbWU6ICdHdWxmIFN0cmVhbSBUZW1wZXN0JyxcbiAgICAgICAgICAgIHN0YXJ0WDogMTg0MCwgc3RhcnRZOiA5ODAsXG4gICAgICAgICAgICBlbmRYOiAyMDYwLCBlbmRZOiA0MjAsXG4gICAgICAgICAgICByYWRpdXM6IDEyMixcbiAgICAgICAgICAgIHNwZWVkOiAwLjY0LFxuICAgICAgICAgICAgcGhhc2U6IDIuMixcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIG1vbmFyY2g6IHtcbiAgICBpZDogJ21vbmFyY2gnLFxuICAgIG5hbWU6ICdNb25hcmNoIEJ1dHRlcmZseScsXG4gICAgc3VidGl0bGU6ICc0LUdlbmVyYXRpb24gQ29udGluZW50YWwgUmVsYXknLFxuICAgIHRvdGFsRGlzdGFuY2VLbTogMTAwMDAsXG4gICAgaW5pdGlhbEZsb2NrU2l6ZTogMTgsXG4gICAgYmFzZVNwZWVkOiAyMDUsXG4gICAgdHVyblJhdGU6IDYuOCxcbiAgICBmYXREcmFpblBlclNlYzogMi45NSxcbiAgICBwcmltYXJ5Q29sb3I6IDB4ZmZhNjNkLFxuICAgIGFjY2VudENvbG9yOiAweGZmZTRhOCxcbiAgICBsZWdzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbW9uYXJjaC1nZW4tMScsXG4gICAgICAgIGluZGV4OiAwLFxuICAgICAgICBiYWRnZTogJ0dlbiAxIC8gNCcsXG4gICAgICAgIG5hbWU6ICdPeWFtZWwgRm9yZXN0cyBcdTIxOTIgVGV4YXMgTWlsa3dlZWQnLFxuICAgICAgICBzZWFzb246ICdFYXJseSBTcHJpbmcnLFxuICAgICAgICBkaXN0YW5jZUttOiAyMjAwLFxuICAgICAgICB3b3JsZFdpZHRoOiAyNDAwLFxuICAgICAgICB3b3JsZEhlaWdodDogMTUwMCxcbiAgICAgICAgc3RhcnQ6IHsgeDogNDIwLCB5OiAxMjQwIH0sXG4gICAgICAgIGdvYWw6IHsgeDogMjAyMCwgeTogMzEwIH0sXG4gICAgICAgIGdvYWxOYW1lOiAnVGV4YXMgTWlsa3dlZWQgUHJhaXJpZXMnLFxuICAgICAgICBnb2FsUmFkaXVzOiA5NCxcbiAgICAgICAgYW1iaWVudFdpbmQ6IHsgeDogMTgsIHk6IC0xNCB9LFxuICAgICAgICBzdW5CYXNlQW5nbGVEZWc6IDc4LFxuICAgICAgICBicmllZmluZzogJ0dlbmVyYXRpb24gMSBhd2FrZW5zIGluIE1leGljby4gRm9sbG93IHlvdXIgc3VuLWF6aW11dGggY2xvY2sgbm9ydGhlYXN0IHRvIGJsb29taW5nIFRleGFzIG1pbGt3ZWVkLicsXG4gICAgICAgIGpldFN0cmVhbXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ20xLWoxJyxcbiAgICAgICAgICAgIHBvaW50czogW3sgeDogNTQwLCB5OiAxMTIwIH0sIHsgeDogOTYwLCB5OiA4OTAgfSwgeyB4OiAxMzgwLCB5OiA2OTAgfV0sXG4gICAgICAgICAgICB3aWR0aDogODIsXG4gICAgICAgICAgICBzdHJlbmd0aDogMTc1LFxuICAgICAgICAgICAgcGhhc2VPZmZzZXQ6IDAuMyxcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uQW1wOiAzNCxcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uRnJlcTogMC41MixcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbTEtajInLFxuICAgICAgICAgICAgcG9pbnRzOiBbeyB4OiAxNDQwLCB5OiA2NDAgfSwgeyB4OiAxNzIwLCB5OiA0OTAgfSwgeyB4OiAxOTQwLCB5OiAzNzAgfV0sXG4gICAgICAgICAgICB3aWR0aDogNzgsXG4gICAgICAgICAgICBzdHJlbmd0aDogMTgwLFxuICAgICAgICAgICAgcGhhc2VPZmZzZXQ6IDIuMCxcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uQW1wOiAzNixcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uRnJlcTogMC41OCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbTEtajMtc2VjcmV0JyxcbiAgICAgICAgICAgIHBvaW50czogW3sgeDogOTYwLCB5OiAxMDgwIH0sIHsgeDogMTQ2MCwgeTogOTIwIH0sIHsgeDogMTg2MCwgeTogNTQwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDc2LFxuICAgICAgICAgICAgc3RyZW5ndGg6IDIwMCxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAxLjEsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogMjgsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNixcbiAgICAgICAgICAgIGhpZGRlblVudGlsU2NvdXRlZDogdHJ1ZSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBzdG9wb3ZlcnM6IFtcbiAgICAgICAgICB7IGlkOiAnbTEtczEnLCBuYW1lOiAnU2llcnJhIE1hZHJlIE5lY3RhcicsIHg6IDEwMjAsIHk6IDg2MCwgcmFkaXVzOiA3NCwga2luZDogJ21pbGt3ZWVkJyB9LFxuICAgICAgICAgIHsgaWQ6ICdtMS1zMicsIG5hbWU6ICdSaW8gR3JhbmRlIEJsb29tcycsIHg6IDE1NDAsIHk6IDYxMCwgcmFkaXVzOiA3NCwga2luZDogJ21pbGt3ZWVkJyB9LFxuICAgICAgICBdLFxuICAgICAgICBjaXRpZXM6IFtcbiAgICAgICAgICB7IGlkOiAnbTEtYzEnLCBuYW1lOiAnTW9udGVycmV5IExpZ2h0cycsIHg6IDEyMjAsIHk6IDEwMTAsIHJhZGl1czogMTEyLCBpbnRlbnNpdHk6IDEuMCB9LFxuICAgICAgICAgIHsgaWQ6ICdtMS1jMicsIG5hbWU6ICdHdWxmIE1ldHJvIFNwcmF3bCcsIHg6IDE3NjAsIHk6IDc0MCwgcmFkaXVzOiAxMTYsIGludGVuc2l0eTogMS4wNSB9LFxuICAgICAgICBdLFxuICAgICAgICBzdG9ybXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ20xLXN0MScsXG4gICAgICAgICAgICBuYW1lOiAnU3ByaW5nIEd1bGYgU3F1YWxsJyxcbiAgICAgICAgICAgIHN0YXJ0WDogMTI0MCwgc3RhcnRZOiA0MjAsXG4gICAgICAgICAgICBlbmRYOiAxNDYwLCBlbmRZOiA4NjAsXG4gICAgICAgICAgICByYWRpdXM6IDEwNCxcbiAgICAgICAgICAgIHNwZWVkOiAwLjQ4LFxuICAgICAgICAgICAgcGhhc2U6IDAuNCxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtb25hcmNoLWdlbi0yJyxcbiAgICAgICAgaW5kZXg6IDEsXG4gICAgICAgIGJhZGdlOiAnR2VuIDIgLyA0JyxcbiAgICAgICAgbmFtZTogJ0NlbnRyYWwgUGxhaW5zIFx1MjE5MiBHcmVhdCBMYWtlcycsXG4gICAgICAgIHNlYXNvbjogJ0xhdGUgU3ByaW5nJyxcbiAgICAgICAgZGlzdGFuY2VLbTogMjQwMCxcbiAgICAgICAgd29ybGRXaWR0aDogMjUwMCxcbiAgICAgICAgd29ybGRIZWlnaHQ6IDE1NTAsXG4gICAgICAgIHN0YXJ0OiB7IHg6IDM4MCwgeTogMTI2MCB9LFxuICAgICAgICBnb2FsOiB7IHg6IDIxMjAsIHk6IDI5MCB9LFxuICAgICAgICBnb2FsTmFtZTogJ0dyZWF0IExha2VzIE1lYWRvd3MnLFxuICAgICAgICBnb2FsUmFkaXVzOiA5NCxcbiAgICAgICAgYW1iaWVudFdpbmQ6IHsgeDogMjAsIHk6IC0xNiB9LFxuICAgICAgICBzdW5CYXNlQW5nbGVEZWc6IDY0LFxuICAgICAgICBicmllZmluZzogJ0dlbmVyYXRpb24gMiBjcm9zc2VzIHRoZSBDZW50cmFsIEZseXdheS4gVXNlIFNwbGl0IEZsb2NrIHRvIHRocmVhZCBwYXN0IGJyaWdodCBtZXRyb3BvbGl0YW4gbGlnaHQgbWF6ZXMuJyxcbiAgICAgICAgamV0U3RyZWFtczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbTItajEnLFxuICAgICAgICAgICAgcG9pbnRzOiBbeyB4OiA1MjAsIHk6IDExNTAgfSwgeyB4OiA5NjAsIHk6IDkyMCB9LCB7IHg6IDEzNjAsIHk6IDc4MCB9XSxcbiAgICAgICAgICAgIHdpZHRoOiA4MCxcbiAgICAgICAgICAgIHN0cmVuZ3RoOiAxODUsXG4gICAgICAgICAgICBwaGFzZU9mZnNldDogMC44LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25BbXA6IDQwLFxuICAgICAgICAgICAgb3NjaWxsYXRpb25GcmVxOiAwLjU2LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtMi1qMicsXG4gICAgICAgICAgICBwb2ludHM6IFt7IHg6IDE0NTAsIHk6IDcxMCB9LCB7IHg6IDE3OTAsIHk6IDUxMCB9LCB7IHg6IDIwNjAsIHk6IDM2MCB9XSxcbiAgICAgICAgICAgIHdpZHRoOiA4MixcbiAgICAgICAgICAgIHN0cmVuZ3RoOiAxOTUsXG4gICAgICAgICAgICBwaGFzZU9mZnNldDogMi4zLFxuICAgICAgICAgICAgb3NjaWxsYXRpb25BbXA6IDQyLFxuICAgICAgICAgICAgb3NjaWxsYXRpb25GcmVxOiAwLjYsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ20yLWozLXNlY3JldCcsXG4gICAgICAgICAgICBwb2ludHM6IFt7IHg6IDkyMCwgeTogNzIwIH0sIHsgeDogMTM4MCwgeTogNDUwIH0sIHsgeDogMTkyMCwgeTogMzEwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDc4LFxuICAgICAgICAgICAgc3RyZW5ndGg6IDIxMCxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAxLjUsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogMzAsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNjUsXG4gICAgICAgICAgICBoaWRkZW5VbnRpbFNjb3V0ZWQ6IHRydWUsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3RvcG92ZXJzOiBbXG4gICAgICAgICAgeyBpZDogJ20yLXMxJywgbmFtZTogJ1RhbGxncmFzcyBNaWxrd2VlZCcsIHg6IDEwNDAsIHk6IDg4MCwgcmFkaXVzOiA3Miwga2luZDogJ21pbGt3ZWVkJyB9LFxuICAgICAgICAgIHsgaWQ6ICdtMi1zMicsIG5hbWU6ICdQcmFpcmllIFJpdmVyIFN0cmlwJywgeDogMTY0MCwgeTogNTgwLCByYWRpdXM6IDcyLCBraW5kOiAnbWlsa3dlZWQnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNpdGllczogW1xuICAgICAgICAgIHsgaWQ6ICdtMi1jMScsIG5hbWU6ICdEYWxsYXMtRm9ydCBXb3J0aCBNYXplJywgeDogMTAyMCwgeTogMTEyMCwgcmFkaXVzOiAxMTgsIGludGVuc2l0eTogMS4wOCB9LFxuICAgICAgICAgIHsgaWQ6ICdtMi1jMicsIG5hbWU6ICdNaWR3ZXN0IEh1YiBMaWdodHMnLCB4OiAxNTIwLCB5OiA4NDAsIHJhZGl1czogMTIyLCBpbnRlbnNpdHk6IDEuMTIgfSxcbiAgICAgICAgICB7IGlkOiAnbTItYzMnLCBuYW1lOiAnTGFrZXNob3JlIEdyaWQnLCB4OiAxODkwLCB5OiA1NjAsIHJhZGl1czogMTEwLCBpbnRlbnNpdHk6IDEuMDUgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Rvcm1zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtMi1zdDEnLFxuICAgICAgICAgICAgbmFtZTogJ1BsYWlucyBTdXBlcmNlbGwnLFxuICAgICAgICAgICAgc3RhcnRYOiAxMTYwLCBzdGFydFk6IDUwMCxcbiAgICAgICAgICAgIGVuZFg6IDE0MjAsIGVuZFk6IDk2MCxcbiAgICAgICAgICAgIHJhZGl1czogMTE0LFxuICAgICAgICAgICAgc3BlZWQ6IDAuNTYsXG4gICAgICAgICAgICBwaGFzZTogMC4yLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtMi1zdDInLFxuICAgICAgICAgICAgbmFtZTogJ0dyZWF0IExha2VzIFNxdWFsbCcsXG4gICAgICAgICAgICBzdGFydFg6IDE3MjAsIHN0YXJ0WTogMjgwLFxuICAgICAgICAgICAgZW5kWDogMTk2MCwgZW5kWTogNzQwLFxuICAgICAgICAgICAgcmFkaXVzOiAxMDgsXG4gICAgICAgICAgICBzcGVlZDogMC41NCxcbiAgICAgICAgICAgIHBoYXNlOiAyLjAsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbW9uYXJjaC1nZW4tMycsXG4gICAgICAgIGluZGV4OiAyLFxuICAgICAgICBiYWRnZTogJ0dlbiAzIC8gNCcsXG4gICAgICAgIG5hbWU6ICdOb3J0aGVybiBNZWFkb3dzIFx1MjE5MiBCb3JlYWwgRWRnZScsXG4gICAgICAgIHNlYXNvbjogJ0hpZ2ggU3VtbWVyJyxcbiAgICAgICAgZGlzdGFuY2VLbTogMTgwMCxcbiAgICAgICAgd29ybGRXaWR0aDogMjQ1MCxcbiAgICAgICAgd29ybGRIZWlnaHQ6IDE1MDAsXG4gICAgICAgIHN0YXJ0OiB7IHg6IDM4MCwgeTogMTE4MCB9LFxuICAgICAgICBnb2FsOiB7IHg6IDIwODAsIHk6IDMxMCB9LFxuICAgICAgICBnb2FsTmFtZTogJ05vcnRoZXJuIE1pbGt3ZWVkIFNhbmN0dWFyeScsXG4gICAgICAgIGdvYWxSYWRpdXM6IDk0LFxuICAgICAgICBhbWJpZW50V2luZDogeyB4OiAxNiwgeTogLTEyIH0sXG4gICAgICAgIHN1bkJhc2VBbmdsZURlZzogNDUsXG4gICAgICAgIGJyaWVmaW5nOiAnR2VuZXJhdGlvbiAzIGV4cGFuZHMgdG8gcGVhayBub3J0aGVybiBzdW1tZXIgcmFuZ2UuIFJlZnVlbCBhdCB3aWxkZmxvd2VycyBhbmQgc2VuZCBzY291dHMgYWhlYWQuJyxcbiAgICAgICAgamV0U3RyZWFtczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbTMtajEnLFxuICAgICAgICAgICAgcG9pbnRzOiBbeyB4OiA1MjAsIHk6IDEwNjAgfSwgeyB4OiA5NjAsIHk6IDgxMCB9LCB7IHg6IDEzODAsIHk6IDY1MCB9XSxcbiAgICAgICAgICAgIHdpZHRoOiA4MixcbiAgICAgICAgICAgIHN0cmVuZ3RoOiAxODUsXG4gICAgICAgICAgICBwaGFzZU9mZnNldDogMC41LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25BbXA6IDQyLFxuICAgICAgICAgICAgb3NjaWxsYXRpb25GcmVxOiAwLjU4LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtMy1qMicsXG4gICAgICAgICAgICBwb2ludHM6IFt7IHg6IDE0NjAsIHk6IDYxMCB9LCB7IHg6IDE3NjAsIHk6IDQ3MCB9LCB7IHg6IDIwMTAsIHk6IDM1MCB9XSxcbiAgICAgICAgICAgIHdpZHRoOiA4MCxcbiAgICAgICAgICAgIHN0cmVuZ3RoOiAxOTAsXG4gICAgICAgICAgICBwaGFzZU9mZnNldDogMi4xLFxuICAgICAgICAgICAgb3NjaWxsYXRpb25BbXA6IDM4LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25GcmVxOiAwLjYsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ20zLWozLXNlY3JldCcsXG4gICAgICAgICAgICBwb2ludHM6IFt7IHg6IDEwNjAsIHk6IDEwMjAgfSwgeyB4OiAxNTIwLCB5OiA4NDAgfSwgeyB4OiAxOTYwLCB5OiA0OTAgfV0sXG4gICAgICAgICAgICB3aWR0aDogNzgsXG4gICAgICAgICAgICBzdHJlbmd0aDogMjE1LFxuICAgICAgICAgICAgcGhhc2VPZmZzZXQ6IDEuMCxcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uQW1wOiAzMixcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uRnJlcTogMC42NCxcbiAgICAgICAgICAgIGhpZGRlblVudGlsU2NvdXRlZDogdHJ1ZSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBzdG9wb3ZlcnM6IFtcbiAgICAgICAgICB7IGlkOiAnbTMtczEnLCBuYW1lOiAnQ2xvdmVyIFZhbGxleScsIHg6IDEwNjAsIHk6IDc4MCwgcmFkaXVzOiA3NCwga2luZDogJ21pbGt3ZWVkJyB9LFxuICAgICAgICAgIHsgaWQ6ICdtMy1zMicsIG5hbWU6ICdCaXJjaCBNZWFkb3cnLCB4OiAxNjIwLCB5OiA1NDAsIHJhZGl1czogNzQsIGtpbmQ6ICdtaWxrd2VlZCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY2l0aWVzOiBbXG4gICAgICAgICAgeyBpZDogJ20zLWMxJywgbmFtZTogJ1N0LiBMYXdyZW5jZSBDb3JyaWRvcicsIHg6IDE0MDAsIHk6IDgyMCwgcmFkaXVzOiAxMTgsIGludGVuc2l0eTogMS4xIH0sXG4gICAgICAgICAgeyBpZDogJ20zLWMyJywgbmFtZTogJ05vcnRoZXJuIEluZHVzdHJpYWwgUGFyaycsIHg6IDE3ODAsIHk6IDY2MCwgcmFkaXVzOiAxMTAsIGludGVuc2l0eTogMS4wNSB9LFxuICAgICAgICBdLFxuICAgICAgICBzdG9ybXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ20zLXN0MScsXG4gICAgICAgICAgICBuYW1lOiAnU3VtbWVyIERlcmVjaG8nLFxuICAgICAgICAgICAgc3RhcnRYOiA5MDAsIHN0YXJ0WTogNDQwLFxuICAgICAgICAgICAgZW5kWDogMTI4MCwgZW5kWTogOTYwLFxuICAgICAgICAgICAgcmFkaXVzOiAxMTYsXG4gICAgICAgICAgICBzcGVlZDogMC41OCxcbiAgICAgICAgICAgIHBoYXNlOiAxLjEsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ20zLXN0MicsXG4gICAgICAgICAgICBuYW1lOiAnQm9yZWFsIFRodW5kZXJoZWFkJyxcbiAgICAgICAgICAgIHN0YXJ0WDogMTY4MCwgc3RhcnRZOiAyNjAsXG4gICAgICAgICAgICBlbmRYOiAxOTYwLCBlbmRZOiA3MjAsXG4gICAgICAgICAgICByYWRpdXM6IDExMixcbiAgICAgICAgICAgIHNwZWVkOiAwLjYsXG4gICAgICAgICAgICBwaGFzZTogMi44LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21vbmFyY2gtZ2VuLTQnLFxuICAgICAgICBpbmRleDogMyxcbiAgICAgICAgYmFkZ2U6ICdHZW4gNCAvIDQnLFxuICAgICAgICBuYW1lOiAnU3VwZXIgR2VuZXJhdGlvbiBcdTIxOTIgT3lhbWVsIFJldHVybicsXG4gICAgICAgIHNlYXNvbjogJ0F1dHVtbicsXG4gICAgICAgIGRpc3RhbmNlS206IDM2MDAsXG4gICAgICAgIHdvcmxkV2lkdGg6IDI4MDAsXG4gICAgICAgIHdvcmxkSGVpZ2h0OiAxNjgwLFxuICAgICAgICBzdGFydDogeyB4OiAyNDIwLCB5OiAyODAgfSxcbiAgICAgICAgZ29hbDogeyB4OiAzODAsIHk6IDEzODAgfSxcbiAgICAgICAgZ29hbE5hbWU6ICdPeWFtZWwgRmlyIE92ZXJ3aW50ZXJpbmcgRm9yZXN0JyxcbiAgICAgICAgZ29hbFJhZGl1czogOTgsXG4gICAgICAgIGFtYmllbnRXaW5kOiB7IHg6IC0yNCwgeTogMTggfSxcbiAgICAgICAgc3VuQmFzZUFuZ2xlRGVnOiAyMjIsXG4gICAgICAgIGJyaWVmaW5nOiAnVGhlIGxlZ2VuZGFyeSA0dGggU3VwZXIgR2VuZXJhdGlvbiBmbGllcyAzLDYwMCBrbSBzb3V0aCBpbiBhIHNpbmdsZSBlcGljIGF1dHVtbiBwdXNoIGJhY2sgdG8gdGhlIE95YW1lbCBzYW5jdHVhcnkhJyxcbiAgICAgICAgamV0U3RyZWFtczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbTQtajEnLFxuICAgICAgICAgICAgcG9pbnRzOiBbeyB4OiAyMjYwLCB5OiAzNjAgfSwgeyB4OiAxODIwLCB5OiA1OTAgfSwgeyB4OiAxNDYwLCB5OiA3NjAgfV0sXG4gICAgICAgICAgICB3aWR0aDogODQsXG4gICAgICAgICAgICBzdHJlbmd0aDogMjA1LFxuICAgICAgICAgICAgcGhhc2VPZmZzZXQ6IDAuMixcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uQW1wOiA0NixcbiAgICAgICAgICAgIG9zY2lsbGF0aW9uRnJlcTogMC42LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtNC1qMicsXG4gICAgICAgICAgICBwb2ludHM6IFt7IHg6IDEzNjAsIHk6IDg0MCB9LCB7IHg6IDk2MCwgeTogMTA5MCB9LCB7IHg6IDUyMCwgeTogMTMxMCB9XSxcbiAgICAgICAgICAgIHdpZHRoOiA4NixcbiAgICAgICAgICAgIHN0cmVuZ3RoOiAyMTUsXG4gICAgICAgICAgICBwaGFzZU9mZnNldDogMS43LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25BbXA6IDQ4LFxuICAgICAgICAgICAgb3NjaWxsYXRpb25GcmVxOiAwLjY0LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtNC1qMy1zZWNyZXQnLFxuICAgICAgICAgICAgcG9pbnRzOiBbeyB4OiAxODgwLCB5OiA4ODAgfSwgeyB4OiAxMzIwLCB5OiAxMTYwIH0sIHsgeDogNjQwLCB5OiAxMzUwIH1dLFxuICAgICAgICAgICAgd2lkdGg6IDgwLFxuICAgICAgICAgICAgc3RyZW5ndGg6IDIzMCxcbiAgICAgICAgICAgIHBoYXNlT2Zmc2V0OiAyLjUsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkFtcDogMzQsXG4gICAgICAgICAgICBvc2NpbGxhdGlvbkZyZXE6IDAuNjgsXG4gICAgICAgICAgICBoaWRkZW5VbnRpbFNjb3V0ZWQ6IHRydWUsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3RvcG92ZXJzOiBbXG4gICAgICAgICAgeyBpZDogJ200LXMxJywgbmFtZTogJ096YXJrIEF1dHVtbiBBc3RlcicsIHg6IDE3NDAsIHk6IDY2MCwgcmFkaXVzOiA3NCwga2luZDogJ21pbGt3ZWVkJyB9LFxuICAgICAgICAgIHsgaWQ6ICdtNC1zMicsIG5hbWU6ICdIaWxsIENvdW50cnkgR29sZGVucm9kJywgeDogMTE0MCwgeTogOTgwLCByYWRpdXM6IDc0LCBraW5kOiAnbWlsa3dlZWQnIH0sXG4gICAgICAgICAgeyBpZDogJ200LXMzJywgbmFtZTogJ1NpZXJyYSBGb290aGlsbHMnLCB4OiA3NDAsIHk6IDEyMTAsIHJhZGl1czogNzIsIGtpbmQ6ICdtaWxrd2VlZCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY2l0aWVzOiBbXG4gICAgICAgICAgeyBpZDogJ200LWMxJywgbmFtZTogJ0hlYXJ0bGFuZCBNZXRybyBHcmlkJywgeDogMTUyMCwgeTogNTQwLCByYWRpdXM6IDEyMiwgaW50ZW5zaXR5OiAxLjEyIH0sXG4gICAgICAgICAgeyBpZDogJ200LWMyJywgbmFtZTogJ1RleGFzIENvcnJpZG9yIEdsb3cnLCB4OiAxMTgwLCB5OiAxMjIwLCByYWRpdXM6IDEyNCwgaW50ZW5zaXR5OiAxLjE1IH0sXG4gICAgICAgICAgeyBpZDogJ200LWMzJywgbmFtZTogJ0hpZ2hsYW5kIENpdHkgTGlnaHRzJywgeDogNzYwLCB5OiA5NDAsIHJhZGl1czogMTE0LCBpbnRlbnNpdHk6IDEuMDggfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Rvcm1zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtNC1zdDEnLFxuICAgICAgICAgICAgbmFtZTogJ0F1dHVtbiBDb2xkIEZyb250JyxcbiAgICAgICAgICAgIHN0YXJ0WDogMTk2MCwgc3RhcnRZOiA4NDAsXG4gICAgICAgICAgICBlbmRYOiAxNjIwLCBlbmRZOiAzNjAsXG4gICAgICAgICAgICByYWRpdXM6IDExOCxcbiAgICAgICAgICAgIHNwZWVkOiAwLjYsXG4gICAgICAgICAgICBwaGFzZTogMC4zLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtNC1zdDInLFxuICAgICAgICAgICAgbmFtZTogJ0d1bGYgVHJvcGljYWwgU3Rvcm0nLFxuICAgICAgICAgICAgc3RhcnRYOiAxMzgwLCBzdGFydFk6IDEzNDAsXG4gICAgICAgICAgICBlbmRYOiAxMDIwLCBlbmRZOiA3NDAsXG4gICAgICAgICAgICByYWRpdXM6IDEyNCxcbiAgICAgICAgICAgIHNwZWVkOiAwLjYyLFxuICAgICAgICAgICAgcGhhc2U6IDIuMCxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxufTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEpldFdob29zaEF0ID0gMDtcbiAgcHJpdmF0ZSBsYXN0UmVmdWVsQ2hpbWVBdCA9IDA7XG4gIHByaXZhdGUgbGFzdFN0b3JtV2FybkF0ID0gMDtcbiAgcHJpdmF0ZSBsYXN0Q2l0eVN0YXRpY0F0ID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdqZXRzdHJlYW1fd2F5ZmFyZXJzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9taWdyYXRpb24ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQ1LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjQwLCB0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTgwLCB0ICsgMC4wNTUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCB0KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMDY1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMDcpO1xuICB9XG5cbiAgcHVibGljIHBsYXlKZXRzdHJlYW1XaG9vc2goKTogdm9pZCB7XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdEpldFdob29zaEF0IDwgNjUwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0SmV0V2hvb3NoQXQgPSBub3c7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gRmlsdGVyZWQgbm9pc2UgYnVyc3QgZm9yIGNyaXNwIHdpbmQgcnVzaFxuICAgIGNvbnN0IGR1cmF0aW9uID0gMC41MjtcbiAgICBjb25zdCBidWZMZW4gPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyYXRpb24pO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmTGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZkxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAwLjc7XG4gICAgfVxuXG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuUS5zZXRWYWx1ZUF0VGltZSgyLjYsIHQpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCB0KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQ1MCwgdCArIDAuMjIpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg1MjAsIHQgKyBkdXJhdGlvbik7XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjI0LCB0ICsgMC4xMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBkdXJhdGlvbik7XG5cbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgbm9pc2Uuc3RhcnQodCk7XG4gICAgbm9pc2Uuc3RvcCh0ICsgZHVyYXRpb24pO1xuXG4gICAgLy8gU3VidGxlIGFpcnkgaGFybW9uaWMgc2hlZW5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9nID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMy4yNSwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc4My45OSwgdCArIDAuMyk7XG4gICAgb2cuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgb2cuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA2LCB0ICsgMC4wOCk7XG4gICAgb2cuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zNik7XG4gICAgb3NjLmNvbm5lY3Qob2cpO1xuICAgIG9nLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMzgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlSZWZ1ZWxDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0UmVmdWVsQ2hpbWVBdCA8IDU1MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFJlZnVlbENoaW1lQXQgPSBub3c7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTldO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSB0ICsgaWR4ICogMC4wNjU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgc3RhcnQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjM0KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjM2KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2NvdXRQaW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHI7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIFs4ODAsIDEzMTguNV0uZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzdGFydCA9IHQgKyBpZHggKiAwLjE7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAxLjA2LCBzdGFydCArIDAuMzUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgc3RhcnQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3BsaXRGbHV0dGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHI7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBzdGFydCA9IHQgKyBpICogMC4wNDU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM2MCArIGkgKiA5NSwgc3RhcnQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDIyMCArIGkgKiA3MCwgc3RhcnQgKyAwLjA1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEzLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjA2KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjA2NSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTdG9ybVdhcm5pbmcoKTogdm9pZCB7XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFN0b3JtV2FybkF0IDwgOTAwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0U3Rvcm1XYXJuQXQgPSBub3c7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5OCwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDUyLCB0ICsgMC4zNSk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAsIHQpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yLCB0ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjM4KTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjQpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDaXR5U3RhdGljKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RDaXR5U3RhdGljQXQgPCA5NTApIHJldHVybjtcbiAgICB0aGlzLmxhc3RDaXR5U3RhdGljQXQgPSBub3c7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI5MCwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgyNDUsIHQgKyAwLjE0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDMxMCwgdCArIDAuMjYpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wOCwgdCArIDAuMDMpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yOCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMyk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdvYWxGYW5mYXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHI7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSB0ICsgaWR4ICogMC4wOTU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHN0YXJ0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjU1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjU4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmFpbFRvbmUoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzM0OS4yMywgMzExLjEzLCAyNjEuNjNdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSB0ICsgaWR4ICogMC4xMztcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBzdGFydCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0ICsgMC4zNik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgMC40KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBIdWRTbmFwc2hvdCwgU2F2ZURhdGEsIFNwZWNpZXNJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydENhbXBhaWduOiAoc3BlY2llczogU3BlY2llc0lkKSA9PiB2b2lkO1xuICBvblNwbGl0RmxvY2s6ICgpID0+IHZvaWQ7XG4gIG9uU2VuZFNjb3V0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uT3Blbk1lbnU6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxQcmltYXJ5OiAoKSA9PiB2b2lkO1xuICBvbk1vZGFsU2Vjb25kYXJ5OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ2FyZDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBiZXN0VGVybkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiZXN0TW9uYXJjaEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cm9sc1N0cmlwRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkU3BlY2llc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRHZW5QaWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExlZ05hbWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRGlzdGFuY2VFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUHJvZ3Jlc3NGaWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEZhdFZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRGYXRGaWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEZsb2NrVmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlVmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNlYXNvbkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdW5BbmdsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW5OZWVkbGVFbDogRWxlbWVudCB8IG51bGw7XG4gIHByaXZhdGUgc3RhdHVzUGlsbEVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blNwbGl0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzdWJTcGxpdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBrZXlTcGxpdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TY291dDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3ViU2NvdXRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUga2V5U2NvdXRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaWNvblNvdW5kT246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGljb25Tb3VuZE9mZjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RhbEtpY2tlckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQm9keUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN0YXQxRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsTGJsMUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN0YXQyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsTGJsMkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN0YXQzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsTGJsM0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Nb2RhbFByaW1hcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk1vZGFsU2Vjb25kYXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlcjogYm9vbGVhbjtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMucmVxKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5odWRMYXllciA9IHRoaXMucmVxKCdodWQtbGF5ZXInKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheSA9IHRoaXMucmVxKCdtb2RhbC1vdmVybGF5Jyk7XG4gICAgdGhpcy5tb2RhbENhcmQgPSB0aGlzLnJlcSgnbW9kYWwtY2FyZCcpO1xuXG4gICAgdGhpcy5iZXN0VGVybkVsID0gdGhpcy5yZXEoJ2Jlc3QtdGVybicpO1xuICAgIHRoaXMuYmVzdE1vbmFyY2hFbCA9IHRoaXMucmVxKCdiZXN0LW1vbmFyY2gnKTtcbiAgICB0aGlzLmNvbnRyb2xzU3RyaXBFbCA9IHRoaXMucmVxKCdjb250cm9scy1zdHJpcCcpO1xuXG4gICAgdGhpcy5odWRTcGVjaWVzRWwgPSB0aGlzLnJlcSgnaHVkLXNwZWNpZXMnKTtcbiAgICB0aGlzLmh1ZEdlblBpbGxFbCA9IHRoaXMucmVxKCdodWQtZ2VuLXBpbGwnKTtcbiAgICB0aGlzLmh1ZExlZ05hbWVFbCA9IHRoaXMucmVxKCdodWQtbGVnLW5hbWUnKTtcbiAgICB0aGlzLmh1ZERpc3RhbmNlRWwgPSB0aGlzLnJlcSgnaHVkLWRpc3RhbmNlJyk7XG4gICAgdGhpcy5odWRQcm9ncmVzc0ZpbGxFbCA9IHRoaXMucmVxKCdodWQtcHJvZ3Jlc3MtZmlsbCcpO1xuICAgIHRoaXMuaHVkRmF0VmFsRWwgPSB0aGlzLnJlcSgnaHVkLWZhdC12YWwnKTtcbiAgICB0aGlzLmh1ZEZhdEZpbGxFbCA9IHRoaXMucmVxKCdodWQtZmF0LWZpbGwnKTtcbiAgICB0aGlzLmh1ZEZsb2NrVmFsRWwgPSB0aGlzLnJlcSgnaHVkLWZsb2NrLXZhbCcpO1xuICAgIHRoaXMuaHVkU2NvcmVWYWxFbCA9IHRoaXMucmVxKCdodWQtc2NvcmUtdmFsJyk7XG4gICAgdGhpcy5odWRTZWFzb25FbCA9IHRoaXMucmVxKCdodWQtc2Vhc29uJyk7XG4gICAgdGhpcy5odWRTdW5BbmdsZUVsID0gdGhpcy5yZXEoJ2h1ZC1zdW4tYW5nbGUnKTtcbiAgICB0aGlzLnN1bk5lZWRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bi1uZWVkbGUnKTtcbiAgICB0aGlzLnN0YXR1c1BpbGxFbCA9IHRoaXMucmVxKCdzdGF0dXMtcGlsbCcpO1xuXG4gICAgdGhpcy5idG5TcGxpdCA9IHRoaXMucmVxKCdidG4tc3BsaXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnN1YlNwbGl0RWwgPSB0aGlzLnJlcSgnc3ViLXNwbGl0Jyk7XG4gICAgdGhpcy5rZXlTcGxpdEVsID0gdGhpcy5yZXEoJ2tleS1zcGxpdCcpO1xuICAgIHRoaXMuYnRuU2NvdXQgPSB0aGlzLnJlcSgnYnRuLXNjb3V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zdWJTY291dEVsID0gdGhpcy5yZXEoJ3N1Yi1zY291dCcpO1xuICAgIHRoaXMua2V5U2NvdXRFbCA9IHRoaXMucmVxKCdrZXktc2NvdXQnKTtcbiAgICB0aGlzLmljb25Tb3VuZE9uID0gdGhpcy5yZXEoJ2ljb24tc291bmQtb24nKTtcbiAgICB0aGlzLmljb25Tb3VuZE9mZiA9IHRoaXMucmVxKCdpY29uLXNvdW5kLW9mZicpO1xuXG4gICAgdGhpcy5tb2RhbEtpY2tlckVsID0gdGhpcy5yZXEoJ21vZGFsLWtpY2tlcicpO1xuICAgIHRoaXMubW9kYWxUaXRsZUVsID0gdGhpcy5yZXEoJ21vZGFsLXRpdGxlJyk7XG4gICAgdGhpcy5tb2RhbEJvZHlFbCA9IHRoaXMucmVxKCdtb2RhbC1ib2R5Jyk7XG4gICAgdGhpcy5tb2RhbFN0YXQxRWwgPSB0aGlzLnJlcSgnbW9kYWwtc3RhdC0xJyk7XG4gICAgdGhpcy5tb2RhbExibDFFbCA9IHRoaXMucmVxKCdtb2RhbC1sYmwtMScpO1xuICAgIHRoaXMubW9kYWxTdGF0MkVsID0gdGhpcy5yZXEoJ21vZGFsLXN0YXQtMicpO1xuICAgIHRoaXMubW9kYWxMYmwyRWwgPSB0aGlzLnJlcSgnbW9kYWwtbGJsLTInKTtcbiAgICB0aGlzLm1vZGFsU3RhdDNFbCA9IHRoaXMucmVxKCdtb2RhbC1zdGF0LTMnKTtcbiAgICB0aGlzLm1vZGFsTGJsM0VsID0gdGhpcy5yZXEoJ21vZGFsLWxibC0zJyk7XG4gICAgdGhpcy5idG5Nb2RhbFByaW1hcnkgPSB0aGlzLnJlcSgnYnRuLW1vZGFsLXByaW1hcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk1vZGFsU2Vjb25kYXJ5ID0gdGhpcy5yZXEoJ2J0bi1tb2RhbC1zZWNvbmRhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuICAgIHRoaXMuYXBwbHlQb2ludGVyQ29weSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgVUkgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5UG9pbnRlckNvcHkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNDb2Fyc2VQb2ludGVyKSB7XG4gICAgICB0aGlzLmNvbnRyb2xzU3RyaXBFbC5pbm5lckhUTUwgPVxuICAgICAgICAnPHNwYW4+PHN0cm9uZz5TdGVlcjo8L3N0cm9uZz4gVG91Y2ggJiBEcmFnIGFueXdoZXJlPC9zcGFuPicgK1xuICAgICAgICAnPHNwYW4+PHN0cm9uZz5TcGxpdCBGbG9jazo8L3N0cm9uZz4gVGFwIFNwbGl0IGJ1dHRvbjwvc3Bhbj4nICtcbiAgICAgICAgJzxzcGFuPjxzdHJvbmc+U2VuZCBTY291dDo8L3N0cm9uZz4gVGFwIFNjb3V0IGF0IHNhbmN0dWFyaWVzPC9zcGFuPic7XG4gICAgICB0aGlzLmtleVNwbGl0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmtleVNjb3V0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMucmVxKCdidG4tc3RhcnQtdGVybicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydENhbXBhaWduKCd0ZXJuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5yZXEoJ2J0bi1zdGFydC1tb25hcmNoJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0Q2FtcGFpZ24oJ21vbmFyY2gnKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blNwbGl0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNwbGl0RmxvY2soKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blNjb3V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbmRTY291dCgpO1xuICAgIH0pO1xuICAgIHRoaXMucmVxKCdidG4tbXV0ZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlZFZpc3VhbChtdXRlZCk7XG4gICAgfSk7XG4gICAgdGhpcy5yZXEoJ2J0bi1tZW51JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uT3Blbk1lbnUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bk1vZGFsUHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTW9kYWxQcmltYXJ5KCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Nb2RhbFNlY29uZGFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTW9kYWxTZWNvbmRhcnkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZFZpc3VhbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaWNvblNvdW5kT24uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgbXV0ZWQpO1xuICAgIHRoaXMuaWNvblNvdW5kT2ZmLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU2F2ZUJhZGdlcyhzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuYmVzdFRlcm5FbC50ZXh0Q29udGVudCA9IHNhdmUuY29tcGxldGVkVGVyblxuICAgICAgPyBgQ2xlYXJlZCBcdTAwQjcgJHtzYXZlLmJlc3RTY29yZVRlcm4udG9Mb2NhbGVTdHJpbmcoKX1gXG4gICAgICA6IGBCZXN0OiAke3NhdmUuYmVzdFNjb3JlVGVybi50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgdGhpcy5iZXN0TW9uYXJjaEVsLnRleHRDb250ZW50ID0gc2F2ZS5jb21wbGV0ZWRNb25hcmNoXG4gICAgICA/IGBDbGVhcmVkIFx1MDBCNyAke3NhdmUuYmVzdFNjb3JlTW9uYXJjaC50b0xvY2FsZVN0cmluZygpfWBcbiAgICAgIDogYEJlc3Q6ICR7c2F2ZS5iZXN0U2NvcmVNb25hcmNoLnRvTG9jYWxlU3RyaW5nKCl9YDtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93SHVkKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd01vZGFsKG9wdHM6IHtcbiAgICBraWNrZXI6IHN0cmluZztcbiAgICB0aXRsZTogc3RyaW5nO1xuICAgIGJvZHk6IHN0cmluZztcbiAgICBzdGF0czogQXJyYXk8eyB2YWx1ZTogc3RyaW5nOyBsYWJlbDogc3RyaW5nIH0+O1xuICAgIHByaW1hcnlMYWJlbDogc3RyaW5nO1xuICAgIHNlY29uZGFyeUxhYmVsOiBzdHJpbmc7XG4gICAgaXNGYWlsdXJlPzogYm9vbGVhbjtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxDYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2ZhaWwnLCBCb29sZWFuKG9wdHMuaXNGYWlsdXJlKSk7XG4gICAgdGhpcy5tb2RhbEtpY2tlckVsLnRleHRDb250ZW50ID0gb3B0cy5raWNrZXI7XG4gICAgdGhpcy5tb2RhbFRpdGxlRWwudGV4dENvbnRlbnQgPSBvcHRzLnRpdGxlO1xuICAgIHRoaXMubW9kYWxCb2R5RWwudGV4dENvbnRlbnQgPSBvcHRzLmJvZHk7XG5cbiAgICBjb25zdCBzMCA9IG9wdHMuc3RhdHNbMF0gPz8geyB2YWx1ZTogJy0nLCBsYWJlbDogJycgfTtcbiAgICBjb25zdCBzMSA9IG9wdHMuc3RhdHNbMV0gPz8geyB2YWx1ZTogJy0nLCBsYWJlbDogJycgfTtcbiAgICBjb25zdCBzMiA9IG9wdHMuc3RhdHNbMl0gPz8geyB2YWx1ZTogJy0nLCBsYWJlbDogJycgfTtcbiAgICB0aGlzLm1vZGFsU3RhdDFFbC50ZXh0Q29udGVudCA9IHMwLnZhbHVlO1xuICAgIHRoaXMubW9kYWxMYmwxRWwudGV4dENvbnRlbnQgPSBzMC5sYWJlbDtcbiAgICB0aGlzLm1vZGFsU3RhdDJFbC50ZXh0Q29udGVudCA9IHMxLnZhbHVlO1xuICAgIHRoaXMubW9kYWxMYmwyRWwudGV4dENvbnRlbnQgPSBzMS5sYWJlbDtcbiAgICB0aGlzLm1vZGFsU3RhdDNFbC50ZXh0Q29udGVudCA9IHMyLnZhbHVlO1xuICAgIHRoaXMubW9kYWxMYmwzRWwudGV4dENvbnRlbnQgPSBzMi5sYWJlbDtcblxuICAgIHRoaXMuYnRuTW9kYWxQcmltYXJ5LnRleHRDb250ZW50ID0gb3B0cy5wcmltYXJ5TGFiZWw7XG4gICAgdGhpcy5idG5Nb2RhbFNlY29uZGFyeS50ZXh0Q29udGVudCA9IG9wdHMuc2Vjb25kYXJ5TGFiZWw7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUh1ZChoOiBIdWRTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuaHVkU3BlY2llc0VsLnRleHRDb250ZW50ID0gaC5zcGVjaWVzTmFtZTtcbiAgICB0aGlzLmh1ZFNwZWNpZXNFbC5jbGFzc0xpc3QudG9nZ2xlKCdtb25hcmNoJywgaC5zcGVjaWVzID09PSAnbW9uYXJjaCcpO1xuICAgIHRoaXMuaHVkR2VuUGlsbEVsLnRleHRDb250ZW50ID0gaC5sZWdCYWRnZTtcbiAgICB0aGlzLmh1ZExlZ05hbWVFbC50ZXh0Q29udGVudCA9IGgubGVnTmFtZTtcbiAgICB0aGlzLmh1ZERpc3RhbmNlRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCgwLCBNYXRoLnJvdW5kKGguZGlzdGFuY2VSZW1haW5pbmdLbSkpLnRvTG9jYWxlU3RyaW5nKCl9IGttYDtcbiAgICB0aGlzLmh1ZFByb2dyZXNzRmlsbEVsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBoLnByb2dyZXNzMDEpKSAqIDEwMCl9JWA7XG5cbiAgICBjb25zdCBmYXQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoaC5mYXRQY3QpKSk7XG4gICAgdGhpcy5odWRGYXRWYWxFbC50ZXh0Q29udGVudCA9IGAke2ZhdH0lYDtcbiAgICB0aGlzLmh1ZEZhdEZpbGxFbC5zdHlsZS53aWR0aCA9IGAke2ZhdH0lYDtcbiAgICBpZiAoZmF0ID4gNTUpIHtcbiAgICAgIHRoaXMuaHVkRmF0RmlsbEVsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9ICcjM2VmMjliJztcbiAgICB9IGVsc2UgaWYgKGZhdCA+IDI2KSB7XG4gICAgICB0aGlzLmh1ZEZhdEZpbGxFbC5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSAnI2ZmYjg0ZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkRmF0RmlsbEVsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9ICcjZmY1YzdhJztcbiAgICB9XG5cbiAgICB0aGlzLmh1ZEZsb2NrVmFsRWwudGV4dENvbnRlbnQgPSBgJHtoLmZsb2NrU2l6ZX0vJHtoLm1heEZsb2NrU2l6ZX1gO1xuICAgIHRoaXMuaHVkU2NvcmVWYWxFbC50ZXh0Q29udGVudCA9IE1hdGgucm91bmQoaC5zY29yZSkudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICB0aGlzLmh1ZFNlYXNvbkVsLnRleHRDb250ZW50ID0gaC5zZWFzb247XG4gICAgY29uc3Qgbm9ybUFuZ2xlID0gKChNYXRoLnJvdW5kKGguc3VuQW5nbGVEZWcpICUgMzYwKSArIDM2MCkgJSAzNjA7XG4gICAgdGhpcy5odWRTdW5BbmdsZUVsLnRleHRDb250ZW50ID0gYFNVTiAke25vcm1BbmdsZX1cdTAwQjBgO1xuICAgIGlmICh0aGlzLnN1bk5lZWRsZUVsKSB7XG4gICAgICB0aGlzLnN1bk5lZWRsZUVsLnNldEF0dHJpYnV0ZSgndHJhbnNmb3JtJywgYHJvdGF0ZSgke25vcm1BbmdsZX0gMjAgMjApYCk7XG4gICAgfVxuXG4gICAgLy8gU3BsaXQgYnV0dG9uIHN0YXRlXG4gICAgdGhpcy5idG5TcGxpdC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBoLmlzU3BsaXQpO1xuICAgIGlmIChoLmlzU3BsaXQpIHtcbiAgICAgIHRoaXMuYnRuU3BsaXQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3ViU3BsaXRFbC50ZXh0Q29udGVudCA9IGBBY3RpdmUgXHUwMEI3ICR7aC5zcGxpdFRpbWVMZWZ0LnRvRml4ZWQoMSl9cyBsZWZ0YDtcbiAgICB9IGVsc2UgaWYgKGguc3BsaXRDb29sZG93biA+IDAuMDUpIHtcbiAgICAgIHRoaXMuYnRuU3BsaXQuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zdWJTcGxpdEVsLnRleHRDb250ZW50ID0gYFJlZ3JvdXBpbmcgXHUwMEI3ICR7aC5zcGxpdENvb2xkb3duLnRvRml4ZWQoMSl9c2A7XG4gICAgfSBlbHNlIGlmIChoLmZhdFBjdCA8IDEwKSB7XG4gICAgICB0aGlzLmJ0blNwbGl0LmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3ViU3BsaXRFbC50ZXh0Q29udGVudCA9ICdOZWVkIDEwJSBmYXQgcmVzZXJ2ZXMnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0blNwbGl0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnN1YlNwbGl0RWwudGV4dENvbnRlbnQgPSAnRG9kZ2UgaGF6YXJkcyBcdTAwQjcgLTglIGZhdCc7XG4gICAgfVxuXG4gICAgLy8gU2NvdXQgYnV0dG9uIHN0YXRlXG4gICAgY29uc3Qgc2NvdXRSZWFkeSA9IGguc2NvdXRDb29sZG93biA8PSAwLjA1IHx8IGguaW5TdG9wb3ZlcjtcbiAgICB0aGlzLmJ0blNjb3V0LmRpc2FibGVkID0gIXNjb3V0UmVhZHkgJiYgIWguc2NvdXRBY3RpdmU7XG4gICAgdGhpcy5idG5TY291dC5jbGFzc0xpc3QudG9nZ2xlKCdzY291dC1yZWFkeScsIGguaW5TdG9wb3ZlciAmJiAhaC5zY291dEFjdGl2ZSk7XG4gICAgdGhpcy5idG5TY291dC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBoLnNjb3V0QWN0aXZlKTtcbiAgICBpZiAoaC5zY291dEFjdGl2ZSkge1xuICAgICAgdGhpcy5zdWJTY291dEVsLnRleHRDb250ZW50ID0gJ1JlY29uIGFjdGl2ZSBcdTAwQjcgcGF0aHMgbGl0JztcbiAgICB9IGVsc2UgaWYgKGguaW5TdG9wb3Zlcikge1xuICAgICAgdGhpcy5zdWJTY291dEVsLnRleHRDb250ZW50ID0gJ1N0b3BvdmVyIFJlYWR5ISBTZW5kIGFoZWFkJztcbiAgICB9IGVsc2UgaWYgKGguc2NvdXRDb29sZG93biA+IDAuMDUpIHtcbiAgICAgIHRoaXMuc3ViU2NvdXRFbC50ZXh0Q29udGVudCA9IGBSZWFkeSBpbiAke01hdGguY2VpbChoLnNjb3V0Q29vbGRvd24pfXMgKG9yIHN0b3BvdmVyKWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3ViU2NvdXRFbC50ZXh0Q29udGVudCA9ICdSZXZlYWwgdGFpbHdpbmRzICYgc3Rvcm1zJztcbiAgICB9XG5cbiAgICAvLyBTdGF0dXMgcGlsbFxuICAgIGlmIChoLnN0YXR1c01lc3NhZ2UpIHtcbiAgICAgIHRoaXMuc3RhdHVzUGlsbEVsLnRleHRDb250ZW50ID0gaC5zdGF0dXNNZXNzYWdlO1xuICAgICAgdGhpcy5zdGF0dXNQaWxsRWwuY2xhc3NOYW1lID0gYHZpc2libGUgJHtoLnN0YXR1c1RvbmV9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0dXNQaWxsRWwuY2xhc3NOYW1lID0gJyc7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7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QUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUMvRCxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsTUFDakU7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQy9ELEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsS0FBTSxHQUFHLEtBQUs7QUFBQSxRQUMvRCxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFLO0FBQUEsUUFDL0QsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQy9ELEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsTUFDM0M7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLEtBQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQy9ELEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUMvRCxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFLO0FBQUEsUUFDL0QsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxLQUFNLEdBQUcsS0FBSztBQUFBLFFBQy9ELEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsTUFDM0M7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQy9ELEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUMvRCxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBR08sTUFBTSwyQkFBNEM7QUFBQSxJQUN2RDtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQy9ELEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUMvRCxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDL0QsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQy9ELEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUs7QUFBQSxRQUMvRCxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUFHLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQUcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDL0QsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFBRyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxNQUMzQztBQUFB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YUFBSyxnQkFBZ0IsUUFBUSxTQUFTLFFBQVEsT0FBTyxLQUFLO0FBQzFELHNCQUFjO0FBQ2QsV0FBRyxVQUFVO0FBQUEsVUFDWCxRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxNQUFNLFFBQVE7QUFBQSxVQUNkLE9BQU87QUFBQSxZQUNMLEVBQUUsT0FBTyxHQUFHLFFBQVEsZ0JBQWdCLGVBQWUsQ0FBQyxPQUFPLE9BQU8sUUFBUTtBQUFBLFlBQzFFLEVBQUUsT0FBTyxHQUFHLFFBQVEsTUFBTSxLQUFLLE9BQU8sV0FBVztBQUFBLFlBQ2pELEVBQUUsT0FBTyxHQUFHLFFBQVEsU0FBUyxJQUFJLE9BQU8sYUFBYTtBQUFBLFVBQ3ZEO0FBQUEsVUFDQSxjQUFjO0FBQUEsVUFDZCxnQkFBZ0I7QUFBQSxVQUNoQixXQUFXO0FBQUEsUUFDYixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUVELFVBQU0sT0FBTyxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLE1BQ1Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxLQUFLO0FBQUEsSUFDZixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUNqQixZQUFNLFVBQVUsSUFBSTtBQUFBLElBQ3RCLENBQUM7QUFDRCxTQUFLLFFBQVEsaUJBQWlCLHdCQUF3QixNQUFNO0FBQzFELFlBQU0sVUFBVSxLQUFLO0FBQUEsSUFDdkIsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxNQUFNLGlCQUFpQjtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFNLGVBQWUsRUFBRTtBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sVUFBVSxJQUFJO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLFVBQVUsS0FBSztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxjQUFjLFNBQW9CO0FBQ2hDLFdBQUcsUUFBUTtBQUNYLGNBQU0sY0FBYyxPQUFPO0FBQUEsTUFDN0I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
