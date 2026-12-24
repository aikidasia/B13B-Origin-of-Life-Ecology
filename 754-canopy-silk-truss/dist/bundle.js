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

  // ../tmp/pf-build-phaser-shim-V78UqD/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-V78UqD/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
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

  // src/levels.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var LEVELS = [
    {
      index: 0,
      name: "Sunlit Gap",
      subtitle: "Level 1 \xB7 Canopy Awakening",
      hint: "Drag between glowing nodes to weave ant chains, pull the leaves close, then WEAVE SILK!",
      antBudget: 30,
      monsoonSeconds: 55,
      proofSeconds: 4.5,
      maxChainLength: 360,
      preDrizzle: 0,
      wind: {
        period: 8,
        baseForceX: 12,
        gustForceX: 52,
        gustForceY: 8,
        alternating: false
      },
      branches: [
        {
          id: "b_left",
          thickness: 26,
          points: [
            { x: -20, y: 500 },
            { x: 155, y: 460 },
            { x: 280, y: 435 }
          ]
        },
        {
          id: "b_right",
          thickness: 26,
          points: [
            { x: 1300, y: 500 },
            { x: 1125, y: 460 },
            { x: 1e3, y: 435 }
          ]
        },
        {
          id: "b_top",
          thickness: 20,
          points: [
            { x: 460, y: -15 },
            { x: 560, y: 110 },
            { x: 640, y: 145 },
            { x: 750, y: 115 },
            { x: 860, y: -15 }
          ]
        }
      ],
      branchAnchors: [
        { id: "ba_l1", x: 230, y: 446 },
        { id: "ba_r1", x: 1050, y: 446 },
        { id: "ba_top", x: 640, y: 145 }
      ],
      leaves: [
        {
          id: "leaf_l",
          pivot: { x: 280, y: 435 },
          restAngleDeg: -42,
          length: 335,
          width: 96,
          stiffness: 1.35,
          maxDeflectDeg: 40,
          colorHex: 4176208,
          anchors: [
            { id: "ll_mid", t: 0.52, offset: -22 },
            { id: "ll_tip", t: 0.92, offset: 0, isSeamNode: true },
            { id: "ll_low", t: 0.64, offset: 26 }
          ]
        },
        {
          id: "leaf_r",
          pivot: { x: 1e3, y: 435 },
          restAngleDeg: -138,
          length: 335,
          width: 96,
          stiffness: 1.35,
          maxDeflectDeg: 40,
          colorHex: 4901213,
          anchors: [
            { id: "lr_mid", t: 0.52, offset: 22 },
            { id: "lr_tip", t: 0.92, offset: 0, isSeamNode: true },
            { id: "lr_low", t: 0.64, offset: -26 }
          ]
        }
      ],
      targetSeams: [
        {
          id: "seam_1",
          nodeA: "ll_tip",
          nodeB: "lr_tip",
          sealDistance: 140,
          label: "Crown Seam"
        }
      ]
    },
    {
      index: 1,
      name: "Crosswind Canopy",
      subtitle: "Level 2 \xB7 Gusty Span",
      hint: "Triangulate your ant chains to the overhead branches to brace against strong crosswinds!",
      antBudget: 42,
      monsoonSeconds: 55,
      proofSeconds: 5.5,
      maxChainLength: 400,
      preDrizzle: 0.08,
      wind: {
        period: 6.5,
        baseForceX: 20,
        gustForceX: 98,
        gustForceY: 16,
        alternating: true
      },
      branches: [
        {
          id: "b_left",
          thickness: 28,
          points: [
            { x: -20, y: 530 },
            { x: 140, y: 490 },
            { x: 255, y: 465 }
          ]
        },
        {
          id: "b_right",
          thickness: 28,
          points: [
            { x: 1300, y: 520 },
            { x: 1140, y: 480 },
            { x: 1025, y: 455 }
          ]
        },
        {
          id: "b_upper_l",
          thickness: 20,
          points: [
            { x: 260, y: -20 },
            { x: 400, y: 120 },
            { x: 475, y: 158 }
          ]
        },
        {
          id: "b_upper_r",
          thickness: 20,
          points: [
            { x: 1020, y: -20 },
            { x: 880, y: 120 },
            { x: 805, y: 158 }
          ]
        }
      ],
      branchAnchors: [
        { id: "ba_l1", x: 205, y: 476 },
        { id: "ba_r1", x: 1075, y: 466 },
        { id: "ba_ul", x: 475, y: 158 },
        { id: "ba_ur", x: 805, y: 158 }
      ],
      leaves: [
        {
          id: "leaf_l",
          pivot: { x: 255, y: 465 },
          restAngleDeg: -46,
          length: 355,
          width: 98,
          stiffness: 1.5,
          maxDeflectDeg: 44,
          colorHex: 3519306,
          anchors: [
            { id: "ll_top", t: 0.48, offset: -26 },
            { id: "ll_tip", t: 0.92, offset: 0, isSeamNode: true },
            { id: "ll_bot", t: 0.68, offset: 26 }
          ]
        },
        {
          id: "leaf_r",
          pivot: { x: 1025, y: 455 },
          restAngleDeg: -134,
          length: 355,
          width: 98,
          stiffness: 1.5,
          maxDeflectDeg: 44,
          colorHex: 4572248,
          anchors: [
            { id: "lr_top", t: 0.48, offset: 26 },
            { id: "lr_tip", t: 0.92, offset: 0, isSeamNode: true },
            { id: "lr_bot", t: 0.68, offset: -26 }
          ]
        }
      ],
      targetSeams: [
        {
          id: "seam_1",
          nodeA: "ll_tip",
          nodeB: "lr_tip",
          sealDistance: 144,
          label: "Ridge Seam"
        }
      ]
    },
    {
      index: 2,
      name: "Twin-Leaf Arch",
      subtitle: "Level 3 \xB7 Dual Canopy Dome",
      hint: "Seal both left and right seams around the suspended center leaf before the monsoon hits!",
      antBudget: 56,
      monsoonSeconds: 65,
      proofSeconds: 6,
      maxChainLength: 360,
      preDrizzle: 0.14,
      wind: {
        period: 6,
        baseForceX: 22,
        gustForceX: 105,
        gustForceY: 20,
        alternating: true
      },
      branches: [
        {
          id: "b_left",
          thickness: 26,
          points: [
            { x: -20, y: 505 },
            { x: 120, y: 468 },
            { x: 220, y: 445 }
          ]
        },
        {
          id: "b_right",
          thickness: 26,
          points: [
            { x: 1300, y: 505 },
            { x: 1160, y: 468 },
            { x: 1060, y: 445 }
          ]
        },
        {
          id: "b_center_top",
          thickness: 22,
          points: [
            { x: 640, y: -20 },
            { x: 640, y: 115 },
            { x: 640, y: 165 }
          ]
        }
      ],
      branchAnchors: [
        { id: "ba_l", x: 175, y: 456 },
        { id: "ba_r", x: 1105, y: 456 },
        { id: "ba_top_l", x: 560, y: 140 },
        { id: "ba_top_r", x: 720, y: 140 }
      ],
      leaves: [
        {
          id: "leaf_l",
          pivot: { x: 220, y: 445 },
          restAngleDeg: -46,
          length: 305,
          width: 90,
          stiffness: 1.45,
          maxDeflectDeg: 40,
          colorHex: 3782734,
          anchors: [
            { id: "ll_mid", t: 0.52, offset: -22 },
            { id: "ll_tip", t: 0.92, offset: 0, isSeamNode: true },
            { id: "ll_low", t: 0.66, offset: 24 }
          ]
        },
        {
          id: "leaf_c",
          pivot: { x: 640, y: 165 },
          restAngleDeg: 90,
          length: 210,
          width: 136,
          stiffness: 1.25,
          maxDeflectDeg: 32,
          colorHex: 5427546,
          anchors: [
            { id: "lc_left", t: 0.72, offset: 54, isSeamNode: true },
            { id: "lc_right", t: 0.72, offset: -54, isSeamNode: true },
            { id: "lc_tip", t: 0.94, offset: 0 }
          ]
        },
        {
          id: "leaf_r",
          pivot: { x: 1060, y: 445 },
          restAngleDeg: -134,
          length: 305,
          width: 90,
          stiffness: 1.45,
          maxDeflectDeg: 40,
          colorHex: 3782734,
          anchors: [
            { id: "lr_mid", t: 0.52, offset: 22 },
            { id: "lr_tip", t: 0.92, offset: 0, isSeamNode: true },
            { id: "lr_low", t: 0.66, offset: -24 }
          ]
        }
      ],
      targetSeams: [
        {
          id: "seam_l",
          nodeA: "ll_tip",
          nodeB: "lc_left",
          sealDistance: 138,
          label: "West Seam"
        },
        {
          id: "seam_r",
          nodeA: "lc_right",
          nodeB: "lr_tip",
          sealDistance: 138,
          label: "East Seam"
        }
      ]
    },
    {
      index: 3,
      name: "Monsoon Citadel",
      subtitle: "Level 4 \xB7 Living Fortress",
      hint: "Anchor all 3 seams into a braced fortress\u2014unsealed gaps pool heavy monsoon rain!",
      antBudget: 76,
      monsoonSeconds: 75,
      proofSeconds: 6.5,
      maxChainLength: 380,
      preDrizzle: 0.2,
      wind: {
        period: 5.5,
        baseForceX: 28,
        gustForceX: 125,
        gustForceY: 22,
        alternating: true
      },
      branches: [
        {
          id: "b_left",
          thickness: 28,
          points: [
            { x: -20, y: 415 },
            { x: 135, y: 382 },
            { x: 275, y: 360 }
          ]
        },
        {
          id: "b_right",
          thickness: 28,
          points: [
            { x: 1300, y: 415 },
            { x: 1145, y: 382 },
            { x: 1005, y: 360 }
          ]
        },
        {
          id: "b_low_l",
          thickness: 22,
          points: [
            { x: -20, y: 615 },
            { x: 205, y: 590 },
            { x: 385, y: 580 }
          ]
        },
        {
          id: "b_low_r",
          thickness: 22,
          points: [
            { x: 1300, y: 615 },
            { x: 1075, y: 590 },
            { x: 895, y: 580 }
          ]
        },
        {
          id: "b_crown",
          thickness: 20,
          points: [
            { x: 520, y: -15 },
            { x: 640, y: 120 },
            { x: 760, y: -15 }
          ]
        }
      ],
      branchAnchors: [
        { id: "ba_ul", x: 215, y: 370 },
        { id: "ba_ur", x: 1065, y: 370 },
        { id: "ba_crown", x: 640, y: 120 },
        { id: "ba_bl", x: 325, y: 584 },
        { id: "ba_br", x: 955, y: 584 }
      ],
      leaves: [
        {
          id: "leaf_ul",
          pivot: { x: 275, y: 360 },
          restAngleDeg: -42,
          length: 345,
          width: 90,
          stiffness: 1.55,
          maxDeflectDeg: 42,
          colorHex: 3519306,
          anchors: [
            { id: "lul_mid", t: 0.48, offset: -22 },
            { id: "lul_tip", t: 0.92, offset: 0, isSeamNode: true },
            { id: "lul_low", t: 0.68, offset: 28, isSeamNode: true }
          ]
        },
        {
          id: "leaf_ur",
          pivot: { x: 1005, y: 360 },
          restAngleDeg: -138,
          length: 345,
          width: 90,
          stiffness: 1.55,
          maxDeflectDeg: 42,
          colorHex: 4375125,
          anchors: [
            { id: "lur_mid", t: 0.48, offset: 22 },
            { id: "lur_tip", t: 0.92, offset: 0, isSeamNode: true },
            { id: "lur_low", t: 0.68, offset: -28, isSeamNode: true }
          ]
        },
        {
          id: "leaf_bl",
          pivot: { x: 385, y: 580 },
          restAngleDeg: -120,
          length: 225,
          width: 82,
          stiffness: 1.35,
          maxDeflectDeg: 52,
          colorHex: 2989634,
          anchors: [
            { id: "lbl_mid", t: 0.52, offset: 20 },
            { id: "lbl_tip", t: 0.92, offset: 0, isSeamNode: true }
          ]
        },
        {
          id: "leaf_br",
          pivot: { x: 895, y: 580 },
          restAngleDeg: -60,
          length: 225,
          width: 82,
          stiffness: 1.35,
          maxDeflectDeg: 52,
          colorHex: 2989634,
          anchors: [
            { id: "lbr_mid", t: 0.52, offset: -20 },
            { id: "lbr_tip", t: 0.92, offset: 0, isSeamNode: true }
          ]
        }
      ],
      targetSeams: [
        {
          id: "seam_top",
          nodeA: "lul_tip",
          nodeB: "lur_tip",
          sealDistance: 142,
          label: "Roof Seam"
        },
        {
          id: "seam_wl",
          nodeA: "lul_low",
          nodeB: "lbl_tip",
          sealDistance: 138,
          label: "West Wall"
        },
        {
          id: "seam_wr",
          nodeA: "lur_low",
          nodeB: "lbr_tip",
          sealDistance: 138,
          label: "East Wall"
        }
      ]
    }
  ];

  // src/physics/TrussSim.ts
  var PIXELS_PER_ANT = 36;
  var TrussSim = class {
    level;
    leaves = /* @__PURE__ */ new Map();
    nodes = /* @__PURE__ */ new Map();
    chains = [];
    seams = [];
    elapsed = 0;
    monsoonTimeLeft = 0;
    monsoonActive = false;
    delugeTimeLeft = 22;
    proofTimeLeft = 0;
    proofActive = false;
    windForceX = 0;
    windForceY = 0;
    gustIntensity = 0;
    // 0..1
    windForecastDir = 1;
    // +1 right, -1 left
    antsUsed = 0;
    maxTension = 0;
    finished = false;
    outcome = "none";
    defeatReason = "";
    chainIdSeq = 0;
    lastGustNotified = false;
    callbacks;
    constructor(level, callbacks = {}) {
      this.level = level;
      this.callbacks = callbacks;
      this.reset(level);
    }
    reset(level) {
      this.level = level;
      this.leaves.clear();
      this.nodes.clear();
      this.chains = [];
      this.seams = [];
      this.elapsed = 0;
      this.monsoonTimeLeft = level.monsoonSeconds;
      this.monsoonActive = false;
      this.delugeTimeLeft = 24;
      this.proofTimeLeft = level.proofSeconds;
      this.proofActive = false;
      this.windForceX = level.wind.baseForceX;
      this.windForceY = 0;
      this.gustIntensity = 0;
      this.windForecastDir = 1;
      this.antsUsed = 0;
      this.maxTension = 0;
      this.finished = false;
      this.outcome = "none";
      this.defeatReason = "";
      this.chainIdSeq = 0;
      this.lastGustNotified = false;
      for (const ba of level.branchAnchors) {
        this.nodes.set(ba.id, {
          id: ba.id,
          kind: "branch",
          isSeamNode: false,
          x: ba.x,
          y: ba.y,
          vx: 0,
          vy: 0
        });
      }
      for (const ld of level.leaves) {
        const restAngle = ld.restAngleDeg * Math.PI / 180;
        const leaf = {
          def: ld,
          angle: restAngle,
          restAngle,
          angularVel: 0,
          maxDeflect: ld.maxDeflectDeg * Math.PI / 180,
          waterLoad: 0,
          flutterPhase: Math.random() * Math.PI * 2
        };
        this.leaves.set(ld.id, leaf);
        for (const a of ld.anchors) {
          this.nodes.set(a.id, {
            id: a.id,
            kind: "leaf",
            leafId: ld.id,
            t: a.t,
            offset: a.offset,
            isSeamNode: Boolean(a.isSeamNode),
            x: 0,
            y: 0,
            vx: 0,
            vy: 0
          });
        }
      }
      this.syncLeafNodePositions(0.016);
      for (const ts of level.targetSeams) {
        const nA = this.nodes.get(ts.nodeA);
        const nB = this.nodes.get(ts.nodeB);
        const dist = nA && nB ? Math.hypot(nB.x - nA.x, nB.y - nA.y) : 999;
        this.seams.push({
          def: ts,
          sealed: false,
          weaveProgress: 0,
          currentDistance: dist,
          readyToSeal: dist <= ts.sealDistance,
          waterPool: 0,
          lockedLength: ts.sealDistance
        });
      }
    }
    get antsRemaining() {
      return Math.max(0, this.level.antBudget - this.antsUsed);
    }
    estimateAntCost(nodeAId, nodeBId) {
      if (nodeAId === nodeBId) {
        return { valid: false, cost: 0, distance: 0, reason: "Same anchor" };
      }
      const nA = this.nodes.get(nodeAId);
      const nB = this.nodes.get(nodeBId);
      if (!nA || !nB) {
        return { valid: false, cost: 0, distance: 0, reason: "Invalid anchor" };
      }
      if (nA.kind === "leaf" && nB.kind === "leaf" && nA.leafId === nB.leafId) {
        return { valid: false, cost: 0, distance: 0, reason: "Same leaf" };
      }
      const dup = this.chains.some(
        (c) => !c.snapped && (c.nodeAId === nodeAId && c.nodeBId === nodeBId || c.nodeAId === nodeBId && c.nodeBId === nodeAId)
      );
      if (dup) {
        return { valid: false, cost: 0, distance: 0, reason: "Already linked" };
      }
      const distance = Math.hypot(nB.x - nA.x, nB.y - nA.y);
      if (distance > this.level.maxChainLength) {
        return { valid: false, cost: 0, distance, reason: "Too far" };
      }
      const cost = Math.max(3, Math.ceil(distance / PIXELS_PER_ANT));
      if (cost > this.antsRemaining) {
        return { valid: false, cost, distance, reason: "Not enough ants" };
      }
      return { valid: true, cost, distance };
    }
    addChain(nodeAId, nodeBId) {
      const est = this.estimateAntCost(nodeAId, nodeBId);
      if (!est.valid) return null;
      const nA = this.nodes.get(nodeAId);
      const nB = this.nodes.get(nodeBId);
      const bothLeaves = nA.kind === "leaf" && nB.kind === "leaf";
      const contractFactor = bothLeaves ? 0.38 : 0.96;
      const restLength = Math.max(42, est.distance * contractFactor);
      const points = [];
      const segs = est.cost;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const px = nA.x + (nB.x - nA.x) * f;
        const sag = Math.sin(f * Math.PI) * Math.min(20, est.distance * 0.08);
        const py = nA.y + (nB.y - nA.y) * f + sag;
        points.push({ x: px, y: py, prevX: px, prevY: py });
      }
      const chain = {
        id: `chain_${++this.chainIdSeq}`,
        nodeAId,
        nodeBId,
        antCount: est.cost,
        restLength,
        initialLength: est.distance,
        tension: 0.15,
        overloadTimer: 0,
        snapped: false,
        points,
        animPhase: Math.random() * Math.PI * 2
      };
      this.chains.push(chain);
      this.antsUsed += est.cost;
      return chain;
    }
    removeChain(chainId) {
      const idx = this.chains.findIndex((c) => c.id === chainId);
      if (idx === -1) return false;
      const chain = this.chains[idx];
      if (!chain.snapped) {
        this.antsUsed = Math.max(0, this.antsUsed - chain.antCount);
      }
      this.chains.splice(idx, 1);
      return true;
    }
    undoLastChain() {
      for (let i = this.chains.length - 1; i >= 0; i--) {
        if (!this.chains[i].snapped) {
          return this.removeChain(this.chains[i].id);
        }
      }
      return false;
    }
    clearAllChains() {
      this.chains = [];
      this.antsUsed = 0;
    }
    weaveSeam(seamId) {
      const seam = this.seams.find((s) => s.def.id === seamId);
      if (!seam || seam.sealed || !seam.readyToSeal) return false;
      seam.sealed = true;
      seam.weaveProgress = 0.02;
      seam.waterPool = 0;
      seam.lockedLength = Math.max(36, Math.min(seam.currentDistance, seam.def.sealDistance * 0.92));
      this.callbacks.onSeamSealed?.(seam);
      if (this.seams.every((s) => s.sealed) && !this.proofActive) {
        this.proofActive = true;
        this.proofTimeLeft = this.level.proofSeconds;
        if (!this.monsoonActive) {
          this.monsoonActive = true;
          this.callbacks.onMonsoonStart?.();
        }
      }
      return true;
    }
    weaveAllReadySeams() {
      let count = 0;
      for (const s of this.seams) {
        if (!s.sealed && s.readyToSeal) {
          if (this.weaveSeam(s.def.id)) count++;
        }
      }
      return count;
    }
    triggerMonsoonEarly() {
      if (!this.monsoonActive) {
        this.monsoonActive = true;
        this.monsoonTimeLeft = 0;
        this.callbacks.onMonsoonStart?.();
      }
    }
    step(dt) {
      if (this.finished) return;
      const clampedDt = Math.min(dt, 0.05);
      this.elapsed += clampedDt;
      if (!this.monsoonActive) {
        this.monsoonTimeLeft = Math.max(0, this.monsoonTimeLeft - clampedDt);
        if (this.monsoonTimeLeft <= 0) {
          this.monsoonActive = true;
          this.callbacks.onMonsoonStart?.();
        }
      } else if (this.proofActive) {
        this.proofTimeLeft = Math.max(0, this.proofTimeLeft - clampedDt);
        if (this.proofTimeLeft <= 0) {
          this.finished = true;
          this.outcome = "victory";
          this.callbacks.onVictory?.();
          return;
        }
      } else {
        this.delugeTimeLeft = Math.max(0, this.delugeTimeLeft - clampedDt);
        if (this.delugeTimeLeft <= 0) {
          this.finished = true;
          this.outcome = "defeat";
          this.defeatReason = "The monsoon flooded the unsealed canopy!";
          this.callbacks.onDefeat?.(this.defeatReason);
          return;
        }
      }
      const w = this.level.wind;
      const cycle = this.elapsed % w.period / w.period;
      const cycleIndex = Math.floor(this.elapsed / w.period);
      const dir = w.alternating && cycleIndex % 2 === 1 ? -1 : 1;
      this.windForecastDir = dir;
      const gustPhase = Math.max(0, Math.sin(Math.max(0, (cycle - 0.35) / 0.55) * Math.PI));
      const monsoonMult = this.monsoonActive ? 1.38 : 1;
      this.gustIntensity = gustPhase * (this.monsoonActive ? 1 : 0.85);
      this.windForceX = (w.baseForceX + w.gustForceX * gustPhase * gustPhase) * dir * monsoonMult;
      this.windForceY = w.gustForceY * gustPhase * monsoonMult;
      if (gustPhase > 0.72 && !this.lastGustNotified) {
        this.lastGustNotified = true;
        this.callbacks.onWindGust?.(this.windForceX);
      } else if (gustPhase < 0.3) {
        this.lastGustNotified = false;
      }
      const rainRate = this.monsoonActive ? 1 : this.level.preDrizzle;
      for (const leaf of this.leaves.values()) {
        leaf.waterLoad = Math.max(0, leaf.waterLoad - clampedDt * 5.5);
      }
      if (rainRate > 0) {
        for (const seam of this.seams) {
          if (!seam.sealed) {
            seam.waterPool = Math.min(100, seam.waterPool + clampedDt * 18 * rainRate);
            const nA = this.nodes.get(seam.def.nodeA);
            const nB = this.nodes.get(seam.def.nodeB);
            if (nA?.leafId) {
              const lf = this.leaves.get(nA.leafId);
              if (lf) lf.waterLoad = Math.min(100, lf.waterLoad + clampedDt * 20 * rainRate);
            }
            if (nB?.leafId) {
              const lf = this.leaves.get(nB.leafId);
              if (lf) lf.waterLoad = Math.min(100, lf.waterLoad + clampedDt * 20 * rainRate);
            }
          } else {
            seam.waterPool = Math.max(0, seam.waterPool - clampedDt * 40);
            if (seam.weaveProgress < 1) {
              seam.weaveProgress = Math.min(1, seam.weaveProgress + clampedDt * 1.8);
            }
          }
        }
      } else {
        for (const seam of this.seams) {
          if (seam.sealed && seam.weaveProgress < 1) {
            seam.weaveProgress = Math.min(1, seam.weaveProgress + clampedDt * 1.8);
          }
        }
      }
      const subSteps = 4;
      const subDt = clampedDt / subSteps;
      let peakTension = 0;
      for (let s = 0; s < subSteps; s++) {
        const torques = /* @__PURE__ */ new Map();
        for (const id of this.leaves.keys()) {
          torques.set(id, 0);
        }
        for (const [id, leaf] of this.leaves) {
          const diff = leaf.restAngle - leaf.angle;
          let torque = diff * leaf.def.stiffness * 18;
          const cosA = Math.cos(leaf.angle);
          const sinA = Math.sin(leaf.angle);
          const midX = cosA * leaf.def.length * 0.55;
          const midY = sinA * leaf.def.length * 0.55;
          const windCross = midX * (this.windForceY * 0.35) - midY * (this.windForceX * 0.42);
          torque += windCross * 55e-5;
          const waterForceY = leaf.waterLoad * 1.45;
          torque += midX * waterForceY * 48e-5;
          leaf.flutterPhase += subDt * (2.6 + this.gustIntensity * 4);
          torque += Math.sin(leaf.flutterPhase) * (0.18 + this.gustIntensity * 0.55);
          torques.set(id, (torques.get(id) ?? 0) + torque);
        }
        for (const chain of this.chains) {
          if (chain.snapped) continue;
          const nA = this.nodes.get(chain.nodeAId);
          const nB = this.nodes.get(chain.nodeBId);
          if (!nA || !nB) continue;
          const dx = nB.x - nA.x;
          const dy = nB.y - nA.y;
          const dist = Math.hypot(dx, dy) || 1e-3;
          const ux = dx / dist;
          const uy = dy / dist;
          const stretch = Math.max(0, dist - chain.restLength);
          const bothLeaves = nA.kind === "leaf" && nB.kind === "leaf";
          const springK = bothLeaves ? 92 : 52;
          const forceMag = stretch / Math.max(55, chain.initialLength) * springK;
          if (nA.kind === "leaf" && nA.leafId) {
            const lf = this.leaves.get(nA.leafId);
            const rx = nA.x - lf.def.pivot.x;
            const ry = nA.y - lf.def.pivot.y;
            const tq = (rx * (uy * forceMag) - ry * (ux * forceMag)) * 0.0165;
            torques.set(nA.leafId, (torques.get(nA.leafId) ?? 0) + tq);
          }
          if (nB.kind === "leaf" && nB.leafId) {
            const lf = this.leaves.get(nB.leafId);
            const rx = nB.x - lf.def.pivot.x;
            const ry = nB.y - lf.def.pivot.y;
            const tq = (rx * (-uy * forceMag) - ry * (-ux * forceMag)) * 0.0165;
            torques.set(nB.leafId, (torques.get(nB.leafId) ?? 0) + tq);
          }
          const stretchRatio = stretch / Math.max(70, chain.initialLength * 0.72);
          const windStrain = Math.abs(this.windForceX) / 145 * (chain.initialLength / 260) * (this.getBranchSupportFactor(chain) ? 0.55 : 1);
          const rawTension = Math.min(1.35, stretchRatio * 0.62 + windStrain * 0.52);
          chain.tension += (rawTension - chain.tension) * Math.min(1, subDt * 9);
          if (chain.tension > peakTension) peakTension = chain.tension;
        }
        for (const seam of this.seams) {
          if (!seam.sealed) continue;
          const nA = this.nodes.get(seam.def.nodeA);
          const nB = this.nodes.get(seam.def.nodeB);
          if (!nA || !nB) continue;
          const dx = nB.x - nA.x;
          const dy = nB.y - nA.y;
          const dist = Math.hypot(dx, dy) || 1e-3;
          const err = dist - seam.lockedLength;
          const ux = dx / dist;
          const uy = dy / dist;
          const seamForce = err * 0.75;
          if (nA.kind === "leaf" && nA.leafId) {
            const lf = this.leaves.get(nA.leafId);
            const rx = nA.x - lf.def.pivot.x;
            const ry = nA.y - lf.def.pivot.y;
            const tq = (rx * (uy * seamForce) - ry * (ux * seamForce)) * 0.011;
            torques.set(nA.leafId, (torques.get(nA.leafId) ?? 0) + tq);
          }
          if (nB.kind === "leaf" && nB.leafId) {
            const lf = this.leaves.get(nB.leafId);
            const rx = nB.x - lf.def.pivot.x;
            const ry = nB.y - lf.def.pivot.y;
            const tq = (rx * (-uy * seamForce) - ry * (-ux * seamForce)) * 0.011;
            torques.set(nB.leafId, (torques.get(nB.leafId) ?? 0) + tq);
          }
        }
        for (const [id, leaf] of this.leaves) {
          const tq = torques.get(id) ?? 0;
          leaf.angularVel += tq * subDt;
          leaf.angularVel *= Math.pow(0.06, subDt);
          leaf.angle += leaf.angularVel * subDt;
          const minA = leaf.restAngle - leaf.maxDeflect;
          const maxA = leaf.restAngle + leaf.maxDeflect;
          if (leaf.angle < minA) {
            leaf.angle = minA;
            if (leaf.angularVel < 0) leaf.angularVel *= -0.15;
          } else if (leaf.angle > maxA) {
            leaf.angle = maxA;
            if (leaf.angularVel > 0) leaf.angularVel *= -0.15;
          }
        }
        this.syncLeafNodePositions(subDt);
      }
      this.maxTension = peakTension;
      if (peakTension > 0.78) {
        this.callbacks.onHighTension?.(peakTension);
      }
      for (const chain of this.chains) {
        if (chain.snapped) continue;
        if (chain.tension > 1.02) {
          chain.overloadTimer += clampedDt;
          if (chain.overloadTimer > 1.05) {
            chain.snapped = true;
            this.callbacks.onChainSnapped?.(chain);
            continue;
          }
        } else {
          chain.overloadTimer = Math.max(0, chain.overloadTimer - clampedDt * 1.4);
        }
        chain.animPhase += clampedDt * (4.5 + chain.tension * 9);
        this.updateChainVerlet(chain, clampedDt);
      }
      for (const seam of this.seams) {
        const nA = this.nodes.get(seam.def.nodeA);
        const nB = this.nodes.get(seam.def.nodeB);
        if (nA && nB) {
          seam.currentDistance = Math.hypot(nB.x - nA.x, nB.y - nA.y);
          seam.readyToSeal = !seam.sealed && seam.currentDistance <= seam.def.sealDistance;
        }
      }
    }
    getBranchSupportFactor(chain) {
      const nA = this.nodes.get(chain.nodeAId);
      const nB = this.nodes.get(chain.nodeBId);
      if (!nA || !nB) return false;
      if (nA.kind === "branch" || nB.kind === "branch") return true;
      const leafIds = /* @__PURE__ */ new Set();
      if (nA.leafId) leafIds.add(nA.leafId);
      if (nB.leafId) leafIds.add(nB.leafId);
      for (const other of this.chains) {
        if (other.snapped || other.id === chain.id) continue;
        const oA = this.nodes.get(other.nodeAId);
        const oB = this.nodes.get(other.nodeBId);
        if (!oA || !oB) continue;
        if (oA.kind === "branch" && oB.leafId && leafIds.has(oB.leafId) || oB.kind === "branch" && oA.leafId && leafIds.has(oA.leafId)) {
          return true;
        }
      }
      return false;
    }
    syncLeafNodePositions(dt) {
      for (const node of this.nodes.values()) {
        if (node.kind !== "leaf" || !node.leafId) continue;
        const leaf = this.leaves.get(node.leafId);
        if (!leaf) continue;
        const cosA = Math.cos(leaf.angle);
        const sinA = Math.sin(leaf.angle);
        const along = (node.t ?? 0) * leaf.def.length;
        const perp = node.offset ?? 0;
        const nx = leaf.def.pivot.x + cosA * along - sinA * perp;
        const ny = leaf.def.pivot.y + sinA * along + cosA * perp;
        if (dt > 0) {
          node.vx = (nx - node.x) / dt;
          node.vy = (ny - node.y) / dt;
        }
        node.x = nx;
        node.y = ny;
      }
    }
    updateChainVerlet(chain, dt) {
      const nA = this.nodes.get(chain.nodeAId);
      const nB = this.nodes.get(chain.nodeBId);
      if (!nA || !nB) return;
      const pts = chain.points;
      const count = pts.length;
      if (count < 2) return;
      pts[0].x = nA.x;
      pts[0].y = nA.y;
      pts[count - 1].x = nB.x;
      pts[count - 1].y = nB.y;
      const gravity = 280;
      const windX = this.windForceX * 3.2;
      const windY = this.windForceY * 1.4;
      const damping = 0.92;
      const dt2 = dt * dt;
      for (let i = 1; i < count - 1; i++) {
        const p = pts[i];
        const vx = (p.x - p.prevX) * damping;
        const vy = (p.y - p.prevY) * damping;
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += vx + windX * dt2;
        p.y += vy + (gravity + windY) * dt2;
      }
      const distAB = Math.hypot(nB.x - nA.x, nB.y - nA.y);
      const targetTotalLen = Math.max(distAB * 1.01, chain.restLength * 1.03);
      const segLen = targetTotalLen / (count - 1);
      for (let iter = 0; iter < 5; iter++) {
        pts[0].x = nA.x;
        pts[0].y = nA.y;
        pts[count - 1].x = nB.x;
        pts[count - 1].y = nB.y;
        for (let i = 0; i < count - 1; i++) {
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const d = Math.hypot(dx, dy) || 1e-3;
          const diff = (d - segLen) / d;
          const w1 = i === 0 ? 0 : 0.5;
          const w2 = i + 1 === count - 1 ? 0 : 0.5;
          const wSum = w1 + w2 || 1;
          p1.x += dx * diff * (w1 / wSum);
          p1.y += dy * diff * (w1 / wSum);
          p2.x -= dx * diff * (w2 / wSum);
          p2.y -= dy * diff * (w2 / wSum);
        }
      }
    }
  };

  // src/render/CanopyRenderer.ts
  var CanopyRenderer = class {
    bgGfx;
    worldGfx;
    fxGfx;
    raindrops = [];
    windRibbons = [];
    particles = [];
    constructor(scene) {
      this.bgGfx = scene.add.graphics().setDepth(5);
      this.worldGfx = scene.add.graphics().setDepth(15);
      this.fxGfx = scene.add.graphics().setDepth(25);
      for (let i = 0; i < 85; i++) {
        this.raindrops.push({
          x: Math.random() * (WORLD_WIDTH + 200) - 100,
          y: Math.random() * WORLD_HEIGHT,
          speed: 520 + Math.random() * 280,
          len: 14 + Math.random() * 14
        });
      }
      for (let i = 0; i < 14; i++) {
        this.windRibbons.push({
          x: Math.random() * WORLD_WIDTH,
          y: 80 + Math.random() * (WORLD_HEIGHT - 160),
          len: 80 + Math.random() * 110,
          speed: 180 + Math.random() * 140,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.14 + Math.random() * 0.18
        });
      }
    }
    spawnBurst(x, y, color, count = 12) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 170;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 40,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color,
          size: 3 + Math.random() * 4
        });
      }
    }
    render(sim, dt, dragState, hoveredChainId) {
      this.bgGfx.clear();
      this.worldGfx.clear();
      this.fxGfx.clear();
      this.drawAtmosphere(sim);
      this.drawBranches(sim);
      this.drawLeaves(sim);
      this.drawTargetSeams(sim);
      this.drawAntChains(sim, hoveredChainId);
      this.drawAnchorNodes(sim, dragState);
      if (dragState.active && dragState.fromNodeId) {
        this.drawDragPreview(sim, dragState);
      }
      this.updateAndDrawWindAndRain(sim, dt);
      this.updateAndDrawParticles(dt);
    }
    drawAtmosphere(sim) {
      const t = sim.elapsed;
      const beamAlpha = sim.monsoonActive ? 0.045 : 0.12;
      this.bgGfx.fillStyle(16774064, beamAlpha);
      for (let i = 0; i < 4; i++) {
        const shift = Math.sin(t * 0.35 + i * 1.4) * 35;
        const x0 = 110 + i * 270 + shift;
        const wTop = 85 + i % 2 * 35;
        const wBot = wTop * 1.75;
        this.bgGfx.beginPath();
        this.bgGfx.moveTo(x0, -20);
        this.bgGfx.lineTo(x0 + wTop, -20);
        this.bgGfx.lineTo(x0 + 230 + wBot, WORLD_HEIGHT + 20);
        this.bgGfx.lineTo(x0 + 230, WORLD_HEIGHT + 20);
        this.bgGfx.closePath();
        this.bgGfx.fillPath();
      }
      if (sim.monsoonActive) {
        this.bgGfx.fillStyle(731701, 0.28);
        this.bgGfx.fillRect(-100, -100, WORLD_WIDTH + 200, WORLD_HEIGHT + 200);
      }
    }
    drawBranches(sim) {
      const g = this.worldGfx;
      for (const branch of sim.level.branches) {
        const pts = branch.points;
        if (pts.length < 2) continue;
        g.lineStyle(branch.thickness + 8, 2890510, 1);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
        g.lineStyle(branch.thickness, 6044193, 1);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
        g.lineStyle(Math.max(4, branch.thickness * 0.34), 9067318, 0.9);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y - branch.thickness * 0.22);
        for (let i = 1; i < pts.length; i++) {
          g.lineTo(pts[i].x, pts[i].y - branch.thickness * 0.22);
        }
        g.strokePath();
        const tip = pts[pts.length - 1];
        g.fillStyle(4861465, 1);
        g.fillCircle(tip.x, tip.y, branch.thickness * 0.48);
      }
    }
    drawLeaves(sim) {
      for (const leaf of sim.leaves.values()) {
        this.drawGeometricLeaf(leaf);
      }
    }
    drawGeometricLeaf(leaf) {
      const g = this.worldGfx;
      const { pivot, length, width, colorHex } = leaf.def;
      const cosA = Math.cos(leaf.angle);
      const sinA = Math.sin(leaf.angle);
      const nx = -sinA;
      const ny = cosA;
      const toWorld = (along, perp) => ({
        x: pivot.x + cosA * along + nx * perp,
        y: pivot.y + sinA * along + ny * perp
      });
      const upperPts = [
        toWorld(0, 0),
        toWorld(length * 0.18, -width * 0.36),
        toWorld(length * 0.44, -width * 0.52),
        toWorld(length * 0.72, -width * 0.4),
        toWorld(length * 0.92, -width * 0.16),
        toWorld(length, 0)
      ];
      const lowerPts = [
        toWorld(length, 0),
        toWorld(length * 0.92, width * 0.16),
        toWorld(length * 0.72, width * 0.4),
        toWorld(length * 0.44, width * 0.52),
        toWorld(length * 0.18, width * 0.36),
        toWorld(0, 0)
      ];
      g.fillStyle(599060, 0.28);
      g.beginPath();
      g.moveTo(upperPts[0].x + 4, upperPts[0].y + 8);
      for (let i = 1; i < upperPts.length; i++) g.lineTo(upperPts[i].x + 4, upperPts[i].y + 8);
      for (let i = 1; i < lowerPts.length; i++) g.lineTo(lowerPts[i].x + 4, lowerPts[i].y + 8);
      g.closePath();
      g.fillPath();
      g.fillStyle(colorHex, 0.96);
      g.beginPath();
      g.moveTo(upperPts[0].x, upperPts[0].y);
      for (let i = 1; i < upperPts.length; i++) g.lineTo(upperPts[i].x, upperPts[i].y);
      g.closePath();
      g.fillPath();
      const darkerHex = this.darkenHex(colorHex, 0.82);
      g.fillStyle(darkerHex, 0.96);
      g.beginPath();
      g.moveTo(lowerPts[0].x, lowerPts[0].y);
      for (let i = 1; i < lowerPts.length; i++) g.lineTo(lowerPts[i].x, lowerPts[i].y);
      g.closePath();
      g.fillPath();
      g.lineStyle(2.5, 1593126, 0.95);
      g.beginPath();
      g.moveTo(upperPts[0].x, upperPts[0].y);
      for (let i = 1; i < upperPts.length; i++) g.lineTo(upperPts[i].x, upperPts[i].y);
      for (let i = 1; i < lowerPts.length; i++) g.lineTo(lowerPts[i].x, lowerPts[i].y);
      g.closePath();
      g.strokePath();
      g.lineStyle(1.8, 11071610, 0.48);
      for (const frac of [0.24, 0.42, 0.6, 0.78]) {
        const base = toWorld(length * frac, 0);
        const uTip = toWorld(length * (frac + 0.12), -width * (0.44 - Math.abs(frac - 0.5) * 0.5));
        const lTip = toWorld(length * (frac + 0.12), width * (0.44 - Math.abs(frac - 0.5) * 0.5));
        g.lineBetween(base.x, base.y, uTip.x, uTip.y);
        g.lineBetween(base.x, base.y, lTip.x, lTip.y);
      }
      const tip = toWorld(length * 0.95, 0);
      g.lineStyle(3.5, 13236109, 0.85);
      g.lineBetween(pivot.x, pivot.y, tip.x, tip.y);
      g.fillStyle(7555366, 1);
      g.fillCircle(pivot.x, pivot.y, 9);
      g.lineStyle(2, 13935722, 0.9);
      g.strokeCircle(pivot.x, pivot.y, 9);
      if (leaf.waterLoad > 6) {
        const drops = Math.min(5, Math.ceil(leaf.waterLoad / 20));
        for (let i = 0; i < drops; i++) {
          const f = 0.35 + i * 0.13;
          const p = toWorld(length * f, width * 0.24);
          const r = 4 + leaf.waterLoad / 100 * 5;
          g.fillStyle(6740479, 0.72);
          g.fillCircle(p.x, p.y, r);
          g.fillStyle(16777215, 0.7);
          g.fillCircle(p.x - r * 0.3, p.y - r * 0.3, r * 0.32);
        }
      }
    }
    drawTargetSeams(sim) {
      const g = this.worldGfx;
      const t = sim.elapsed;
      for (const seam of sim.seams) {
        const nA = sim.nodes.get(seam.def.nodeA);
        const nB = sim.nodes.get(seam.def.nodeB);
        if (!nA || !nB) continue;
        if (seam.sealed) {
          this.drawSilkSeam(seam, nA, nB, t);
        } else {
          this.drawUnsealedGap(seam, nA, nB, t);
        }
      }
    }
    drawUnsealedGap(seam, nA, nB, t) {
      const g = this.worldGfx;
      const dx = nB.x - nA.x;
      const dy = nB.y - nA.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const color = seam.readyToSeal ? 8321535 : 16769126;
      const alpha = seam.readyToSeal ? 1 : 0.92;
      const dash = 12;
      const gap = 8;
      for (let d = 8; d < dist - 8; d += dash + gap) {
        const end = Math.min(dist - 8, d + dash);
        g.lineStyle(seam.readyToSeal ? 6.5 : 5, 730649, 0.52);
        g.lineBetween(nA.x + ux * d, nA.y + uy * d, nA.x + ux * end, nA.y + uy * end);
        g.lineStyle(seam.readyToSeal ? 3.5 : 2.6, color, alpha);
        g.lineBetween(nA.x + ux * d, nA.y + uy * d, nA.x + ux * end, nA.y + uy * end);
      }
      const midX = (nA.x + nB.x) * 0.5;
      const midY = (nA.y + nB.y) * 0.5;
      if (seam.readyToSeal) {
        const pulse = 1 + Math.sin(t * 7) * 0.14;
        g.fillStyle(8321535, 0.22);
        g.fillCircle(midX, midY, 26 * pulse);
        g.lineStyle(2.5, 16774592, 0.9);
        g.strokeCircle(midX, midY, 20 * pulse);
      } else if (seam.waterPool > 8) {
        const poolR = 7 + seam.waterPool / 100 * 14;
        g.fillStyle(3718648, 0.58);
        g.fillCircle(midX, midY + 8, poolR);
        g.fillStyle(12248829, 0.7);
        g.fillCircle(midX - poolR * 0.3, midY + 4, poolR * 0.35);
      }
    }
    drawSilkSeam(seam, nA, nB, t) {
      const g = this.fxGfx;
      const prog = seam.weaveProgress;
      const dx = nB.x - nA.x;
      const dy = nB.y - nA.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;
      const endX = nA.x + dx * prog;
      const endY = nA.y + dy * prog;
      const shimmer = 0.28 + Math.sin(t * 5) * 0.08;
      g.lineStyle(22, 10090212, shimmer);
      g.lineBetween(nA.x, nA.y, endX, endY);
      g.lineStyle(11, 16710083, 0.55);
      g.lineBetween(nA.x, nA.y, endX, endY);
      const steps = Math.max(4, Math.floor(dist * prog / 14));
      g.lineStyle(2, 16777215, 0.88);
      for (let i = 0; i < steps; i++) {
        const f0 = i / steps * prog;
        const f1 = (i + 1) / steps * prog;
        const w = 11;
        const x0 = nA.x + dx * f0;
        const y0 = nA.y + dy * f0;
        const x1 = nA.x + dx * f1;
        const y1 = nA.y + dy * f1;
        g.lineBetween(x0 + nx * w, y0 + ny * w, x1 - nx * w, y1 - ny * w);
        g.lineBetween(x0 - nx * w, y0 - ny * w, x1 + nx * w, y1 + ny * w);
      }
      g.lineStyle(3.2, 16777215, 0.95);
      g.lineBetween(nA.x, nA.y, endX, endY);
      if (prog < 0.99) {
        const lx = endX;
        const ly = endY;
        g.fillStyle(16776166, 1);
        g.fillEllipse(lx, ly, 18, 11);
        g.lineStyle(1.8, 14074769, 1);
        g.strokeEllipse(lx, ly, 18, 11);
        g.fillStyle(8321535, 0.9);
        g.fillCircle(lx, ly, 5);
      }
    }
    drawAntChains(sim, hoveredChainId) {
      const g = this.worldGfx;
      for (const chain of sim.chains) {
        if (chain.snapped) continue;
        const pts = chain.points;
        if (pts.length < 2) continue;
        const isHovered = chain.id === hoveredChainId;
        const tensionColor = this.getTensionColor(chain.tension);
        if (isHovered) {
          g.lineStyle(16, 16774064, 0.35);
          g.beginPath();
          g.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
          g.strokePath();
        } else if (chain.tension > 0.55) {
          const pulse = chain.tension > 0.85 ? 0.45 + Math.sin(sim.elapsed * 22) * 0.25 : 0.22;
          g.lineStyle(12, tensionColor, pulse);
          g.beginPath();
          g.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
          g.strokePath();
        }
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          const jitter = chain.tension > 0.8 ? Math.sin(chain.animPhase * 3 + i * 2.1) * (chain.tension - 0.78) * 6.5 : 0;
          const mx = (p0.x + p1.x) * 0.5;
          const my = (p0.y + p1.y) * 0.5 + jitter;
          const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
          const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
          this.drawStylizedWeaverAnt(
            g,
            mx,
            my,
            angle,
            Math.min(1.18, Math.max(0.75, segLen / 30)),
            tensionColor,
            chain.animPhase + i * 0.9,
            isHovered
          );
        }
      }
    }
    drawStylizedWeaverAnt(g, cx, cy, angle, scale, tensionColor, phase, highlight) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const nx = -sin;
      const ny = cos;
      const pt = (along, perp) => ({
        x: cx + cos * along * scale + nx * perp * scale,
        y: cy + sin * along * scale + ny * perp * scale
      });
      const wiggle = Math.sin(phase) * 1.4;
      g.lineStyle(1.8 * scale, 3873288, 0.95);
      const legPairs = [
        { base: -3, tipA: -13, tipP: 7 + wiggle },
        { base: 0, tipA: 1, tipP: 9 - wiggle },
        { base: 4, tipA: 13, tipP: 7 + wiggle }
      ];
      for (const lp of legPairs) {
        const b = pt(lp.base, 0);
        const t1 = pt(lp.tipA, lp.tipP);
        const t2 = pt(lp.tipA, -lp.tipP);
        g.lineBetween(b.x, b.y, t1.x, t1.y);
        g.lineBetween(b.x, b.y, t2.x, t2.y);
      }
      const headPos = pt(9.5, 0);
      const mandL = pt(15.5, -3.2);
      const mandR = pt(15.5, 3.2);
      g.lineStyle(2.1 * scale, 4857094, 1);
      g.lineBetween(headPos.x, headPos.y, mandL.x, mandL.y);
      g.lineBetween(headPos.x, headPos.y, mandR.x, mandR.y);
      const bodyFill = highlight ? 16769126 : tensionColor;
      const darkOutline = 3872261;
      const gaster = pt(-8.5, 0);
      g.fillStyle(bodyFill, 1);
      g.fillCircle(gaster.x, gaster.y, 5.4 * scale);
      g.lineStyle(1.5, darkOutline, 0.95);
      g.strokeCircle(gaster.x, gaster.y, 5.4 * scale);
      const gHi = pt(-9.5, -1.8);
      g.fillStyle(16774084, 0.65);
      g.fillCircle(gHi.x, gHi.y, 1.8 * scale);
      const thorax = pt(0.5, 0);
      g.fillStyle(bodyFill, 1);
      g.fillCircle(thorax.x, thorax.y, 4.1 * scale);
      g.lineStyle(1.4, darkOutline, 0.95);
      g.strokeCircle(thorax.x, thorax.y, 4.1 * scale);
      g.fillStyle(bodyFill, 1);
      g.fillCircle(headPos.x, headPos.y, 4.3 * scale);
      g.lineStyle(1.4, darkOutline, 0.95);
      g.strokeCircle(headPos.x, headPos.y, 4.3 * scale);
      const eyeL = pt(10.8, -2);
      const eyeR = pt(10.8, 2);
      g.fillStyle(1706756, 1);
      g.fillCircle(eyeL.x, eyeL.y, 1.2 * scale);
      g.fillCircle(eyeR.x, eyeR.y, 1.2 * scale);
    }
    drawAnchorNodes(sim, dragState) {
      const g = this.worldGfx;
      const pulse = 1 + Math.sin(sim.elapsed * 4.2) * 0.1;
      for (const node of sim.nodes.values()) {
        const isSource = dragState.active && dragState.fromNodeId === node.id;
        const isSnap = dragState.active && dragState.snapNodeId === node.id;
        const r = isSource || isSnap ? 13 : node.isSeamNode ? 10.5 : 9;
        if (isSnap || isSource) {
          g.fillStyle(16774557, 0.38);
          g.fillCircle(node.x, node.y, 22 * pulse);
        } else if (node.isSeamNode) {
          g.fillStyle(8321535, 0.24);
          g.fillCircle(node.x, node.y, 16 * pulse);
        }
        const fill = node.kind === "branch" ? 16103489 : node.isSeamNode ? 8321535 : 13236109;
        g.fillStyle(fill, 1);
        g.fillCircle(node.x, node.y, r);
        g.lineStyle(2.5, 1456160, 0.95);
        g.strokeCircle(node.x, node.y, r);
        g.fillStyle(1456160, 0.85);
        g.fillCircle(node.x, node.y, 3);
      }
    }
    drawDragPreview(sim, dragState) {
      const from = dragState.fromNodeId ? sim.nodes.get(dragState.fromNodeId) : null;
      if (!from) return;
      const snap = dragState.snapNodeId ? sim.nodes.get(dragState.snapNodeId) : null;
      const tx = snap ? snap.x : dragState.pointerX;
      const ty = snap ? snap.y : dragState.pointerY;
      const g = this.fxGfx;
      const color = dragState.valid ? 10416154 : 16734558;
      g.lineStyle(8, color, 0.28);
      g.lineBetween(from.x, from.y, tx, ty);
      const dist = Math.hypot(tx - from.x, ty - from.y);
      const steps = Math.max(2, Math.round(dist / 30));
      g.fillStyle(color, 0.92);
      for (let i = 1; i < steps; i++) {
        const f = i / steps;
        g.fillCircle(from.x + (tx - from.x) * f, from.y + (ty - from.y) * f, 4.5);
      }
      g.lineStyle(2.5, color, 0.95);
      g.strokeCircle(tx, ty, snap ? 18 : 11);
    }
    updateAndDrawWindAndRain(sim, dt) {
      const g = this.fxGfx;
      const windSpeed = sim.windForceX * 4.2;
      const gustAlpha = 0.16 + sim.gustIntensity * 0.42;
      for (const r of this.windRibbons) {
        r.x += (windSpeed + (windSpeed >= 0 ? 75 : -75)) * (r.speed / 220) * dt;
        r.phase += dt * 4.5;
        if (r.x > WORLD_WIDTH + 160) r.x = -160;
        if (r.x < -160) r.x = WORLD_WIDTH + 160;
        g.lineStyle(2.2, 16710888, r.alpha * gustAlpha * 2.2);
        g.beginPath();
        const segs = 6;
        for (let i = 0; i <= segs; i++) {
          const f = i / segs;
          const px = r.x + f * r.len;
          const py = r.y + Math.sin(r.phase + f * 4.2) * (6 + sim.gustIntensity * 8);
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      }
      const rainActive = sim.monsoonActive || sim.level.preDrizzle > 0;
      if (!rainActive) return;
      const dropCount = sim.monsoonActive ? this.raindrops.length : Math.floor(this.raindrops.length * sim.level.preDrizzle * 1.4);
      const slantX = sim.windForceX * 1.8;
      g.lineStyle(2, 12248829, sim.monsoonActive ? 0.68 : 0.38);
      for (let i = 0; i < dropCount; i++) {
        const d = this.raindrops[i];
        d.x += slantX * dt;
        d.y += d.speed * dt;
        if (d.y > WORLD_HEIGHT + 20) {
          d.y = -20 - Math.random() * 60;
          d.x = Math.random() * (WORLD_WIDTH + 300) - 150;
        }
        if (d.x > WORLD_WIDTH + 180) d.x -= WORLD_WIDTH + 300;
        if (d.x < -180) d.x += WORLD_WIDTH + 300;
        g.lineBetween(d.x, d.y, d.x - slantX * 0.025, d.y - d.len);
      }
    }
    updateAndDrawParticles(dt) {
      const g = this.fxGfx;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        const a = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, a);
        g.fillCircle(p.x, p.y, p.size * a);
      }
    }
    getTensionColor(tension) {
      if (tension < 0.45) return 15044648;
      if (tension < 0.78) return 16743196;
      return 16726832;
    }
    darkenHex(hex, factor) {
      const r = Math.floor((hex >> 16 & 255) * factor);
      const g = Math.floor((hex >> 8 & 255) * factor);
      const b = Math.floor((hex & 255) * factor);
      return r << 16 | g << 8 | b;
    }
    destroy() {
      this.bgGfx.destroy();
      this.worldGfx.destroy();
      this.fxGfx.destroy();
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

  // src/audio/CanopyAudio.ts
  var CanopyAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    lastCreakMs = 0;
    lastWindMs = 0;
    lastRainMs = 0;
    noiseBuffer = null;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "canopy_silk_truss_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      try {
        const res = await this.mgr.load({
          bgm: "assets/audio/canopy_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    getNoiseBuffer(ctx) {
      if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
        return this.noiseBuffer;
      }
      const len = ctx.sampleRate * 1.5;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
      return buf;
    }
    /** Crisp chitinous ant-linking click */
    playAntLink(antCount) {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const clicks = Math.min(4, Math.max(2, Math.round(antCount / 3)));
      for (let i = 0; i < clicks; i++) {
        const t = now + i * 0.032;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const baseFreq = 520 + i * 115 + Math.random() * 40;
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, t + 0.035);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 6e-3);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.055);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.06);
      }
    }
    /** Soft wooden release pop when removing a chain */
    playAntRelease() {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.08);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.095);
    }
    /** Subtle tensile creak when a chain is under high stress */
    playTensileCreak(tension) {
      const perfNow = performance.now();
      if (perfNow - this.lastCreakMs < 550) return;
      this.lastCreakMs = perfNow;
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const startF = 160 + tension * 120;
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.linearRampToValueAtTime(startF * 1.25, now + 0.14);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(650, now);
      filter.Q.setValueAtTime(4.5, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.17);
    }
    /** Elastic twang + snap when a chain breaks */
    playChainSnap() {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.18);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.2);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.22);
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(1200, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.18, now);
      ng.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
      src.connect(filter);
      filter.connect(ng);
      ng.connect(dest);
      src.start(now);
      src.stop(now + 0.09);
    }
    /** Luminous crystalline silk-weaving shimmer */
    playSilkWeave() {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.36);
      });
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(3600, now);
      bp.Q.setValueAtTime(2.5, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(1e-3, now);
      ng.gain.linearRampToValueAtTime(0.06, now + 0.08);
      ng.gain.exponentialRampToValueAtTime(1e-3, now + 0.42);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      src.start(now);
      src.stop(now + 0.44);
    }
    /** Wind gust whoosh */
    playWindGust(strength) {
      const perfNow = performance.now();
      if (perfNow - this.lastWindMs < 2400) return;
      this.lastWindMs = perfNow;
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(280, now);
      bp.frequency.exponentialRampToValueAtTime(640, now + 0.45);
      bp.frequency.exponentialRampToValueAtTime(220, now + 1.1);
      bp.Q.setValueAtTime(1.8, now);
      const g = ctx.createGain();
      const peak = Math.min(0.14, 0.04 + Math.abs(strength) * 7e-4);
      g.gain.setValueAtTime(1e-3, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.35);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 1.15);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(now);
      src.stop(now + 1.2);
    }
    /** Soft monsoon raindrop patter */
    playRainPatter() {
      const perfNow = performance.now();
      if (perfNow - this.lastRainMs < 380) return;
      this.lastRainMs = perfNow;
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.setValueAtTime(2200 + Math.random() * 800, now);
      hp.Q.setValueAtTime(1.2, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(1e-3, now);
      g.gain.linearRampToValueAtTime(0.032, now + 0.05);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.35);
      src.connect(hp);
      hp.connect(g);
      g.connect(dest);
      src.start(now);
      src.stop(now + 0.38);
    }
    /** Warm marimba victory chord */
    playVictory() {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [392, 493.88, 587.33, 783.99, 987.77];
      chord.forEach((freq, i) => {
        const t = now + i * 0.075;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.012);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    /** Gentle low thud on level fail */
    playDefeat() {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [261.63, 220, 174.61];
      notes.forEach((freq, i) => {
        const t = now + i * 0.14;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.3);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.32);
      });
    }
    /** Subtle UI tap */
    playUiClick() {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/scenes/GameScene.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 0,
    bestScores: {},
    completedLevels: []
  };
  var GameScene = class extends import_phaser.default.Scene {
    sim;
    canopyRenderer;
    audio;
    screenState = "title";
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    paused = false;
    isTouchDevice = false;
    saveData = { ...DEFAULT_SAVE };
    bgImage;
    // World-to-screen transform for 1280x720 virtual canopy
    worldScale = 1;
    worldOffsetX = 0;
    worldOffsetY = 0;
    // Dragging / interaction state
    dragActive = false;
    dragFromNodeId = null;
    dragPointerX = 0;
    dragPointerY = 0;
    dragSnapNodeId = null;
    dragValid = false;
    dragCost = 0;
    dragReason = "";
    hoveredChainId = null;
    // World-space floating labels (seam pills + drag tooltip)
    dragBadge;
    seamBadges = /* @__PURE__ */ new Map();
    toastText;
    toastTimer = 0;
    // Screen-space HUD (scrollFactor 0)
    hudRoot;
    topLeftBg;
    levelTitleText;
    antCountText;
    seamProgressText;
    topCenterBg;
    monsoonTimerText;
    windForecastText;
    bottomHintBg;
    bottomHintText;
    btnUndo;
    btnReset;
    btnMute;
    btnWeave;
    btnStorm;
    // Overlays (Title, Level Complete, Game Over, Campaign Victory)
    titleOverlay;
    modalOverlay;
    modalBg;
    modalTitle;
    modalBody;
    modalPrimaryBtn;
    modalSecondaryBtn;
    // Hardware gamepad cursor
    gpCursor = { x: WORLD_WIDTH * 0.5, y: WORLD_HEIGHT * 0.5, active: false };
    gpPrevButtons = { a: false, b: false, x: false };
    onResizeBound;
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      if (!this.textures.exists("canopy_bg")) {
        this.load.image("canopy_bg", "assets/backgrounds/canopy_sky.png");
      }
    }
    create() {
      this.screenState = "title";
      this.currentLevelIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.paused = false;
      this.dragActive = false;
      this.dragFromNodeId = null;
      this.dragPointerX = 0;
      this.dragPointerY = 0;
      this.dragSnapNodeId = null;
      this.dragValid = false;
      this.dragCost = 0;
      this.dragReason = "";
      this.hoveredChainId = null;
      this.toastTimer = 0;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.audio = new CanopyAudio();
      void this.audio.preload();
      void this.hydrateSave();
      this.bgImage = this.add.image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, "canopy_bg").setDepth(0);
      this.sim = new TrussSim(LEVELS[0], {
        onChainSnapped: (chain) => {
          this.audio.playChainSnap();
          const mid = chain.points[Math.floor(chain.points.length / 2)];
          if (mid) this.canopyRenderer.spawnBurst(mid.x, mid.y, 16734558, 14);
          this.showToast("ANT CHAIN SNAPPED! Brace with triangles!", 2.2);
        },
        onHighTension: (t) => {
          this.audio.playTensileCreak(t);
        },
        onWindGust: (forceX) => {
          this.audio.playWindGust(forceX);
        },
        onSeamSealed: (seam) => {
          this.audio.playSilkWeave();
          const nA = this.sim.nodes.get(seam.def.nodeA);
          const nB = this.sim.nodes.get(seam.def.nodeB);
          if (nA && nB) {
            this.canopyRenderer.spawnBurst((nA.x + nB.x) * 0.5, (nA.y + nB.y) * 0.5, 8321535, 22);
          }
          this.showToast(`${seam.def.label ?? "Seam"} Sealed with Silk!`, 2);
        },
        onMonsoonStart: () => {
          this.audio.playWindGust(120);
          if (this.sim.proofActive) {
            this.showToast("ALL SEAMS SEALED! Surviving Monsoon Test...", 2.6);
          } else {
            this.showToast("MONSOON ARRIVED! Seal gaps before rain drags them down!", 2.8);
          }
        },
        onVictory: () => {
          this.handleLevelVictory();
        },
        onDefeat: (reason) => {
          this.handleLevelDefeat(reason);
        }
      });
      this.canopyRenderer = new CanopyRenderer(this);
      this.dragBadge = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#fefce8",
        backgroundColor: "#102a1d",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 1.35).setDepth(35).setVisible(false);
      this.rebuildSeamBadges();
      this.buildHud();
      this.buildTitleOverlay();
      this.buildModalOverlay();
      this.setupInputs();
      this.registerWindowHandle();
      this.applyLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.canopyRenderer?.destroy();
        this.audio?.dispose();
      });
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("canopy_silk_truss_v1", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.saveData = {
            schemaVersion: 1,
            unlockedLevel: Number.isFinite(loaded.unlockedLevel) ? import_phaser.default.Math.Clamp(loaded.unlockedLevel, 0, LEVELS.length - 1) : 0,
            bestScores: loaded.bestScores && typeof loaded.bestScores === "object" ? loaded.bestScores : {},
            completedLevels: Array.isArray(loaded.completedLevels) ? loaded.completedLevels : []
          };
        }
      } catch {
        this.saveData = { ...DEFAULT_SAVE };
      }
    }
    buildHud() {
      this.hudRoot = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.topLeftBg = this.add.graphics();
      this.levelTitleText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "19px",
        color: "#fef3c7"
      });
      this.antCountText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#bef264"
      });
      this.seamProgressText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#7ef9ff"
      });
      this.hudRoot.add([this.topLeftBg, this.levelTitleText, this.antCountText, this.seamProgressText]);
      this.topCenterBg = this.add.graphics();
      this.monsoonTimerText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#fde047"
      }).setOrigin(0.5, 0);
      this.windForecastText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#e0f2fe"
      }).setOrigin(0.5, 0);
      this.hudRoot.add([this.topCenterBg, this.monsoonTimerText, this.windForecastText]);
      this.btnUndo = this.createButton("UNDO", 74, 44, 1984049, 7268279, () => {
        if (this.screenState !== "playing") return;
        if (this.sim.undoLastChain()) {
          this.audio.playAntRelease();
        }
      });
      this.btnReset = this.createButton("RESET", 78, 44, 3878686, 16498468, () => {
        if (this.screenState !== "playing") return;
        this.audio.playUiClick();
        this.startLevel(this.currentLevelIndex);
      });
      this.btnMute = this.createButton("SFX ON", 84, 44, 1456168, 9741240, () => {
        const muted = this.audio.toggleMute();
        this.btnMute.label.setText(muted ? "MUTED" : "SFX ON");
      });
      this.hudRoot.add([this.btnUndo.container, this.btnReset.container, this.btnMute.container]);
      this.bottomHintBg = this.add.graphics();
      this.bottomHintText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ecfccb"
      });
      this.hudRoot.add([this.bottomHintBg, this.bottomHintText]);
      this.btnWeave = this.createButton("WEAVE SILK", 154, 48, 940643, 8321535, () => {
        if (this.screenState !== "playing") return;
        const woven = this.sim.weaveAllReadySeams();
        if (woven === 0) {
          this.showToast("Pull leaf edges closer together first!", 1.8);
        }
      });
      this.btnStorm = this.createButton("STORM", 92, 48, 1981023, 8246268, () => {
        if (this.screenState !== "playing") return;
        this.audio.playUiClick();
        this.sim.triggerMonsoonEarly();
      });
      this.hudRoot.add([this.btnWeave.container, this.btnStorm.container]);
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#fefce8",
        backgroundColor: "#102a1d",
        padding: { x: 14, y: 7 }
      }).setOrigin(0.5, 0).setDepth(60).setVisible(false);
      this.hudRoot.add(this.toastText);
      this.hudRoot.setScrollFactor(0, 0, true);
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(80);
      const panel = this.add.graphics();
      panel.fillStyle(730649, 0.86);
      panel.fillRoundedRect(-275, -160, 550, 320, 22);
      panel.lineStyle(3, 16498468, 0.9);
      panel.strokeRoundedRect(-275, -160, 550, 320, 22);
      const badge = this.add.text(0, -122, "LIVING BIO-ARCHITECTURE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#86efac"
      }).setOrigin(0.5);
      const title = this.add.text(0, -76, "CANOPY SILK TRUSS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "46px",
        color: "#fef08a",
        stroke: "#143822",
        strokeThickness: 6
      }).setOrigin(0.5);
      const desc = this.add.text(
        0,
        -12,
        "Link Weaver Ants into living suspension trusses.\nPull flexible leaves together & weave glowing silk\nseams before the monsoon rain arrives.",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "16px",
          color: "#ecfdf5",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5);
      const playBtn = this.createButton("PLAY CANOPY", 220, 56, 3048768, 16707722, () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.startLevel(0);
      });
      playBtn.container.setPosition(0, 82);
      playBtn.label.setFontSize(22);
      playBtn.label.setFontFamily("LilitaOne, sans-serif");
      const ctrlHint = this.add.text(
        0,
        134,
        this.isTouchDevice ? "Drag nodes to weave ant chains \xB7 Tap WEAVE SILK to seal" : "Drag nodes to weave ant chains \xB7 Click chain to release \xB7 SPACE to weave silk",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#a7f3d0"
        }
      ).setOrigin(0.5);
      this.titleOverlay.add([panel, badge, title, desc, playBtn.container, ctrlHint]);
      this.titleOverlay.setScrollFactor(0, 0, true);
    }
    buildModalOverlay() {
      this.modalOverlay = this.add.container(0, 0).setDepth(90).setVisible(false);
      this.modalBg = this.add.graphics();
      this.modalBg.fillStyle(730649, 0.92);
      this.modalBg.fillRoundedRect(-250, -140, 500, 280, 20);
      this.modalBg.lineStyle(3, 8321535, 0.9);
      this.modalBg.strokeRoundedRect(-250, -140, 500, 280, 20);
      this.modalTitle = this.add.text(0, -88, "FORTRESS SEALED!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "36px",
        color: "#fef08a"
      }).setOrigin(0.5);
      this.modalBody = this.add.text(0, -14, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#ecfdf5",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5);
      this.modalPrimaryBtn = this.createButton("NEXT LEVEL", 175, 50, 3048768, 16707722, () => {
        this.audio.playUiClick();
        if (this.screenState === "level_complete") {
          this.startLevel(this.currentLevelIndex + 1);
        } else if (this.screenState === "victory") {
          this.startLevel(0);
        } else {
          this.startLevel(this.currentLevelIndex);
        }
      });
      this.modalPrimaryBtn.container.setPosition(-96, 84);
      this.modalSecondaryBtn = this.createButton("RETRY", 140, 50, 2704181, 9741240, () => {
        this.audio.playUiClick();
        if (this.screenState === "victory" || this.screenState === "gameover") {
          this.returnToTitle();
        } else {
          this.startLevel(this.currentLevelIndex);
        }
      });
      this.modalSecondaryBtn.container.setPosition(96, 84);
      this.modalOverlay.add([
        this.modalBg,
        this.modalTitle,
        this.modalBody,
        this.modalPrimaryBtn.container,
        this.modalSecondaryBtn.container
      ]);
      this.modalOverlay.setScrollFactor(0, 0, true);
    }
    createButton(text, width, height, fillColor, borderColor, onClick) {
      const container = this.add.container(0, 0);
      const bg = this.add.graphics();
      const label = this.add.text(0, 0, text, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#fefce8"
      }).setOrigin(0.5);
      const btn = {
        container,
        bg,
        label,
        width,
        height,
        fillColor,
        borderColor,
        enabled: true
      };
      this.redrawButton(btn, false);
      container.add([bg, label]);
      container.setSize(width, height);
      container.setInteractive({ useHandCursor: true });
      container.setScrollFactor(0);
      container.on("pointerover", () => {
        if (btn.enabled) this.redrawButton(btn, true);
      });
      container.on("pointerout", () => {
        this.redrawButton(btn, false);
      });
      container.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        if (!btn.enabled) return;
        this.audio.unlockAndStartBgm();
        onClick();
      });
      return btn;
    }
    redrawButton(btn, hovered, pulseColor) {
      btn.bg.clear();
      const fill = pulseColor ?? btn.fillColor;
      const alpha = btn.enabled ? hovered ? 1 : 0.92 : 0.45;
      btn.bg.fillStyle(fill, alpha);
      btn.bg.fillRoundedRect(-btn.width / 2, -btn.height / 2, btn.width, btn.height, 12);
      btn.bg.lineStyle(hovered ? 3 : 2, btn.borderColor, btn.enabled ? 1 : 0.4);
      btn.bg.strokeRoundedRect(-btn.width / 2, -btn.height / 2, btn.width, btn.height, 12);
    }
    rebuildSeamBadges() {
      for (const txt of this.seamBadges.values()) {
        txt.destroy();
      }
      this.seamBadges.clear();
      for (const seam of this.sim.seams) {
        const txt = this.add.text(0, 0, "WEAVE SILK", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "15px",
          color: "#0b2619",
          backgroundColor: "#7ef9ff",
          padding: { x: 10, y: 5 }
        }).setOrigin(0.5).setDepth(32).setInteractive({ useHandCursor: true }).setVisible(false);
        txt.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          if (this.screenState !== "playing") return;
          this.audio.unlockAndStartBgm();
          this.sim.weaveSeam(seam.def.id);
        });
        this.seamBadges.set(seam.def.id, txt);
      }
    }
    setupInputs() {
      this.input.mouse?.disableContextMenu();
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.screenState !== "playing") return;
        const world = this.screenToWorld(pointer.x, pointer.y);
        if (pointer.rightButtonDown()) {
          const hitChain2 = this.findChainAt(world.x, world.y, 20);
          if (hitChain2 && this.sim.removeChain(hitChain2)) {
            this.audio.playAntRelease();
          }
          return;
        }
        const hitNode = this.findNodeAt(world.x, world.y, 38);
        if (hitNode) {
          this.dragActive = true;
          this.dragFromNodeId = hitNode;
          this.dragPointerX = world.x;
          this.dragPointerY = world.y;
          this.dragSnapNodeId = null;
          this.dragValid = false;
          this.dragCost = 0;
          this.dragReason = "";
          return;
        }
        const hitChain = this.findChainAt(world.x, world.y, 18);
        if (hitChain && this.sim.removeChain(hitChain)) {
          this.audio.playAntRelease();
          this.showToast("Ants recalled to colony!", 1.2);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screenState !== "playing") return;
        const world = this.screenToWorld(pointer.x, pointer.y);
        this.dragPointerX = world.x;
        this.dragPointerY = world.y;
        if (this.dragActive && this.dragFromNodeId) {
          const snap = this.findNodeAt(world.x, world.y, 40, this.dragFromNodeId);
          this.dragSnapNodeId = snap;
          if (snap) {
            const est = this.sim.estimateAntCost(this.dragFromNodeId, snap);
            this.dragValid = est.valid;
            this.dragCost = est.cost;
            this.dragReason = est.reason ?? "";
          } else {
            const from = this.sim.nodes.get(this.dragFromNodeId);
            const dist = from ? Math.hypot(world.x - from.x, world.y - from.y) : 0;
            const cost = Math.max(3, Math.ceil(dist / 32));
            this.dragCost = cost;
            this.dragValid = dist <= this.sim.level.maxChainLength && cost <= this.sim.antsRemaining;
            this.dragReason = dist > this.sim.level.maxChainLength ? "TOO FAR" : cost > this.sim.antsRemaining ? "NEED MORE ANTS" : "";
          }
        } else {
          this.hoveredChainId = this.findChainAt(world.x, world.y, 18);
        }
      });
      this.input.on("pointerup", () => {
        if (!this.dragActive) return;
        if (this.screenState === "playing" && this.dragFromNodeId && this.dragSnapNodeId) {
          const created = this.sim.addChain(this.dragFromNodeId, this.dragSnapNodeId);
          if (created) {
            this.audio.playAntLink(created.antCount);
            const nA = this.sim.nodes.get(created.nodeAId);
            const nB = this.sim.nodes.get(created.nodeBId);
            if (nA && nB) {
              this.canopyRenderer.spawnBurst((nA.x + nB.x) * 0.5, (nA.y + nB.y) * 0.5, 16498468, 8);
            }
          } else if (this.dragReason) {
            this.showToast(this.dragReason, 1.4);
          }
        }
        this.dragActive = false;
        this.dragFromNodeId = null;
        this.dragSnapNodeId = null;
        this.dragBadge.setVisible(false);
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenState === "title") {
          this.startLevel(0);
        } else if (this.screenState === "playing") {
          const woven = this.sim.weaveAllReadySeams();
          if (woven === 0) {
            this.showToast("Pull leaf edges closer together to weave silk!", 1.6);
          }
        } else if (this.screenState === "level_complete") {
          this.startLevel(this.currentLevelIndex + 1);
        } else if (this.screenState === "gameover") {
          this.startLevel(this.currentLevelIndex);
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenState === "title") {
          this.startLevel(0);
        } else if (this.screenState === "level_complete") {
          this.startLevel(this.currentLevelIndex + 1);
        } else if (this.screenState === "gameover" || this.screenState === "victory") {
          this.startLevel(this.screenState === "victory" ? 0 : this.currentLevelIndex);
        }
      });
      this.input.keyboard?.on("keydown-Z", () => {
        if (this.screenState === "playing" && this.sim.undoLastChain()) {
          this.audio.playAntRelease();
        }
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screenState === "playing") {
          this.startLevel(this.currentLevelIndex);
        }
      });
      this.input.keyboard?.on("keydown-M", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.label.setText(muted ? "MUTED" : "SFX ON");
      });
    }
    startLevel(index) {
      const safeIdx = import_phaser.default.Math.Clamp(index, 0, LEVELS.length - 1);
      this.currentLevelIndex = safeIdx;
      this.screenState = "playing";
      this.paused = false;
      this.dragActive = false;
      this.dragFromNodeId = null;
      this.dragSnapNodeId = null;
      this.hoveredChainId = null;
      this.sim.reset(LEVELS[safeIdx]);
      this.rebuildSeamBadges();
      this.titleOverlay.setVisible(false);
      this.modalOverlay.setVisible(false);
      this.hudRoot.setVisible(true);
      const lvl = LEVELS[safeIdx];
      this.levelTitleText.setText(`L${safeIdx + 1} \xB7 ${lvl.name.toUpperCase()}`);
      this.bottomHintText.setText(lvl.hint);
      this.showToast(`${lvl.subtitle} \u2014 Pull leaves close & weave silk!`, 2.8);
      this.applyLayout(this.scale.width, this.scale.height);
    }
    returnToTitle() {
      this.screenState = "title";
      this.modalOverlay.setVisible(false);
      this.hudRoot.setVisible(false);
      this.titleOverlay.setVisible(true);
      this.sim.reset(LEVELS[0]);
      this.rebuildSeamBadges();
    }
    handleLevelVictory() {
      this.audio.playVictory();
      const antsBonus = this.sim.antsRemaining * 25;
      const timeBonus = Math.round(this.sim.monsoonTimeLeft * 10);
      const levelScore = 500 + antsBonus + timeBonus;
      this.score += levelScore;
      const nextUnlocked = Math.min(LEVELS.length - 1, Math.max(this.saveData.unlockedLevel, this.currentLevelIndex + 1));
      this.saveData.unlockedLevel = nextUnlocked;
      this.saveData.bestScores[this.currentLevelIndex] = Math.max(
        this.saveData.bestScores[this.currentLevelIndex] ?? 0,
        levelScore
      );
      if (!this.saveData.completedLevels.includes(this.currentLevelIndex)) {
        this.saveData.completedLevels.push(this.currentLevelIndex);
      }
      void saveState("canopy_silk_truss_v1", this.saveData);
      const isFinalLevel = this.currentLevelIndex >= LEVELS.length - 1;
      this.screenState = isFinalLevel ? "victory" : "level_complete";
      this.modalTitle.setText(isFinalLevel ? "CANOPY MASTERED!" : "FORTRESS SEALED!");
      this.modalBody.setText(
        `Level ${this.currentLevelIndex + 1} \xB7 ${this.sim.level.name}

Ants Saved Bonus: +${antsBonus}
Monsoon Margin Bonus: +${timeBonus}
Total Score: ${this.score}`
      );
      this.modalPrimaryBtn.label.setText(isFinalLevel ? "PLAY AGAIN" : "NEXT LEVEL");
      this.modalSecondaryBtn.label.setText(isFinalLevel ? "TITLE" : "REPLAY");
      this.modalOverlay.setVisible(true);
    }
    handleLevelDefeat(reason) {
      this.audio.playDefeat();
      this.lives = Math.max(0, this.lives - 1);
      this.screenState = "gameover";
      this.modalTitle.setText("CANOPY FLOODED");
      this.modalBody.setText(
        `${reason}

Tip: Triangulate chains to branches
so gusts cannot tear them loose!`
      );
      this.modalPrimaryBtn.label.setText("TRY AGAIN");
      this.modalSecondaryBtn.label.setText("TITLE");
      this.modalOverlay.setVisible(true);
    }
    showToast(msg, duration = 2) {
      this.toastText.setText(msg).setVisible(true);
      this.toastTimer = duration;
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollGamepad(dt);
      if (this.screenState === "title") {
        this.sim.step(dt);
        this.sim.monsoonTimeLeft = this.sim.level.monsoonSeconds;
        this.sim.monsoonActive = false;
      } else if (this.screenState === "playing") {
        this.sim.step(dt);
        if (this.sim.monsoonActive) {
          this.audio.playRainPatter();
        }
      }
      this.canopyRenderer.render(
        this.sim,
        dt,
        {
          active: this.dragActive,
          fromNodeId: this.dragFromNodeId,
          pointerX: this.dragPointerX,
          pointerY: this.dragPointerY,
          snapNodeId: this.dragSnapNodeId,
          valid: this.dragValid,
          cost: this.dragCost
        },
        this.hoveredChainId
      );
      this.updateFloatingWorldUi(dt);
      this.updateHud();
    }
    updateFloatingWorldUi(dt) {
      if (this.dragActive && this.dragFromNodeId) {
        const from = this.sim.nodes.get(this.dragFromNodeId);
        const snap = this.dragSnapNodeId ? this.sim.nodes.get(this.dragSnapNodeId) : null;
        const tx = snap ? snap.x : this.dragPointerX;
        const ty = snap ? snap.y : this.dragPointerY;
        if (from) {
          const mx = (from.x + tx) * 0.5;
          const my = (from.y + ty) * 0.5;
          const text = this.dragValid ? `${this.dragCost} ANTS` : this.dragReason || `${this.dragCost} ANTS`;
          this.dragBadge.setPosition(mx, my).setText(text).setColor(this.dragValid ? "#bef264" : "#fda4af").setVisible(true);
        }
      } else {
        this.dragBadge.setVisible(false);
      }
      for (const seam of this.sim.seams) {
        const badge = this.seamBadges.get(seam.def.id);
        if (!badge) continue;
        if (this.screenState === "playing" && seam.readyToSeal && !seam.sealed) {
          const nA = this.sim.nodes.get(seam.def.nodeA);
          const nB = this.sim.nodes.get(seam.def.nodeB);
          if (nA && nB) {
            const bob = Math.sin(this.sim.elapsed * 6) * 4;
            badge.setPosition((nA.x + nB.x) * 0.5, (nA.y + nB.y) * 0.5 - 32 + bob).setVisible(true);
          }
        } else {
          badge.setVisible(false);
        }
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastText.setVisible(false);
        }
      }
    }
    updateHud() {
      if (this.screenState !== "playing") return;
      const sealed = this.sim.seams.filter((s) => s.sealed).length;
      const total = this.sim.seams.length;
      const ready = this.sim.seams.filter((s) => s.readyToSeal && !s.sealed).length;
      this.antCountText.setText(`ANTS ${this.sim.antsRemaining}/${this.sim.level.antBudget}`);
      this.seamProgressText.setText(`SEAMS ${sealed}/${total}`);
      if (this.sim.proofActive) {
        this.monsoonTimerText.setText(`HOLD FAST ${this.sim.proofTimeLeft.toFixed(1)}s`).setColor("#7ef9ff");
      } else if (this.sim.monsoonActive) {
        this.monsoonTimerText.setText(`MONSOON! ${Math.ceil(this.sim.delugeTimeLeft)}s`).setColor("#fb7185");
      } else {
        const secs = Math.ceil(this.sim.monsoonTimeLeft);
        this.monsoonTimerText.setText(`MONSOON IN ${secs}s`).setColor(secs <= 12 ? "#fb923c" : "#fde047");
      }
      const dirArrow = this.sim.windForceX >= 0 ? "\u2192" : "\u2190";
      const gustLabel = this.sim.gustIntensity > 0.65 ? "STRONG GUST" : this.sim.gustIntensity > 0.25 ? "BREEZE" : "CALM";
      this.windForecastText.setText(`WIND ${dirArrow} ${gustLabel}`);
      this.btnWeave.enabled = ready > 0;
      if (ready > 0) {
        const pulse = Math.sin(this.sim.elapsed * 8) > 0 ? 1013358 : 1357990;
        this.redrawButton(this.btnWeave, false, pulse);
        this.btnWeave.label.setText(ready > 1 ? `WEAVE (${ready})` : "WEAVE SILK");
      } else {
        this.redrawButton(this.btnWeave, false, 1456168);
        this.btnWeave.label.setText("WEAVE SILK");
      }
      this.btnStorm.enabled = !this.sim.monsoonActive;
      this.redrawButton(this.btnStorm, false);
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const ax = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
      const ay = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
      if (ax !== 0 || ay !== 0) {
        this.gpCursor.active = true;
        this.gpCursor.x = import_phaser.default.Math.Clamp(this.gpCursor.x + ax * 480 * dt, 40, WORLD_WIDTH - 40);
        this.gpCursor.y = import_phaser.default.Math.Clamp(this.gpCursor.y + ay * 480 * dt, 60, WORLD_HEIGHT - 60);
      }
      const aDown = Boolean(pad.buttons[0]?.pressed);
      const bDown = Boolean(pad.buttons[1]?.pressed);
      const xDown = Boolean(pad.buttons[2]?.pressed);
      if (aDown && !this.gpPrevButtons.a) {
        this.audio.unlockAndStartBgm();
        if (this.screenState === "title") {
          this.startLevel(0);
        } else if (this.screenState === "level_complete") {
          this.startLevel(this.currentLevelIndex + 1);
        } else if (this.screenState === "gameover") {
          this.startLevel(this.currentLevelIndex);
        } else if (this.screenState === "playing") {
          const hit = this.findNodeAt(this.gpCursor.x, this.gpCursor.y, 48);
          if (hit && !this.dragActive) {
            this.dragActive = true;
            this.dragFromNodeId = hit;
          } else if (hit && this.dragActive && this.dragFromNodeId) {
            const created = this.sim.addChain(this.dragFromNodeId, hit);
            if (created) this.audio.playAntLink(created.antCount);
            this.dragActive = false;
            this.dragFromNodeId = null;
          }
        }
      }
      if (xDown && !this.gpPrevButtons.x && this.screenState === "playing") {
        this.sim.weaveAllReadySeams();
      }
      if (bDown && !this.gpPrevButtons.b && this.screenState === "playing") {
        if (this.sim.undoLastChain()) this.audio.playAntRelease();
      }
      this.gpPrevButtons = { a: aDown, b: bDown, x: xDown };
    }
    applyLayout(viewW, viewH) {
      if (!viewW || !viewH) return;
      const cam = this.cameras.main;
      if (!cam) return;
      const scaleX = viewW / WORLD_WIDTH;
      const scaleY = viewH / WORLD_HEIGHT;
      this.worldScale = Math.min(scaleX, scaleY);
      this.worldOffsetX = (viewW - WORLD_WIDTH * this.worldScale) * 0.5;
      this.worldOffsetY = (viewH - WORLD_HEIGHT * this.worldScale) * 0.5;
      cam.setZoom(this.worldScale);
      cam.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);
      if (this.bgImage && this.bgImage.texture) {
        const bgW = this.bgImage.width || 2048;
        const bgH = this.bgImage.height || 1024;
        const coverScale = Math.max(viewW / (bgW * this.worldScale), viewH / (bgH * this.worldScale));
        this.bgImage.setPosition(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5).setScale(coverScale * 1.02);
      }
      const margin = Math.max(12, Math.min(20, viewW * 0.018));
      const compact = viewW < 900 || viewH < 460;
      const hudScale = compact ? Math.max(0.76, Math.min(0.92, viewW / 960)) : 1;
      const sx = (px) => viewW * 0.5 + (px - viewW * 0.5) / this.worldScale;
      const sy = (py) => viewH * 0.5 + (py - viewH * 0.5) / this.worldScale;
      const invZ = 1 / this.worldScale;
      const tlX = sx(margin);
      const tlY = sy(margin);
      const tlW = 248 * hudScale * invZ;
      const tlH = 66 * hudScale * invZ;
      this.topLeftBg.clear();
      this.topLeftBg.fillStyle(730649, 0.84);
      this.topLeftBg.fillRoundedRect(tlX, tlY, tlW, tlH, 12 * invZ);
      this.topLeftBg.lineStyle(2 * invZ, 7268279, 0.75);
      this.topLeftBg.strokeRoundedRect(tlX, tlY, tlW, tlH, 12 * invZ);
      this.levelTitleText.setPosition(tlX + 12 * hudScale * invZ, tlY + 8 * hudScale * invZ).setScale(hudScale * invZ);
      this.antCountText.setPosition(tlX + 12 * hudScale * invZ, tlY + 37 * hudScale * invZ).setScale(hudScale * invZ);
      this.seamProgressText.setPosition(tlX + 132 * hudScale * invZ, tlY + 37 * hudScale * invZ).setScale(hudScale * invZ);
      const tcW = 224 * hudScale * invZ;
      const tcH = 56 * hudScale * invZ;
      const tcX = sx(viewW * 0.5) - tcW * 0.5;
      const tcY = sy(margin);
      this.topCenterBg.clear();
      this.topCenterBg.fillStyle(730649, 0.84);
      this.topCenterBg.fillRoundedRect(tcX, tcY, tcW, tcH, 12 * invZ);
      this.topCenterBg.lineStyle(2 * invZ, 16498468, 0.8);
      this.topCenterBg.strokeRoundedRect(tcX, tcY, tcW, tcH, 12 * invZ);
      this.monsoonTimerText.setPosition(sx(viewW * 0.5), tcY + 8 * hudScale * invZ).setScale(hudScale * invZ);
      this.windForecastText.setPosition(sx(viewW * 0.5), tcY + 31 * hudScale * invZ).setScale(hudScale * invZ);
      const btnGap = 8 * hudScale;
      const rightEdge = viewW - margin;
      const btnY = sy(margin + 22 * hudScale);
      const muteCenter = rightEdge - 42 * hudScale;
      const resetCenter = muteCenter - (42 + 39) * hudScale - btnGap;
      const undoCenter = resetCenter - (39 + 37) * hudScale - btnGap;
      this.btnMute.container.setPosition(sx(muteCenter), btnY).setScale(hudScale * invZ);
      this.btnReset.container.setPosition(sx(resetCenter), btnY).setScale(hudScale * invZ);
      this.btnUndo.container.setPosition(sx(undoCenter), btnY).setScale(hudScale * invZ);
      const maxHintScreenW = Math.max(0, viewW - 300 * hudScale - margin * 3);
      const bhY = sy(viewH - margin - 42 * hudScale);
      const bhH = 40 * hudScale * invZ;
      const bhX = sx(margin);
      this.bottomHintBg.clear();
      if (maxHintScreenW > 220 * hudScale) {
        this.bottomHintText.setScale(hudScale * invZ);
        const rawTextScreenW = this.bottomHintText.width * hudScale + 26 * hudScale;
        const boxScreenW = Math.min(maxHintScreenW, rawTextScreenW);
        if (rawTextScreenW > maxHintScreenW) {
          const shrink = (maxHintScreenW - 24 * hudScale) / Math.max(1, this.bottomHintText.width);
          this.bottomHintText.setScale(shrink * invZ);
        }
        const bhW = boxScreenW * invZ;
        this.bottomHintBg.fillStyle(730649, 0.82);
        this.bottomHintBg.fillRoundedRect(bhX, bhY, bhW, bhH, 10 * invZ);
        this.bottomHintBg.lineStyle(1.5 * invZ, 8843180, 0.55);
        this.bottomHintBg.strokeRoundedRect(bhX, bhY, bhW, bhH, 10 * invZ);
        this.bottomHintText.setPosition(bhX + 12 * hudScale * invZ, bhY + 11 * hudScale * invZ).setVisible(true);
      } else {
        this.bottomHintText.setVisible(false);
      }
      const brY = sy(viewH - margin - 24 * hudScale);
      const weaveCenter = rightEdge - 77 * hudScale;
      const stormCenter = weaveCenter - (77 + 46) * hudScale - btnGap;
      this.btnWeave.container.setPosition(sx(weaveCenter), brY).setScale(hudScale * invZ);
      this.btnStorm.container.setPosition(sx(stormCenter), brY).setScale(hudScale * invZ);
      this.toastText.setPosition(sx(viewW * 0.5), sy(margin + 64 * hudScale)).setScale(hudScale * invZ);
      const overlayScale = Math.min(1, viewW * 0.9 / 560, viewH * 0.88 / 340) * invZ;
      this.titleOverlay.setPosition(sx(viewW * 0.5), sy(viewH * 0.5)).setScale(overlayScale);
      this.modalOverlay.setPosition(sx(viewW * 0.5), sy(viewH * 0.5)).setScale(overlayScale);
    }
    screenToWorld(screenX, screenY) {
      return {
        x: (screenX - this.worldOffsetX) / this.worldScale,
        y: (screenY - this.worldOffsetY) / this.worldScale
      };
    }
    findNodeAt(wx, wy, radius, excludeId) {
      let bestId = null;
      let bestDist = radius;
      for (const node of this.sim.nodes.values()) {
        if (node.id === excludeId) continue;
        const d = Math.hypot(node.x - wx, node.y - wy);
        if (d < bestDist) {
          bestDist = d;
          bestId = node.id;
        }
      }
      return bestId;
    }
    findChainAt(wx, wy, threshold) {
      let bestId = null;
      let bestDist = threshold;
      for (const chain of this.sim.chains) {
        if (chain.snapped) continue;
        for (let i = 0; i < chain.points.length - 1; i++) {
          const p0 = chain.points[i];
          const p1 = chain.points[i + 1];
          const d = this.distToSegment(wx, wy, p0.x, p0.y, p1.x, p1.y);
          if (d < bestDist) {
            bestDist = d;
            bestId = chain.id;
          }
        }
      }
      return bestId;
    }
    distToSegment(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      if (len2 === 0) return Math.hypot(px - x1, py - y1);
      const t = import_phaser.default.Math.Clamp(((px - x1) * dx + (py - y1) * dy) / len2, 0, 1);
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    getStateSnapshot() {
      const sealed = this.sim.seams.filter((s) => s.sealed).length;
      const ready = this.sim.seams.filter((s) => s.readyToSeal && !s.sealed).length;
      return {
        screen: this.screenState,
        score: this.score,
        lives: this.lives,
        levelIndex: this.currentLevelIndex,
        levelName: this.sim.level.name,
        antsRemaining: this.sim.antsRemaining,
        antsTotal: this.sim.level.antBudget,
        chainsCount: this.sim.chains.filter((c) => !c.snapped).length,
        seamsSealed: sealed,
        seamsTotal: this.sim.seams.length,
        seamsReady: ready,
        monsoonTimeLeft: Number(this.sim.monsoonTimeLeft.toFixed(2)),
        monsoonActive: this.sim.monsoonActive,
        proofTimeLeft: Number(this.sim.proofTimeLeft.toFixed(2)),
        maxTension: Number(this.sim.maxTension.toFixed(2)),
        windForceX: Number(this.sim.windForceX.toFixed(1)),
        player: { x: Math.round(this.gpCursor.x), y: Math.round(this.gpCursor.y) }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            self.sim.step(1 / 60);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startLevel(index) {
          self.startLevel(index);
        },
        linkNodes(nodeA, nodeB) {
          const created = self.sim.addChain(nodeA, nodeB);
          if (created) self.audio.playAntLink(created.antCount);
          return Boolean(created);
        },
        weaveReadySeams() {
          return self.sim.weaveAllReadySeams();
        }
      };
    }
  };

  // src/main.ts
  async function bootGame() {
    if (typeof document !== "undefined" && document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#0d2b1d",
      antialias: true,
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [GameScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  }
  void bootGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVY3OFVxRC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvcGh5c2ljcy9UcnVzc1NpbS50cyIsICIuLi9zcmMvcmVuZGVyL0Nhbm9weVJlbmRlcmVyLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL0Nhbm9weUF1ZGlvLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RHYW1lKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgY3VyYXRlZCBvZmZsaW5lIE9GTCBmb250cyBhcmUgbG9hZGVkIGJlZm9yZSBQaGFzZXIgZHJhd3MgdGV4dFxuICBpZiAodHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJyAmJiBkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcHJvbWlzZSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gIGNvbnN0IHdpZHRoID0gY29udGFpbmVyPy5jbGllbnRXaWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICBjb25zdCBoZWlnaHQgPSBjb250YWluZXI/LmNsaWVudEhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGgsXG4gICAgaGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwZDJiMWQnLFxuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHNjZW5lOiBbR2FtZVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gR3VhcmQgYWdhaW5zdCBXZWJHTCBjb250ZXh0IGxvc3NcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn1cblxudm9pZCBib290R2FtZSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMRVZFTFMsIFdPUkxEX0hFSUdIVCwgV09STERfV0lEVEggfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgVHJ1c3NTaW0gfSBmcm9tICcuLi9waHlzaWNzL1RydXNzU2ltJztcbmltcG9ydCB7IENhbm9weVJlbmRlcmVyIH0gZnJvbSAnLi4vcmVuZGVyL0Nhbm9weVJlbmRlcmVyJztcbmltcG9ydCB7IENhbm9weUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vQ2Fub3B5QXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVTbmFwc2hvdCwgU2F2ZVByb2dyZXNzLCBTY3JlZW5TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkTGV2ZWw6IDAsXG4gIGJlc3RTY29yZXM6IHt9LFxuICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxufTtcblxuaW50ZXJmYWNlIFVpQnV0dG9uIHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBmaWxsQ29sb3I6IG51bWJlcjtcbiAgYm9yZGVyQ29sb3I6IG51bWJlcjtcbiAgZW5hYmxlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogVHJ1c3NTaW07XG4gIHByaXZhdGUgY2Fub3B5UmVuZGVyZXIhOiBDYW5vcHlSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbyE6IENhbm9weUF1ZGlvO1xuXG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVQcm9ncmVzcyA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIFdvcmxkLXRvLXNjcmVlbiB0cmFuc2Zvcm0gZm9yIDEyODB4NzIwIHZpcnR1YWwgY2Fub3B5XG4gIHByaXZhdGUgd29ybGRTY2FsZSA9IDE7XG4gIHByaXZhdGUgd29ybGRPZmZzZXRYID0gMDtcbiAgcHJpdmF0ZSB3b3JsZE9mZnNldFkgPSAwO1xuXG4gIC8vIERyYWdnaW5nIC8gaW50ZXJhY3Rpb24gc3RhdGVcbiAgcHJpdmF0ZSBkcmFnQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ0Zyb21Ob2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdQb2ludGVyWCA9IDA7XG4gIHByaXZhdGUgZHJhZ1BvaW50ZXJZID0gMDtcbiAgcHJpdmF0ZSBkcmFnU25hcE5vZGVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1ZhbGlkID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ0Nvc3QgPSAwO1xuICBwcml2YXRlIGRyYWdSZWFzb24gPSAnJztcbiAgcHJpdmF0ZSBob3ZlcmVkQ2hhaW5JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gV29ybGQtc3BhY2UgZmxvYXRpbmcgbGFiZWxzIChzZWFtIHBpbGxzICsgZHJhZyB0b29sdGlwKVxuICBwcml2YXRlIGRyYWdCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNlYW1CYWRnZXM6IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSB0b2FzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICAvLyBTY3JlZW4tc3BhY2UgSFVEIChzY3JvbGxGYWN0b3IgMClcbiAgcHJpdmF0ZSBodWRSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b3BMZWZ0QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGV2ZWxUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhbnRDb3VudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzZWFtUHJvZ3Jlc3NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0b3BDZW50ZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtb25zb29uVGltZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2luZEZvcmVjYXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgYm90dG9tSGludEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJvdHRvbUhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBidG5VbmRvITogVWlCdXR0b247XG4gIHByaXZhdGUgYnRuUmVzZXQhOiBVaUJ1dHRvbjtcbiAgcHJpdmF0ZSBidG5NdXRlITogVWlCdXR0b247XG4gIHByaXZhdGUgYnRuV2VhdmUhOiBVaUJ1dHRvbjtcbiAgcHJpdmF0ZSBidG5TdG9ybSE6IFVpQnV0dG9uO1xuXG4gIC8vIE92ZXJsYXlzIChUaXRsZSwgTGV2ZWwgQ29tcGxldGUsIEdhbWUgT3ZlciwgQ2FtcGFpZ24gVmljdG9yeSlcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1vZGFsT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbW9kYWxCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbW9kYWxCb2R5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbW9kYWxQcmltYXJ5QnRuITogVWlCdXR0b247XG4gIHByaXZhdGUgbW9kYWxTZWNvbmRhcnlCdG4hOiBVaUJ1dHRvbjtcblxuICAvLyBIYXJkd2FyZSBnYW1lcGFkIGN1cnNvclxuICBwcml2YXRlIGdwQ3Vyc29yID0geyB4OiBXT1JMRF9XSURUSCAqIDAuNSwgeTogV09STERfSEVJR0hUICogMC41LCBhY3RpdmU6IGZhbHNlIH07XG4gIHByaXZhdGUgZ3BQcmV2QnV0dG9ucyA9IHsgYTogZmFsc2UsIGI6IGZhbHNlLCB4OiBmYWxzZSB9O1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0dhbWVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdjYW5vcHlfYmcnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdjYW5vcHlfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2Nhbm9weV9za3kucG5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHlcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgICB0aGlzLmN1cnJlbnRMZXZlbEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ0Zyb21Ob2RlSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1BvaW50ZXJYID0gMDtcbiAgICB0aGlzLmRyYWdQb2ludGVyWSA9IDA7XG4gICAgdGhpcy5kcmFnU25hcE5vZGVJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnVmFsaWQgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdDb3N0ID0gMDtcbiAgICB0aGlzLmRyYWdSZWFzb24gPSAnJztcbiAgICB0aGlzLmhvdmVyZWRDaGFpbklkID0gbnVsbDtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAwO1xuICAgIHRoaXMuaXNUb3VjaERldmljZSA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyB8fCAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3cpO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmF1ZGlvID0gbmV3IENhbm9weUF1ZGlvKCk7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnByZWxvYWQoKTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3NcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIC8vIEJhY2tncm91bmQgaW1hZ2UgKGNvdmVycyBmdWxsIHZpZXdwb3J0IGR5bmFtaWNhbGx5KVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1dJRFRIICogMC41LCBXT1JMRF9IRUlHSFQgKiAwLjUsICdjYW5vcHlfYmcnKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFNpbXVsYXRpb24gJiBWZWN0b3IgUmVuZGVyZXJcbiAgICB0aGlzLnNpbSA9IG5ldyBUcnVzc1NpbShMRVZFTFNbMF0sIHtcbiAgICAgIG9uQ2hhaW5TbmFwcGVkOiAoY2hhaW4pID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2hhaW5TbmFwKCk7XG4gICAgICAgIGNvbnN0IG1pZCA9IGNoYWluLnBvaW50c1tNYXRoLmZsb29yKGNoYWluLnBvaW50cy5sZW5ndGggLyAyKV07XG4gICAgICAgIGlmIChtaWQpIHRoaXMuY2Fub3B5UmVuZGVyZXIuc3Bhd25CdXJzdChtaWQueCwgbWlkLnksIDB4ZmY1OTVlLCAxNCk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdBTlQgQ0hBSU4gU05BUFBFRCEgQnJhY2Ugd2l0aCB0cmlhbmdsZXMhJywgMi4yKTtcbiAgICAgIH0sXG4gICAgICBvbkhpZ2hUZW5zaW9uOiAodCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUZW5zaWxlQ3JlYWsodCk7XG4gICAgICB9LFxuICAgICAgb25XaW5kR3VzdDogKGZvcmNlWCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXaW5kR3VzdChmb3JjZVgpO1xuICAgICAgfSxcbiAgICAgIG9uU2VhbVNlYWxlZDogKHNlYW0pID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2lsa1dlYXZlKCk7XG4gICAgICAgIGNvbnN0IG5BID0gdGhpcy5zaW0ubm9kZXMuZ2V0KHNlYW0uZGVmLm5vZGVBKTtcbiAgICAgICAgY29uc3QgbkIgPSB0aGlzLnNpbS5ub2Rlcy5nZXQoc2VhbS5kZWYubm9kZUIpO1xuICAgICAgICBpZiAobkEgJiYgbkIpIHtcbiAgICAgICAgICB0aGlzLmNhbm9weVJlbmRlcmVyLnNwYXduQnVyc3QoKG5BLnggKyBuQi54KSAqIDAuNSwgKG5BLnkgKyBuQi55KSAqIDAuNSwgMHg3ZWY5ZmYsIDIyKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNob3dUb2FzdChgJHtzZWFtLmRlZi5sYWJlbCA/PyAnU2VhbSd9IFNlYWxlZCB3aXRoIFNpbGshYCwgMi4wKTtcbiAgICAgIH0sXG4gICAgICBvbk1vbnNvb25TdGFydDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXaW5kR3VzdCgxMjApO1xuICAgICAgICBpZiAodGhpcy5zaW0ucHJvb2ZBY3RpdmUpIHtcbiAgICAgICAgICB0aGlzLnNob3dUb2FzdCgnQUxMIFNFQU1TIFNFQUxFRCEgU3Vydml2aW5nIE1vbnNvb24gVGVzdC4uLicsIDIuNik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QoJ01PTlNPT04gQVJSSVZFRCEgU2VhbCBnYXBzIGJlZm9yZSByYWluIGRyYWdzIHRoZW0gZG93biEnLCAyLjgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25WaWN0b3J5OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuaGFuZGxlTGV2ZWxWaWN0b3J5KCk7XG4gICAgICB9LFxuICAgICAgb25EZWZlYXQ6IChyZWFzb24pID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVMZXZlbERlZmVhdChyZWFzb24pO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMuY2Fub3B5UmVuZGVyZXIgPSBuZXcgQ2Fub3B5UmVuZGVyZXIodGhpcyk7XG5cbiAgICAvLyBXb3JsZC1zcGFjZSBkcmFnIGNvc3QgdG9vbHRpcFxuICAgIHRoaXMuZHJhZ0JhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZmNlOCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxMDJhMWQnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMS4zNSlcbiAgICAgIC5zZXREZXB0aCgzNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMucmVidWlsZFNlYW1CYWRnZXMoKTtcbiAgICB0aGlzLmJ1aWxkSHVkKCk7XG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuYnVpbGRNb2RhbE92ZXJsYXkoKTtcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgLy8gSW5pdGlhbCByZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgICB0aGlzLmNhbm9weVJlbmRlcmVyPy5kZXN0cm95KCk7XG4gICAgICB0aGlzLmF1ZGlvPy5kaXNwb3NlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZVByb2dyZXNzPignY2Fub3B5X3NpbGtfdHJ1c3NfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgICAgdW5sb2NrZWRMZXZlbDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC51bmxvY2tlZExldmVsKVxuICAgICAgICAgICAgPyBQaGFzZXIuTWF0aC5DbGFtcChsb2FkZWQudW5sb2NrZWRMZXZlbCwgMCwgTEVWRUxTLmxlbmd0aCAtIDEpXG4gICAgICAgICAgICA6IDAsXG4gICAgICAgICAgYmVzdFNjb3JlczogbG9hZGVkLmJlc3RTY29yZXMgJiYgdHlwZW9mIGxvYWRlZC5iZXN0U2NvcmVzID09PSAnb2JqZWN0JyA/IGxvYWRlZC5iZXN0U2NvcmVzIDoge30sXG4gICAgICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KGxvYWRlZC5jb21wbGV0ZWRMZXZlbHMpID8gbG9hZGVkLmNvbXBsZXRlZExldmVscyA6IFtdLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gVG9wLWxlZnQgcGxhdGU6IExldmVsLCBBbnQgQnVkZ2V0LCBTZWFtc1xuICAgIHRoaXMudG9wTGVmdEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxldmVsVGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgY29sb3I6ICcjZmVmM2M3JyxcbiAgICB9KTtcbiAgICB0aGlzLmFudENvdW50VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjYmVmMjY0JyxcbiAgICB9KTtcbiAgICB0aGlzLnNlYW1Qcm9ncmVzc1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnIzdlZjlmZicsXG4gICAgfSk7XG4gICAgdGhpcy5odWRSb290LmFkZChbdGhpcy50b3BMZWZ0QmcsIHRoaXMubGV2ZWxUaXRsZVRleHQsIHRoaXMuYW50Q291bnRUZXh0LCB0aGlzLnNlYW1Qcm9ncmVzc1RleHRdKTtcblxuICAgIC8vIFRvcC1jZW50ZXIgcGxhdGU6IE1vbnNvb24gVGltZXIgJiBXaW5kIEZvcmVjYXN0XG4gICAgdGhpcy50b3BDZW50ZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tb25zb29uVGltZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuICAgIHRoaXMud2luZEZvcmVjYXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICB0aGlzLmh1ZFJvb3QuYWRkKFt0aGlzLnRvcENlbnRlckJnLCB0aGlzLm1vbnNvb25UaW1lclRleHQsIHRoaXMud2luZEZvcmVjYXN0VGV4dF0pO1xuXG4gICAgLy8gVG9wLXJpZ2h0IGFjdGlvbiBidXR0b25zXG4gICAgdGhpcy5idG5VbmRvID0gdGhpcy5jcmVhdGVCdXR0b24oJ1VORE8nLCA3NCwgNDQsIDB4MWU0NjMxLCAweDZlZTdiNywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2ltLnVuZG9MYXN0Q2hhaW4oKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlBbnRSZWxlYXNlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5idG5SZXNldCA9IHRoaXMuY3JlYXRlQnV0dG9uKCdSRVNFVCcsIDc4LCA0NCwgMHgzYjJmMWUsIDB4ZmJiZjI0LCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5jdXJyZW50TGV2ZWxJbmRleCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5NdXRlID0gdGhpcy5jcmVhdGVCdXR0b24oJ1NGWCBPTicsIDg0LCA0NCwgMHgxNjM4MjgsIDB4OTRhM2I4LCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLmxhYmVsLnNldFRleHQobXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTicpO1xuICAgIH0pO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQoW3RoaXMuYnRuVW5kby5jb250YWluZXIsIHRoaXMuYnRuUmVzZXQuY29udGFpbmVyLCB0aGlzLmJ0bk11dGUuY29udGFpbmVyXSk7XG5cbiAgICAvLyBCb3R0b20tbGVmdCBoaW50IGJhclxuICAgIHRoaXMuYm90dG9tSGludEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJvdHRvbUhpbnRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNlY2ZjY2InLFxuICAgIH0pO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQoW3RoaXMuYm90dG9tSGludEJnLCB0aGlzLmJvdHRvbUhpbnRUZXh0XSk7XG5cbiAgICAvLyBCb3R0b20tcmlnaHQgcHJpbWFyeSBidXR0b25zOiBXRUFWRSBTSUxLICYgU1RPUk0gVEVTVFxuICAgIHRoaXMuYnRuV2VhdmUgPSB0aGlzLmNyZWF0ZUJ1dHRvbignV0VBVkUgU0lMSycsIDE1NCwgNDgsIDB4MGU1YTYzLCAweDdlZjlmZiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3Qgd292ZW4gPSB0aGlzLnNpbS53ZWF2ZUFsbFJlYWR5U2VhbXMoKTtcbiAgICAgIGlmICh3b3ZlbiA9PT0gMCkge1xuICAgICAgICB0aGlzLnNob3dUb2FzdCgnUHVsbCBsZWFmIGVkZ2VzIGNsb3NlciB0b2dldGhlciBmaXJzdCEnLCAxLjgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuYnRuU3Rvcm0gPSB0aGlzLmNyZWF0ZUJ1dHRvbignU1RPUk0nLCA5MiwgNDgsIDB4MWUzYTVmLCAweDdkZDNmYywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zaW0udHJpZ2dlck1vbnNvb25FYXJseSgpO1xuICAgIH0pO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQoW3RoaXMuYnRuV2VhdmUuY29udGFpbmVyLCB0aGlzLmJ0blN0b3JtLmNvbnRhaW5lcl0pO1xuXG4gICAgLy8gVG9hc3QgYmFubmVyICh0b3AtY2VudGVyIGJlbG93IG1vbnNvb24gcGxhdGUpXG4gICAgdGhpcy50b2FzdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVmY2U4JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzEwMmExZCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTQsIHk6IDcgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCg2MClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmh1ZFJvb3QuYWRkKHRoaXMudG9hc3RUZXh0KTtcblxuICAgIHRoaXMuaHVkUm9vdC5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgwKTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgwYjI2MTksIDAuODYpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdCgtMjc1LCAtMTYwLCA1NTAsIDMyMCwgMjIpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLCAweGZiYmYyNCwgMC45KTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdCgtMjc1LCAtMTYwLCA1NTAsIDMyMCwgMjIpO1xuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEyMiwgJ0xJVklORyBCSU8tQVJDSElURUNUVVJFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM4NmVmYWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC03NiwgJ0NBTk9QWSBTSUxLIFRSVVNTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE0MzgyMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBkZXNjID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAtMTIsXG4gICAgICAgICdMaW5rIFdlYXZlciBBbnRzIGludG8gbGl2aW5nIHN1c3BlbnNpb24gdHJ1c3Nlcy5cXG5QdWxsIGZsZXhpYmxlIGxlYXZlcyB0b2dldGhlciAmIHdlYXZlIGdsb3dpbmcgc2lsa1xcbnNlYW1zIGJlZm9yZSB0aGUgbW9uc29vbiByYWluIGFycml2ZXMuJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlY2ZkZjUnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNSxcbiAgICAgICAgfSxcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHBsYXlCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbignUExBWSBDQU5PUFknLCAyMjAsIDU2LCAweDJlODU0MCwgMHhmZWYwOGEsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRMZXZlbCgwKTtcbiAgICB9KTtcbiAgICBwbGF5QnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbigwLCA4Mik7XG4gICAgcGxheUJ0bi5sYWJlbC5zZXRGb250U2l6ZSgyMik7XG4gICAgcGxheUJ0bi5sYWJlbC5zZXRGb250RmFtaWx5KCdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnKTtcblxuICAgIGNvbnN0IGN0cmxIaW50ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAxMzQsXG4gICAgICAgIHRoaXMuaXNUb3VjaERldmljZVxuICAgICAgICAgID8gJ0RyYWcgbm9kZXMgdG8gd2VhdmUgYW50IGNoYWlucyBcdTAwQjcgVGFwIFdFQVZFIFNJTEsgdG8gc2VhbCdcbiAgICAgICAgICA6ICdEcmFnIG5vZGVzIHRvIHdlYXZlIGFudCBjaGFpbnMgXHUwMEI3IENsaWNrIGNoYWluIHRvIHJlbGVhc2UgXHUwMEI3IFNQQUNFIHRvIHdlYXZlIHNpbGsnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2E3ZjNkMCcsXG4gICAgICAgIH0sXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW3BhbmVsLCBiYWRnZSwgdGl0bGUsIGRlc2MsIHBsYXlCdG4uY29udGFpbmVyLCBjdHJsSGludF0pO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRNb2RhbE92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOTApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5tb2RhbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm1vZGFsQmcuZmlsbFN0eWxlKDB4MGIyNjE5LCAwLjkyKTtcbiAgICB0aGlzLm1vZGFsQmcuZmlsbFJvdW5kZWRSZWN0KC0yNTAsIC0xNDAsIDUwMCwgMjgwLCAyMCk7XG4gICAgdGhpcy5tb2RhbEJnLmxpbmVTdHlsZSgzLCAweDdlZjlmZiwgMC45KTtcbiAgICB0aGlzLm1vZGFsQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTI1MCwgLTE0MCwgNTAwLCAyODAsIDIwKTtcblxuICAgIHRoaXMubW9kYWxUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtODgsICdGT1JUUkVTUyBTRUFMRUQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsQm9keSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTQsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2VjZmRmNScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tb2RhbFByaW1hcnlCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbignTkVYVCBMRVZFTCcsIDE3NSwgNTAsIDB4MmU4NTQwLCAweGZlZjA4YSwgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdsZXZlbF9jb21wbGV0ZScpIHtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMuY3VycmVudExldmVsSW5kZXggKyAxKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbCgwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLmN1cnJlbnRMZXZlbEluZGV4KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24oLTk2LCA4NCk7XG5cbiAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuID0gdGhpcy5jcmVhdGVCdXR0b24oJ1JFVFJZJywgMTQwLCA1MCwgMHgyOTQzMzUsIDB4OTRhM2I4LCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3ZpY3RvcnknIHx8IHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5yZXR1cm5Ub1RpdGxlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5jdXJyZW50TGV2ZWxJbmRleCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24oOTYsIDg0KTtcblxuICAgIHRoaXMubW9kYWxPdmVybGF5LmFkZChbXG4gICAgICB0aGlzLm1vZGFsQmcsXG4gICAgICB0aGlzLm1vZGFsVGl0bGUsXG4gICAgICB0aGlzLm1vZGFsQm9keSxcbiAgICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMubW9kYWxTZWNvbmRhcnlCdG4uY29udGFpbmVyLFxuICAgIF0pO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQnV0dG9uKFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIGJvcmRlckNvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgKTogVWlCdXR0b24ge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZWZjZTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0bjogVWlCdXR0b24gPSB7XG4gICAgICBjb250YWluZXIsXG4gICAgICBiZyxcbiAgICAgIGxhYmVsLFxuICAgICAgd2lkdGgsXG4gICAgICBoZWlnaHQsXG4gICAgICBmaWxsQ29sb3IsXG4gICAgICBib3JkZXJDb2xvcixcbiAgICAgIGVuYWJsZWQ6IHRydWUsXG4gICAgfTtcblxuICAgIHRoaXMucmVkcmF3QnV0dG9uKGJ0biwgZmFsc2UpO1xuICAgIGNvbnRhaW5lci5hZGQoW2JnLCBsYWJlbF0pO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwKTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBpZiAoYnRuLmVuYWJsZWQpIHRoaXMucmVkcmF3QnV0dG9uKGJ0biwgdHJ1ZSk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5yZWRyYXdCdXR0b24oYnRuLCBmYWxzZSk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIGlmICghYnRuLmVuYWJsZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIHJldHVybiBidG47XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0J1dHRvbihidG46IFVpQnV0dG9uLCBob3ZlcmVkOiBib29sZWFuLCBwdWxzZUNvbG9yPzogbnVtYmVyKTogdm9pZCB7XG4gICAgYnRuLmJnLmNsZWFyKCk7XG4gICAgY29uc3QgZmlsbCA9IHB1bHNlQ29sb3IgPz8gYnRuLmZpbGxDb2xvcjtcbiAgICBjb25zdCBhbHBoYSA9IGJ0bi5lbmFibGVkID8gKGhvdmVyZWQgPyAxLjAgOiAwLjkyKSA6IDAuNDU7XG4gICAgYnRuLmJnLmZpbGxTdHlsZShmaWxsLCBhbHBoYSk7XG4gICAgYnRuLmJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuLndpZHRoIC8gMiwgLWJ0bi5oZWlnaHQgLyAyLCBidG4ud2lkdGgsIGJ0bi5oZWlnaHQsIDEyKTtcbiAgICBidG4uYmcubGluZVN0eWxlKGhvdmVyZWQgPyAzIDogMiwgYnRuLmJvcmRlckNvbG9yLCBidG4uZW5hYmxlZCA/IDEgOiAwLjQpO1xuICAgIGJ0bi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuLndpZHRoIC8gMiwgLWJ0bi5oZWlnaHQgLyAyLCBidG4ud2lkdGgsIGJ0bi5oZWlnaHQsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFNlYW1CYWRnZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0eHQgb2YgdGhpcy5zZWFtQmFkZ2VzLnZhbHVlcygpKSB7XG4gICAgICB0eHQuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnNlYW1CYWRnZXMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3Qgc2VhbSBvZiB0aGlzLnNpbS5zZWFtcykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ1dFQVZFIFNJTEsnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyMwYjI2MTknLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyM3ZWY5ZmYnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDUgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgzMilcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIHR4dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2ltLndlYXZlU2VhbShzZWFtLmRlZi5pZCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5zZWFtQmFkZ2VzLnNldChzZWFtLmRlZi5pZCwgdHh0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQubW91c2U/LmRpc2FibGVDb250ZXh0TWVudSgpO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgY29uc3Qgd29ybGQgPSB0aGlzLnNjcmVlblRvV29ybGQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuXG4gICAgICAvLyBSaWdodC1jbGljayByZW1vdmVzIGhvdmVyZWQgY2hhaW5cbiAgICAgIGlmIChwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpKSB7XG4gICAgICAgIGNvbnN0IGhpdENoYWluID0gdGhpcy5maW5kQ2hhaW5BdCh3b3JsZC54LCB3b3JsZC55LCAyMCk7XG4gICAgICAgIGlmIChoaXRDaGFpbiAmJiB0aGlzLnNpbS5yZW1vdmVDaGFpbihoaXRDaGFpbikpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlBbnRSZWxlYXNlKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBhbmNob3Igbm9kZSBoaXQgZmlyc3QgKGdlbmVyb3VzIDM4cHggcmFkaXVzIGZvciBjb21mb3J0YWJsZSB0b3VjaC9tb3VzZSlcbiAgICAgIGNvbnN0IGhpdE5vZGUgPSB0aGlzLmZpbmROb2RlQXQod29ybGQueCwgd29ybGQueSwgMzgpO1xuICAgICAgaWYgKGhpdE5vZGUpIHtcbiAgICAgICAgdGhpcy5kcmFnQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kcmFnRnJvbU5vZGVJZCA9IGhpdE5vZGU7XG4gICAgICAgIHRoaXMuZHJhZ1BvaW50ZXJYID0gd29ybGQueDtcbiAgICAgICAgdGhpcy5kcmFnUG9pbnRlclkgPSB3b3JsZC55O1xuICAgICAgICB0aGlzLmRyYWdTbmFwTm9kZUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy5kcmFnVmFsaWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5kcmFnQ29zdCA9IDA7XG4gICAgICAgIHRoaXMuZHJhZ1JlYXNvbiA9ICcnO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgY2xpY2tpbmcvdGFwcGluZyBhbiBleGlzdGluZyBjaGFpbiByZWxlYXNlcyBpdCFcbiAgICAgIGNvbnN0IGhpdENoYWluID0gdGhpcy5maW5kQ2hhaW5BdCh3b3JsZC54LCB3b3JsZC55LCAxOCk7XG4gICAgICBpZiAoaGl0Q2hhaW4gJiYgdGhpcy5zaW0ucmVtb3ZlQ2hhaW4oaGl0Q2hhaW4pKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUFudFJlbGVhc2UoKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ0FudHMgcmVjYWxsZWQgdG8gY29sb255IScsIDEuMik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3Qgd29ybGQgPSB0aGlzLnNjcmVlblRvV29ybGQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5kcmFnUG9pbnRlclggPSB3b3JsZC54O1xuICAgICAgdGhpcy5kcmFnUG9pbnRlclkgPSB3b3JsZC55O1xuXG4gICAgICBpZiAodGhpcy5kcmFnQWN0aXZlICYmIHRoaXMuZHJhZ0Zyb21Ob2RlSWQpIHtcbiAgICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZmluZE5vZGVBdCh3b3JsZC54LCB3b3JsZC55LCA0MCwgdGhpcy5kcmFnRnJvbU5vZGVJZCk7XG4gICAgICAgIHRoaXMuZHJhZ1NuYXBOb2RlSWQgPSBzbmFwO1xuICAgICAgICBpZiAoc25hcCkge1xuICAgICAgICAgIGNvbnN0IGVzdCA9IHRoaXMuc2ltLmVzdGltYXRlQW50Q29zdCh0aGlzLmRyYWdGcm9tTm9kZUlkLCBzbmFwKTtcbiAgICAgICAgICB0aGlzLmRyYWdWYWxpZCA9IGVzdC52YWxpZDtcbiAgICAgICAgICB0aGlzLmRyYWdDb3N0ID0gZXN0LmNvc3Q7XG4gICAgICAgICAgdGhpcy5kcmFnUmVhc29uID0gZXN0LnJlYXNvbiA/PyAnJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBmcm9tID0gdGhpcy5zaW0ubm9kZXMuZ2V0KHRoaXMuZHJhZ0Zyb21Ob2RlSWQpO1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBmcm9tID8gTWF0aC5oeXBvdCh3b3JsZC54IC0gZnJvbS54LCB3b3JsZC55IC0gZnJvbS55KSA6IDA7XG4gICAgICAgICAgY29uc3QgY29zdCA9IE1hdGgubWF4KDMsIE1hdGguY2VpbChkaXN0IC8gMzIpKTtcbiAgICAgICAgICB0aGlzLmRyYWdDb3N0ID0gY29zdDtcbiAgICAgICAgICB0aGlzLmRyYWdWYWxpZCA9IGRpc3QgPD0gdGhpcy5zaW0ubGV2ZWwubWF4Q2hhaW5MZW5ndGggJiYgY29zdCA8PSB0aGlzLnNpbS5hbnRzUmVtYWluaW5nO1xuICAgICAgICAgIHRoaXMuZHJhZ1JlYXNvbiA9XG4gICAgICAgICAgICBkaXN0ID4gdGhpcy5zaW0ubGV2ZWwubWF4Q2hhaW5MZW5ndGhcbiAgICAgICAgICAgICAgPyAnVE9PIEZBUidcbiAgICAgICAgICAgICAgOiBjb3N0ID4gdGhpcy5zaW0uYW50c1JlbWFpbmluZ1xuICAgICAgICAgICAgICAgID8gJ05FRUQgTU9SRSBBTlRTJ1xuICAgICAgICAgICAgICAgIDogJyc7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZENoYWluSWQgPSB0aGlzLmZpbmRDaGFpbkF0KHdvcmxkLngsIHdvcmxkLnksIDE4KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnQWN0aXZlKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuZHJhZ0Zyb21Ob2RlSWQgJiYgdGhpcy5kcmFnU25hcE5vZGVJZCkge1xuICAgICAgICBjb25zdCBjcmVhdGVkID0gdGhpcy5zaW0uYWRkQ2hhaW4odGhpcy5kcmFnRnJvbU5vZGVJZCwgdGhpcy5kcmFnU25hcE5vZGVJZCk7XG4gICAgICAgIGlmIChjcmVhdGVkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5QW50TGluayhjcmVhdGVkLmFudENvdW50KTtcbiAgICAgICAgICBjb25zdCBuQSA9IHRoaXMuc2ltLm5vZGVzLmdldChjcmVhdGVkLm5vZGVBSWQpO1xuICAgICAgICAgIGNvbnN0IG5CID0gdGhpcy5zaW0ubm9kZXMuZ2V0KGNyZWF0ZWQubm9kZUJJZCk7XG4gICAgICAgICAgaWYgKG5BICYmIG5CKSB7XG4gICAgICAgICAgICB0aGlzLmNhbm9weVJlbmRlcmVyLnNwYXduQnVyc3QoKG5BLnggKyBuQi54KSAqIDAuNSwgKG5BLnkgKyBuQi55KSAqIDAuNSwgMHhmYmJmMjQsIDgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmRyYWdSZWFzb24pIHtcbiAgICAgICAgICB0aGlzLnNob3dUb2FzdCh0aGlzLmRyYWdSZWFzb24sIDEuNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnRnJvbU5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLmRyYWdTbmFwTm9kZUlkID0gbnVsbDtcbiAgICAgIHRoaXMuZHJhZ0JhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwoMCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCB3b3ZlbiA9IHRoaXMuc2ltLndlYXZlQWxsUmVhZHlTZWFtcygpO1xuICAgICAgICBpZiAod292ZW4gPT09IDApIHtcbiAgICAgICAgICB0aGlzLnNob3dUb2FzdCgnUHVsbCBsZWFmIGVkZ2VzIGNsb3NlciB0b2dldGhlciB0byB3ZWF2ZSBzaWxrIScsIDEuNik7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2xldmVsX2NvbXBsZXRlJykge1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5jdXJyZW50TGV2ZWxJbmRleCArIDEpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLmN1cnJlbnRMZXZlbEluZGV4KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKDApO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnbGV2ZWxfY29tcGxldGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLmN1cnJlbnRMZXZlbEluZGV4ICsgMSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicgfHwgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLnNjcmVlblN0YXRlID09PSAndmljdG9yeScgPyAwIDogdGhpcy5jdXJyZW50TGV2ZWxJbmRleCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1aJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNpbS51bmRvTGFzdENoYWluKCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QW50UmVsZWFzZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMuY3VycmVudExldmVsSW5kZXgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUubGFiZWwuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUlkeCA9IFBoYXNlci5NYXRoLkNsYW1wKGluZGV4LCAwLCBMRVZFTFMubGVuZ3RoIC0gMSk7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWxJbmRleCA9IHNhZmVJZHg7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ0Zyb21Ob2RlSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1NuYXBOb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENoYWluSWQgPSBudWxsO1xuXG4gICAgdGhpcy5zaW0ucmVzZXQoTEVWRUxTW3NhZmVJZHhdKTtcbiAgICB0aGlzLnJlYnVpbGRTZWFtQmFkZ2VzKCk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmh1ZFJvb3Quc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IGx2bCA9IExFVkVMU1tzYWZlSWR4XTtcbiAgICB0aGlzLmxldmVsVGl0bGVUZXh0LnNldFRleHQoYEwke3NhZmVJZHggKyAxfSBcdTAwQjcgJHtsdmwubmFtZS50b1VwcGVyQ2FzZSgpfWApO1xuICAgIHRoaXMuYm90dG9tSGludFRleHQuc2V0VGV4dChsdmwuaGludCk7XG4gICAgdGhpcy5zaG93VG9hc3QoYCR7bHZsLnN1YnRpdGxlfSBcdTIwMTQgUHVsbCBsZWF2ZXMgY2xvc2UgJiB3ZWF2ZSBzaWxrIWAsIDIuOCk7XG4gICAgdGhpcy5hcHBseUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIHJldHVyblRvVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5odWRSb290LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5zaW0ucmVzZXQoTEVWRUxTWzBdKTtcbiAgICB0aGlzLnJlYnVpbGRTZWFtQmFkZ2VzKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxldmVsVmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlWaWN0b3J5KCk7XG4gICAgY29uc3QgYW50c0JvbnVzID0gdGhpcy5zaW0uYW50c1JlbWFpbmluZyAqIDI1O1xuICAgIGNvbnN0IHRpbWVCb251cyA9IE1hdGgucm91bmQodGhpcy5zaW0ubW9uc29vblRpbWVMZWZ0ICogMTApO1xuICAgIGNvbnN0IGxldmVsU2NvcmUgPSA1MDAgKyBhbnRzQm9udXMgKyB0aW1lQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBsZXZlbFNjb3JlO1xuXG4gICAgLy8gUGVyc2lzdCBwcm9ncmVzc2lvblxuICAgIGNvbnN0IG5leHRVbmxvY2tlZCA9IE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwsIHRoaXMuY3VycmVudExldmVsSW5kZXggKyAxKSk7XG4gICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZExldmVsID0gbmV4dFVubG9ja2VkO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1t0aGlzLmN1cnJlbnRMZXZlbEluZGV4XSA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVzW3RoaXMuY3VycmVudExldmVsSW5kZXhdID8/IDAsXG4gICAgICBsZXZlbFNjb3JlLFxuICAgICk7XG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyh0aGlzLmN1cnJlbnRMZXZlbEluZGV4KSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMucHVzaCh0aGlzLmN1cnJlbnRMZXZlbEluZGV4KTtcbiAgICB9XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2Nhbm9weV9zaWxrX3RydXNzX3YxJywgdGhpcy5zYXZlRGF0YSk7XG5cbiAgICBjb25zdCBpc0ZpbmFsTGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbEluZGV4ID49IExFVkVMUy5sZW5ndGggLSAxO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSBpc0ZpbmFsTGV2ZWwgPyAndmljdG9yeScgOiAnbGV2ZWxfY29tcGxldGUnO1xuICAgIHRoaXMubW9kYWxUaXRsZS5zZXRUZXh0KGlzRmluYWxMZXZlbCA/ICdDQU5PUFkgTUFTVEVSRUQhJyA6ICdGT1JUUkVTUyBTRUFMRUQhJyk7XG4gICAgdGhpcy5tb2RhbEJvZHkuc2V0VGV4dChcbiAgICAgIGBMZXZlbCAke3RoaXMuY3VycmVudExldmVsSW5kZXggKyAxfSBcdTAwQjcgJHt0aGlzLnNpbS5sZXZlbC5uYW1lfVxcblxcbmAgK1xuICAgICAgICBgQW50cyBTYXZlZCBCb251czogKyR7YW50c0JvbnVzfVxcbmAgK1xuICAgICAgICBgTW9uc29vbiBNYXJnaW4gQm9udXM6ICske3RpbWVCb251c31cXG5gICtcbiAgICAgICAgYFRvdGFsIFNjb3JlOiAke3RoaXMuc2NvcmV9YCxcbiAgICApO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmxhYmVsLnNldFRleHQoaXNGaW5hbExldmVsID8gJ1BMQVkgQUdBSU4nIDogJ05FWFQgTEVWRUwnKTtcbiAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLmxhYmVsLnNldFRleHQoaXNGaW5hbExldmVsID8gJ1RJVExFJyA6ICdSRVBMQVknKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMZXZlbERlZmVhdChyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheURlZmVhdCgpO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnNldFRleHQoJ0NBTk9QWSBGTE9PREVEJyk7XG4gICAgdGhpcy5tb2RhbEJvZHkuc2V0VGV4dChcbiAgICAgIGAke3JlYXNvbn1cXG5cXG5UaXA6IFRyaWFuZ3VsYXRlIGNoYWlucyB0byBicmFuY2hlc1xcbnNvIGd1c3RzIGNhbm5vdCB0ZWFyIHRoZW0gbG9vc2UhYCxcbiAgICApO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmxhYmVsLnNldFRleHQoJ1RSWSBBR0FJTicpO1xuICAgIHRoaXMubW9kYWxTZWNvbmRhcnlCdG4ubGFiZWwuc2V0VGV4dCgnVElUTEUnKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcsIGR1cmF0aW9uID0gMi4wKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdFRleHQuc2V0VGV4dChtc2cpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gZHVyYXRpb247XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG5cbiAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcblxuICAgIC8vIEtlZXAgY2Fub3B5IGdlbnRseSBhbGl2ZSBvbiB0aXRsZSBzY3JlZW4gdG9vXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgICAgLy8gS2VlcCB0aXRsZSBzY3JlZW4gZHJ5ICYgY2FsbVxuICAgICAgdGhpcy5zaW0ubW9uc29vblRpbWVMZWZ0ID0gdGhpcy5zaW0ubGV2ZWwubW9uc29vblNlY29uZHM7XG4gICAgICB0aGlzLnNpbS5tb25zb29uQWN0aXZlID0gZmFsc2U7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgICAgaWYgKHRoaXMuc2ltLm1vbnNvb25BY3RpdmUpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UmFpblBhdHRlcigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuY2Fub3B5UmVuZGVyZXIucmVuZGVyKFxuICAgICAgdGhpcy5zaW0sXG4gICAgICBkdCxcbiAgICAgIHtcbiAgICAgICAgYWN0aXZlOiB0aGlzLmRyYWdBY3RpdmUsXG4gICAgICAgIGZyb21Ob2RlSWQ6IHRoaXMuZHJhZ0Zyb21Ob2RlSWQsXG4gICAgICAgIHBvaW50ZXJYOiB0aGlzLmRyYWdQb2ludGVyWCxcbiAgICAgICAgcG9pbnRlclk6IHRoaXMuZHJhZ1BvaW50ZXJZLFxuICAgICAgICBzbmFwTm9kZUlkOiB0aGlzLmRyYWdTbmFwTm9kZUlkLFxuICAgICAgICB2YWxpZDogdGhpcy5kcmFnVmFsaWQsXG4gICAgICAgIGNvc3Q6IHRoaXMuZHJhZ0Nvc3QsXG4gICAgICB9LFxuICAgICAgdGhpcy5ob3ZlcmVkQ2hhaW5JZCxcbiAgICApO1xuXG4gICAgdGhpcy51cGRhdGVGbG9hdGluZ1dvcmxkVWkoZHQpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsb2F0aW5nV29ybGRVaShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gRHJhZyBjb3N0IGJhZGdlXG4gICAgaWYgKHRoaXMuZHJhZ0FjdGl2ZSAmJiB0aGlzLmRyYWdGcm9tTm9kZUlkKSB7XG4gICAgICBjb25zdCBmcm9tID0gdGhpcy5zaW0ubm9kZXMuZ2V0KHRoaXMuZHJhZ0Zyb21Ob2RlSWQpO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZHJhZ1NuYXBOb2RlSWQgPyB0aGlzLnNpbS5ub2Rlcy5nZXQodGhpcy5kcmFnU25hcE5vZGVJZCkgOiBudWxsO1xuICAgICAgY29uc3QgdHggPSBzbmFwID8gc25hcC54IDogdGhpcy5kcmFnUG9pbnRlclg7XG4gICAgICBjb25zdCB0eSA9IHNuYXAgPyBzbmFwLnkgOiB0aGlzLmRyYWdQb2ludGVyWTtcbiAgICAgIGlmIChmcm9tKSB7XG4gICAgICAgIGNvbnN0IG14ID0gKGZyb20ueCArIHR4KSAqIDAuNTtcbiAgICAgICAgY29uc3QgbXkgPSAoZnJvbS55ICsgdHkpICogMC41O1xuICAgICAgICBjb25zdCB0ZXh0ID0gdGhpcy5kcmFnVmFsaWRcbiAgICAgICAgICA/IGAke3RoaXMuZHJhZ0Nvc3R9IEFOVFNgXG4gICAgICAgICAgOiB0aGlzLmRyYWdSZWFzb24gfHwgYCR7dGhpcy5kcmFnQ29zdH0gQU5UU2A7XG4gICAgICAgIHRoaXMuZHJhZ0JhZGdlXG4gICAgICAgICAgLnNldFBvc2l0aW9uKG14LCBteSlcbiAgICAgICAgICAuc2V0VGV4dCh0ZXh0KVxuICAgICAgICAgIC5zZXRDb2xvcih0aGlzLmRyYWdWYWxpZCA/ICcjYmVmMjY0JyA6ICcjZmRhNGFmJylcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmFnQmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gU2VhbSBjbGlja2FibGUgV0VBVkUgU0lMSyBiYWRnZXNcbiAgICBmb3IgKGNvbnN0IHNlYW0gb2YgdGhpcy5zaW0uc2VhbXMpIHtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5zZWFtQmFkZ2VzLmdldChzZWFtLmRlZi5pZCk7XG4gICAgICBpZiAoIWJhZGdlKSBjb250aW51ZTtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgc2VhbS5yZWFkeVRvU2VhbCAmJiAhc2VhbS5zZWFsZWQpIHtcbiAgICAgICAgY29uc3QgbkEgPSB0aGlzLnNpbS5ub2Rlcy5nZXQoc2VhbS5kZWYubm9kZUEpO1xuICAgICAgICBjb25zdCBuQiA9IHRoaXMuc2ltLm5vZGVzLmdldChzZWFtLmRlZi5ub2RlQik7XG4gICAgICAgIGlmIChuQSAmJiBuQikge1xuICAgICAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuc2ltLmVsYXBzZWQgKiA2KSAqIDQ7XG4gICAgICAgICAgYmFkZ2Uuc2V0UG9zaXRpb24oKG5BLnggKyBuQi54KSAqIDAuNSwgKG5BLnkgKyBuQi55KSAqIDAuNSAtIDMyICsgYm9iKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBiYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUb2FzdCBmYWRlXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnRvYXN0VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBzZWFsZWQgPSB0aGlzLnNpbS5zZWFtcy5maWx0ZXIoKHMpID0+IHMuc2VhbGVkKS5sZW5ndGg7XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLnNpbS5zZWFtcy5sZW5ndGg7XG4gICAgY29uc3QgcmVhZHkgPSB0aGlzLnNpbS5zZWFtcy5maWx0ZXIoKHMpID0+IHMucmVhZHlUb1NlYWwgJiYgIXMuc2VhbGVkKS5sZW5ndGg7XG5cbiAgICB0aGlzLmFudENvdW50VGV4dC5zZXRUZXh0KGBBTlRTICR7dGhpcy5zaW0uYW50c1JlbWFpbmluZ30vJHt0aGlzLnNpbS5sZXZlbC5hbnRCdWRnZXR9YCk7XG4gICAgdGhpcy5zZWFtUHJvZ3Jlc3NUZXh0LnNldFRleHQoYFNFQU1TICR7c2VhbGVkfS8ke3RvdGFsfWApO1xuXG4gICAgaWYgKHRoaXMuc2ltLnByb29mQWN0aXZlKSB7XG4gICAgICB0aGlzLm1vbnNvb25UaW1lclRleHRcbiAgICAgICAgLnNldFRleHQoYEhPTEQgRkFTVCAke3RoaXMuc2ltLnByb29mVGltZUxlZnQudG9GaXhlZCgxKX1zYClcbiAgICAgICAgLnNldENvbG9yKCcjN2VmOWZmJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNpbS5tb25zb29uQWN0aXZlKSB7XG4gICAgICB0aGlzLm1vbnNvb25UaW1lclRleHRcbiAgICAgICAgLnNldFRleHQoYE1PTlNPT04hICR7TWF0aC5jZWlsKHRoaXMuc2ltLmRlbHVnZVRpbWVMZWZ0KX1zYClcbiAgICAgICAgLnNldENvbG9yKCcjZmI3MTg1Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNlY3MgPSBNYXRoLmNlaWwodGhpcy5zaW0ubW9uc29vblRpbWVMZWZ0KTtcbiAgICAgIHRoaXMubW9uc29vblRpbWVyVGV4dFxuICAgICAgICAuc2V0VGV4dChgTU9OU09PTiBJTiAke3NlY3N9c2ApXG4gICAgICAgIC5zZXRDb2xvcihzZWNzIDw9IDEyID8gJyNmYjkyM2MnIDogJyNmZGUwNDcnKTtcbiAgICB9XG5cbiAgICBjb25zdCBkaXJBcnJvdyA9IHRoaXMuc2ltLndpbmRGb3JjZVggPj0gMCA/ICdcdTIxOTInIDogJ1x1MjE5MCc7XG4gICAgY29uc3QgZ3VzdExhYmVsID1cbiAgICAgIHRoaXMuc2ltLmd1c3RJbnRlbnNpdHkgPiAwLjY1XG4gICAgICAgID8gJ1NUUk9ORyBHVVNUJ1xuICAgICAgICA6IHRoaXMuc2ltLmd1c3RJbnRlbnNpdHkgPiAwLjI1XG4gICAgICAgICAgPyAnQlJFRVpFJ1xuICAgICAgICAgIDogJ0NBTE0nO1xuICAgIHRoaXMud2luZEZvcmVjYXN0VGV4dC5zZXRUZXh0KGBXSU5EICR7ZGlyQXJyb3d9ICR7Z3VzdExhYmVsfWApO1xuXG4gICAgLy8gSWxsdW1pbmF0ZSBXRUFWRSBTSUxLIGJ1dHRvbiB3aGVuIGEgc2VhbSBpcyByZWFkeSFcbiAgICB0aGlzLmJ0bldlYXZlLmVuYWJsZWQgPSByZWFkeSA+IDA7XG4gICAgaWYgKHJlYWR5ID4gMCkge1xuICAgICAgY29uc3QgcHVsc2UgPSBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkICogOCkgPiAwID8gMHgwZjc2NmUgOiAweDE0YjhhNjtcbiAgICAgIHRoaXMucmVkcmF3QnV0dG9uKHRoaXMuYnRuV2VhdmUsIGZhbHNlLCBwdWxzZSk7XG4gICAgICB0aGlzLmJ0bldlYXZlLmxhYmVsLnNldFRleHQocmVhZHkgPiAxID8gYFdFQVZFICgke3JlYWR5fSlgIDogJ1dFQVZFIFNJTEsnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWRyYXdCdXR0b24odGhpcy5idG5XZWF2ZSwgZmFsc2UsIDB4MTYzODI4KTtcbiAgICAgIHRoaXMuYnRuV2VhdmUubGFiZWwuc2V0VGV4dCgnV0VBVkUgU0lMSycpO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3Rvcm0uZW5hYmxlZCA9ICF0aGlzLnNpbS5tb25zb29uQWN0aXZlO1xuICAgIHRoaXMucmVkcmF3QnV0dG9uKHRoaXMuYnRuU3Rvcm0sIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMuZmluZCgocCkgPT4gcCAmJiBwLmNvbm5lY3RlZCk7XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGF4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjIgPyBwYWQuYXhlc1swXSA6IDA7XG4gICAgY29uc3QgYXkgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMiA/IHBhZC5heGVzWzFdIDogMDtcbiAgICBpZiAoYXggIT09IDAgfHwgYXkgIT09IDApIHtcbiAgICAgIHRoaXMuZ3BDdXJzb3IuYWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ3BDdXJzb3IueCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZ3BDdXJzb3IueCArIGF4ICogNDgwICogZHQsIDQwLCBXT1JMRF9XSURUSCAtIDQwKTtcbiAgICAgIHRoaXMuZ3BDdXJzb3IueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZ3BDdXJzb3IueSArIGF5ICogNDgwICogZHQsIDYwLCBXT1JMRF9IRUlHSFQgLSA2MCk7XG4gICAgfVxuXG4gICAgY29uc3QgYURvd24gPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBiRG93biA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpO1xuICAgIGNvbnN0IHhEb3duID0gQm9vbGVhbihwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCk7XG5cbiAgICBpZiAoYURvd24gJiYgIXRoaXMuZ3BQcmV2QnV0dG9ucy5hKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwoMCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdsZXZlbF9jb21wbGV0ZScpIHtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMuY3VycmVudExldmVsSW5kZXggKyAxKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5jdXJyZW50TGV2ZWxJbmRleCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCBoaXQgPSB0aGlzLmZpbmROb2RlQXQodGhpcy5ncEN1cnNvci54LCB0aGlzLmdwQ3Vyc29yLnksIDQ4KTtcbiAgICAgICAgaWYgKGhpdCAmJiAhdGhpcy5kcmFnQWN0aXZlKSB7XG4gICAgICAgICAgdGhpcy5kcmFnQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmRyYWdGcm9tTm9kZUlkID0gaGl0O1xuICAgICAgICB9IGVsc2UgaWYgKGhpdCAmJiB0aGlzLmRyYWdBY3RpdmUgJiYgdGhpcy5kcmFnRnJvbU5vZGVJZCkge1xuICAgICAgICAgIGNvbnN0IGNyZWF0ZWQgPSB0aGlzLnNpbS5hZGRDaGFpbih0aGlzLmRyYWdGcm9tTm9kZUlkLCBoaXQpO1xuICAgICAgICAgIGlmIChjcmVhdGVkKSB0aGlzLmF1ZGlvLnBsYXlBbnRMaW5rKGNyZWF0ZWQuYW50Q291bnQpO1xuICAgICAgICAgIHRoaXMuZHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuZHJhZ0Zyb21Ob2RlSWQgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHhEb3duICYmICF0aGlzLmdwUHJldkJ1dHRvbnMueCAmJiB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2ltLndlYXZlQWxsUmVhZHlTZWFtcygpO1xuICAgIH1cbiAgICBpZiAoYkRvd24gJiYgIXRoaXMuZ3BQcmV2QnV0dG9ucy5iICYmIHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHRoaXMuc2ltLnVuZG9MYXN0Q2hhaW4oKSkgdGhpcy5hdWRpby5wbGF5QW50UmVsZWFzZSgpO1xuICAgIH1cblxuICAgIHRoaXMuZ3BQcmV2QnV0dG9ucyA9IHsgYTogYURvd24sIGI6IGJEb3duLCB4OiB4RG93biB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF2aWV3VyB8fCAhdmlld0gpIHJldHVybjtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuXG4gICAgLy8gRml0IDEyODB4NzIwIHZpcnR1YWwgY2Fub3B5IGNsZWFubHkgaW5zaWRlIGFueSB2aWV3cG9ydFxuICAgIGNvbnN0IHNjYWxlWCA9IHZpZXdXIC8gV09STERfV0lEVEg7XG4gICAgY29uc3Qgc2NhbGVZID0gdmlld0ggLyBXT1JMRF9IRUlHSFQ7XG4gICAgdGhpcy53b3JsZFNjYWxlID0gTWF0aC5taW4oc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMud29ybGRPZmZzZXRYID0gKHZpZXdXIC0gV09STERfV0lEVEggKiB0aGlzLndvcmxkU2NhbGUpICogMC41O1xuICAgIHRoaXMud29ybGRPZmZzZXRZID0gKHZpZXdIIC0gV09STERfSEVJR0hUICogdGhpcy53b3JsZFNjYWxlKSAqIDAuNTtcblxuICAgIGNhbS5zZXRab29tKHRoaXMud29ybGRTY2FsZSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1dJRFRIICogMC41LCBXT1JMRF9IRUlHSFQgKiAwLjUpO1xuXG4gICAgLy8gQ292ZXIgZnVsbCB2aWV3cG9ydCB3aXRoIHN1bmxpdCBjYW5vcHkgYmFja2dyb3VuZCAobm8gbGV0dGVyYm94aW5nKVxuICAgIGlmICh0aGlzLmJnSW1hZ2UgJiYgdGhpcy5iZ0ltYWdlLnRleHR1cmUpIHtcbiAgICAgIGNvbnN0IGJnVyA9IHRoaXMuYmdJbWFnZS53aWR0aCB8fCAyMDQ4O1xuICAgICAgY29uc3QgYmdIID0gdGhpcy5iZ0ltYWdlLmhlaWdodCB8fCAxMDI0O1xuICAgICAgY29uc3QgY292ZXJTY2FsZSA9IE1hdGgubWF4KHZpZXdXIC8gKGJnVyAqIHRoaXMud29ybGRTY2FsZSksIHZpZXdIIC8gKGJnSCAqIHRoaXMud29ybGRTY2FsZSkpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKFdPUkxEX1dJRFRIICogMC41LCBXT1JMRF9IRUlHSFQgKiAwLjUpLnNldFNjYWxlKGNvdmVyU2NhbGUgKiAxLjAyKTtcbiAgICB9XG5cbiAgICAvLyBTY3JlZW4tc3BhY2UgSFVEIHBvc2l0aW9uaW5nIGluIGNhbWVyYS11bnNjYWxlZCBjb29yZGluYXRlc1xuICAgIGNvbnN0IG1hcmdpbiA9IE1hdGgubWF4KDEyLCBNYXRoLm1pbigyMCwgdmlld1cgKiAwLjAxOCkpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB2aWV3VyA8IDkwMCB8fCB2aWV3SCA8IDQ2MDtcbiAgICBjb25zdCBodWRTY2FsZSA9IGNvbXBhY3QgPyBNYXRoLm1heCgwLjc2LCBNYXRoLm1pbigwLjkyLCB2aWV3VyAvIDk2MCkpIDogMTtcblxuICAgIC8vIFdpdGggUGhhc2VyIGNhbWVyYSB6b29tIFogY2VudGVyZWQgb24gdmlld3BvcnQgY2VudGVyICh2aWV3Vy8yLCB2aWV3SC8yKSxcbiAgICAvLyBhIHNjcm9sbEZhY3RvcigwKSBvYmplY3QgYXQgKGh4LCBoeSkgcmVuZGVycyBhdCBzY3JlZW4gKChoeCAtIHZpZXdXLzIpKlogKyB2aWV3Vy8yKS5cbiAgICBjb25zdCBzeCA9IChweDogbnVtYmVyKSA9PiB2aWV3VyAqIDAuNSArIChweCAtIHZpZXdXICogMC41KSAvIHRoaXMud29ybGRTY2FsZTtcbiAgICBjb25zdCBzeSA9IChweTogbnVtYmVyKSA9PiB2aWV3SCAqIDAuNSArIChweSAtIHZpZXdIICogMC41KSAvIHRoaXMud29ybGRTY2FsZTtcbiAgICBjb25zdCBpbnZaID0gMSAvIHRoaXMud29ybGRTY2FsZTtcblxuICAgIC8vIFRvcC1sZWZ0IHBhbmVsIChjbGVhciBvZiBob3N0IG1vYmlsZSBtZW51KVxuICAgIGNvbnN0IHRsWCA9IHN4KG1hcmdpbik7XG4gICAgY29uc3QgdGxZID0gc3kobWFyZ2luKTtcbiAgICBjb25zdCB0bFcgPSAyNDggKiBodWRTY2FsZSAqIGludlo7XG4gICAgY29uc3QgdGxIID0gNjYgKiBodWRTY2FsZSAqIGludlo7XG5cbiAgICB0aGlzLnRvcExlZnRCZy5jbGVhcigpO1xuICAgIHRoaXMudG9wTGVmdEJnLmZpbGxTdHlsZSgweDBiMjYxOSwgMC44NCk7XG4gICAgdGhpcy50b3BMZWZ0QmcuZmlsbFJvdW5kZWRSZWN0KHRsWCwgdGxZLCB0bFcsIHRsSCwgMTIgKiBpbnZaKTtcbiAgICB0aGlzLnRvcExlZnRCZy5saW5lU3R5bGUoMiAqIGludlosIDB4NmVlN2I3LCAwLjc1KTtcbiAgICB0aGlzLnRvcExlZnRCZy5zdHJva2VSb3VuZGVkUmVjdCh0bFgsIHRsWSwgdGxXLCB0bEgsIDEyICogaW52Wik7XG5cbiAgICB0aGlzLmxldmVsVGl0bGVUZXh0LnNldFBvc2l0aW9uKHRsWCArIDEyICogaHVkU2NhbGUgKiBpbnZaLCB0bFkgKyA4ICogaHVkU2NhbGUgKiBpbnZaKS5zZXRTY2FsZShodWRTY2FsZSAqIGludlopO1xuICAgIHRoaXMuYW50Q291bnRUZXh0LnNldFBvc2l0aW9uKHRsWCArIDEyICogaHVkU2NhbGUgKiBpbnZaLCB0bFkgKyAzNyAqIGh1ZFNjYWxlICogaW52Wikuc2V0U2NhbGUoaHVkU2NhbGUgKiBpbnZaKTtcbiAgICB0aGlzLnNlYW1Qcm9ncmVzc1RleHQuc2V0UG9zaXRpb24odGxYICsgMTMyICogaHVkU2NhbGUgKiBpbnZaLCB0bFkgKyAzNyAqIGh1ZFNjYWxlICogaW52Wikuc2V0U2NhbGUoaHVkU2NhbGUgKiBpbnZaKTtcblxuICAgIC8vIFRvcC1jZW50ZXIgbW9uc29vbiAmIHdpbmQgcGFuZWxcbiAgICBjb25zdCB0Y1cgPSAyMjQgKiBodWRTY2FsZSAqIGludlo7XG4gICAgY29uc3QgdGNIID0gNTYgKiBodWRTY2FsZSAqIGludlo7XG4gICAgY29uc3QgdGNYID0gc3godmlld1cgKiAwLjUpIC0gdGNXICogMC41O1xuICAgIGNvbnN0IHRjWSA9IHN5KG1hcmdpbik7XG5cbiAgICB0aGlzLnRvcENlbnRlckJnLmNsZWFyKCk7XG4gICAgdGhpcy50b3BDZW50ZXJCZy5maWxsU3R5bGUoMHgwYjI2MTksIDAuODQpO1xuICAgIHRoaXMudG9wQ2VudGVyQmcuZmlsbFJvdW5kZWRSZWN0KHRjWCwgdGNZLCB0Y1csIHRjSCwgMTIgKiBpbnZaKTtcbiAgICB0aGlzLnRvcENlbnRlckJnLmxpbmVTdHlsZSgyICogaW52WiwgMHhmYmJmMjQsIDAuOCk7XG4gICAgdGhpcy50b3BDZW50ZXJCZy5zdHJva2VSb3VuZGVkUmVjdCh0Y1gsIHRjWSwgdGNXLCB0Y0gsIDEyICogaW52Wik7XG5cbiAgICB0aGlzLm1vbnNvb25UaW1lclRleHQuc2V0UG9zaXRpb24oc3godmlld1cgKiAwLjUpLCB0Y1kgKyA4ICogaHVkU2NhbGUgKiBpbnZaKS5zZXRTY2FsZShodWRTY2FsZSAqIGludlopO1xuICAgIHRoaXMud2luZEZvcmVjYXN0VGV4dC5zZXRQb3NpdGlvbihzeCh2aWV3VyAqIDAuNSksIHRjWSArIDMxICogaHVkU2NhbGUgKiBpbnZaKS5zZXRTY2FsZShodWRTY2FsZSAqIGludlopO1xuXG4gICAgLy8gVG9wLXJpZ2h0IGJ1dHRvbnNcbiAgICBjb25zdCBidG5HYXAgPSA4ICogaHVkU2NhbGU7XG4gICAgY29uc3QgcmlnaHRFZGdlID0gdmlld1cgLSBtYXJnaW47XG4gICAgY29uc3QgYnRuWSA9IHN5KG1hcmdpbiArIDIyICogaHVkU2NhbGUpO1xuICAgIGNvbnN0IG11dGVDZW50ZXIgPSByaWdodEVkZ2UgLSA0MiAqIGh1ZFNjYWxlO1xuICAgIGNvbnN0IHJlc2V0Q2VudGVyID0gbXV0ZUNlbnRlciAtICg0MiArIDM5KSAqIGh1ZFNjYWxlIC0gYnRuR2FwO1xuICAgIGNvbnN0IHVuZG9DZW50ZXIgPSByZXNldENlbnRlciAtICgzOSArIDM3KSAqIGh1ZFNjYWxlIC0gYnRuR2FwO1xuXG4gICAgdGhpcy5idG5NdXRlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeChtdXRlQ2VudGVyKSwgYnRuWSkuc2V0U2NhbGUoaHVkU2NhbGUgKiBpbnZaKTtcbiAgICB0aGlzLmJ0blJlc2V0LmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeChyZXNldENlbnRlciksIGJ0blkpLnNldFNjYWxlKGh1ZFNjYWxlICogaW52Wik7XG4gICAgdGhpcy5idG5VbmRvLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeCh1bmRvQ2VudGVyKSwgYnRuWSkuc2V0U2NhbGUoaHVkU2NhbGUgKiBpbnZaKTtcblxuICAgIC8vIEJvdHRvbS1sZWZ0IGhpbnQgYmFyIChzaXplZCBkeW5hbWljYWxseSB0byB0ZXh0IHdpZHRoIHdpdGggc2FmZSBtYXggd2lkdGgpXG4gICAgY29uc3QgbWF4SGludFNjcmVlblcgPSBNYXRoLm1heCgwLCB2aWV3VyAtIDMwMCAqIGh1ZFNjYWxlIC0gbWFyZ2luICogMyk7XG4gICAgY29uc3QgYmhZID0gc3kodmlld0ggLSBtYXJnaW4gLSA0MiAqIGh1ZFNjYWxlKTtcbiAgICBjb25zdCBiaEggPSA0MCAqIGh1ZFNjYWxlICogaW52WjtcbiAgICBjb25zdCBiaFggPSBzeChtYXJnaW4pO1xuXG4gICAgdGhpcy5ib3R0b21IaW50QmcuY2xlYXIoKTtcbiAgICBpZiAobWF4SGludFNjcmVlblcgPiAyMjAgKiBodWRTY2FsZSkge1xuICAgICAgdGhpcy5ib3R0b21IaW50VGV4dC5zZXRTY2FsZShodWRTY2FsZSAqIGludlopO1xuICAgICAgY29uc3QgcmF3VGV4dFNjcmVlblcgPSB0aGlzLmJvdHRvbUhpbnRUZXh0LndpZHRoICogaHVkU2NhbGUgKyAyNiAqIGh1ZFNjYWxlO1xuICAgICAgY29uc3QgYm94U2NyZWVuVyA9IE1hdGgubWluKG1heEhpbnRTY3JlZW5XLCByYXdUZXh0U2NyZWVuVyk7XG4gICAgICBpZiAocmF3VGV4dFNjcmVlblcgPiBtYXhIaW50U2NyZWVuVykge1xuICAgICAgICBjb25zdCBzaHJpbmsgPSAobWF4SGludFNjcmVlblcgLSAyNCAqIGh1ZFNjYWxlKSAvIE1hdGgubWF4KDEsIHRoaXMuYm90dG9tSGludFRleHQud2lkdGgpO1xuICAgICAgICB0aGlzLmJvdHRvbUhpbnRUZXh0LnNldFNjYWxlKHNocmluayAqIGludlopO1xuICAgICAgfVxuICAgICAgY29uc3QgYmhXID0gYm94U2NyZWVuVyAqIGludlo7XG4gICAgICB0aGlzLmJvdHRvbUhpbnRCZy5maWxsU3R5bGUoMHgwYjI2MTksIDAuODIpO1xuICAgICAgdGhpcy5ib3R0b21IaW50QmcuZmlsbFJvdW5kZWRSZWN0KGJoWCwgYmhZLCBiaFcsIGJoSCwgMTAgKiBpbnZaKTtcbiAgICAgIHRoaXMuYm90dG9tSGludEJnLmxpbmVTdHlsZSgxLjUgKiBpbnZaLCAweDg2ZWZhYywgMC41NSk7XG4gICAgICB0aGlzLmJvdHRvbUhpbnRCZy5zdHJva2VSb3VuZGVkUmVjdChiaFgsIGJoWSwgYmhXLCBiaEgsIDEwICogaW52Wik7XG4gICAgICB0aGlzLmJvdHRvbUhpbnRUZXh0XG4gICAgICAgIC5zZXRQb3NpdGlvbihiaFggKyAxMiAqIGh1ZFNjYWxlICogaW52WiwgYmhZICsgMTEgKiBodWRTY2FsZSAqIGludlopXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJvdHRvbUhpbnRUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIEJvdHRvbS1yaWdodCBXRUFWRSBTSUxLICYgU1RPUk0gYnV0dG9uc1xuICAgIGNvbnN0IGJyWSA9IHN5KHZpZXdIIC0gbWFyZ2luIC0gMjQgKiBodWRTY2FsZSk7XG4gICAgY29uc3Qgd2VhdmVDZW50ZXIgPSByaWdodEVkZ2UgLSA3NyAqIGh1ZFNjYWxlO1xuICAgIGNvbnN0IHN0b3JtQ2VudGVyID0gd2VhdmVDZW50ZXIgLSAoNzcgKyA0NikgKiBodWRTY2FsZSAtIGJ0bkdhcDtcbiAgICB0aGlzLmJ0bldlYXZlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeCh3ZWF2ZUNlbnRlciksIGJyWSkuc2V0U2NhbGUoaHVkU2NhbGUgKiBpbnZaKTtcbiAgICB0aGlzLmJ0blN0b3JtLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeChzdG9ybUNlbnRlciksIGJyWSkuc2V0U2NhbGUoaHVkU2NhbGUgKiBpbnZaKTtcblxuICAgIC8vIFRvYXN0IGJlbG93IHRvcC1jZW50ZXJcbiAgICB0aGlzLnRvYXN0VGV4dC5zZXRQb3NpdGlvbihzeCh2aWV3VyAqIDAuNSksIHN5KG1hcmdpbiArIDY0ICogaHVkU2NhbGUpKS5zZXRTY2FsZShodWRTY2FsZSAqIGludlopO1xuXG4gICAgLy8gQ2VudGVyIHRpdGxlICYgbW9kYWwgb3ZlcmxheXNcbiAgICBjb25zdCBvdmVybGF5U2NhbGUgPSBNYXRoLm1pbigxLCAodmlld1cgKiAwLjkpIC8gNTYwLCAodmlld0ggKiAwLjg4KSAvIDM0MCkgKiBpbnZaO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFBvc2l0aW9uKHN4KHZpZXdXICogMC41KSwgc3kodmlld0ggKiAwLjUpKS5zZXRTY2FsZShvdmVybGF5U2NhbGUpO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LnNldFBvc2l0aW9uKHN4KHZpZXdXICogMC41KSwgc3kodmlld0ggKiAwLjUpKS5zZXRTY2FsZShvdmVybGF5U2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzY3JlZW5Ub1dvcmxkKHNjcmVlblg6IG51bWJlciwgc2NyZWVuWTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHNjcmVlblggLSB0aGlzLndvcmxkT2Zmc2V0WCkgLyB0aGlzLndvcmxkU2NhbGUsXG4gICAgICB5OiAoc2NyZWVuWSAtIHRoaXMud29ybGRPZmZzZXRZKSAvIHRoaXMud29ybGRTY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTm9kZUF0KHd4OiBudW1iZXIsIHd5OiBudW1iZXIsIHJhZGl1czogbnVtYmVyLCBleGNsdWRlSWQ/OiBzdHJpbmcpOiBzdHJpbmcgfCBudWxsIHtcbiAgICBsZXQgYmVzdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSByYWRpdXM7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuc2ltLm5vZGVzLnZhbHVlcygpKSB7XG4gICAgICBpZiAobm9kZS5pZCA9PT0gZXhjbHVkZUlkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KG5vZGUueCAtIHd4LCBub2RlLnkgLSB3eSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdElkID0gbm9kZS5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3RJZDtcbiAgfVxuXG4gIHByaXZhdGUgZmluZENoYWluQXQod3g6IG51bWJlciwgd3k6IG51bWJlciwgdGhyZXNob2xkOiBudW1iZXIpOiBzdHJpbmcgfCBudWxsIHtcbiAgICBsZXQgYmVzdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSB0aHJlc2hvbGQ7XG4gICAgZm9yIChjb25zdCBjaGFpbiBvZiB0aGlzLnNpbS5jaGFpbnMpIHtcbiAgICAgIGlmIChjaGFpbi5zbmFwcGVkKSBjb250aW51ZTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY2hhaW4ucG9pbnRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCBwMCA9IGNoYWluLnBvaW50c1tpXTtcbiAgICAgICAgY29uc3QgcDEgPSBjaGFpbi5wb2ludHNbaSArIDFdO1xuICAgICAgICBjb25zdCBkID0gdGhpcy5kaXN0VG9TZWdtZW50KHd4LCB3eSwgcDAueCwgcDAueSwgcDEueCwgcDEueSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdElkID0gY2hhaW4uaWQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3RJZDtcbiAgfVxuXG4gIHByaXZhdGUgZGlzdFRvU2VnbWVudChcbiAgICBweDogbnVtYmVyLFxuICAgIHB5OiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgKTogbnVtYmVyIHtcbiAgICBjb25zdCBkeCA9IHgyIC0geDE7XG4gICAgY29uc3QgZHkgPSB5MiAtIHkxO1xuICAgIGNvbnN0IGxlbjIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICBpZiAobGVuMiA9PT0gMCkgcmV0dXJuIE1hdGguaHlwb3QocHggLSB4MSwgcHkgLSB5MSk7XG4gICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKCgocHggLSB4MSkgKiBkeCArIChweSAtIHkxKSAqIGR5KSAvIGxlbjIsIDAsIDEpO1xuICAgIHJldHVybiBNYXRoLmh5cG90KHB4IC0gKHgxICsgdCAqIGR4KSwgcHkgLSAoeTEgKyB0ICogZHkpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2VhbGVkID0gdGhpcy5zaW0uc2VhbXMuZmlsdGVyKChzKSA9PiBzLnNlYWxlZCkubGVuZ3RoO1xuICAgIGNvbnN0IHJlYWR5ID0gdGhpcy5zaW0uc2VhbXMuZmlsdGVyKChzKSA9PiBzLnJlYWR5VG9TZWFsICYmICFzLnNlYWxlZCkubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuU3RhdGUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5jdXJyZW50TGV2ZWxJbmRleCxcbiAgICAgIGxldmVsTmFtZTogdGhpcy5zaW0ubGV2ZWwubmFtZSxcbiAgICAgIGFudHNSZW1haW5pbmc6IHRoaXMuc2ltLmFudHNSZW1haW5pbmcsXG4gICAgICBhbnRzVG90YWw6IHRoaXMuc2ltLmxldmVsLmFudEJ1ZGdldCxcbiAgICAgIGNoYWluc0NvdW50OiB0aGlzLnNpbS5jaGFpbnMuZmlsdGVyKChjKSA9PiAhYy5zbmFwcGVkKS5sZW5ndGgsXG4gICAgICBzZWFtc1NlYWxlZDogc2VhbGVkLFxuICAgICAgc2VhbXNUb3RhbDogdGhpcy5zaW0uc2VhbXMubGVuZ3RoLFxuICAgICAgc2VhbXNSZWFkeTogcmVhZHksXG4gICAgICBtb25zb29uVGltZUxlZnQ6IE51bWJlcih0aGlzLnNpbS5tb25zb29uVGltZUxlZnQudG9GaXhlZCgyKSksXG4gICAgICBtb25zb29uQWN0aXZlOiB0aGlzLnNpbS5tb25zb29uQWN0aXZlLFxuICAgICAgcHJvb2ZUaW1lTGVmdDogTnVtYmVyKHRoaXMuc2ltLnByb29mVGltZUxlZnQudG9GaXhlZCgyKSksXG4gICAgICBtYXhUZW5zaW9uOiBOdW1iZXIodGhpcy5zaW0ubWF4VGVuc2lvbi50b0ZpeGVkKDIpKSxcbiAgICAgIHdpbmRGb3JjZVg6IE51bWJlcih0aGlzLnNpbS53aW5kRm9yY2VYLnRvRml4ZWQoMSkpLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5ncEN1cnNvci54KSwgeTogTWF0aC5yb3VuZCh0aGlzLmdwQ3Vyc29yLnkpIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc2ltLnN0ZXAoMSAvIDYwKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TGV2ZWwoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0TGV2ZWwoaW5kZXgpO1xuICAgICAgfSxcbiAgICAgIGxpbmtOb2Rlcyhub2RlQTogc3RyaW5nLCBub2RlQjogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgICAgIGNvbnN0IGNyZWF0ZWQgPSBzZWxmLnNpbS5hZGRDaGFpbihub2RlQSwgbm9kZUIpO1xuICAgICAgICBpZiAoY3JlYXRlZCkgc2VsZi5hdWRpby5wbGF5QW50TGluayhjcmVhdGVkLmFudENvdW50KTtcbiAgICAgICAgcmV0dXJuIEJvb2xlYW4oY3JlYXRlZCk7XG4gICAgICB9LFxuICAgICAgd2VhdmVSZWFkeVNlYW1zKCk6IG51bWJlciB7XG4gICAgICAgIHJldHVybiBzZWxmLnNpbS53ZWF2ZUFsbFJlYWR5U2VhbXMoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTGV2ZWxEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMTI4MDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSA3MjA7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnU3VubGl0IEdhcCcsXG4gICAgc3VidGl0bGU6ICdMZXZlbCAxIFx1MDBCNyBDYW5vcHkgQXdha2VuaW5nJyxcbiAgICBoaW50OiAnRHJhZyBiZXR3ZWVuIGdsb3dpbmcgbm9kZXMgdG8gd2VhdmUgYW50IGNoYWlucywgcHVsbCB0aGUgbGVhdmVzIGNsb3NlLCB0aGVuIFdFQVZFIFNJTEshJyxcbiAgICBhbnRCdWRnZXQ6IDMwLFxuICAgIG1vbnNvb25TZWNvbmRzOiA1NSxcbiAgICBwcm9vZlNlY29uZHM6IDQuNSxcbiAgICBtYXhDaGFpbkxlbmd0aDogMzYwLFxuICAgIHByZURyaXp6bGU6IDAsXG4gICAgd2luZDoge1xuICAgICAgcGVyaW9kOiA4LjAsXG4gICAgICBiYXNlRm9yY2VYOiAxMixcbiAgICAgIGd1c3RGb3JjZVg6IDUyLFxuICAgICAgZ3VzdEZvcmNlWTogOCxcbiAgICAgIGFsdGVybmF0aW5nOiBmYWxzZSxcbiAgICB9LFxuICAgIGJyYW5jaGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9sZWZ0JyxcbiAgICAgICAgdGhpY2tuZXNzOiAyNixcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAtMjAsIHk6IDUwMCB9LFxuICAgICAgICAgIHsgeDogMTU1LCB5OiA0NjAgfSxcbiAgICAgICAgICB7IHg6IDI4MCwgeTogNDM1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JfcmlnaHQnLFxuICAgICAgICB0aGlja25lc3M6IDI2LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDEzMDAsIHk6IDUwMCB9LFxuICAgICAgICAgIHsgeDogMTEyNSwgeTogNDYwIH0sXG4gICAgICAgICAgeyB4OiAxMDAwLCB5OiA0MzUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl90b3AnLFxuICAgICAgICB0aGlja25lc3M6IDIwLFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDQ2MCwgeTogLTE1IH0sXG4gICAgICAgICAgeyB4OiA1NjAsIHk6IDExMCB9LFxuICAgICAgICAgIHsgeDogNjQwLCB5OiAxNDUgfSxcbiAgICAgICAgICB7IHg6IDc1MCwgeTogMTE1IH0sXG4gICAgICAgICAgeyB4OiA4NjAsIHk6IC0xNSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJyYW5jaEFuY2hvcnM6IFtcbiAgICAgIHsgaWQ6ICdiYV9sMScsIHg6IDIzMCwgeTogNDQ2IH0sXG4gICAgICB7IGlkOiAnYmFfcjEnLCB4OiAxMDUwLCB5OiA0NDYgfSxcbiAgICAgIHsgaWQ6ICdiYV90b3AnLCB4OiA2NDAsIHk6IDE0NSB9LFxuICAgIF0sXG4gICAgbGVhdmVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGVhZl9sJyxcbiAgICAgICAgcGl2b3Q6IHsgeDogMjgwLCB5OiA0MzUgfSxcbiAgICAgICAgcmVzdEFuZ2xlRGVnOiAtNDIsXG4gICAgICAgIGxlbmd0aDogMzM1LFxuICAgICAgICB3aWR0aDogOTYsXG4gICAgICAgIHN0aWZmbmVzczogMS4zNSxcbiAgICAgICAgbWF4RGVmbGVjdERlZzogNDAsXG4gICAgICAgIGNvbG9ySGV4OiAweDNmYjk1MCxcbiAgICAgICAgYW5jaG9yczogW1xuICAgICAgICAgIHsgaWQ6ICdsbF9taWQnLCB0OiAwLjUyLCBvZmZzZXQ6IC0yMiB9LFxuICAgICAgICAgIHsgaWQ6ICdsbF90aXAnLCB0OiAwLjkyLCBvZmZzZXQ6IDAsIGlzU2VhbU5vZGU6IHRydWUgfSxcbiAgICAgICAgICB7IGlkOiAnbGxfbG93JywgdDogMC42NCwgb2Zmc2V0OiAyNiB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsZWFmX3InLFxuICAgICAgICBwaXZvdDogeyB4OiAxMDAwLCB5OiA0MzUgfSxcbiAgICAgICAgcmVzdEFuZ2xlRGVnOiAtMTM4LFxuICAgICAgICBsZW5ndGg6IDMzNSxcbiAgICAgICAgd2lkdGg6IDk2LFxuICAgICAgICBzdGlmZm5lc3M6IDEuMzUsXG4gICAgICAgIG1heERlZmxlY3REZWc6IDQwLFxuICAgICAgICBjb2xvckhleDogMHg0YWM5NWQsXG4gICAgICAgIGFuY2hvcnM6IFtcbiAgICAgICAgICB7IGlkOiAnbHJfbWlkJywgdDogMC41Miwgb2Zmc2V0OiAyMiB9LFxuICAgICAgICAgIHsgaWQ6ICdscl90aXAnLCB0OiAwLjkyLCBvZmZzZXQ6IDAsIGlzU2VhbU5vZGU6IHRydWUgfSxcbiAgICAgICAgICB7IGlkOiAnbHJfbG93JywgdDogMC42NCwgb2Zmc2V0OiAtMjYgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0YXJnZXRTZWFtczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NlYW1fMScsXG4gICAgICAgIG5vZGVBOiAnbGxfdGlwJyxcbiAgICAgICAgbm9kZUI6ICdscl90aXAnLFxuICAgICAgICBzZWFsRGlzdGFuY2U6IDE0MCxcbiAgICAgICAgbGFiZWw6ICdDcm93biBTZWFtJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ0Nyb3Nzd2luZCBDYW5vcHknLFxuICAgIHN1YnRpdGxlOiAnTGV2ZWwgMiBcdTAwQjcgR3VzdHkgU3BhbicsXG4gICAgaGludDogJ1RyaWFuZ3VsYXRlIHlvdXIgYW50IGNoYWlucyB0byB0aGUgb3ZlcmhlYWQgYnJhbmNoZXMgdG8gYnJhY2UgYWdhaW5zdCBzdHJvbmcgY3Jvc3N3aW5kcyEnLFxuICAgIGFudEJ1ZGdldDogNDIsXG4gICAgbW9uc29vblNlY29uZHM6IDU1LFxuICAgIHByb29mU2Vjb25kczogNS41LFxuICAgIG1heENoYWluTGVuZ3RoOiA0MDAsXG4gICAgcHJlRHJpenpsZTogMC4wOCxcbiAgICB3aW5kOiB7XG4gICAgICBwZXJpb2Q6IDYuNSxcbiAgICAgIGJhc2VGb3JjZVg6IDIwLFxuICAgICAgZ3VzdEZvcmNlWDogOTgsXG4gICAgICBndXN0Rm9yY2VZOiAxNixcbiAgICAgIGFsdGVybmF0aW5nOiB0cnVlLFxuICAgIH0sXG4gICAgYnJhbmNoZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiX2xlZnQnLFxuICAgICAgICB0aGlja25lc3M6IDI4LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0yMCwgeTogNTMwIH0sXG4gICAgICAgICAgeyB4OiAxNDAsIHk6IDQ5MCB9LFxuICAgICAgICAgIHsgeDogMjU1LCB5OiA0NjUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9yaWdodCcsXG4gICAgICAgIHRoaWNrbmVzczogMjgsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMTMwMCwgeTogNTIwIH0sXG4gICAgICAgICAgeyB4OiAxMTQwLCB5OiA0ODAgfSxcbiAgICAgICAgICB7IHg6IDEwMjUsIHk6IDQ1NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiX3VwcGVyX2wnLFxuICAgICAgICB0aGlja25lc3M6IDIwLFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDI2MCwgeTogLTIwIH0sXG4gICAgICAgICAgeyB4OiA0MDAsIHk6IDEyMCB9LFxuICAgICAgICAgIHsgeDogNDc1LCB5OiAxNTggfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl91cHBlcl9yJyxcbiAgICAgICAgdGhpY2tuZXNzOiAyMCxcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAxMDIwLCB5OiAtMjAgfSxcbiAgICAgICAgICB7IHg6IDg4MCwgeTogMTIwIH0sXG4gICAgICAgICAgeyB4OiA4MDUsIHk6IDE1OCB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJyYW5jaEFuY2hvcnM6IFtcbiAgICAgIHsgaWQ6ICdiYV9sMScsIHg6IDIwNSwgeTogNDc2IH0sXG4gICAgICB7IGlkOiAnYmFfcjEnLCB4OiAxMDc1LCB5OiA0NjYgfSxcbiAgICAgIHsgaWQ6ICdiYV91bCcsIHg6IDQ3NSwgeTogMTU4IH0sXG4gICAgICB7IGlkOiAnYmFfdXInLCB4OiA4MDUsIHk6IDE1OCB9LFxuICAgIF0sXG4gICAgbGVhdmVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGVhZl9sJyxcbiAgICAgICAgcGl2b3Q6IHsgeDogMjU1LCB5OiA0NjUgfSxcbiAgICAgICAgcmVzdEFuZ2xlRGVnOiAtNDYsXG4gICAgICAgIGxlbmd0aDogMzU1LFxuICAgICAgICB3aWR0aDogOTgsXG4gICAgICAgIHN0aWZmbmVzczogMS41LFxuICAgICAgICBtYXhEZWZsZWN0RGVnOiA0NCxcbiAgICAgICAgY29sb3JIZXg6IDB4MzViMzRhLFxuICAgICAgICBhbmNob3JzOiBbXG4gICAgICAgICAgeyBpZDogJ2xsX3RvcCcsIHQ6IDAuNDgsIG9mZnNldDogLTI2IH0sXG4gICAgICAgICAgeyBpZDogJ2xsX3RpcCcsIHQ6IDAuOTIsIG9mZnNldDogMCwgaXNTZWFtTm9kZTogdHJ1ZSB9LFxuICAgICAgICAgIHsgaWQ6ICdsbF9ib3QnLCB0OiAwLjY4LCBvZmZzZXQ6IDI2IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xlYWZfcicsXG4gICAgICAgIHBpdm90OiB7IHg6IDEwMjUsIHk6IDQ1NSB9LFxuICAgICAgICByZXN0QW5nbGVEZWc6IC0xMzQsXG4gICAgICAgIGxlbmd0aDogMzU1LFxuICAgICAgICB3aWR0aDogOTgsXG4gICAgICAgIHN0aWZmbmVzczogMS41LFxuICAgICAgICBtYXhEZWZsZWN0RGVnOiA0NCxcbiAgICAgICAgY29sb3JIZXg6IDB4NDVjNDU4LFxuICAgICAgICBhbmNob3JzOiBbXG4gICAgICAgICAgeyBpZDogJ2xyX3RvcCcsIHQ6IDAuNDgsIG9mZnNldDogMjYgfSxcbiAgICAgICAgICB7IGlkOiAnbHJfdGlwJywgdDogMC45Miwgb2Zmc2V0OiAwLCBpc1NlYW1Ob2RlOiB0cnVlIH0sXG4gICAgICAgICAgeyBpZDogJ2xyX2JvdCcsIHQ6IDAuNjgsIG9mZnNldDogLTI2IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGFyZ2V0U2VhbXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzZWFtXzEnLFxuICAgICAgICBub2RlQTogJ2xsX3RpcCcsXG4gICAgICAgIG5vZGVCOiAnbHJfdGlwJyxcbiAgICAgICAgc2VhbERpc3RhbmNlOiAxNDQsXG4gICAgICAgIGxhYmVsOiAnUmlkZ2UgU2VhbScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdUd2luLUxlYWYgQXJjaCcsXG4gICAgc3VidGl0bGU6ICdMZXZlbCAzIFx1MDBCNyBEdWFsIENhbm9weSBEb21lJyxcbiAgICBoaW50OiAnU2VhbCBib3RoIGxlZnQgYW5kIHJpZ2h0IHNlYW1zIGFyb3VuZCB0aGUgc3VzcGVuZGVkIGNlbnRlciBsZWFmIGJlZm9yZSB0aGUgbW9uc29vbiBoaXRzIScsXG4gICAgYW50QnVkZ2V0OiA1NixcbiAgICBtb25zb29uU2Vjb25kczogNjUsXG4gICAgcHJvb2ZTZWNvbmRzOiA2LjAsXG4gICAgbWF4Q2hhaW5MZW5ndGg6IDM2MCxcbiAgICBwcmVEcml6emxlOiAwLjE0LFxuICAgIHdpbmQ6IHtcbiAgICAgIHBlcmlvZDogNi4wLFxuICAgICAgYmFzZUZvcmNlWDogMjIsXG4gICAgICBndXN0Rm9yY2VYOiAxMDUsXG4gICAgICBndXN0Rm9yY2VZOiAyMCxcbiAgICAgIGFsdGVybmF0aW5nOiB0cnVlLFxuICAgIH0sXG4gICAgYnJhbmNoZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiX2xlZnQnLFxuICAgICAgICB0aGlja25lc3M6IDI2LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0yMCwgeTogNTA1IH0sXG4gICAgICAgICAgeyB4OiAxMjAsIHk6IDQ2OCB9LFxuICAgICAgICAgIHsgeDogMjIwLCB5OiA0NDUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9yaWdodCcsXG4gICAgICAgIHRoaWNrbmVzczogMjYsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMTMwMCwgeTogNTA1IH0sXG4gICAgICAgICAgeyB4OiAxMTYwLCB5OiA0NjggfSxcbiAgICAgICAgICB7IHg6IDEwNjAsIHk6IDQ0NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiX2NlbnRlcl90b3AnLFxuICAgICAgICB0aGlja25lc3M6IDIyLFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDY0MCwgeTogLTIwIH0sXG4gICAgICAgICAgeyB4OiA2NDAsIHk6IDExNSB9LFxuICAgICAgICAgIHsgeDogNjQwLCB5OiAxNjUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBicmFuY2hBbmNob3JzOiBbXG4gICAgICB7IGlkOiAnYmFfbCcsIHg6IDE3NSwgeTogNDU2IH0sXG4gICAgICB7IGlkOiAnYmFfcicsIHg6IDExMDUsIHk6IDQ1NiB9LFxuICAgICAgeyBpZDogJ2JhX3RvcF9sJywgeDogNTYwLCB5OiAxNDAgfSxcbiAgICAgIHsgaWQ6ICdiYV90b3BfcicsIHg6IDcyMCwgeTogMTQwIH0sXG4gICAgXSxcbiAgICBsZWF2ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsZWFmX2wnLFxuICAgICAgICBwaXZvdDogeyB4OiAyMjAsIHk6IDQ0NSB9LFxuICAgICAgICByZXN0QW5nbGVEZWc6IC00NixcbiAgICAgICAgbGVuZ3RoOiAzMDUsXG4gICAgICAgIHdpZHRoOiA5MCxcbiAgICAgICAgc3RpZmZuZXNzOiAxLjQ1LFxuICAgICAgICBtYXhEZWZsZWN0RGVnOiA0MCxcbiAgICAgICAgY29sb3JIZXg6IDB4MzliODRlLFxuICAgICAgICBhbmNob3JzOiBbXG4gICAgICAgICAgeyBpZDogJ2xsX21pZCcsIHQ6IDAuNTIsIG9mZnNldDogLTIyIH0sXG4gICAgICAgICAgeyBpZDogJ2xsX3RpcCcsIHQ6IDAuOTIsIG9mZnNldDogMCwgaXNTZWFtTm9kZTogdHJ1ZSB9LFxuICAgICAgICAgIHsgaWQ6ICdsbF9sb3cnLCB0OiAwLjY2LCBvZmZzZXQ6IDI0IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xlYWZfYycsXG4gICAgICAgIHBpdm90OiB7IHg6IDY0MCwgeTogMTY1IH0sXG4gICAgICAgIHJlc3RBbmdsZURlZzogOTAsXG4gICAgICAgIGxlbmd0aDogMjEwLFxuICAgICAgICB3aWR0aDogMTM2LFxuICAgICAgICBzdGlmZm5lc3M6IDEuMjUsXG4gICAgICAgIG1heERlZmxlY3REZWc6IDMyLFxuICAgICAgICBjb2xvckhleDogMHg1MmQxNWEsXG4gICAgICAgIGFuY2hvcnM6IFtcbiAgICAgICAgICB7IGlkOiAnbGNfbGVmdCcsIHQ6IDAuNzIsIG9mZnNldDogNTQsIGlzU2VhbU5vZGU6IHRydWUgfSxcbiAgICAgICAgICB7IGlkOiAnbGNfcmlnaHQnLCB0OiAwLjcyLCBvZmZzZXQ6IC01NCwgaXNTZWFtTm9kZTogdHJ1ZSB9LFxuICAgICAgICAgIHsgaWQ6ICdsY190aXAnLCB0OiAwLjk0LCBvZmZzZXQ6IDAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGVhZl9yJyxcbiAgICAgICAgcGl2b3Q6IHsgeDogMTA2MCwgeTogNDQ1IH0sXG4gICAgICAgIHJlc3RBbmdsZURlZzogLTEzNCxcbiAgICAgICAgbGVuZ3RoOiAzMDUsXG4gICAgICAgIHdpZHRoOiA5MCxcbiAgICAgICAgc3RpZmZuZXNzOiAxLjQ1LFxuICAgICAgICBtYXhEZWZsZWN0RGVnOiA0MCxcbiAgICAgICAgY29sb3JIZXg6IDB4MzliODRlLFxuICAgICAgICBhbmNob3JzOiBbXG4gICAgICAgICAgeyBpZDogJ2xyX21pZCcsIHQ6IDAuNTIsIG9mZnNldDogMjIgfSxcbiAgICAgICAgICB7IGlkOiAnbHJfdGlwJywgdDogMC45Miwgb2Zmc2V0OiAwLCBpc1NlYW1Ob2RlOiB0cnVlIH0sXG4gICAgICAgICAgeyBpZDogJ2xyX2xvdycsIHQ6IDAuNjYsIG9mZnNldDogLTI0IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGFyZ2V0U2VhbXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzZWFtX2wnLFxuICAgICAgICBub2RlQTogJ2xsX3RpcCcsXG4gICAgICAgIG5vZGVCOiAnbGNfbGVmdCcsXG4gICAgICAgIHNlYWxEaXN0YW5jZTogMTM4LFxuICAgICAgICBsYWJlbDogJ1dlc3QgU2VhbScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NlYW1fcicsXG4gICAgICAgIG5vZGVBOiAnbGNfcmlnaHQnLFxuICAgICAgICBub2RlQjogJ2xyX3RpcCcsXG4gICAgICAgIHNlYWxEaXN0YW5jZTogMTM4LFxuICAgICAgICBsYWJlbDogJ0Vhc3QgU2VhbScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdNb25zb29uIENpdGFkZWwnLFxuICAgIHN1YnRpdGxlOiAnTGV2ZWwgNCBcdTAwQjcgTGl2aW5nIEZvcnRyZXNzJyxcbiAgICBoaW50OiAnQW5jaG9yIGFsbCAzIHNlYW1zIGludG8gYSBicmFjZWQgZm9ydHJlc3NcdTIwMTR1bnNlYWxlZCBnYXBzIHBvb2wgaGVhdnkgbW9uc29vbiByYWluIScsXG4gICAgYW50QnVkZ2V0OiA3NixcbiAgICBtb25zb29uU2Vjb25kczogNzUsXG4gICAgcHJvb2ZTZWNvbmRzOiA2LjUsXG4gICAgbWF4Q2hhaW5MZW5ndGg6IDM4MCxcbiAgICBwcmVEcml6emxlOiAwLjIsXG4gICAgd2luZDoge1xuICAgICAgcGVyaW9kOiA1LjUsXG4gICAgICBiYXNlRm9yY2VYOiAyOCxcbiAgICAgIGd1c3RGb3JjZVg6IDEyNSxcbiAgICAgIGd1c3RGb3JjZVk6IDIyLFxuICAgICAgYWx0ZXJuYXRpbmc6IHRydWUsXG4gICAgfSxcbiAgICBicmFuY2hlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2JfbGVmdCcsXG4gICAgICAgIHRoaWNrbmVzczogMjgsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogLTIwLCB5OiA0MTUgfSxcbiAgICAgICAgICB7IHg6IDEzNSwgeTogMzgyIH0sXG4gICAgICAgICAgeyB4OiAyNzUsIHk6IDM2MCB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiX3JpZ2h0JyxcbiAgICAgICAgdGhpY2tuZXNzOiAyOCxcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAxMzAwLCB5OiA0MTUgfSxcbiAgICAgICAgICB7IHg6IDExNDUsIHk6IDM4MiB9LFxuICAgICAgICAgIHsgeDogMTAwNSwgeTogMzYwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JfbG93X2wnLFxuICAgICAgICB0aGlja25lc3M6IDIyLFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IC0yMCwgeTogNjE1IH0sXG4gICAgICAgICAgeyB4OiAyMDUsIHk6IDU5MCB9LFxuICAgICAgICAgIHsgeDogMzg1LCB5OiA1ODAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9sb3dfcicsXG4gICAgICAgIHRoaWNrbmVzczogMjIsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMTMwMCwgeTogNjE1IH0sXG4gICAgICAgICAgeyB4OiAxMDc1LCB5OiA1OTAgfSxcbiAgICAgICAgICB7IHg6IDg5NSwgeTogNTgwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JfY3Jvd24nLFxuICAgICAgICB0aGlja25lc3M6IDIwLFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDUyMCwgeTogLTE1IH0sXG4gICAgICAgICAgeyB4OiA2NDAsIHk6IDEyMCB9LFxuICAgICAgICAgIHsgeDogNzYwLCB5OiAtMTUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBicmFuY2hBbmNob3JzOiBbXG4gICAgICB7IGlkOiAnYmFfdWwnLCB4OiAyMTUsIHk6IDM3MCB9LFxuICAgICAgeyBpZDogJ2JhX3VyJywgeDogMTA2NSwgeTogMzcwIH0sXG4gICAgICB7IGlkOiAnYmFfY3Jvd24nLCB4OiA2NDAsIHk6IDEyMCB9LFxuICAgICAgeyBpZDogJ2JhX2JsJywgeDogMzI1LCB5OiA1ODQgfSxcbiAgICAgIHsgaWQ6ICdiYV9icicsIHg6IDk1NSwgeTogNTg0IH0sXG4gICAgXSxcbiAgICBsZWF2ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsZWFmX3VsJyxcbiAgICAgICAgcGl2b3Q6IHsgeDogMjc1LCB5OiAzNjAgfSxcbiAgICAgICAgcmVzdEFuZ2xlRGVnOiAtNDIsXG4gICAgICAgIGxlbmd0aDogMzQ1LFxuICAgICAgICB3aWR0aDogOTAsXG4gICAgICAgIHN0aWZmbmVzczogMS41NSxcbiAgICAgICAgbWF4RGVmbGVjdERlZzogNDIsXG4gICAgICAgIGNvbG9ySGV4OiAweDM1YjM0YSxcbiAgICAgICAgYW5jaG9yczogW1xuICAgICAgICAgIHsgaWQ6ICdsdWxfbWlkJywgdDogMC40OCwgb2Zmc2V0OiAtMjIgfSxcbiAgICAgICAgICB7IGlkOiAnbHVsX3RpcCcsIHQ6IDAuOTIsIG9mZnNldDogMCwgaXNTZWFtTm9kZTogdHJ1ZSB9LFxuICAgICAgICAgIHsgaWQ6ICdsdWxfbG93JywgdDogMC42OCwgb2Zmc2V0OiAyOCwgaXNTZWFtTm9kZTogdHJ1ZSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsZWFmX3VyJyxcbiAgICAgICAgcGl2b3Q6IHsgeDogMTAwNSwgeTogMzYwIH0sXG4gICAgICAgIHJlc3RBbmdsZURlZzogLTEzOCxcbiAgICAgICAgbGVuZ3RoOiAzNDUsXG4gICAgICAgIHdpZHRoOiA5MCxcbiAgICAgICAgc3RpZmZuZXNzOiAxLjU1LFxuICAgICAgICBtYXhEZWZsZWN0RGVnOiA0MixcbiAgICAgICAgY29sb3JIZXg6IDB4NDJjMjU1LFxuICAgICAgICBhbmNob3JzOiBbXG4gICAgICAgICAgeyBpZDogJ2x1cl9taWQnLCB0OiAwLjQ4LCBvZmZzZXQ6IDIyIH0sXG4gICAgICAgICAgeyBpZDogJ2x1cl90aXAnLCB0OiAwLjkyLCBvZmZzZXQ6IDAsIGlzU2VhbU5vZGU6IHRydWUgfSxcbiAgICAgICAgICB7IGlkOiAnbHVyX2xvdycsIHQ6IDAuNjgsIG9mZnNldDogLTI4LCBpc1NlYW1Ob2RlOiB0cnVlIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xlYWZfYmwnLFxuICAgICAgICBwaXZvdDogeyB4OiAzODUsIHk6IDU4MCB9LFxuICAgICAgICByZXN0QW5nbGVEZWc6IC0xMjAsXG4gICAgICAgIGxlbmd0aDogMjI1LFxuICAgICAgICB3aWR0aDogODIsXG4gICAgICAgIHN0aWZmbmVzczogMS4zNSxcbiAgICAgICAgbWF4RGVmbGVjdERlZzogNTIsXG4gICAgICAgIGNvbG9ySGV4OiAweDJkOWU0MixcbiAgICAgICAgYW5jaG9yczogW1xuICAgICAgICAgIHsgaWQ6ICdsYmxfbWlkJywgdDogMC41Miwgb2Zmc2V0OiAyMCB9LFxuICAgICAgICAgIHsgaWQ6ICdsYmxfdGlwJywgdDogMC45Miwgb2Zmc2V0OiAwLCBpc1NlYW1Ob2RlOiB0cnVlIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xlYWZfYnInLFxuICAgICAgICBwaXZvdDogeyB4OiA4OTUsIHk6IDU4MCB9LFxuICAgICAgICByZXN0QW5nbGVEZWc6IC02MCxcbiAgICAgICAgbGVuZ3RoOiAyMjUsXG4gICAgICAgIHdpZHRoOiA4MixcbiAgICAgICAgc3RpZmZuZXNzOiAxLjM1LFxuICAgICAgICBtYXhEZWZsZWN0RGVnOiA1MixcbiAgICAgICAgY29sb3JIZXg6IDB4MmQ5ZTQyLFxuICAgICAgICBhbmNob3JzOiBbXG4gICAgICAgICAgeyBpZDogJ2xicl9taWQnLCB0OiAwLjUyLCBvZmZzZXQ6IC0yMCB9LFxuICAgICAgICAgIHsgaWQ6ICdsYnJfdGlwJywgdDogMC45Miwgb2Zmc2V0OiAwLCBpc1NlYW1Ob2RlOiB0cnVlIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGFyZ2V0U2VhbXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzZWFtX3RvcCcsXG4gICAgICAgIG5vZGVBOiAnbHVsX3RpcCcsXG4gICAgICAgIG5vZGVCOiAnbHVyX3RpcCcsXG4gICAgICAgIHNlYWxEaXN0YW5jZTogMTQyLFxuICAgICAgICBsYWJlbDogJ1Jvb2YgU2VhbScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NlYW1fd2wnLFxuICAgICAgICBub2RlQTogJ2x1bF9sb3cnLFxuICAgICAgICBub2RlQjogJ2xibF90aXAnLFxuICAgICAgICBzZWFsRGlzdGFuY2U6IDEzOCxcbiAgICAgICAgbGFiZWw6ICdXZXN0IFdhbGwnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzZWFtX3dyJyxcbiAgICAgICAgbm9kZUE6ICdsdXJfbG93JyxcbiAgICAgICAgbm9kZUI6ICdsYnJfdGlwJyxcbiAgICAgICAgc2VhbERpc3RhbmNlOiAxMzgsXG4gICAgICAgIGxhYmVsOiAnRWFzdCBXYWxsJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUge1xuICBBbnRDaGFpbixcbiAgQ2hhaW5MaW5rUG9pbnQsXG4gIExldmVsRGVmLFxuICBTaW1MZWFmLFxuICBTaW1Ob2RlLFxuICBUYXJnZXRTZWFtU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkNoYWluU25hcHBlZD86IChjaGFpbjogQW50Q2hhaW4pID0+IHZvaWQ7XG4gIG9uSGlnaFRlbnNpb24/OiAodGVuc2lvbjogbnVtYmVyKSA9PiB2b2lkO1xuICBvbldpbmRHdXN0PzogKHN0cmVuZ3RoOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2VhbVNlYWxlZD86IChzZWFtOiBUYXJnZXRTZWFtU3RhdGUpID0+IHZvaWQ7XG4gIG9uTW9uc29vblN0YXJ0PzogKCkgPT4gdm9pZDtcbiAgb25WaWN0b3J5PzogKCkgPT4gdm9pZDtcbiAgb25EZWZlYXQ/OiAocmVhc29uOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFBJWEVMU19QRVJfQU5UID0gMzY7XG5cbmV4cG9ydCBjbGFzcyBUcnVzc1NpbSB7XG4gIHB1YmxpYyBsZXZlbDogTGV2ZWxEZWY7XG4gIHB1YmxpYyBsZWF2ZXM6IE1hcDxzdHJpbmcsIFNpbUxlYWY+ID0gbmV3IE1hcCgpO1xuICBwdWJsaWMgbm9kZXM6IE1hcDxzdHJpbmcsIFNpbU5vZGU+ID0gbmV3IE1hcCgpO1xuICBwdWJsaWMgY2hhaW5zOiBBbnRDaGFpbltdID0gW107XG4gIHB1YmxpYyBzZWFtczogVGFyZ2V0U2VhbVN0YXRlW10gPSBbXTtcblxuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG4gIHB1YmxpYyBtb25zb29uVGltZUxlZnQgPSAwO1xuICBwdWJsaWMgbW9uc29vbkFjdGl2ZSA9IGZhbHNlO1xuICBwdWJsaWMgZGVsdWdlVGltZUxlZnQgPSAyMjtcbiAgcHVibGljIHByb29mVGltZUxlZnQgPSAwO1xuICBwdWJsaWMgcHJvb2ZBY3RpdmUgPSBmYWxzZTtcbiAgcHVibGljIHdpbmRGb3JjZVggPSAwO1xuICBwdWJsaWMgd2luZEZvcmNlWSA9IDA7XG4gIHB1YmxpYyBndXN0SW50ZW5zaXR5ID0gMDsgLy8gMC4uMVxuICBwdWJsaWMgd2luZEZvcmVjYXN0RGlyID0gMTsgLy8gKzEgcmlnaHQsIC0xIGxlZnRcbiAgcHVibGljIGFudHNVc2VkID0gMDtcbiAgcHVibGljIG1heFRlbnNpb24gPSAwO1xuICBwdWJsaWMgZmluaXNoZWQgPSBmYWxzZTtcbiAgcHVibGljIG91dGNvbWU6ICdub25lJyB8ICd2aWN0b3J5JyB8ICdkZWZlYXQnID0gJ25vbmUnO1xuICBwdWJsaWMgZGVmZWF0UmVhc29uID0gJyc7XG5cbiAgcHJpdmF0ZSBjaGFpbklkU2VxID0gMDtcbiAgcHJpdmF0ZSBsYXN0R3VzdE5vdGlmaWVkID0gZmFsc2U7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IobGV2ZWw6IExldmVsRGVmLCBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5sZXZlbCA9IGxldmVsO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMucmVzZXQobGV2ZWwpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KGxldmVsOiBMZXZlbERlZik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmxlYXZlcy5jbGVhcigpO1xuICAgIHRoaXMubm9kZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNoYWlucyA9IFtdO1xuICAgIHRoaXMuc2VhbXMgPSBbXTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMubW9uc29vblRpbWVMZWZ0ID0gbGV2ZWwubW9uc29vblNlY29uZHM7XG4gICAgdGhpcy5tb25zb29uQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5kZWx1Z2VUaW1lTGVmdCA9IDI0O1xuICAgIHRoaXMucHJvb2ZUaW1lTGVmdCA9IGxldmVsLnByb29mU2Vjb25kcztcbiAgICB0aGlzLnByb29mQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy53aW5kRm9yY2VYID0gbGV2ZWwud2luZC5iYXNlRm9yY2VYO1xuICAgIHRoaXMud2luZEZvcmNlWSA9IDA7XG4gICAgdGhpcy5ndXN0SW50ZW5zaXR5ID0gMDtcbiAgICB0aGlzLndpbmRGb3JlY2FzdERpciA9IDE7XG4gICAgdGhpcy5hbnRzVXNlZCA9IDA7XG4gICAgdGhpcy5tYXhUZW5zaW9uID0gMDtcbiAgICB0aGlzLmZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy5vdXRjb21lID0gJ25vbmUnO1xuICAgIHRoaXMuZGVmZWF0UmVhc29uID0gJyc7XG4gICAgdGhpcy5jaGFpbklkU2VxID0gMDtcbiAgICB0aGlzLmxhc3RHdXN0Tm90aWZpZWQgPSBmYWxzZTtcblxuICAgIGZvciAoY29uc3QgYmEgb2YgbGV2ZWwuYnJhbmNoQW5jaG9ycykge1xuICAgICAgdGhpcy5ub2Rlcy5zZXQoYmEuaWQsIHtcbiAgICAgICAgaWQ6IGJhLmlkLFxuICAgICAgICBraW5kOiAnYnJhbmNoJyxcbiAgICAgICAgaXNTZWFtTm9kZTogZmFsc2UsXG4gICAgICAgIHg6IGJhLngsXG4gICAgICAgIHk6IGJhLnksXG4gICAgICAgIHZ4OiAwLFxuICAgICAgICB2eTogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgbGQgb2YgbGV2ZWwubGVhdmVzKSB7XG4gICAgICBjb25zdCByZXN0QW5nbGUgPSAobGQucmVzdEFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBsZWFmOiBTaW1MZWFmID0ge1xuICAgICAgICBkZWY6IGxkLFxuICAgICAgICBhbmdsZTogcmVzdEFuZ2xlLFxuICAgICAgICByZXN0QW5nbGUsXG4gICAgICAgIGFuZ3VsYXJWZWw6IDAsXG4gICAgICAgIG1heERlZmxlY3Q6IChsZC5tYXhEZWZsZWN0RGVnICogTWF0aC5QSSkgLyAxODAsXG4gICAgICAgIHdhdGVyTG9hZDogMCxcbiAgICAgICAgZmx1dHRlclBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9O1xuICAgICAgdGhpcy5sZWF2ZXMuc2V0KGxkLmlkLCBsZWFmKTtcblxuICAgICAgZm9yIChjb25zdCBhIG9mIGxkLmFuY2hvcnMpIHtcbiAgICAgICAgdGhpcy5ub2Rlcy5zZXQoYS5pZCwge1xuICAgICAgICAgIGlkOiBhLmlkLFxuICAgICAgICAgIGtpbmQ6ICdsZWFmJyxcbiAgICAgICAgICBsZWFmSWQ6IGxkLmlkLFxuICAgICAgICAgIHQ6IGEudCxcbiAgICAgICAgICBvZmZzZXQ6IGEub2Zmc2V0LFxuICAgICAgICAgIGlzU2VhbU5vZGU6IEJvb2xlYW4oYS5pc1NlYW1Ob2RlKSxcbiAgICAgICAgICB4OiAwLFxuICAgICAgICAgIHk6IDAsXG4gICAgICAgICAgdng6IDAsXG4gICAgICAgICAgdnk6IDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3luY0xlYWZOb2RlUG9zaXRpb25zKDAuMDE2KTtcblxuICAgIGZvciAoY29uc3QgdHMgb2YgbGV2ZWwudGFyZ2V0U2VhbXMpIHtcbiAgICAgIGNvbnN0IG5BID0gdGhpcy5ub2Rlcy5nZXQodHMubm9kZUEpO1xuICAgICAgY29uc3QgbkIgPSB0aGlzLm5vZGVzLmdldCh0cy5ub2RlQik7XG4gICAgICBjb25zdCBkaXN0ID0gbkEgJiYgbkIgPyBNYXRoLmh5cG90KG5CLnggLSBuQS54LCBuQi55IC0gbkEueSkgOiA5OTk7XG4gICAgICB0aGlzLnNlYW1zLnB1c2goe1xuICAgICAgICBkZWY6IHRzLFxuICAgICAgICBzZWFsZWQ6IGZhbHNlLFxuICAgICAgICB3ZWF2ZVByb2dyZXNzOiAwLFxuICAgICAgICBjdXJyZW50RGlzdGFuY2U6IGRpc3QsXG4gICAgICAgIHJlYWR5VG9TZWFsOiBkaXN0IDw9IHRzLnNlYWxEaXN0YW5jZSxcbiAgICAgICAgd2F0ZXJQb29sOiAwLFxuICAgICAgICBsb2NrZWRMZW5ndGg6IHRzLnNlYWxEaXN0YW5jZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXQgYW50c1JlbWFpbmluZygpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCB0aGlzLmxldmVsLmFudEJ1ZGdldCAtIHRoaXMuYW50c1VzZWQpO1xuICB9XG5cbiAgcHVibGljIGVzdGltYXRlQW50Q29zdChub2RlQUlkOiBzdHJpbmcsIG5vZGVCSWQ6IHN0cmluZyk6IHtcbiAgICB2YWxpZDogYm9vbGVhbjtcbiAgICBjb3N0OiBudW1iZXI7XG4gICAgZGlzdGFuY2U6IG51bWJlcjtcbiAgICByZWFzb24/OiBzdHJpbmc7XG4gIH0ge1xuICAgIGlmIChub2RlQUlkID09PSBub2RlQklkKSB7XG4gICAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIGNvc3Q6IDAsIGRpc3RhbmNlOiAwLCByZWFzb246ICdTYW1lIGFuY2hvcicgfTtcbiAgICB9XG4gICAgY29uc3QgbkEgPSB0aGlzLm5vZGVzLmdldChub2RlQUlkKTtcbiAgICBjb25zdCBuQiA9IHRoaXMubm9kZXMuZ2V0KG5vZGVCSWQpO1xuICAgIGlmICghbkEgfHwgIW5CKSB7XG4gICAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIGNvc3Q6IDAsIGRpc3RhbmNlOiAwLCByZWFzb246ICdJbnZhbGlkIGFuY2hvcicgfTtcbiAgICB9XG4gICAgaWYgKG5BLmtpbmQgPT09ICdsZWFmJyAmJiBuQi5raW5kID09PSAnbGVhZicgJiYgbkEubGVhZklkID09PSBuQi5sZWFmSWQpIHtcbiAgICAgIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgY29zdDogMCwgZGlzdGFuY2U6IDAsIHJlYXNvbjogJ1NhbWUgbGVhZicgfTtcbiAgICB9XG4gICAgY29uc3QgZHVwID0gdGhpcy5jaGFpbnMuc29tZShcbiAgICAgIChjKSA9PlxuICAgICAgICAhYy5zbmFwcGVkICYmXG4gICAgICAgICgoYy5ub2RlQUlkID09PSBub2RlQUlkICYmIGMubm9kZUJJZCA9PT0gbm9kZUJJZCkgfHxcbiAgICAgICAgICAoYy5ub2RlQUlkID09PSBub2RlQklkICYmIGMubm9kZUJJZCA9PT0gbm9kZUFJZCkpLFxuICAgICk7XG4gICAgaWYgKGR1cCkge1xuICAgICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCBjb3N0OiAwLCBkaXN0YW5jZTogMCwgcmVhc29uOiAnQWxyZWFkeSBsaW5rZWQnIH07XG4gICAgfVxuXG4gICAgY29uc3QgZGlzdGFuY2UgPSBNYXRoLmh5cG90KG5CLnggLSBuQS54LCBuQi55IC0gbkEueSk7XG4gICAgaWYgKGRpc3RhbmNlID4gdGhpcy5sZXZlbC5tYXhDaGFpbkxlbmd0aCkge1xuICAgICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCBjb3N0OiAwLCBkaXN0YW5jZSwgcmVhc29uOiAnVG9vIGZhcicgfTtcbiAgICB9XG4gICAgY29uc3QgY29zdCA9IE1hdGgubWF4KDMsIE1hdGguY2VpbChkaXN0YW5jZSAvIFBJWEVMU19QRVJfQU5UKSk7XG4gICAgaWYgKGNvc3QgPiB0aGlzLmFudHNSZW1haW5pbmcpIHtcbiAgICAgIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgY29zdCwgZGlzdGFuY2UsIHJlYXNvbjogJ05vdCBlbm91Z2ggYW50cycgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgdmFsaWQ6IHRydWUsIGNvc3QsIGRpc3RhbmNlIH07XG4gIH1cblxuICBwdWJsaWMgYWRkQ2hhaW4obm9kZUFJZDogc3RyaW5nLCBub2RlQklkOiBzdHJpbmcpOiBBbnRDaGFpbiB8IG51bGwge1xuICAgIGNvbnN0IGVzdCA9IHRoaXMuZXN0aW1hdGVBbnRDb3N0KG5vZGVBSWQsIG5vZGVCSWQpO1xuICAgIGlmICghZXN0LnZhbGlkKSByZXR1cm4gbnVsbDtcblxuICAgIGNvbnN0IG5BID0gdGhpcy5ub2Rlcy5nZXQobm9kZUFJZCkhO1xuICAgIGNvbnN0IG5CID0gdGhpcy5ub2Rlcy5nZXQobm9kZUJJZCkhO1xuXG4gICAgLy8gTGl2aW5nIHdlYXZlciBhbnQgY2hhaW5zIGFjdGl2ZWx5IGNvbnRyYWN0IHRvIHB1bGwgbGVhdmVzIHRvZ2V0aGVyO1xuICAgIC8vIGJyYW5jaC1hbmNob3JlZCBjaGFpbnMgYWN0IGFzIHRhdXQgc3RydWN0dXJhbCBicmFjZXMgYWdhaW5zdCB3aW5kLlxuICAgIGNvbnN0IGJvdGhMZWF2ZXMgPSBuQS5raW5kID09PSAnbGVhZicgJiYgbkIua2luZCA9PT0gJ2xlYWYnO1xuICAgIGNvbnN0IGNvbnRyYWN0RmFjdG9yID0gYm90aExlYXZlcyA/IDAuMzggOiAwLjk2O1xuICAgIGNvbnN0IHJlc3RMZW5ndGggPSBNYXRoLm1heCg0MiwgZXN0LmRpc3RhbmNlICogY29udHJhY3RGYWN0b3IpO1xuXG4gICAgY29uc3QgcG9pbnRzOiBDaGFpbkxpbmtQb2ludFtdID0gW107XG4gICAgY29uc3Qgc2VncyA9IGVzdC5jb3N0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNlZ3M7IGkrKykge1xuICAgICAgY29uc3QgZiA9IGkgLyBzZWdzO1xuICAgICAgY29uc3QgcHggPSBuQS54ICsgKG5CLnggLSBuQS54KSAqIGY7XG4gICAgICBjb25zdCBzYWcgPSBNYXRoLnNpbihmICogTWF0aC5QSSkgKiBNYXRoLm1pbigyMCwgZXN0LmRpc3RhbmNlICogMC4wOCk7XG4gICAgICBjb25zdCBweSA9IG5BLnkgKyAobkIueSAtIG5BLnkpICogZiArIHNhZztcbiAgICAgIHBvaW50cy5wdXNoKHsgeDogcHgsIHk6IHB5LCBwcmV2WDogcHgsIHByZXZZOiBweSB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBjaGFpbjogQW50Q2hhaW4gPSB7XG4gICAgICBpZDogYGNoYWluXyR7Kyt0aGlzLmNoYWluSWRTZXF9YCxcbiAgICAgIG5vZGVBSWQsXG4gICAgICBub2RlQklkLFxuICAgICAgYW50Q291bnQ6IGVzdC5jb3N0LFxuICAgICAgcmVzdExlbmd0aCxcbiAgICAgIGluaXRpYWxMZW5ndGg6IGVzdC5kaXN0YW5jZSxcbiAgICAgIHRlbnNpb246IDAuMTUsXG4gICAgICBvdmVybG9hZFRpbWVyOiAwLFxuICAgICAgc25hcHBlZDogZmFsc2UsXG4gICAgICBwb2ludHMsXG4gICAgICBhbmltUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICB9O1xuXG4gICAgdGhpcy5jaGFpbnMucHVzaChjaGFpbik7XG4gICAgdGhpcy5hbnRzVXNlZCArPSBlc3QuY29zdDtcbiAgICByZXR1cm4gY2hhaW47XG4gIH1cblxuICBwdWJsaWMgcmVtb3ZlQ2hhaW4oY2hhaW5JZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5jaGFpbnMuZmluZEluZGV4KChjKSA9PiBjLmlkID09PSBjaGFpbklkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNoYWluID0gdGhpcy5jaGFpbnNbaWR4XTtcbiAgICBpZiAoIWNoYWluLnNuYXBwZWQpIHtcbiAgICAgIHRoaXMuYW50c1VzZWQgPSBNYXRoLm1heCgwLCB0aGlzLmFudHNVc2VkIC0gY2hhaW4uYW50Q291bnQpO1xuICAgIH1cbiAgICB0aGlzLmNoYWlucy5zcGxpY2UoaWR4LCAxKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB1bmRvTGFzdENoYWluKCk6IGJvb2xlYW4ge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNoYWlucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgaWYgKCF0aGlzLmNoYWluc1tpXS5zbmFwcGVkKSB7XG4gICAgICAgIHJldHVybiB0aGlzLnJlbW92ZUNoYWluKHRoaXMuY2hhaW5zW2ldLmlkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGNsZWFyQWxsQ2hhaW5zKCk6IHZvaWQge1xuICAgIHRoaXMuY2hhaW5zID0gW107XG4gICAgdGhpcy5hbnRzVXNlZCA9IDA7XG4gIH1cblxuICBwdWJsaWMgd2VhdmVTZWFtKHNlYW1JZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc2VhbSA9IHRoaXMuc2VhbXMuZmluZCgocykgPT4gcy5kZWYuaWQgPT09IHNlYW1JZCk7XG4gICAgaWYgKCFzZWFtIHx8IHNlYW0uc2VhbGVkIHx8ICFzZWFtLnJlYWR5VG9TZWFsKSByZXR1cm4gZmFsc2U7XG5cbiAgICBzZWFtLnNlYWxlZCA9IHRydWU7XG4gICAgc2VhbS53ZWF2ZVByb2dyZXNzID0gMC4wMjtcbiAgICBzZWFtLndhdGVyUG9vbCA9IDA7XG4gICAgc2VhbS5sb2NrZWRMZW5ndGggPSBNYXRoLm1heCgzNiwgTWF0aC5taW4oc2VhbS5jdXJyZW50RGlzdGFuY2UsIHNlYW0uZGVmLnNlYWxEaXN0YW5jZSAqIDAuOTIpKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNlYW1TZWFsZWQ/LihzZWFtKTtcblxuICAgIC8vIENoZWNrIGlmIGFsbCBzZWFtcyBhcmUgbm93IHNlYWxlZCAtPiBzdGFydCBtb25zb29uIHByb29mIHRlc3QhXG4gICAgaWYgKHRoaXMuc2VhbXMuZXZlcnkoKHMpID0+IHMuc2VhbGVkKSAmJiAhdGhpcy5wcm9vZkFjdGl2ZSkge1xuICAgICAgdGhpcy5wcm9vZkFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnByb29mVGltZUxlZnQgPSB0aGlzLmxldmVsLnByb29mU2Vjb25kcztcbiAgICAgIGlmICghdGhpcy5tb25zb29uQWN0aXZlKSB7XG4gICAgICAgIHRoaXMubW9uc29vbkFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTW9uc29vblN0YXJ0Py4oKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgd2VhdmVBbGxSZWFkeVNlYW1zKCk6IG51bWJlciB7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zZWFtcykge1xuICAgICAgaWYgKCFzLnNlYWxlZCAmJiBzLnJlYWR5VG9TZWFsKSB7XG4gICAgICAgIGlmICh0aGlzLndlYXZlU2VhbShzLmRlZi5pZCkpIGNvdW50Kys7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyTW9uc29vbkVhcmx5KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5tb25zb29uQWN0aXZlKSB7XG4gICAgICB0aGlzLm1vbnNvb25BY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5tb25zb29uVGltZUxlZnQgPSAwO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Nb25zb29uU3RhcnQ/LigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5maW5pc2hlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gMS4gVXBkYXRlIG1vbnNvb24gJiB3aW5kIHRpbWVyc1xuICAgIGlmICghdGhpcy5tb25zb29uQWN0aXZlKSB7XG4gICAgICB0aGlzLm1vbnNvb25UaW1lTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMubW9uc29vblRpbWVMZWZ0IC0gY2xhbXBlZER0KTtcbiAgICAgIGlmICh0aGlzLm1vbnNvb25UaW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMubW9uc29vbkFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTW9uc29vblN0YXJ0Py4oKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucHJvb2ZBY3RpdmUpIHtcbiAgICAgIHRoaXMucHJvb2ZUaW1lTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMucHJvb2ZUaW1lTGVmdCAtIGNsYW1wZWREdCk7XG4gICAgICBpZiAodGhpcy5wcm9vZlRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hlZCA9IHRydWU7XG4gICAgICAgIHRoaXMub3V0Y29tZSA9ICd2aWN0b3J5JztcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25WaWN0b3J5Py4oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBNb25zb29uIHJhZ2luZyB3aGlsZSBzZWFtcyBhcmUgdW5zZWFsZWQhXG4gICAgICB0aGlzLmRlbHVnZVRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5kZWx1Z2VUaW1lTGVmdCAtIGNsYW1wZWREdCk7XG4gICAgICBpZiAodGhpcy5kZWx1Z2VUaW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm91dGNvbWUgPSAnZGVmZWF0JztcbiAgICAgICAgdGhpcy5kZWZlYXRSZWFzb24gPSAnVGhlIG1vbnNvb24gZmxvb2RlZCB0aGUgdW5zZWFsZWQgY2Fub3B5ISc7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRGVmZWF0Py4odGhpcy5kZWZlYXRSZWFzb24pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gV2luZCBndXN0IHByb2ZpbGUgKHNtb290aCBwZXJpb2RpYyBzd2VsbHMgKyBzdHJvbmdlciBkdXJpbmcgbW9uc29vbilcbiAgICBjb25zdCB3ID0gdGhpcy5sZXZlbC53aW5kO1xuICAgIGNvbnN0IGN5Y2xlID0gKHRoaXMuZWxhcHNlZCAlIHcucGVyaW9kKSAvIHcucGVyaW9kO1xuICAgIGNvbnN0IGN5Y2xlSW5kZXggPSBNYXRoLmZsb29yKHRoaXMuZWxhcHNlZCAvIHcucGVyaW9kKTtcbiAgICBjb25zdCBkaXIgPSB3LmFsdGVybmF0aW5nICYmIGN5Y2xlSW5kZXggJSAyID09PSAxID8gLTEgOiAxO1xuICAgIHRoaXMud2luZEZvcmVjYXN0RGlyID0gZGlyO1xuXG4gICAgLy8gQmVsbC1zaGFwZWQgZ3VzdCBwdWxzZSBwZWFraW5nIGFyb3VuZCBjeWNsZSA9IDAuNjVcbiAgICBjb25zdCBndXN0UGhhc2UgPSBNYXRoLm1heCgwLCBNYXRoLnNpbihNYXRoLm1heCgwLCAoY3ljbGUgLSAwLjM1KSAvIDAuNTUpICogTWF0aC5QSSkpO1xuICAgIGNvbnN0IG1vbnNvb25NdWx0ID0gdGhpcy5tb25zb29uQWN0aXZlID8gMS4zOCA6IDEuMDtcbiAgICB0aGlzLmd1c3RJbnRlbnNpdHkgPSBndXN0UGhhc2UgKiAodGhpcy5tb25zb29uQWN0aXZlID8gMS4wIDogMC44NSk7XG4gICAgdGhpcy53aW5kRm9yY2VYID0gKHcuYmFzZUZvcmNlWCArIHcuZ3VzdEZvcmNlWCAqIGd1c3RQaGFzZSAqIGd1c3RQaGFzZSkgKiBkaXIgKiBtb25zb29uTXVsdDtcbiAgICB0aGlzLndpbmRGb3JjZVkgPSB3Lmd1c3RGb3JjZVkgKiBndXN0UGhhc2UgKiBtb25zb29uTXVsdDtcblxuICAgIGlmIChndXN0UGhhc2UgPiAwLjcyICYmICF0aGlzLmxhc3RHdXN0Tm90aWZpZWQpIHtcbiAgICAgIHRoaXMubGFzdEd1c3ROb3RpZmllZCA9IHRydWU7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbldpbmRHdXN0Py4odGhpcy53aW5kRm9yY2VYKTtcbiAgICB9IGVsc2UgaWYgKGd1c3RQaGFzZSA8IDAuMykge1xuICAgICAgdGhpcy5sYXN0R3VzdE5vdGlmaWVkID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gMy4gUmFpbmRyb3Agd2F0ZXItd2VpZ2h0IGFjY3VtdWxhdGlvbiBpbiB1bnNlYWxlZCBnYXBzXG4gICAgY29uc3QgcmFpblJhdGUgPSB0aGlzLm1vbnNvb25BY3RpdmUgPyAxLjAgOiB0aGlzLmxldmVsLnByZURyaXp6bGU7XG4gICAgZm9yIChjb25zdCBsZWFmIG9mIHRoaXMubGVhdmVzLnZhbHVlcygpKSB7XG4gICAgICBsZWFmLndhdGVyTG9hZCA9IE1hdGgubWF4KDAsIGxlYWYud2F0ZXJMb2FkIC0gY2xhbXBlZER0ICogNS41KTtcbiAgICB9XG4gICAgaWYgKHJhaW5SYXRlID4gMCkge1xuICAgICAgZm9yIChjb25zdCBzZWFtIG9mIHRoaXMuc2VhbXMpIHtcbiAgICAgICAgaWYgKCFzZWFtLnNlYWxlZCkge1xuICAgICAgICAgIHNlYW0ud2F0ZXJQb29sID0gTWF0aC5taW4oMTAwLCBzZWFtLndhdGVyUG9vbCArIGNsYW1wZWREdCAqIDE4ICogcmFpblJhdGUpO1xuICAgICAgICAgIGNvbnN0IG5BID0gdGhpcy5ub2Rlcy5nZXQoc2VhbS5kZWYubm9kZUEpO1xuICAgICAgICAgIGNvbnN0IG5CID0gdGhpcy5ub2Rlcy5nZXQoc2VhbS5kZWYubm9kZUIpO1xuICAgICAgICAgIGlmIChuQT8ubGVhZklkKSB7XG4gICAgICAgICAgICBjb25zdCBsZiA9IHRoaXMubGVhdmVzLmdldChuQS5sZWFmSWQpO1xuICAgICAgICAgICAgaWYgKGxmKSBsZi53YXRlckxvYWQgPSBNYXRoLm1pbigxMDAsIGxmLndhdGVyTG9hZCArIGNsYW1wZWREdCAqIDIwICogcmFpblJhdGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAobkI/LmxlYWZJZCkge1xuICAgICAgICAgICAgY29uc3QgbGYgPSB0aGlzLmxlYXZlcy5nZXQobkIubGVhZklkKTtcbiAgICAgICAgICAgIGlmIChsZikgbGYud2F0ZXJMb2FkID0gTWF0aC5taW4oMTAwLCBsZi53YXRlckxvYWQgKyBjbGFtcGVkRHQgKiAyMCAqIHJhaW5SYXRlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VhbS53YXRlclBvb2wgPSBNYXRoLm1heCgwLCBzZWFtLndhdGVyUG9vbCAtIGNsYW1wZWREdCAqIDQwKTtcbiAgICAgICAgICBpZiAoc2VhbS53ZWF2ZVByb2dyZXNzIDwgMSkge1xuICAgICAgICAgICAgc2VhbS53ZWF2ZVByb2dyZXNzID0gTWF0aC5taW4oMSwgc2VhbS53ZWF2ZVByb2dyZXNzICsgY2xhbXBlZER0ICogMS44KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgZm9yIChjb25zdCBzZWFtIG9mIHRoaXMuc2VhbXMpIHtcbiAgICAgICAgaWYgKHNlYW0uc2VhbGVkICYmIHNlYW0ud2VhdmVQcm9ncmVzcyA8IDEpIHtcbiAgICAgICAgICBzZWFtLndlYXZlUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBzZWFtLndlYXZlUHJvZ3Jlc3MgKyBjbGFtcGVkRHQgKiAxLjgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gU3ViLXN0ZXBwZWQgcmlnaWQtbGVhZiBoaW5nZSArIGFudC1jaGFpbiBzcHJpbmctdHJ1c3Mgc29sdmVyXG4gICAgY29uc3Qgc3ViU3RlcHMgPSA0O1xuICAgIGNvbnN0IHN1YkR0ID0gY2xhbXBlZER0IC8gc3ViU3RlcHM7XG4gICAgbGV0IHBlYWtUZW5zaW9uID0gMDtcblxuICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc3ViU3RlcHM7IHMrKykge1xuICAgICAgLy8gUmVzZXQgbGVhZiBhbmd1bGFyIHRvcnF1ZXNcbiAgICAgIGNvbnN0IHRvcnF1ZXMgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICAgICAgZm9yIChjb25zdCBpZCBvZiB0aGlzLmxlYXZlcy5rZXlzKCkpIHtcbiAgICAgICAgdG9ycXVlcy5zZXQoaWQsIDApO1xuICAgICAgfVxuXG4gICAgICAvLyBMZWFmIHNwcmluZyByZXR1cm4gKyB3aW5kIHB1c2ggKyByYWluZHJvcCB3YXRlciB3ZWlnaHRcbiAgICAgIGZvciAoY29uc3QgW2lkLCBsZWFmXSBvZiB0aGlzLmxlYXZlcykge1xuICAgICAgICBjb25zdCBkaWZmID0gbGVhZi5yZXN0QW5nbGUgLSBsZWFmLmFuZ2xlO1xuICAgICAgICBsZXQgdG9ycXVlID0gZGlmZiAqIGxlYWYuZGVmLnN0aWZmbmVzcyAqIDE4LjA7XG5cbiAgICAgICAgLy8gV2luZCBhY3RzIG9uIGxlYWYgc2FpbCBhcmVhIChzdHJvbmdlciBwZXJwZW5kaWN1bGFyIHRvIG1pZHJpYilcbiAgICAgICAgY29uc3QgY29zQSA9IE1hdGguY29zKGxlYWYuYW5nbGUpO1xuICAgICAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4obGVhZi5hbmdsZSk7XG4gICAgICAgIGNvbnN0IG1pZFggPSBjb3NBICogbGVhZi5kZWYubGVuZ3RoICogMC41NTtcbiAgICAgICAgY29uc3QgbWlkWSA9IHNpbkEgKiBsZWFmLmRlZi5sZW5ndGggKiAwLjU1O1xuICAgICAgICBjb25zdCB3aW5kQ3Jvc3MgPSBtaWRYICogKHRoaXMud2luZEZvcmNlWSAqIDAuMzUpIC0gbWlkWSAqICh0aGlzLndpbmRGb3JjZVggKiAwLjQyKTtcbiAgICAgICAgdG9ycXVlICs9IHdpbmRDcm9zcyAqIDAuMDAwNTU7XG5cbiAgICAgICAgLy8gUmFpbndhdGVyIHdlaWdodCBwdWxscyBsZWFmIGRvd253YXJkICgrWSlcbiAgICAgICAgY29uc3Qgd2F0ZXJGb3JjZVkgPSBsZWFmLndhdGVyTG9hZCAqIDEuNDU7XG4gICAgICAgIHRvcnF1ZSArPSAobWlkWCAqIHdhdGVyRm9yY2VZKSAqIDAuMDAwNDg7XG5cbiAgICAgICAgLy8gU3VidGxlIG9yZ2FuaWMgY2Fub3B5IGZsdXR0ZXJcbiAgICAgICAgbGVhZi5mbHV0dGVyUGhhc2UgKz0gc3ViRHQgKiAoMi42ICsgdGhpcy5ndXN0SW50ZW5zaXR5ICogNC4wKTtcbiAgICAgICAgdG9ycXVlICs9IE1hdGguc2luKGxlYWYuZmx1dHRlclBoYXNlKSAqICgwLjE4ICsgdGhpcy5ndXN0SW50ZW5zaXR5ICogMC41NSk7XG5cbiAgICAgICAgdG9ycXVlcy5zZXQoaWQsICh0b3JxdWVzLmdldChpZCkgPz8gMCkgKyB0b3JxdWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBBY3RpdmUgQW50IENoYWluIHRlbnNpbGUgcHVsbGluZyBmb3JjZXNcbiAgICAgIGZvciAoY29uc3QgY2hhaW4gb2YgdGhpcy5jaGFpbnMpIHtcbiAgICAgICAgaWYgKGNoYWluLnNuYXBwZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBuQSA9IHRoaXMubm9kZXMuZ2V0KGNoYWluLm5vZGVBSWQpO1xuICAgICAgICBjb25zdCBuQiA9IHRoaXMubm9kZXMuZ2V0KGNoYWluLm5vZGVCSWQpO1xuICAgICAgICBpZiAoIW5BIHx8ICFuQikgY29udGludWU7XG5cbiAgICAgICAgY29uc3QgZHggPSBuQi54IC0gbkEueDtcbiAgICAgICAgY29uc3QgZHkgPSBuQi55IC0gbkEueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAwLjAwMTtcbiAgICAgICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IHV5ID0gZHkgLyBkaXN0O1xuXG4gICAgICAgIC8vIExpdmluZyBtdXNjbGUgdGVuc2lvbjogcHVsbHMgd2hlbiBzdHJldGNoZWQgYmV5b25kIHJlc3RMZW5ndGhcbiAgICAgICAgY29uc3Qgc3RyZXRjaCA9IE1hdGgubWF4KDAsIGRpc3QgLSBjaGFpbi5yZXN0TGVuZ3RoKTtcbiAgICAgICAgY29uc3QgYm90aExlYXZlcyA9IG5BLmtpbmQgPT09ICdsZWFmJyAmJiBuQi5raW5kID09PSAnbGVhZic7XG4gICAgICAgIGNvbnN0IHNwcmluZ0sgPSBib3RoTGVhdmVzID8gOTIuMCA6IDUyLjA7XG4gICAgICAgIGNvbnN0IGZvcmNlTWFnID0gKHN0cmV0Y2ggLyBNYXRoLm1heCg1NSwgY2hhaW4uaW5pdGlhbExlbmd0aCkpICogc3ByaW5nSztcblxuICAgICAgICAvLyBBcHBseSB0b3JxdWUgdG8gY29ubmVjdGVkIGxlYXZlc1xuICAgICAgICBpZiAobkEua2luZCA9PT0gJ2xlYWYnICYmIG5BLmxlYWZJZCkge1xuICAgICAgICAgIGNvbnN0IGxmID0gdGhpcy5sZWF2ZXMuZ2V0KG5BLmxlYWZJZCkhO1xuICAgICAgICAgIGNvbnN0IHJ4ID0gbkEueCAtIGxmLmRlZi5waXZvdC54O1xuICAgICAgICAgIGNvbnN0IHJ5ID0gbkEueSAtIGxmLmRlZi5waXZvdC55O1xuICAgICAgICAgIGNvbnN0IHRxID0gKHJ4ICogKHV5ICogZm9yY2VNYWcpIC0gcnkgKiAodXggKiBmb3JjZU1hZykpICogMC4wMTY1O1xuICAgICAgICAgIHRvcnF1ZXMuc2V0KG5BLmxlYWZJZCwgKHRvcnF1ZXMuZ2V0KG5BLmxlYWZJZCkgPz8gMCkgKyB0cSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG5CLmtpbmQgPT09ICdsZWFmJyAmJiBuQi5sZWFmSWQpIHtcbiAgICAgICAgICBjb25zdCBsZiA9IHRoaXMubGVhdmVzLmdldChuQi5sZWFmSWQpITtcbiAgICAgICAgICBjb25zdCByeCA9IG5CLnggLSBsZi5kZWYucGl2b3QueDtcbiAgICAgICAgICBjb25zdCByeSA9IG5CLnkgLSBsZi5kZWYucGl2b3QueTtcbiAgICAgICAgICBjb25zdCB0cSA9IChyeCAqICgtdXkgKiBmb3JjZU1hZykgLSByeSAqICgtdXggKiBmb3JjZU1hZykpICogMC4wMTY1O1xuICAgICAgICAgIHRvcnF1ZXMuc2V0KG5CLmxlYWZJZCwgKHRvcnF1ZXMuZ2V0KG5CLmxlYWZJZCkgPz8gMCkgKyB0cSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDb21wdXRlIG5vcm1hbGl6ZWQgdGVuc2lsZSBzdHJlc3MgKDAuLjEuMjUpXG4gICAgICAgIC8vIFN0cmVzcyByaXNlcyB3aXRoIGV4Y2Vzc2l2ZSBlbG9uZ2F0aW9uICsgbGF0ZXJhbCB3aW5kIGJ1ZmZldGluZyB3aGVuIHVuYnJhY2VkXG4gICAgICAgIGNvbnN0IHN0cmV0Y2hSYXRpbyA9IHN0cmV0Y2ggLyBNYXRoLm1heCg3MCwgY2hhaW4uaW5pdGlhbExlbmd0aCAqIDAuNzIpO1xuICAgICAgICBjb25zdCB3aW5kU3RyYWluID1cbiAgICAgICAgICAoTWF0aC5hYnModGhpcy53aW5kRm9yY2VYKSAvIDE0NSkgKlxuICAgICAgICAgIChjaGFpbi5pbml0aWFsTGVuZ3RoIC8gMjYwKSAqXG4gICAgICAgICAgKHRoaXMuZ2V0QnJhbmNoU3VwcG9ydEZhY3RvcihjaGFpbikgPyAwLjU1IDogMS4wKTtcbiAgICAgICAgY29uc3QgcmF3VGVuc2lvbiA9IE1hdGgubWluKDEuMzUsIHN0cmV0Y2hSYXRpbyAqIDAuNjIgKyB3aW5kU3RyYWluICogMC41Mik7XG4gICAgICAgIGNoYWluLnRlbnNpb24gKz0gKHJhd1RlbnNpb24gLSBjaGFpbi50ZW5zaW9uKSAqIE1hdGgubWluKDEsIHN1YkR0ICogOSk7XG4gICAgICAgIGlmIChjaGFpbi50ZW5zaW9uID4gcGVha1RlbnNpb24pIHBlYWtUZW5zaW9uID0gY2hhaW4udGVuc2lvbjtcbiAgICAgIH1cblxuICAgICAgLy8gU2VhbGVkIHNpbGsgc2VhbXMgcmlnaWRseSBob2xkIHRoZWlyIGxvY2tlZCBsZWFmIGVkZ2VzIHRvZ2V0aGVyIVxuICAgICAgZm9yIChjb25zdCBzZWFtIG9mIHRoaXMuc2VhbXMpIHtcbiAgICAgICAgaWYgKCFzZWFtLnNlYWxlZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IG5BID0gdGhpcy5ub2Rlcy5nZXQoc2VhbS5kZWYubm9kZUEpO1xuICAgICAgICBjb25zdCBuQiA9IHRoaXMubm9kZXMuZ2V0KHNlYW0uZGVmLm5vZGVCKTtcbiAgICAgICAgaWYgKCFuQSB8fCAhbkIpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IGR4ID0gbkIueCAtIG5BLng7XG4gICAgICAgIGNvbnN0IGR5ID0gbkIueSAtIG5BLnk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMC4wMDE7XG4gICAgICAgIGNvbnN0IGVyciA9IGRpc3QgLSBzZWFtLmxvY2tlZExlbmd0aDtcbiAgICAgICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IHV5ID0gZHkgLyBkaXN0O1xuICAgICAgICBjb25zdCBzZWFtRm9yY2UgPSBlcnIgKiAwLjc1O1xuXG4gICAgICAgIGlmIChuQS5raW5kID09PSAnbGVhZicgJiYgbkEubGVhZklkKSB7XG4gICAgICAgICAgY29uc3QgbGYgPSB0aGlzLmxlYXZlcy5nZXQobkEubGVhZklkKSE7XG4gICAgICAgICAgY29uc3QgcnggPSBuQS54IC0gbGYuZGVmLnBpdm90Lng7XG4gICAgICAgICAgY29uc3QgcnkgPSBuQS55IC0gbGYuZGVmLnBpdm90Lnk7XG4gICAgICAgICAgY29uc3QgdHEgPSAocnggKiAodXkgKiBzZWFtRm9yY2UpIC0gcnkgKiAodXggKiBzZWFtRm9yY2UpKSAqIDAuMDExO1xuICAgICAgICAgIHRvcnF1ZXMuc2V0KG5BLmxlYWZJZCwgKHRvcnF1ZXMuZ2V0KG5BLmxlYWZJZCkgPz8gMCkgKyB0cSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG5CLmtpbmQgPT09ICdsZWFmJyAmJiBuQi5sZWFmSWQpIHtcbiAgICAgICAgICBjb25zdCBsZiA9IHRoaXMubGVhdmVzLmdldChuQi5sZWFmSWQpITtcbiAgICAgICAgICBjb25zdCByeCA9IG5CLnggLSBsZi5kZWYucGl2b3QueDtcbiAgICAgICAgICBjb25zdCByeSA9IG5CLnkgLSBsZi5kZWYucGl2b3QueTtcbiAgICAgICAgICBjb25zdCB0cSA9IChyeCAqICgtdXkgKiBzZWFtRm9yY2UpIC0gcnkgKiAoLXV4ICogc2VhbUZvcmNlKSkgKiAwLjAxMTtcbiAgICAgICAgICB0b3JxdWVzLnNldChuQi5sZWFmSWQsICh0b3JxdWVzLmdldChuQi5sZWFmSWQpID8/IDApICsgdHEpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEludGVncmF0ZSBsZWFmIGFuZ3VsYXIgdmVsb2NpdGllcyAmIGNsYW1wIGRlZmxlY3Rpb25cbiAgICAgIGZvciAoY29uc3QgW2lkLCBsZWFmXSBvZiB0aGlzLmxlYXZlcykge1xuICAgICAgICBjb25zdCB0cSA9IHRvcnF1ZXMuZ2V0KGlkKSA/PyAwO1xuICAgICAgICBsZWFmLmFuZ3VsYXJWZWwgKz0gdHEgKiBzdWJEdDtcbiAgICAgICAgbGVhZi5hbmd1bGFyVmVsICo9IE1hdGgucG93KDAuMDYsIHN1YkR0KTsgLy8gc21vb3RoIG9yZ2FuaWMgZGFtcGluZ1xuICAgICAgICBsZWFmLmFuZ2xlICs9IGxlYWYuYW5ndWxhclZlbCAqIHN1YkR0O1xuXG4gICAgICAgIGNvbnN0IG1pbkEgPSBsZWFmLnJlc3RBbmdsZSAtIGxlYWYubWF4RGVmbGVjdDtcbiAgICAgICAgY29uc3QgbWF4QSA9IGxlYWYucmVzdEFuZ2xlICsgbGVhZi5tYXhEZWZsZWN0O1xuICAgICAgICBpZiAobGVhZi5hbmdsZSA8IG1pbkEpIHtcbiAgICAgICAgICBsZWFmLmFuZ2xlID0gbWluQTtcbiAgICAgICAgICBpZiAobGVhZi5hbmd1bGFyVmVsIDwgMCkgbGVhZi5hbmd1bGFyVmVsICo9IC0wLjE1O1xuICAgICAgICB9IGVsc2UgaWYgKGxlYWYuYW5nbGUgPiBtYXhBKSB7XG4gICAgICAgICAgbGVhZi5hbmdsZSA9IG1heEE7XG4gICAgICAgICAgaWYgKGxlYWYuYW5ndWxhclZlbCA+IDApIGxlYWYuYW5ndWxhclZlbCAqPSAtMC4xNTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnN5bmNMZWFmTm9kZVBvc2l0aW9ucyhzdWJEdCk7XG4gICAgfVxuXG4gICAgdGhpcy5tYXhUZW5zaW9uID0gcGVha1RlbnNpb247XG4gICAgaWYgKHBlYWtUZW5zaW9uID4gMC43OCkge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25IaWdoVGVuc2lvbj8uKHBlYWtUZW5zaW9uKTtcbiAgICB9XG5cbiAgICAvLyA1LiBDaGVjayBvdmVybG9hZCBzbmFwcGluZyArIHVwZGF0ZSBWZXJsZXQgYW50IGNoYWluIHNhZy9zd2F5XG4gICAgZm9yIChjb25zdCBjaGFpbiBvZiB0aGlzLmNoYWlucykge1xuICAgICAgaWYgKGNoYWluLnNuYXBwZWQpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoY2hhaW4udGVuc2lvbiA+IDEuMDIpIHtcbiAgICAgICAgY2hhaW4ub3ZlcmxvYWRUaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChjaGFpbi5vdmVybG9hZFRpbWVyID4gMS4wNSkge1xuICAgICAgICAgIGNoYWluLnNuYXBwZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2hhaW5TbmFwcGVkPy4oY2hhaW4pO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjaGFpbi5vdmVybG9hZFRpbWVyID0gTWF0aC5tYXgoMCwgY2hhaW4ub3ZlcmxvYWRUaW1lciAtIGNsYW1wZWREdCAqIDEuNCk7XG4gICAgICB9XG5cbiAgICAgIGNoYWluLmFuaW1QaGFzZSArPSBjbGFtcGVkRHQgKiAoNC41ICsgY2hhaW4udGVuc2lvbiAqIDkpO1xuICAgICAgdGhpcy51cGRhdGVDaGFpblZlcmxldChjaGFpbiwgY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICAvLyA2LiBVcGRhdGUgdGFyZ2V0IHNlYW0gZGlzdGFuY2VzICYgc2VhbCByZWFkaW5lc3NcbiAgICBmb3IgKGNvbnN0IHNlYW0gb2YgdGhpcy5zZWFtcykge1xuICAgICAgY29uc3QgbkEgPSB0aGlzLm5vZGVzLmdldChzZWFtLmRlZi5ub2RlQSk7XG4gICAgICBjb25zdCBuQiA9IHRoaXMubm9kZXMuZ2V0KHNlYW0uZGVmLm5vZGVCKTtcbiAgICAgIGlmIChuQSAmJiBuQikge1xuICAgICAgICBzZWFtLmN1cnJlbnREaXN0YW5jZSA9IE1hdGguaHlwb3QobkIueCAtIG5BLngsIG5CLnkgLSBuQS55KTtcbiAgICAgICAgc2VhbS5yZWFkeVRvU2VhbCA9ICFzZWFtLnNlYWxlZCAmJiBzZWFtLmN1cnJlbnREaXN0YW5jZSA8PSBzZWFtLmRlZi5zZWFsRGlzdGFuY2U7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRCcmFuY2hTdXBwb3J0RmFjdG9yKGNoYWluOiBBbnRDaGFpbik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5BID0gdGhpcy5ub2Rlcy5nZXQoY2hhaW4ubm9kZUFJZCk7XG4gICAgY29uc3QgbkIgPSB0aGlzLm5vZGVzLmdldChjaGFpbi5ub2RlQklkKTtcbiAgICBpZiAoIW5BIHx8ICFuQikgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChuQS5raW5kID09PSAnYnJhbmNoJyB8fCBuQi5raW5kID09PSAnYnJhbmNoJykgcmV0dXJuIHRydWU7XG4gICAgLy8gQ2hlY2sgaWYgZWl0aGVyIGxlYWYgaGFzIGF0IGxlYXN0IG9uZSBicmFuY2gtYW5jaG9yZWQgY2hhaW4gKHRyaWFuZ3VsYXRlZCBicmFjaW5nISlcbiAgICBjb25zdCBsZWFmSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgaWYgKG5BLmxlYWZJZCkgbGVhZklkcy5hZGQobkEubGVhZklkKTtcbiAgICBpZiAobkIubGVhZklkKSBsZWFmSWRzLmFkZChuQi5sZWFmSWQpO1xuICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5jaGFpbnMpIHtcbiAgICAgIGlmIChvdGhlci5zbmFwcGVkIHx8IG90aGVyLmlkID09PSBjaGFpbi5pZCkgY29udGludWU7XG4gICAgICBjb25zdCBvQSA9IHRoaXMubm9kZXMuZ2V0KG90aGVyLm5vZGVBSWQpO1xuICAgICAgY29uc3Qgb0IgPSB0aGlzLm5vZGVzLmdldChvdGhlci5ub2RlQklkKTtcbiAgICAgIGlmICghb0EgfHwgIW9CKSBjb250aW51ZTtcbiAgICAgIGlmIChcbiAgICAgICAgKG9BLmtpbmQgPT09ICdicmFuY2gnICYmIG9CLmxlYWZJZCAmJiBsZWFmSWRzLmhhcyhvQi5sZWFmSWQpKSB8fFxuICAgICAgICAob0Iua2luZCA9PT0gJ2JyYW5jaCcgJiYgb0EubGVhZklkICYmIGxlYWZJZHMuaGFzKG9BLmxlYWZJZCkpXG4gICAgICApIHtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0xlYWZOb2RlUG9zaXRpb25zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcy52YWx1ZXMoKSkge1xuICAgICAgaWYgKG5vZGUua2luZCAhPT0gJ2xlYWYnIHx8ICFub2RlLmxlYWZJZCkgY29udGludWU7XG4gICAgICBjb25zdCBsZWFmID0gdGhpcy5sZWF2ZXMuZ2V0KG5vZGUubGVhZklkKTtcbiAgICAgIGlmICghbGVhZikgY29udGludWU7XG4gICAgICBjb25zdCBjb3NBID0gTWF0aC5jb3MobGVhZi5hbmdsZSk7XG4gICAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4obGVhZi5hbmdsZSk7XG4gICAgICBjb25zdCBhbG9uZyA9IChub2RlLnQgPz8gMCkgKiBsZWFmLmRlZi5sZW5ndGg7XG4gICAgICBjb25zdCBwZXJwID0gbm9kZS5vZmZzZXQgPz8gMDtcbiAgICAgIGNvbnN0IG54ID0gbGVhZi5kZWYucGl2b3QueCArIGNvc0EgKiBhbG9uZyAtIHNpbkEgKiBwZXJwO1xuICAgICAgY29uc3QgbnkgPSBsZWFmLmRlZi5waXZvdC55ICsgc2luQSAqIGFsb25nICsgY29zQSAqIHBlcnA7XG4gICAgICBpZiAoZHQgPiAwKSB7XG4gICAgICAgIG5vZGUudnggPSAobnggLSBub2RlLngpIC8gZHQ7XG4gICAgICAgIG5vZGUudnkgPSAobnkgLSBub2RlLnkpIC8gZHQ7XG4gICAgICB9XG4gICAgICBub2RlLnggPSBueDtcbiAgICAgIG5vZGUueSA9IG55O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2hhaW5WZXJsZXQoY2hhaW46IEFudENoYWluLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbkEgPSB0aGlzLm5vZGVzLmdldChjaGFpbi5ub2RlQUlkKTtcbiAgICBjb25zdCBuQiA9IHRoaXMubm9kZXMuZ2V0KGNoYWluLm5vZGVCSWQpO1xuICAgIGlmICghbkEgfHwgIW5CKSByZXR1cm47XG5cbiAgICBjb25zdCBwdHMgPSBjaGFpbi5wb2ludHM7XG4gICAgY29uc3QgY291bnQgPSBwdHMubGVuZ3RoO1xuICAgIGlmIChjb3VudCA8IDIpIHJldHVybjtcblxuICAgIC8vIFBpbiBlbmRwb2ludHNcbiAgICBwdHNbMF0ueCA9IG5BLng7XG4gICAgcHRzWzBdLnkgPSBuQS55O1xuICAgIHB0c1tjb3VudCAtIDFdLnggPSBuQi54O1xuICAgIHB0c1tjb3VudCAtIDFdLnkgPSBuQi55O1xuXG4gICAgY29uc3QgZ3Jhdml0eSA9IDI4MDtcbiAgICBjb25zdCB3aW5kWCA9IHRoaXMud2luZEZvcmNlWCAqIDMuMjtcbiAgICBjb25zdCB3aW5kWSA9IHRoaXMud2luZEZvcmNlWSAqIDEuNDtcbiAgICBjb25zdCBkYW1waW5nID0gMC45MjtcbiAgICBjb25zdCBkdDIgPSBkdCAqIGR0O1xuXG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBjb3VudCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHB0c1tpXTtcbiAgICAgIGNvbnN0IHZ4ID0gKHAueCAtIHAucHJldlgpICogZGFtcGluZztcbiAgICAgIGNvbnN0IHZ5ID0gKHAueSAtIHAucHJldlkpICogZGFtcGluZztcbiAgICAgIHAucHJldlggPSBwLng7XG4gICAgICBwLnByZXZZID0gcC55O1xuICAgICAgcC54ICs9IHZ4ICsgd2luZFggKiBkdDI7XG4gICAgICBwLnkgKz0gdnkgKyAoZ3Jhdml0eSArIHdpbmRZKSAqIGR0MjtcbiAgICB9XG5cbiAgICAvLyBEaXN0YW5jZSBjb25zdHJhaW50cyAodGF1dCB3aGVuIHN0cmV0Y2hlZCwgc2xpZ2h0IGVsYXN0aWMgY2F0ZW5hcnkgc2FnIHdoZW4gc2xhY2spXG4gICAgY29uc3QgZGlzdEFCID0gTWF0aC5oeXBvdChuQi54IC0gbkEueCwgbkIueSAtIG5BLnkpO1xuICAgIGNvbnN0IHRhcmdldFRvdGFsTGVuID0gTWF0aC5tYXgoZGlzdEFCICogMS4wMSwgY2hhaW4ucmVzdExlbmd0aCAqIDEuMDMpO1xuICAgIGNvbnN0IHNlZ0xlbiA9IHRhcmdldFRvdGFsTGVuIC8gKGNvdW50IC0gMSk7XG5cbiAgICBmb3IgKGxldCBpdGVyID0gMDsgaXRlciA8IDU7IGl0ZXIrKykge1xuICAgICAgcHRzWzBdLnggPSBuQS54O1xuICAgICAgcHRzWzBdLnkgPSBuQS55O1xuICAgICAgcHRzW2NvdW50IC0gMV0ueCA9IG5CLng7XG4gICAgICBwdHNbY291bnQgLSAxXS55ID0gbkIueTtcblxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCBwMSA9IHB0c1tpXTtcbiAgICAgICAgY29uc3QgcDIgPSBwdHNbaSArIDFdO1xuICAgICAgICBjb25zdCBkeCA9IHAyLnggLSBwMS54O1xuICAgICAgICBjb25zdCBkeSA9IHAyLnkgLSBwMS55O1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDAuMDAxO1xuICAgICAgICBjb25zdCBkaWZmID0gKGQgLSBzZWdMZW4pIC8gZDtcbiAgICAgICAgY29uc3QgdzEgPSBpID09PSAwID8gMCA6IDAuNTtcbiAgICAgICAgY29uc3QgdzIgPSBpICsgMSA9PT0gY291bnQgLSAxID8gMCA6IDAuNTtcbiAgICAgICAgY29uc3Qgd1N1bSA9IHcxICsgdzIgfHwgMTtcbiAgICAgICAgcDEueCArPSBkeCAqIGRpZmYgKiAodzEgLyB3U3VtKTtcbiAgICAgICAgcDEueSArPSBkeSAqIGRpZmYgKiAodzEgLyB3U3VtKTtcbiAgICAgICAgcDIueCAtPSBkeCAqIGRpZmYgKiAodzIgLyB3U3VtKTtcbiAgICAgICAgcDIueSAtPSBkeSAqIGRpZmYgKiAodzIgLyB3U3VtKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEFudENoYWluLCBTaW1MZWFmLCBTaW1Ob2RlLCBUYXJnZXRTZWFtU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFRydXNzU2ltIH0gZnJvbSAnLi4vcGh5c2ljcy9UcnVzc1NpbSc7XG5pbXBvcnQgeyBXT1JMRF9IRUlHSFQsIFdPUkxEX1dJRFRIIH0gZnJvbSAnLi4vbGV2ZWxzJztcblxuaW50ZXJmYWNlIFJhaW5kcm9wIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2luZFJpYmJvbiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENhbm9weVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBiZ0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdvcmxkR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByYWluZHJvcHM6IFJhaW5kcm9wW10gPSBbXTtcbiAgcHJpdmF0ZSB3aW5kUmliYm9uczogV2luZFJpYmJvbltdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBGbG9hdGluZ1BhcnRpY2xlW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lKSB7XG4gICAgdGhpcy5iZ0dmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMud29ybGRHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5meEdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI1KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODU7IGkrKykge1xuICAgICAgdGhpcy5yYWluZHJvcHMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiAoV09STERfV0lEVEggKyAyMDApIC0gMTAwLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogV09STERfSEVJR0hULFxuICAgICAgICBzcGVlZDogNTIwICsgTWF0aC5yYW5kb20oKSAqIDI4MCxcbiAgICAgICAgbGVuOiAxNCArIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgdGhpcy53aW5kUmliYm9ucy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIFdPUkxEX1dJRFRILFxuICAgICAgICB5OiA4MCArIE1hdGgucmFuZG9tKCkgKiAoV09STERfSEVJR0hUIC0gMTYwKSxcbiAgICAgICAgbGVuOiA4MCArIE1hdGgucmFuZG9tKCkgKiAxMTAsXG4gICAgICAgIHNwZWVkOiAxODAgKyBNYXRoLnJhbmRvbSgpICogMTQwLFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBhbHBoYTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjE4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50ID0gMTIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAxNzA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQgLSA0MCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcihcbiAgICBzaW06IFRydXNzU2ltLFxuICAgIGR0OiBudW1iZXIsXG4gICAgZHJhZ1N0YXRlOiB7XG4gICAgICBhY3RpdmU6IGJvb2xlYW47XG4gICAgICBmcm9tTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICAgICAgcG9pbnRlclg6IG51bWJlcjtcbiAgICAgIHBvaW50ZXJZOiBudW1iZXI7XG4gICAgICBzbmFwTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICAgICAgdmFsaWQ6IGJvb2xlYW47XG4gICAgICBjb3N0OiBudW1iZXI7XG4gICAgfSxcbiAgICBob3ZlcmVkQ2hhaW5JZDogc3RyaW5nIHwgbnVsbCxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5iZ0dmeC5jbGVhcigpO1xuICAgIHRoaXMud29ybGRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICB0aGlzLmRyYXdBdG1vc3BoZXJlKHNpbSk7XG4gICAgdGhpcy5kcmF3QnJhbmNoZXMoc2ltKTtcbiAgICB0aGlzLmRyYXdMZWF2ZXMoc2ltKTtcbiAgICB0aGlzLmRyYXdUYXJnZXRTZWFtcyhzaW0pO1xuICAgIHRoaXMuZHJhd0FudENoYWlucyhzaW0sIGhvdmVyZWRDaGFpbklkKTtcbiAgICB0aGlzLmRyYXdBbmNob3JOb2RlcyhzaW0sIGRyYWdTdGF0ZSk7XG4gICAgaWYgKGRyYWdTdGF0ZS5hY3RpdmUgJiYgZHJhZ1N0YXRlLmZyb21Ob2RlSWQpIHtcbiAgICAgIHRoaXMuZHJhd0RyYWdQcmV2aWV3KHNpbSwgZHJhZ1N0YXRlKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVBbmREcmF3V2luZEFuZFJhaW4oc2ltLCBkdCk7XG4gICAgdGhpcy51cGRhdGVBbmREcmF3UGFydGljbGVzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0F0bW9zcGhlcmUoc2ltOiBUcnVzc1NpbSk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSBzaW0uZWxhcHNlZDtcbiAgICAvLyBBbmltYXRlZCBkaWFnb25hbCBnb2xkZW4gc3VuYmVhbXMgKGRpbW1lZCBzbGlnaHRseSBkdXJpbmcgbW9uc29vbilcbiAgICBjb25zdCBiZWFtQWxwaGEgPSBzaW0ubW9uc29vbkFjdGl2ZSA/IDAuMDQ1IDogMC4xMjtcbiAgICB0aGlzLmJnR2Z4LmZpbGxTdHlsZSgweGZmZjNiMCwgYmVhbUFscGhhKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3Qgc2hpZnQgPSBNYXRoLnNpbih0ICogMC4zNSArIGkgKiAxLjQpICogMzU7XG4gICAgICBjb25zdCB4MCA9IDExMCArIGkgKiAyNzAgKyBzaGlmdDtcbiAgICAgIGNvbnN0IHdUb3AgPSA4NSArIChpICUgMikgKiAzNTtcbiAgICAgIGNvbnN0IHdCb3QgPSB3VG9wICogMS43NTtcbiAgICAgIHRoaXMuYmdHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmJnR2Z4Lm1vdmVUbyh4MCwgLTIwKTtcbiAgICAgIHRoaXMuYmdHZngubGluZVRvKHgwICsgd1RvcCwgLTIwKTtcbiAgICAgIHRoaXMuYmdHZngubGluZVRvKHgwICsgMjMwICsgd0JvdCwgV09STERfSEVJR0hUICsgMjApO1xuICAgICAgdGhpcy5iZ0dmeC5saW5lVG8oeDAgKyAyMzAsIFdPUkxEX0hFSUdIVCArIDIwKTtcbiAgICAgIHRoaXMuYmdHZnguY2xvc2VQYXRoKCk7XG4gICAgICB0aGlzLmJnR2Z4LmZpbGxQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gTW9uc29vbiBzdG9ybSB0aW50IG92ZXJsYXlcbiAgICBpZiAoc2ltLm1vbnNvb25BY3RpdmUpIHtcbiAgICAgIHRoaXMuYmdHZnguZmlsbFN0eWxlKDB4MGIyYTM1LCAwLjI4KTtcbiAgICAgIHRoaXMuYmdHZnguZmlsbFJlY3QoLTEwMCwgLTEwMCwgV09STERfV0lEVEggKyAyMDAsIFdPUkxEX0hFSUdIVCArIDIwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnJhbmNoZXMoc2ltOiBUcnVzc1NpbSk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLndvcmxkR2Z4O1xuICAgIGZvciAoY29uc3QgYnJhbmNoIG9mIHNpbS5sZXZlbC5icmFuY2hlcykge1xuICAgICAgY29uc3QgcHRzID0gYnJhbmNoLnBvaW50cztcbiAgICAgIGlmIChwdHMubGVuZ3RoIDwgMikgY29udGludWU7XG5cbiAgICAgIC8vIERlZXAgYmFyayBzaGFkb3cgc3Ryb2tlXG4gICAgICBnLmxpbmVTdHlsZShicmFuY2gudGhpY2tuZXNzICsgOCwgMHgyYzFiMGUsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBNYWluIHdhcm0gdHJvcGljYWwgd29vZFxuICAgICAgZy5saW5lU3R5bGUoYnJhbmNoLnRoaWNrbmVzcywgMHg1YzNhMjEsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBTdW5saXQgdXBwZXIgYmFyayBoaWdobGlnaHRcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDQsIGJyYW5jaC50aGlja25lc3MgKiAwLjM0KSwgMHg4YTViMzYsIDAuOSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55IC0gYnJhbmNoLnRoaWNrbmVzcyAqIDAuMjIpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55IC0gYnJhbmNoLnRoaWNrbmVzcyAqIDAuMjIpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFJvdW5kZWQgdGlwIGNhcFxuICAgICAgY29uc3QgdGlwID0gcHRzW3B0cy5sZW5ndGggLSAxXTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NGEyZTE5LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSh0aXAueCwgdGlwLnksIGJyYW5jaC50aGlja25lc3MgKiAwLjQ4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdMZWF2ZXMoc2ltOiBUcnVzc1NpbSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbGVhZiBvZiBzaW0ubGVhdmVzLnZhbHVlcygpKSB7XG4gICAgICB0aGlzLmRyYXdHZW9tZXRyaWNMZWFmKGxlYWYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dlb21ldHJpY0xlYWYobGVhZjogU2ltTGVhZik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLndvcmxkR2Z4O1xuICAgIGNvbnN0IHsgcGl2b3QsIGxlbmd0aCwgd2lkdGgsIGNvbG9ySGV4IH0gPSBsZWFmLmRlZjtcbiAgICBjb25zdCBjb3NBID0gTWF0aC5jb3MobGVhZi5hbmdsZSk7XG4gICAgY29uc3Qgc2luQSA9IE1hdGguc2luKGxlYWYuYW5nbGUpO1xuICAgIGNvbnN0IG54ID0gLXNpbkE7XG4gICAgY29uc3QgbnkgPSBjb3NBO1xuXG4gICAgY29uc3QgdG9Xb3JsZCA9IChhbG9uZzogbnVtYmVyLCBwZXJwOiBudW1iZXIpID0+ICh7XG4gICAgICB4OiBwaXZvdC54ICsgY29zQSAqIGFsb25nICsgbnggKiBwZXJwLFxuICAgICAgeTogcGl2b3QueSArIHNpbkEgKiBhbG9uZyArIG55ICogcGVycCxcbiAgICB9KTtcblxuICAgIC8vIENyaXNwIGdlb21ldHJpYyAxMC1wb2ludCB0cm9waWNhbCBsZWFmIHNpbGhvdWV0dGVcbiAgICBjb25zdCB1cHBlclB0cyA9IFtcbiAgICAgIHRvV29ybGQoMCwgMCksXG4gICAgICB0b1dvcmxkKGxlbmd0aCAqIDAuMTgsIC13aWR0aCAqIDAuMzYpLFxuICAgICAgdG9Xb3JsZChsZW5ndGggKiAwLjQ0LCAtd2lkdGggKiAwLjUyKSxcbiAgICAgIHRvV29ybGQobGVuZ3RoICogMC43MiwgLXdpZHRoICogMC40KSxcbiAgICAgIHRvV29ybGQobGVuZ3RoICogMC45MiwgLXdpZHRoICogMC4xNiksXG4gICAgICB0b1dvcmxkKGxlbmd0aCwgMCksXG4gICAgXTtcbiAgICBjb25zdCBsb3dlclB0cyA9IFtcbiAgICAgIHRvV29ybGQobGVuZ3RoLCAwKSxcbiAgICAgIHRvV29ybGQobGVuZ3RoICogMC45Miwgd2lkdGggKiAwLjE2KSxcbiAgICAgIHRvV29ybGQobGVuZ3RoICogMC43Miwgd2lkdGggKiAwLjQpLFxuICAgICAgdG9Xb3JsZChsZW5ndGggKiAwLjQ0LCB3aWR0aCAqIDAuNTIpLFxuICAgICAgdG9Xb3JsZChsZW5ndGggKiAwLjE4LCB3aWR0aCAqIDAuMzYpLFxuICAgICAgdG9Xb3JsZCgwLCAwKSxcbiAgICBdO1xuXG4gICAgLy8gRHJvcCBzaGFkb3cgYmVoaW5kIGxlYWZcbiAgICBnLmZpbGxTdHlsZSgweDA5MjQxNCwgMC4yOCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh1cHBlclB0c1swXS54ICsgNCwgdXBwZXJQdHNbMF0ueSArIDgpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdXBwZXJQdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKHVwcGVyUHRzW2ldLnggKyA0LCB1cHBlclB0c1tpXS55ICsgOCk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBsb3dlclB0cy5sZW5ndGg7IGkrKykgZy5saW5lVG8obG93ZXJQdHNbaV0ueCArIDQsIGxvd2VyUHRzW2ldLnkgKyA4KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIFN1bmxpdCB1cHBlciBoYWxmXG4gICAgZy5maWxsU3R5bGUoY29sb3JIZXgsIDAuOTYpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8odXBwZXJQdHNbMF0ueCwgdXBwZXJQdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCB1cHBlclB0cy5sZW5ndGg7IGkrKykgZy5saW5lVG8odXBwZXJQdHNbaV0ueCwgdXBwZXJQdHNbaV0ueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBSaWNoZXIgc2hhZGVkIGxvd2VyIGhhbGYgKGdpdmVzIGNyaXNwIGZvbGRlZCBnZW9tZXRyaWMgdmVjdG9yIGxvb2shKVxuICAgIGNvbnN0IGRhcmtlckhleCA9IHRoaXMuZGFya2VuSGV4KGNvbG9ySGV4LCAwLjgyKTtcbiAgICBnLmZpbGxTdHlsZShkYXJrZXJIZXgsIDAuOTYpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8obG93ZXJQdHNbMF0ueCwgbG93ZXJQdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBsb3dlclB0cy5sZW5ndGg7IGkrKykgZy5saW5lVG8obG93ZXJQdHNbaV0ueCwgbG93ZXJQdHNbaV0ueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBDcmlzcCBvdXRlciBsZWFmIG91dGxpbmVcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MTg0ZjI2LCAwLjk1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHVwcGVyUHRzWzBdLngsIHVwcGVyUHRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdXBwZXJQdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKHVwcGVyUHRzW2ldLngsIHVwcGVyUHRzW2ldLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgbG93ZXJQdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKGxvd2VyUHRzW2ldLngsIGxvd2VyUHRzW2ldLnkpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBHZW9tZXRyaWMgbGF0ZXJhbCB2ZWluc1xuICAgIGcubGluZVN0eWxlKDEuOCwgMHhhOGYwN2EsIDAuNDgpO1xuICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMC4yNCwgMC40MiwgMC42LCAwLjc4XSkge1xuICAgICAgY29uc3QgYmFzZSA9IHRvV29ybGQobGVuZ3RoICogZnJhYywgMCk7XG4gICAgICBjb25zdCB1VGlwID0gdG9Xb3JsZChsZW5ndGggKiAoZnJhYyArIDAuMTIpLCAtd2lkdGggKiAoMC40NCAtIE1hdGguYWJzKGZyYWMgLSAwLjUpICogMC41KSk7XG4gICAgICBjb25zdCBsVGlwID0gdG9Xb3JsZChsZW5ndGggKiAoZnJhYyArIDAuMTIpLCB3aWR0aCAqICgwLjQ0IC0gTWF0aC5hYnMoZnJhYyAtIDAuNSkgKiAwLjUpKTtcbiAgICAgIGcubGluZUJldHdlZW4oYmFzZS54LCBiYXNlLnksIHVUaXAueCwgdVRpcC55KTtcbiAgICAgIGcubGluZUJldHdlZW4oYmFzZS54LCBiYXNlLnksIGxUaXAueCwgbFRpcC55KTtcbiAgICB9XG5cbiAgICAvLyBDZW50cmFsIHN1bmxpdCBtaWRyaWJcbiAgICBjb25zdCB0aXAgPSB0b1dvcmxkKGxlbmd0aCAqIDAuOTUsIDApO1xuICAgIGcubGluZVN0eWxlKDMuNSwgMHhjOWY3OGQsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4ocGl2b3QueCwgcGl2b3QueSwgdGlwLngsIHRpcC55KTtcblxuICAgIC8vIFN0ZW0gaGluZ2Uga25vdFxuICAgIGcuZmlsbFN0eWxlKDB4NzM0OTI2LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUocGl2b3QueCwgcGl2b3QueSwgOSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhkNGE0NmEsIDAuOSk7XG4gICAgZy5zdHJva2VDaXJjbGUocGl2b3QueCwgcGl2b3QueSwgOSk7XG5cbiAgICAvLyBSYWlud2F0ZXIgbG9hZCBkcm9wbGV0cyBwb29saW5nIG9uIGxlYWYgaWYgd2F0ZXJMb2FkID4gNlxuICAgIGlmIChsZWFmLndhdGVyTG9hZCA+IDYpIHtcbiAgICAgIGNvbnN0IGRyb3BzID0gTWF0aC5taW4oNSwgTWF0aC5jZWlsKGxlYWYud2F0ZXJMb2FkIC8gMjApKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZHJvcHM7IGkrKykge1xuICAgICAgICBjb25zdCBmID0gMC4zNSArIGkgKiAwLjEzO1xuICAgICAgICBjb25zdCBwID0gdG9Xb3JsZChsZW5ndGggKiBmLCB3aWR0aCAqIDAuMjQpO1xuICAgICAgICBjb25zdCByID0gNCArIChsZWFmLndhdGVyTG9hZCAvIDEwMCkgKiA1O1xuICAgICAgICBnLmZpbGxTdHlsZSgweDY2ZDlmZiwgMC43Mik7XG4gICAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgcik7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjcpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocC54IC0gciAqIDAuMywgcC55IC0gciAqIDAuMywgciAqIDAuMzIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RhcmdldFNlYW1zKHNpbTogVHJ1c3NTaW0pOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53b3JsZEdmeDtcbiAgICBjb25zdCB0ID0gc2ltLmVsYXBzZWQ7XG5cbiAgICBmb3IgKGNvbnN0IHNlYW0gb2Ygc2ltLnNlYW1zKSB7XG4gICAgICBjb25zdCBuQSA9IHNpbS5ub2Rlcy5nZXQoc2VhbS5kZWYubm9kZUEpO1xuICAgICAgY29uc3QgbkIgPSBzaW0ubm9kZXMuZ2V0KHNlYW0uZGVmLm5vZGVCKTtcbiAgICAgIGlmICghbkEgfHwgIW5CKSBjb250aW51ZTtcblxuICAgICAgaWYgKHNlYW0uc2VhbGVkKSB7XG4gICAgICAgIHRoaXMuZHJhd1NpbGtTZWFtKHNlYW0sIG5BLCBuQiwgdCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRyYXdVbnNlYWxlZEdhcChzZWFtLCBuQSwgbkIsIHQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Vuc2VhbGVkR2FwKFxuICAgIHNlYW06IFRhcmdldFNlYW1TdGF0ZSxcbiAgICBuQTogU2ltTm9kZSxcbiAgICBuQjogU2ltTm9kZSxcbiAgICB0OiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLndvcmxkR2Z4O1xuICAgIGNvbnN0IGR4ID0gbkIueCAtIG5BLng7XG4gICAgY29uc3QgZHkgPSBuQi55IC0gbkEueTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgY29uc3QgdXkgPSBkeSAvIGRpc3Q7XG5cbiAgICAvLyBEYXNoZWQgc2VhbSBndWlkZSB3aXRoIGNyaXNwIGRhcmsgYmFja2luZyBmb3Igc3VubGl0LXNreSBsZWdpYmlsaXR5XG4gICAgY29uc3QgY29sb3IgPSBzZWFtLnJlYWR5VG9TZWFsID8gMHg3ZWY5ZmYgOiAweGZmZTA2NjtcbiAgICBjb25zdCBhbHBoYSA9IHNlYW0ucmVhZHlUb1NlYWwgPyAxLjAgOiAwLjkyO1xuXG4gICAgY29uc3QgZGFzaCA9IDEyO1xuICAgIGNvbnN0IGdhcCA9IDg7XG4gICAgZm9yIChsZXQgZCA9IDg7IGQgPCBkaXN0IC0gODsgZCArPSBkYXNoICsgZ2FwKSB7XG4gICAgICBjb25zdCBlbmQgPSBNYXRoLm1pbihkaXN0IC0gOCwgZCArIGRhc2gpO1xuICAgICAgZy5saW5lU3R5bGUoc2VhbS5yZWFkeVRvU2VhbCA/IDYuNSA6IDUsIDB4MGIyNjE5LCAwLjUyKTtcbiAgICAgIGcubGluZUJldHdlZW4obkEueCArIHV4ICogZCwgbkEueSArIHV5ICogZCwgbkEueCArIHV4ICogZW5kLCBuQS55ICsgdXkgKiBlbmQpO1xuICAgICAgZy5saW5lU3R5bGUoc2VhbS5yZWFkeVRvU2VhbCA/IDMuNSA6IDIuNiwgY29sb3IsIGFscGhhKTtcbiAgICAgIGcubGluZUJldHdlZW4obkEueCArIHV4ICogZCwgbkEueSArIHV5ICogZCwgbkEueCArIHV4ICogZW5kLCBuQS55ICsgdXkgKiBlbmQpO1xuICAgIH1cblxuICAgIGNvbnN0IG1pZFggPSAobkEueCArIG5CLngpICogMC41O1xuICAgIGNvbnN0IG1pZFkgPSAobkEueSArIG5CLnkpICogMC41O1xuXG4gICAgLy8gUmVhZHktdG8td2VhdmUgbHVtaW5vdXMgcHVsc2luZyBoYWxvIVxuICAgIGlmIChzZWFtLnJlYWR5VG9TZWFsKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0ICogNykgKiAwLjE0O1xuICAgICAgZy5maWxsU3R5bGUoMHg3ZWY5ZmYsIDAuMjIpO1xuICAgICAgZy5maWxsQ2lyY2xlKG1pZFgsIG1pZFksIDI2ICogcHVsc2UpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmZjVjMCwgMC45KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKG1pZFgsIG1pZFksIDIwICogcHVsc2UpO1xuICAgIH0gZWxzZSBpZiAoc2VhbS53YXRlclBvb2wgPiA4KSB7XG4gICAgICAvLyBTaGltbWVyaW5nIHdhdGVyIGRyb3BsZXRzIHBvb2xpbmcgaW4gdW5zZWFsZWQgZ2FwXG4gICAgICBjb25zdCBwb29sUiA9IDcgKyAoc2VhbS53YXRlclBvb2wgLyAxMDApICogMTQ7XG4gICAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC41OCk7XG4gICAgICBnLmZpbGxDaXJjbGUobWlkWCwgbWlkWSArIDgsIHBvb2xSKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4YmFlNmZkLCAwLjcpO1xuICAgICAgZy5maWxsQ2lyY2xlKG1pZFggLSBwb29sUiAqIDAuMywgbWlkWSArIDQsIHBvb2xSICogMC4zNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2lsa1NlYW0oXG4gICAgc2VhbTogVGFyZ2V0U2VhbVN0YXRlLFxuICAgIG5BOiBTaW1Ob2RlLFxuICAgIG5COiBTaW1Ob2RlLFxuICAgIHQ6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgY29uc3QgcHJvZyA9IHNlYW0ud2VhdmVQcm9ncmVzcztcbiAgICBjb25zdCBkeCA9IG5CLnggLSBuQS54O1xuICAgIGNvbnN0IGR5ID0gbkIueSAtIG5BLnk7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgIGNvbnN0IG54ID0gLWR5IC8gZGlzdDtcbiAgICBjb25zdCBueSA9IGR4IC8gZGlzdDtcblxuICAgIGNvbnN0IGVuZFggPSBuQS54ICsgZHggKiBwcm9nO1xuICAgIGNvbnN0IGVuZFkgPSBuQS55ICsgZHkgKiBwcm9nO1xuXG4gICAgLy8gU29mdCB0cmFuc2x1Y2VudCBzaWxrIGdsb3cgcmliYm9uXG4gICAgY29uc3Qgc2hpbW1lciA9IDAuMjggKyBNYXRoLnNpbih0ICogNSkgKiAwLjA4O1xuICAgIGcubGluZVN0eWxlKDIyLCAweDk5ZjZlNCwgc2hpbW1lcik7XG4gICAgZy5saW5lQmV0d2VlbihuQS54LCBuQS55LCBlbmRYLCBlbmRZKTtcblxuICAgIGcubGluZVN0eWxlKDExLCAweGZlZjljMywgMC41NSk7XG4gICAgZy5saW5lQmV0d2VlbihuQS54LCBuQS55LCBlbmRYLCBlbmRZKTtcblxuICAgIC8vIENyb3NzLWhhdGNoZWQgdHJhbnNsdWNlbnQgc2lsayBzdHJhbmRzXG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCg0LCBNYXRoLmZsb29yKChkaXN0ICogcHJvZykgLyAxNCkpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjg4KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IGYwID0gKGkgLyBzdGVwcykgKiBwcm9nO1xuICAgICAgY29uc3QgZjEgPSAoKGkgKyAxKSAvIHN0ZXBzKSAqIHByb2c7XG4gICAgICBjb25zdCB3ID0gMTE7XG4gICAgICBjb25zdCB4MCA9IG5BLnggKyBkeCAqIGYwO1xuICAgICAgY29uc3QgeTAgPSBuQS55ICsgZHkgKiBmMDtcbiAgICAgIGNvbnN0IHgxID0gbkEueCArIGR4ICogZjE7XG4gICAgICBjb25zdCB5MSA9IG5BLnkgKyBkeSAqIGYxO1xuICAgICAgZy5saW5lQmV0d2Vlbih4MCArIG54ICogdywgeTAgKyBueSAqIHcsIHgxIC0gbnggKiB3LCB5MSAtIG55ICogdyk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgwIC0gbnggKiB3LCB5MCAtIG55ICogdywgeDEgKyBueCAqIHcsIHkxICsgbnkgKiB3KTtcbiAgICB9XG5cbiAgICAvLyBDb3JlIGx1bWlub3VzIHNpbGsgc2VhbVxuICAgIGcubGluZVN0eWxlKDMuMiwgMHhmZmZmZmYsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4obkEueCwgbkEueSwgZW5kWCwgZW5kWSk7XG5cbiAgICAvLyBBbmltYXRlZCBXZWF2ZXIgTGFydmEgemlwcGluZyBhbG9uZyB3aGlsZSB3ZWF2aW5nIVxuICAgIGlmIChwcm9nIDwgMC45OSkge1xuICAgICAgY29uc3QgbHggPSBlbmRYO1xuICAgICAgY29uc3QgbHkgPSBlbmRZO1xuICAgICAgLy8gUGx1bXAgcGVhcmx5LWNyZWFtIGxhcnZhIGJvZHlcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmYmU2LCAxKTtcbiAgICAgIGcuZmlsbEVsbGlwc2UobHgsIGx5LCAxOCwgMTEpO1xuICAgICAgZy5saW5lU3R5bGUoMS44LCAweGQ2YzM5MSwgMSk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UobHgsIGx5LCAxOCwgMTEpO1xuICAgICAgLy8gR2xvd2luZyBzaWxrIGV4dHJ1c2lvbiB0aXBcbiAgICAgIGcuZmlsbFN0eWxlKDB4N2VmOWZmLCAwLjkpO1xuICAgICAgZy5maWxsQ2lyY2xlKGx4LCBseSwgNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QW50Q2hhaW5zKHNpbTogVHJ1c3NTaW0sIGhvdmVyZWRDaGFpbklkOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMud29ybGRHZng7XG5cbiAgICBmb3IgKGNvbnN0IGNoYWluIG9mIHNpbS5jaGFpbnMpIHtcbiAgICAgIGlmIChjaGFpbi5zbmFwcGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHB0cyA9IGNoYWluLnBvaW50cztcbiAgICAgIGlmIChwdHMubGVuZ3RoIDwgMikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IGNoYWluLmlkID09PSBob3ZlcmVkQ2hhaW5JZDtcbiAgICAgIGNvbnN0IHRlbnNpb25Db2xvciA9IHRoaXMuZ2V0VGVuc2lvbkNvbG9yKGNoYWluLnRlbnNpb24pO1xuXG4gICAgICAvLyBTdWJ0bGUgdGVuc2lsZSBhdXJhIC8gaG92ZXIgaGlnaGxpZ2h0XG4gICAgICBpZiAoaXNIb3ZlcmVkKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDE2LCAweGZmZjNiMCwgMC4zNSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH0gZWxzZSBpZiAoY2hhaW4udGVuc2lvbiA+IDAuNTUpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSBjaGFpbi50ZW5zaW9uID4gMC44NSA/IDAuNDUgKyBNYXRoLnNpbihzaW0uZWxhcHNlZCAqIDIyKSAqIDAuMjUgOiAwLjIyO1xuICAgICAgICBnLmxpbmVTdHlsZSgxMiwgdGVuc2lvbkNvbG9yLCBwdWxzZSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBlYWNoIHN0eWxpemVkIFdlYXZlciBBbnQgYWxvbmcgaXRzIGNoYWluIHNlZ21lbnQhXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgICAgY29uc3QgcDAgPSBwdHNbaV07XG4gICAgICAgIGNvbnN0IHAxID0gcHRzW2kgKyAxXTtcbiAgICAgICAgY29uc3Qgaml0dGVyID1cbiAgICAgICAgICBjaGFpbi50ZW5zaW9uID4gMC44XG4gICAgICAgICAgICA/IE1hdGguc2luKGNoYWluLmFuaW1QaGFzZSAqIDMgKyBpICogMi4xKSAqIChjaGFpbi50ZW5zaW9uIC0gMC43OCkgKiA2LjVcbiAgICAgICAgICAgIDogMDtcbiAgICAgICAgY29uc3QgbXggPSAocDAueCArIHAxLngpICogMC41O1xuICAgICAgICBjb25zdCBteSA9IChwMC55ICsgcDEueSkgKiAwLjUgKyBqaXR0ZXI7XG4gICAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihwMS55IC0gcDAueSwgcDEueCAtIHAwLngpO1xuICAgICAgICBjb25zdCBzZWdMZW4gPSBNYXRoLmh5cG90KHAxLnggLSBwMC54LCBwMS55IC0gcDAueSk7XG5cbiAgICAgICAgdGhpcy5kcmF3U3R5bGl6ZWRXZWF2ZXJBbnQoXG4gICAgICAgICAgZyxcbiAgICAgICAgICBteCxcbiAgICAgICAgICBteSxcbiAgICAgICAgICBhbmdsZSxcbiAgICAgICAgICBNYXRoLm1pbigxLjE4LCBNYXRoLm1heCgwLjc1LCBzZWdMZW4gLyAzMCkpLFxuICAgICAgICAgIHRlbnNpb25Db2xvcixcbiAgICAgICAgICBjaGFpbi5hbmltUGhhc2UgKyBpICogMC45LFxuICAgICAgICAgIGlzSG92ZXJlZCxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdHlsaXplZFdlYXZlckFudChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgICB0ZW5zaW9uQ29sb3I6IG51bWJlcixcbiAgICBwaGFzZTogbnVtYmVyLFxuICAgIGhpZ2hsaWdodDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICBjb25zdCBueCA9IC1zaW47XG4gICAgY29uc3QgbnkgPSBjb3M7XG5cbiAgICBjb25zdCBwdCA9IChhbG9uZzogbnVtYmVyLCBwZXJwOiBudW1iZXIpID0+ICh7XG4gICAgICB4OiBjeCArIGNvcyAqIGFsb25nICogc2NhbGUgKyBueCAqIHBlcnAgKiBzY2FsZSxcbiAgICAgIHk6IGN5ICsgc2luICogYWxvbmcgKiBzY2FsZSArIG55ICogcGVycCAqIHNjYWxlLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgd2lnZ2xlID0gTWF0aC5zaW4ocGhhc2UpICogMS40O1xuXG4gICAgLy8gQXJ0aWN1bGF0ZWQgZ3JpcHBpbmcgbGVncyByZWFjaGluZyB0b3dhcmQgbmVpZ2hib3JzXG4gICAgZy5saW5lU3R5bGUoMS44ICogc2NhbGUsIDB4M2IxYTA4LCAwLjk1KTtcbiAgICBjb25zdCBsZWdQYWlycyA9IFtcbiAgICAgIHsgYmFzZTogLTMsIHRpcEE6IC0xMywgdGlwUDogNyArIHdpZ2dsZSB9LFxuICAgICAgeyBiYXNlOiAwLCB0aXBBOiAxLCB0aXBQOiA5IC0gd2lnZ2xlIH0sXG4gICAgICB7IGJhc2U6IDQsIHRpcEE6IDEzLCB0aXBQOiA3ICsgd2lnZ2xlIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGxwIG9mIGxlZ1BhaXJzKSB7XG4gICAgICBjb25zdCBiID0gcHQobHAuYmFzZSwgMCk7XG4gICAgICBjb25zdCB0MSA9IHB0KGxwLnRpcEEsIGxwLnRpcFApO1xuICAgICAgY29uc3QgdDIgPSBwdChscC50aXBBLCAtbHAudGlwUCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGIueCwgYi55LCB0MS54LCB0MS55KTtcbiAgICAgIGcubGluZUJldHdlZW4oYi54LCBiLnksIHQyLngsIHQyLnkpO1xuICAgIH1cblxuICAgIC8vIEdyYXNwaW5nIG1hbmRpYmxlcyBhdCBmcm9udCBsaW5raW5nIGludG8gdGhlIG5leHQgYW50XG4gICAgY29uc3QgaGVhZFBvcyA9IHB0KDkuNSwgMCk7XG4gICAgY29uc3QgbWFuZEwgPSBwdCgxNS41LCAtMy4yKTtcbiAgICBjb25zdCBtYW5kUiA9IHB0KDE1LjUsIDMuMik7XG4gICAgZy5saW5lU3R5bGUoMi4xICogc2NhbGUsIDB4NGExZDA2LCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGhlYWRQb3MueCwgaGVhZFBvcy55LCBtYW5kTC54LCBtYW5kTC55KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGhlYWRQb3MueCwgaGVhZFBvcy55LCBtYW5kUi54LCBtYW5kUi55KTtcblxuICAgIC8vIEJvZHkgY29sb3JzOiByaWNoIHdlYXZlci1hbnQgYW1iZXItdGVycmFjb3R0YSB0aW50ZWQgYnkgdGVuc2lsZSBzdHJlc3NcbiAgICBjb25zdCBib2R5RmlsbCA9IGhpZ2hsaWdodCA/IDB4ZmZlMDY2IDogdGVuc2lvbkNvbG9yO1xuICAgIGNvbnN0IGRhcmtPdXRsaW5lID0gMHgzYjE2MDU7XG5cbiAgICAvLyBHYXN0ZXIgKGFiZG9tZW4sIGJhY2spXG4gICAgY29uc3QgZ2FzdGVyID0gcHQoLTguNSwgMCk7XG4gICAgZy5maWxsU3R5bGUoYm9keUZpbGwsIDEpO1xuICAgIGcuZmlsbENpcmNsZShnYXN0ZXIueCwgZ2FzdGVyLnksIDUuNCAqIHNjYWxlKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIGRhcmtPdXRsaW5lLCAwLjk1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShnYXN0ZXIueCwgZ2FzdGVyLnksIDUuNCAqIHNjYWxlKTtcblxuICAgIC8vIFN1bmxpdCBoaWdobGlnaHQgZG90IG9uIGdhc3RlclxuICAgIGNvbnN0IGdIaSA9IHB0KC05LjUsIC0xLjgpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmM2M0LCAwLjY1KTtcbiAgICBnLmZpbGxDaXJjbGUoZ0hpLngsIGdIaS55LCAxLjggKiBzY2FsZSk7XG5cbiAgICAvLyBUaG9yYXggKG1pZGRsZSlcbiAgICBjb25zdCB0aG9yYXggPSBwdCgwLjUsIDApO1xuICAgIGcuZmlsbFN0eWxlKGJvZHlGaWxsLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUodGhvcmF4LngsIHRob3JheC55LCA0LjEgKiBzY2FsZSk7XG4gICAgZy5saW5lU3R5bGUoMS40LCBkYXJrT3V0bGluZSwgMC45NSk7XG4gICAgZy5zdHJva2VDaXJjbGUodGhvcmF4LngsIHRob3JheC55LCA0LjEgKiBzY2FsZSk7XG5cbiAgICAvLyBIZWFkIChmcm9udClcbiAgICBnLmZpbGxTdHlsZShib2R5RmlsbCwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGhlYWRQb3MueCwgaGVhZFBvcy55LCA0LjMgKiBzY2FsZSk7XG4gICAgZy5saW5lU3R5bGUoMS40LCBkYXJrT3V0bGluZSwgMC45NSk7XG4gICAgZy5zdHJva2VDaXJjbGUoaGVhZFBvcy54LCBoZWFkUG9zLnksIDQuMyAqIHNjYWxlKTtcblxuICAgIC8vIEV4cHJlc3NpdmUgZGFyayBleWVzXG4gICAgY29uc3QgZXllTCA9IHB0KDEwLjgsIC0yLjApO1xuICAgIGNvbnN0IGV5ZVIgPSBwdCgxMC44LCAyLjApO1xuICAgIGcuZmlsbFN0eWxlKDB4MWEwYjA0LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoZXllTC54LCBleWVMLnksIDEuMiAqIHNjYWxlKTtcbiAgICBnLmZpbGxDaXJjbGUoZXllUi54LCBleWVSLnksIDEuMiAqIHNjYWxlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FuY2hvck5vZGVzKFxuICAgIHNpbTogVHJ1c3NTaW0sXG4gICAgZHJhZ1N0YXRlOiB7XG4gICAgICBhY3RpdmU6IGJvb2xlYW47XG4gICAgICBmcm9tTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICAgICAgc25hcE5vZGVJZDogc3RyaW5nIHwgbnVsbDtcbiAgICB9LFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53b3JsZEdmeDtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbihzaW0uZWxhcHNlZCAqIDQuMikgKiAwLjE7XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2Ygc2ltLm5vZGVzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBpc1NvdXJjZSA9IGRyYWdTdGF0ZS5hY3RpdmUgJiYgZHJhZ1N0YXRlLmZyb21Ob2RlSWQgPT09IG5vZGUuaWQ7XG4gICAgICBjb25zdCBpc1NuYXAgPSBkcmFnU3RhdGUuYWN0aXZlICYmIGRyYWdTdGF0ZS5zbmFwTm9kZUlkID09PSBub2RlLmlkO1xuICAgICAgY29uc3QgciA9IGlzU291cmNlIHx8IGlzU25hcCA/IDEzIDogbm9kZS5pc1NlYW1Ob2RlID8gMTAuNSA6IDk7XG5cbiAgICAgIC8vIFNvZnQgb3V0ZXIgZ2xvd1xuICAgICAgaWYgKGlzU25hcCB8fCBpc1NvdXJjZSkge1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZjU5ZCwgMC4zOCk7XG4gICAgICAgIGcuZmlsbENpcmNsZShub2RlLngsIG5vZGUueSwgMjIgKiBwdWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUuaXNTZWFtTm9kZSkge1xuICAgICAgICBnLmZpbGxTdHlsZSgweDdlZjlmZiwgMC4yNCk7XG4gICAgICAgIGcuZmlsbENpcmNsZShub2RlLngsIG5vZGUueSwgMTYgKiBwdWxzZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIE5vZGUgZmlsbFxuICAgICAgY29uc3QgZmlsbCA9XG4gICAgICAgIG5vZGUua2luZCA9PT0gJ2JyYW5jaCdcbiAgICAgICAgICA/IDB4ZjViODQxXG4gICAgICAgICAgOiBub2RlLmlzU2VhbU5vZGVcbiAgICAgICAgICAgID8gMHg3ZWY5ZmZcbiAgICAgICAgICAgIDogMHhjOWY3OGQ7XG4gICAgICBnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShub2RlLngsIG5vZGUueSwgcik7XG5cbiAgICAgIC8vIENyaXNwIGRhcmsgcmluZ1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweDE2MzgyMCwgMC45NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShub2RlLngsIG5vZGUueSwgcik7XG5cbiAgICAgIC8vIElubmVyIGNlbnRlciBkb3RcbiAgICAgIGcuZmlsbFN0eWxlKDB4MTYzODIwLCAwLjg1KTtcbiAgICAgIGcuZmlsbENpcmNsZShub2RlLngsIG5vZGUueSwgMyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhZ1ByZXZpZXcoXG4gICAgc2ltOiBUcnVzc1NpbSxcbiAgICBkcmFnU3RhdGU6IHtcbiAgICAgIGZyb21Ob2RlSWQ6IHN0cmluZyB8IG51bGw7XG4gICAgICBwb2ludGVyWDogbnVtYmVyO1xuICAgICAgcG9pbnRlclk6IG51bWJlcjtcbiAgICAgIHNuYXBOb2RlSWQ6IHN0cmluZyB8IG51bGw7XG4gICAgICB2YWxpZDogYm9vbGVhbjtcbiAgICAgIGNvc3Q6IG51bWJlcjtcbiAgICB9LFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBmcm9tID0gZHJhZ1N0YXRlLmZyb21Ob2RlSWQgPyBzaW0ubm9kZXMuZ2V0KGRyYWdTdGF0ZS5mcm9tTm9kZUlkKSA6IG51bGw7XG4gICAgaWYgKCFmcm9tKSByZXR1cm47XG5cbiAgICBjb25zdCBzbmFwID0gZHJhZ1N0YXRlLnNuYXBOb2RlSWQgPyBzaW0ubm9kZXMuZ2V0KGRyYWdTdGF0ZS5zbmFwTm9kZUlkKSA6IG51bGw7XG4gICAgY29uc3QgdHggPSBzbmFwID8gc25hcC54IDogZHJhZ1N0YXRlLnBvaW50ZXJYO1xuICAgIGNvbnN0IHR5ID0gc25hcCA/IHNuYXAueSA6IGRyYWdTdGF0ZS5wb2ludGVyWTtcblxuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGNvbnN0IGNvbG9yID0gZHJhZ1N0YXRlLnZhbGlkID8gMHg5ZWYwMWEgOiAweGZmNTk1ZTtcblxuICAgIC8vIE91dGVyIHRyYW5zbHVjZW50IGJlYW1cbiAgICBnLmxpbmVTdHlsZSg4LCBjb2xvciwgMC4yOCk7XG4gICAgZy5saW5lQmV0d2Vlbihmcm9tLngsIGZyb20ueSwgdHgsIHR5KTtcblxuICAgIC8vIERvdHRlZCBhbnQtc3BhY2luZyBwcmV2aWV3XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QodHggLSBmcm9tLngsIHR5IC0gZnJvbS55KTtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDIsIE1hdGgucm91bmQoZGlzdCAvIDMwKSk7XG4gICAgZy5maWxsU3R5bGUoY29sb3IsIDAuOTIpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgZiA9IGkgLyBzdGVwcztcbiAgICAgIGcuZmlsbENpcmNsZShmcm9tLnggKyAodHggLSBmcm9tLngpICogZiwgZnJvbS55ICsgKHR5IC0gZnJvbS55KSAqIGYsIDQuNSk7XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IGN1cnNvciByaW5nXG4gICAgZy5saW5lU3R5bGUoMi41LCBjb2xvciwgMC45NSk7XG4gICAgZy5zdHJva2VDaXJjbGUodHgsIHR5LCBzbmFwID8gMTggOiAxMSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuZERyYXdXaW5kQW5kUmFpbihzaW06IFRydXNzU2ltLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgY29uc3Qgd2luZFNwZWVkID0gc2ltLndpbmRGb3JjZVggKiA0LjI7XG4gICAgY29uc3QgZ3VzdEFscGhhID0gMC4xNiArIHNpbS5ndXN0SW50ZW5zaXR5ICogMC40MjtcblxuICAgIC8vIFN3ZWVwaW5nIHdpbmQgcmliYm9uc1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLndpbmRSaWJib25zKSB7XG4gICAgICByLnggKz0gKHdpbmRTcGVlZCArICh3aW5kU3BlZWQgPj0gMCA/IDc1IDogLTc1KSkgKiAoci5zcGVlZCAvIDIyMCkgKiBkdDtcbiAgICAgIHIucGhhc2UgKz0gZHQgKiA0LjU7XG4gICAgICBpZiAoci54ID4gV09STERfV0lEVEggKyAxNjApIHIueCA9IC0xNjA7XG4gICAgICBpZiAoci54IDwgLTE2MCkgci54ID0gV09STERfV0lEVEggKyAxNjA7XG5cbiAgICAgIGcubGluZVN0eWxlKDIuMiwgMHhmZWZjZTgsIHIuYWxwaGEgKiBndXN0QWxwaGEgKiAyLjIpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHNlZ3MgPSA2O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGYgPSBpIC8gc2VncztcbiAgICAgICAgY29uc3QgcHggPSByLnggKyBmICogci5sZW47XG4gICAgICAgIGNvbnN0IHB5ID0gci55ICsgTWF0aC5zaW4oci5waGFzZSArIGYgKiA0LjIpICogKDYgKyBzaW0uZ3VzdEludGVuc2l0eSAqIDgpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gTW9uc29vbiBvciBwcmUtZHJpenpsZSByYWluZHJvcHNcbiAgICBjb25zdCByYWluQWN0aXZlID0gc2ltLm1vbnNvb25BY3RpdmUgfHwgc2ltLmxldmVsLnByZURyaXp6bGUgPiAwO1xuICAgIGlmICghcmFpbkFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgZHJvcENvdW50ID0gc2ltLm1vbnNvb25BY3RpdmVcbiAgICAgID8gdGhpcy5yYWluZHJvcHMubGVuZ3RoXG4gICAgICA6IE1hdGguZmxvb3IodGhpcy5yYWluZHJvcHMubGVuZ3RoICogc2ltLmxldmVsLnByZURyaXp6bGUgKiAxLjQpO1xuICAgIGNvbnN0IHNsYW50WCA9IHNpbS53aW5kRm9yY2VYICogMS44O1xuXG4gICAgZy5saW5lU3R5bGUoMiwgMHhiYWU2ZmQsIHNpbS5tb25zb29uQWN0aXZlID8gMC42OCA6IDAuMzgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZHJvcENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLnJhaW5kcm9wc1tpXTtcbiAgICAgIGQueCArPSBzbGFudFggKiBkdDtcbiAgICAgIGQueSArPSBkLnNwZWVkICogZHQ7XG4gICAgICBpZiAoZC55ID4gV09STERfSEVJR0hUICsgMjApIHtcbiAgICAgICAgZC55ID0gLTIwIC0gTWF0aC5yYW5kb20oKSAqIDYwO1xuICAgICAgICBkLnggPSBNYXRoLnJhbmRvbSgpICogKFdPUkxEX1dJRFRIICsgMzAwKSAtIDE1MDtcbiAgICAgIH1cbiAgICAgIGlmIChkLnggPiBXT1JMRF9XSURUSCArIDE4MCkgZC54IC09IFdPUkxEX1dJRFRIICsgMzAwO1xuICAgICAgaWYgKGQueCA8IC0xODApIGQueCArPSBXT1JMRF9XSURUSCArIDMwMDtcblxuICAgICAgZy5saW5lQmV0d2VlbihkLngsIGQueSwgZC54IC0gc2xhbnRYICogMC4wMjUsIGQueSAtIGQubGVuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuZERyYXdQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eSArPSAyNjAgKiBkdDtcbiAgICAgIGNvbnN0IGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqIGEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0VGVuc2lvbkNvbG9yKHRlbnNpb246IG51bWJlcik6IG51bWJlciB7XG4gICAgaWYgKHRlbnNpb24gPCAwLjQ1KSByZXR1cm4gMHhlNTkwMjg7IC8vIHdhcm0gaGVhbHRoeSB3ZWF2ZXItYW50IGFtYmVyXG4gICAgaWYgKHRlbnNpb24gPCAwLjc4KSByZXR1cm4gMHhmZjdiMWM7IC8vIHN0cmFpbmVkIGJyaWdodCBvcmFuZ2VcbiAgICByZXR1cm4gMHhmZjNiMzA7IC8vIGNyaXRpY2FsIHRlbnNpbGUgY3JpbXNvblxuICB9XG5cbiAgcHJpdmF0ZSBkYXJrZW5IZXgoaGV4OiBudW1iZXIsIGZhY3RvcjogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCByID0gTWF0aC5mbG9vcigoKGhleCA+PiAxNikgJiAweGZmKSAqIGZhY3Rvcik7XG4gICAgY29uc3QgZyA9IE1hdGguZmxvb3IoKChoZXggPj4gOCkgJiAweGZmKSAqIGZhY3Rvcik7XG4gICAgY29uc3QgYiA9IE1hdGguZmxvb3IoKGhleCAmIDB4ZmYpICogZmFjdG9yKTtcbiAgICByZXR1cm4gKHIgPDwgMTYpIHwgKGcgPDwgOCkgfCBiO1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgdGhpcy5iZ0dmeC5kZXN0cm95KCk7XG4gICAgdGhpcy53b3JsZEdmeC5kZXN0cm95KCk7XG4gICAgdGhpcy5meEdmeC5kZXN0cm95KCk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBDYW5vcHlBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RDcmVha01zID0gMDtcbiAgcHJpdmF0ZSBsYXN0V2luZE1zID0gMDtcbiAgcHJpdmF0ZSBsYXN0UmFpbk1zID0gMDtcbiAgcHJpdmF0ZSBub2lzZUJ1ZmZlcjogQXVkaW9CdWZmZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2Fub3B5X3NpbGtfdHJ1c3NfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2Nhbm9weV9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Tm9pc2VCdWZmZXIoY3R4OiBBdWRpb0NvbnRleHQpOiBBdWRpb0J1ZmZlciB7XG4gICAgaWYgKHRoaXMubm9pc2VCdWZmZXIgJiYgdGhpcy5ub2lzZUJ1ZmZlci5zYW1wbGVSYXRlID09PSBjdHguc2FtcGxlUmF0ZSkge1xuICAgICAgcmV0dXJuIHRoaXMubm9pc2VCdWZmZXI7XG4gICAgfVxuICAgIGNvbnN0IGxlbiA9IGN0eC5zYW1wbGVSYXRlICogMS41O1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgIH1cbiAgICB0aGlzLm5vaXNlQnVmZmVyID0gYnVmO1xuICAgIHJldHVybiBidWY7XG4gIH1cblxuICAvKiogQ3Jpc3AgY2hpdGlub3VzIGFudC1saW5raW5nIGNsaWNrICovXG4gIHB1YmxpYyBwbGF5QW50TGluayhhbnRDb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgY2xpY2tzID0gTWF0aC5taW4oNCwgTWF0aC5tYXgoMiwgTWF0aC5yb3VuZChhbnRDb3VudCAvIDMpKSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNsaWNrczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDMyO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgYmFzZUZyZXEgPSA1MjAgKyBpICogMTE1ICsgTWF0aC5yYW5kb20oKSAqIDQwO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgdCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAxLjQ1LCB0ICsgMC4wMzUpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHQgKyAwLjAwNik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMDU1KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4wNik7XG4gICAgfVxuICB9XG5cbiAgLyoqIFNvZnQgd29vZGVuIHJlbGVhc2UgcG9wIHdoZW4gcmVtb3ZpbmcgYSBjaGFpbiAqL1xuICBwdWJsaWMgcGxheUFudFJlbGVhc2UoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjEwLCBub3cgKyAwLjA4KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDk1KTtcbiAgfVxuXG4gIC8qKiBTdWJ0bGUgdGVuc2lsZSBjcmVhayB3aGVuIGEgY2hhaW4gaXMgdW5kZXIgaGlnaCBzdHJlc3MgKi9cbiAgcHVibGljIHBsYXlUZW5zaWxlQ3JlYWsodGVuc2lvbjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGVyZk5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChwZXJmTm93IC0gdGhpcy5sYXN0Q3JlYWtNcyA8IDU1MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdENyZWFrTXMgPSBwZXJmTm93O1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgY29uc3Qgc3RhcnRGID0gMTYwICsgdGVuc2lvbiAqIDEyMDtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHN0YXJ0Riwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHN0YXJ0RiAqIDEuMjUsIG5vdyArIDAuMTQpO1xuXG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjUwLCBub3cpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDQuNSwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNzUsIG5vdyArIDAuMDMpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE2KTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTcpO1xuICB9XG5cbiAgLyoqIEVsYXN0aWMgdHdhbmcgKyBzbmFwIHdoZW4gYSBjaGFpbiBicmVha3MgKi9cbiAgcHVibGljIHBsYXlDaGFpblNuYXAoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzUsIG5vdyArIDAuMTgpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjIyKTtcblxuICAgIC8vIENyaXNwIG5vaXNlIGJ1cnN0XG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSB0aGlzLmdldE5vaXNlQnVmZmVyKGN0eCk7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2hpZ2hwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDEyMDAsIG5vdyk7XG4gICAgY29uc3QgbmcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5nLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBuZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDgpO1xuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QobmcpO1xuICAgIG5nLmNvbm5lY3QoZGVzdCk7XG4gICAgc3JjLnN0YXJ0KG5vdyk7XG4gICAgc3JjLnN0b3Aobm93ICsgMC4wOSk7XG4gIH1cblxuICAvKiogTHVtaW5vdXMgY3J5c3RhbGxpbmUgc2lsay13ZWF2aW5nIHNoaW1tZXIgKi9cbiAgcHVibGljIHBsYXlTaWxrV2VhdmUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41LCAxMzE4LjVdO1xuXG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNTU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzQpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNik7XG4gICAgfSk7XG5cbiAgICAvLyBTb2Z0IHNpbGt5IHNoaW1tZXIgaGlzc1xuICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBzcmMuYnVmZmVyID0gdGhpcy5nZXROb2lzZUJ1ZmZlcihjdHgpO1xuICAgIGNvbnN0IGJwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGJwLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGJwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNjAwLCBub3cpO1xuICAgIGJwLlEuc2V0VmFsdWVBdFRpbWUoMi41LCBub3cpO1xuICAgIGNvbnN0IG5nID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBuZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIG5nLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNiwgbm93ICsgMC4wOCk7XG4gICAgbmcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQyKTtcbiAgICBzcmMuY29ubmVjdChicCk7XG4gICAgYnAuY29ubmVjdChuZyk7XG4gICAgbmcuY29ubmVjdChkZXN0KTtcbiAgICBzcmMuc3RhcnQobm93KTtcbiAgICBzcmMuc3RvcChub3cgKyAwLjQ0KTtcbiAgfVxuXG4gIC8qKiBXaW5kIGd1c3Qgd2hvb3NoICovXG4gIHB1YmxpYyBwbGF5V2luZEd1c3Qoc3RyZW5ndGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBlcmZOb3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAocGVyZk5vdyAtIHRoaXMubGFzdFdpbmRNcyA8IDI0MDApIHJldHVybjtcbiAgICB0aGlzLmxhc3RXaW5kTXMgPSBwZXJmTm93O1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IHRoaXMuZ2V0Tm9pc2VCdWZmZXIoY3R4KTtcbiAgICBjb25zdCBicCA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBicC50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBicC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjgwLCBub3cpO1xuICAgIGJwLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDY0MCwgbm93ICsgMC40NSk7XG4gICAgYnAuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjIwLCBub3cgKyAxLjEpO1xuICAgIGJwLlEuc2V0VmFsdWVBdFRpbWUoMS44LCBub3cpO1xuXG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgY29uc3QgcGVhayA9IE1hdGgubWluKDAuMTQsIDAuMDQgKyBNYXRoLmFicyhzdHJlbmd0aCkgKiAwLjAwMDcpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVhaywgbm93ICsgMC4zNSk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDEuMTUpO1xuXG4gICAgc3JjLmNvbm5lY3QoYnApO1xuICAgIGJwLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KGRlc3QpO1xuICAgIHNyYy5zdGFydChub3cpO1xuICAgIHNyYy5zdG9wKG5vdyArIDEuMik7XG4gIH1cblxuICAvKiogU29mdCBtb25zb29uIHJhaW5kcm9wIHBhdHRlciAqL1xuICBwdWJsaWMgcGxheVJhaW5QYXR0ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgcGVyZk5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChwZXJmTm93IC0gdGhpcy5sYXN0UmFpbk1zIDwgMzgwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0UmFpbk1zID0gcGVyZk5vdztcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSB0aGlzLmdldE5vaXNlQnVmZmVyKGN0eCk7XG4gICAgY29uc3QgaHAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgaHAudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgaHAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMDAgKyBNYXRoLnJhbmRvbSgpICogODAwLCBub3cpO1xuICAgIGhwLlEuc2V0VmFsdWVBdFRpbWUoMS4yLCBub3cpO1xuXG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjAzMiwgbm93ICsgMC4wNSk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzUpO1xuXG4gICAgc3JjLmNvbm5lY3QoaHApO1xuICAgIGhwLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KGRlc3QpO1xuICAgIHNyYy5zdGFydChub3cpO1xuICAgIHNyYy5zdG9wKG5vdyArIDAuMzgpO1xuICB9XG5cbiAgLyoqIFdhcm0gbWFyaW1iYSB2aWN0b3J5IGNob3JkICovXG4gIHB1YmxpYyBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBjaG9yZCA9IFszOTIuMCwgNDkzLjg4LCA1ODcuMzMsIDc4My45OSwgOTg3Ljc3XTtcbiAgICBjaG9yZC5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDc1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOCwgdCArIDAuMDEyKTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40NSk7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBHZW50bGUgbG93IHRodWQgb24gbGV2ZWwgZmFpbCAqL1xuICBwdWJsaWMgcGxheURlZmVhdCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFsyNjEuNjMsIDIyMC4wLCAxNzQuNjFdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4xNDtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgdCArIDAuMDIpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjMpO1xuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zMik7XG4gICAgfSk7XG4gIH1cblxuICAvKiogU3VidGxlIFVJIHRhcCAqL1xuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoODgwLCBub3cgKyAwLjA0NSk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIG5vdyk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDU1KTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDs7O0FDdEtPLE1BQU0sY0FBYztBQUNwQixNQUFNLGVBQWU7QUFFckIsTUFBTSxTQUFxQjtBQUFBLElBQ2hDO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxnQkFBZ0I7QUFBQSxNQUNoQixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsUUFDSixRQUFRO0FBQUEsUUFDUixZQUFZO0FBQUEsUUFDWixZQUFZO0FBQUEsUUFDWixZQUFZO0FBQUEsUUFDWixhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0EsVUFBVTtBQUFBLFFBQ1I7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLFdBQVc7QUFBQSxVQUNYLFFBQVE7QUFBQSxZQUNOLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ25CO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLFdBQVc7QUFBQSxVQUNYLFFBQVE7QUFBQSxZQUNOLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLFlBQ2xCLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLFlBQ2xCLEVBQUUsR0FBRyxLQUFNLEdBQUcsSUFBSTtBQUFBLFVBQ3BCO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLFdBQVc7QUFBQSxVQUNYLFFBQVE7QUFBQSxZQUNOLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ25CO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLGVBQWU7QUFBQSxRQUNiLEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUM5QixFQUFFLElBQUksU0FBUyxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsUUFDL0IsRUFBRSxJQUFJLFVBQVUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxVQUN4QixjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxlQUFlO0FBQUEsVUFDZixVQUFVO0FBQUEsVUFDVixTQUFTO0FBQUEsWUFDUCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sUUFBUSxJQUFJO0FBQUEsWUFDckMsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFFBQVEsR0FBRyxZQUFZLEtBQUs7QUFBQSxZQUNyRCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sUUFBUSxHQUFHO0FBQUEsVUFDdEM7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTyxFQUFFLEdBQUcsS0FBTSxHQUFHLElBQUk7QUFBQSxVQUN6QixjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxlQUFlO0FBQUEsVUFDZixVQUFVO0FBQUEsVUFDVixTQUFTO0FBQUEsWUFDUCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sUUFBUSxHQUFHO0FBQUEsWUFDcEMsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFFBQVEsR0FBRyxZQUFZLEtBQUs7QUFBQSxZQUNyRCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sUUFBUSxJQUFJO0FBQUEsVUFDdkM7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLGNBQWM7QUFBQSxVQUNkLE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxnQkFBZ0I7QUFBQSxNQUNoQixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsUUFDSixRQUFRO0FBQUEsUUFDUixZQUFZO0FBQUEsUUFDWixZQUFZO0FBQUEsUUFDWixZQUFZO0FBQUEsUUFDWixhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0EsVUFBVTtBQUFBLFFBQ1I7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLFdBQVc7QUFBQSxVQUNYLFFBQVE7QUFBQSxZQUNOLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ25CO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLFdBQVc7QUFBQSxVQUNYLFFBQVE7QUFBQSxZQUNOLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLFlBQ2xCLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLFlBQ2xCLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLFVBQ3BCO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLFdBQVc7QUFBQSxVQUNYLFFBQVE7QUFBQSxZQUNOLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ25CO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLFdBQVc7QUFBQSxVQUNYLFFBQVE7QUFBQSxZQUNOLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLFlBQ2xCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFlBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ25CO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLGVBQWU7QUFBQSxRQUNiLEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUM5QixFQUFFLElBQUksU0FBUyxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsUUFDL0IsRUFBRSxJQUFJLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQzlCLEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUNoQztBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU8sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDeEIsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsZUFBZTtBQUFBLFVBQ2YsVUFBVTtBQUFBLFVBQ1YsU0FBUztBQUFBLFlBQ1AsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFFBQVEsSUFBSTtBQUFBLFlBQ3JDLEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxRQUFRLEdBQUcsWUFBWSxLQUFLO0FBQUEsWUFDckQsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFFBQVEsR0FBRztBQUFBLFVBQ3RDO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU8sRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsVUFDekIsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsZUFBZTtBQUFBLFVBQ2YsVUFBVTtBQUFBLFVBQ1YsU0FBUztBQUFBLFlBQ1AsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFFBQVEsR0FBRztBQUFBLFlBQ3BDLEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxRQUFRLEdBQUcsWUFBWSxLQUFLO0FBQUEsWUFDckQsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFFBQVEsSUFBSTtBQUFBLFVBQ3ZDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxjQUFjO0FBQUEsVUFDZCxPQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLFFBQ0osUUFBUTtBQUFBLFFBQ1IsWUFBWTtBQUFBLFFBQ1osWUFBWTtBQUFBLFFBQ1osWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFVBQVU7QUFBQSxRQUNSO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixXQUFXO0FBQUEsVUFDWCxRQUFRO0FBQUEsWUFDTixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxVQUNuQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixXQUFXO0FBQUEsVUFDWCxRQUFRO0FBQUEsWUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxZQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxZQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxVQUNwQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixXQUFXO0FBQUEsVUFDWCxRQUFRO0FBQUEsWUFDTixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxVQUNuQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxlQUFlO0FBQUEsUUFDYixFQUFFLElBQUksUUFBUSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDN0IsRUFBRSxJQUFJLFFBQVEsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLFFBQzlCLEVBQUUsSUFBSSxZQUFZLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUNqQyxFQUFFLElBQUksWUFBWSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkM7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ3hCLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGVBQWU7QUFBQSxVQUNmLFVBQVU7QUFBQSxVQUNWLFNBQVM7QUFBQSxZQUNQLEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxRQUFRLElBQUk7QUFBQSxZQUNyQyxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sUUFBUSxHQUFHLFlBQVksS0FBSztBQUFBLFlBQ3JELEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxRQUFRLEdBQUc7QUFBQSxVQUN0QztBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFVBQ3hCLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGVBQWU7QUFBQSxVQUNmLFVBQVU7QUFBQSxVQUNWLFNBQVM7QUFBQSxZQUNQLEVBQUUsSUFBSSxXQUFXLEdBQUcsTUFBTSxRQUFRLElBQUksWUFBWSxLQUFLO0FBQUEsWUFDdkQsRUFBRSxJQUFJLFlBQVksR0FBRyxNQUFNLFFBQVEsS0FBSyxZQUFZLEtBQUs7QUFBQSxZQUN6RCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sUUFBUSxFQUFFO0FBQUEsVUFDckM7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTyxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxVQUN6QixjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxlQUFlO0FBQUEsVUFDZixVQUFVO0FBQUEsVUFDVixTQUFTO0FBQUEsWUFDUCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sUUFBUSxHQUFHO0FBQUEsWUFDcEMsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFFBQVEsR0FBRyxZQUFZLEtBQUs7QUFBQSxZQUNyRCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sUUFBUSxJQUFJO0FBQUEsVUFDdkM7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLGNBQWM7QUFBQSxVQUNkLE9BQU87QUFBQSxRQUNUO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsY0FBYztBQUFBLFVBQ2QsT0FBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRUE7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLGdCQUFnQjtBQUFBLE1BQ2hCLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxRQUNKLFFBQVE7QUFBQSxRQUNSLFlBQVk7QUFBQSxRQUNaLFlBQVk7QUFBQSxRQUNaLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxVQUFVO0FBQUEsUUFDUjtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osV0FBVztBQUFBLFVBQ1gsUUFBUTtBQUFBLFlBQ04sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osV0FBVztBQUFBLFVBQ1gsUUFBUTtBQUFBLFlBQ04sRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsWUFDbEIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsWUFDbEIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsVUFDcEI7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osV0FBVztBQUFBLFVBQ1gsUUFBUTtBQUFBLFlBQ04sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osV0FBVztBQUFBLFVBQ1gsUUFBUTtBQUFBLFlBQ04sRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsWUFDbEIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsWUFDbEIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osV0FBVztBQUFBLFVBQ1gsUUFBUTtBQUFBLFlBQ04sRUFBRSxHQUFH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O0FBRWhFLFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFFLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSO0FBQUEsTUFDQTtBQUFBLE1BQ0EsaUJBQWlCO0FBQUEsTUFDakIsV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLFFBQ04sY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLE9BQU8sQ0FBQyxTQUFTO0FBQUEsSUFDbkI7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjtBQUVBLE9BQUssU0FBUzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaGl0Q2hhaW4iLCAiUGhhc2VyIl0KfQo=
