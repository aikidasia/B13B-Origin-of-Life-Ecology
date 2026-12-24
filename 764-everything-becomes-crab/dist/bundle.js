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

  // ../tmp/pf-build-phaser-shim-wW114P/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-wW114P/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/game/GameScene.ts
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

  // src/game/data.ts
  var SOLUTION_ORDER = [
    "carcinization",
    "torpedo",
    "camera_eye",
    "echolocation",
    "flight"
  ];
  var SOLUTIONS = {
    carcinization: {
      id: "carcinization",
      name: "Carcinization",
      shortName: "Crab Plan",
      pressureName: "Defensive Seafloor Scuttling",
      pressureShort: "Seafloor Scuttling",
      kitName: "Crab Trait Kit",
      kitShort: "Crab Kit",
      kitTraits: "Broad carapace \xB7 Tucked tail \xB7 Side claws",
      colorHex: "#E05A47",
      colorInt: 14703175,
      lightHex: "#FCE6E2",
      darkHex: "#8E2B1E",
      fact: "Crustaceans evolved the crab body plan independently at least five separate times!"
    },
    torpedo: {
      id: "torpedo",
      name: "Hydrodynamic Torpedo",
      shortName: "Torpedo Plan",
      pressureName: "Fast Open-Ocean Swimming",
      pressureShort: "Open-Ocean Swim",
      kitName: "Torpedo Trait Kit",
      kitShort: "Torpedo Kit",
      kitTraits: "Streamlined hull \xB7 Dorsal fin \xB7 Lunate tail",
      colorHex: "#1E88A8",
      colorInt: 2001064,
      lightHex: "#E1F2F7",
      darkHex: "#0F4F64",
      fact: "Sharks, dolphins, and ichthyosaurs converged on identical low-drag torpedo bodies."
    },
    camera_eye: {
      id: "camera_eye",
      name: "Camera-Type Eye",
      shortName: "Camera Eye",
      pressureName: "High-Acuity Vision",
      pressureShort: "High-Acuity Vision",
      kitName: "Camera-Eye Kit",
      kitShort: "Camera-Eye Kit",
      kitTraits: "Single lens \xB7 Adjustable iris \xB7 Retina",
      colorHex: "#D99B26",
      colorInt: 14261030,
      lightHex: "#FCF3DC",
      darkHex: "#7D540B",
      fact: "Squids and vertebrates evolved camera eyes separately\u2014and squids have no blind spot!"
    },
    echolocation: {
      id: "echolocation",
      name: "Nocturnal Echolocation",
      shortName: "Echolocation",
      pressureName: "Dark-Space Navigation",
      pressureShort: "Dark-Space Sonar",
      kitName: "Sonar Trait Kit",
      kitShort: "Sonar Kit",
      kitTraits: "Pulse emitter \xB7 Acoustic dish \xB7 Echo map",
      colorHex: "#7C52B8",
      colorInt: 8147640,
      lightHex: "#EFE7FA",
      darkHex: "#482875",
      fact: "Bats and toothed whales even share convergent mutations in the Prestin hearing gene."
    },
    flight: {
      id: "flight",
      name: "Powered Flight Wings",
      shortName: "Flight Wings",
      pressureName: "Sustained Aerial Lift",
      pressureShort: "Aerial Lift",
      kitName: "Flight-Wing Kit",
      kitShort: "Flight-Wing Kit",
      kitTraits: "Airfoil wing \xB7 Light frame \xB7 Keeled anchor",
      colorHex: "#2E9E6B",
      colorInt: 3055211,
      lightHex: "#E2F5EC",
      darkHex: "#175E3D",
      fact: "Birds, bats, and pterosaurs each re-engineered forelimbs into powered airfoil wings."
    }
  };
  var LINEAGES = [
    // Carcinization (4)
    {
      id: "true_crab",
      name: "True Crab",
      clade: "Brachyura",
      nicheClue: "Armored tidal reef sidestepper",
      solutionId: "carcinization",
      wave: 1
    },
    {
      id: "king_crab",
      name: "King Crab",
      clade: "Anomura",
      nicheClue: "Hermit ancestor turned seafloor tank",
      solutionId: "carcinization",
      wave: 1
    },
    {
      id: "porcelain_crab",
      name: "Porcelain Crab",
      clade: "Galatheoidea",
      nicheClue: "Flat boulder-crevice filter scuttler",
      solutionId: "carcinization",
      wave: 1
    },
    {
      id: "squat_lobster",
      name: "Squat Lobster",
      clade: "Chirostyloidea",
      nicheClue: "Tucked-tail benthic rock defender",
      solutionId: "carcinization",
      wave: 2
    },
    // Hydrodynamic Torpedo (3)
    {
      id: "shark",
      name: "Mako Shark",
      clade: "Chondrichthyes",
      nicheClue: "High-speed pelagic sprint hunter",
      solutionId: "torpedo",
      wave: 2
    },
    {
      id: "dolphin",
      name: "Dolphin",
      clade: "Cetacea",
      nicheClue: "Land mammal turned open-ocean cruiser",
      solutionId: "torpedo",
      wave: 2
    },
    {
      id: "ichthyosaur",
      name: "Ichthyosaur",
      clade: "Marine Reptile",
      nicheClue: "Mesozoic open-sea pursuit swimmer",
      solutionId: "torpedo",
      wave: 2
    },
    // Camera-Type Eye (3)
    {
      id: "squid",
      name: "Reef Squid",
      clade: "Cephalopoda",
      nicheClue: "Sharp twilight visual ambush predator",
      solutionId: "camera_eye",
      wave: 3
    },
    {
      id: "vertebrate",
      name: "Vertebrate",
      clade: "Chordata",
      nicheClue: "High-resolution focused depth sight",
      solutionId: "camera_eye",
      wave: 3
    },
    {
      id: "box_jelly",
      name: "Box Jellyfish",
      clade: "Cubozoa",
      nicheClue: "Visual steering through mangrove roots",
      solutionId: "camera_eye",
      wave: 3
    },
    // Nocturnal Echolocation (3)
    {
      id: "microbat",
      name: "Microbat",
      clade: "Chiroptera",
      nicheClue: "Pitch-black aerial insect ping-tracking",
      solutionId: "echolocation",
      wave: 4
    },
    {
      id: "toothed_whale",
      name: "Toothed Whale",
      clade: "Odontoceti",
      nicheClue: "Dark abyss acoustic prey mapping",
      solutionId: "echolocation",
      wave: 4
    },
    {
      id: "oilbird",
      name: "Oilbird",
      clade: "Steatornithidae",
      nicheClue: "Nocturnal click-navigation in caves",
      solutionId: "echolocation",
      wave: 4
    },
    // Powered Flight Wings (3)
    {
      id: "swift_bird",
      name: "Swift Bird",
      clade: "Aves",
      nicheClue: "Feathered thermal soaring & lift",
      solutionId: "flight",
      wave: 5
    },
    {
      id: "flying_fox",
      name: "Fruit Bat",
      clade: "Mammalia",
      nicheClue: "Membrane-winged nocturnal sky glider",
      solutionId: "flight",
      wave: 5
    },
    {
      id: "pterosaur",
      name: "Pterosaur",
      clade: "Pterosauria",
      nicheClue: "Lightweight Mesozoic airborne giant",
      solutionId: "flight",
      wave: 5
    }
  ];
  var LINEAGE_BY_ID = Object.fromEntries(
    LINEAGES.map((l) => [l.id, l])
  );
  var WAVES = [
    {
      wave: 1,
      title: "Carcinization Lab",
      subtitle: "Drag the matching Selection Pressure & Trait Kit into the gate",
      gates: 1,
      beltSpeed: 0.042,
      unlockedSolutions: ["carcinization", "torpedo"],
      lineageIds: ["true_crab", "king_crab", "porcelain_crab"],
      fact: SOLUTIONS.carcinization.fact
    },
    {
      wave: 2,
      title: "Deep Currents",
      subtitle: "Sort seafloor scuttlers vs. fast open-ocean torpedoes",
      gates: 1,
      beltSpeed: 0.048,
      unlockedSolutions: ["carcinization", "torpedo"],
      lineageIds: ["shark", "squat_lobster", "dolphin", "ichthyosaur"],
      fact: SOLUTIONS.torpedo.fact
    },
    {
      wave: 3,
      title: "Optics & Depth",
      subtitle: "Camera-type eyes emerge across distant animal phyla",
      gates: 1,
      beltSpeed: 0.052,
      unlockedSolutions: ["carcinization", "torpedo", "camera_eye"],
      lineageIds: ["squid", "vertebrate", "box_jelly"],
      fact: SOLUTIONS.camera_eye.fact
    },
    {
      wave: 4,
      title: "Twin-Gate Sonar",
      subtitle: "Two conveyor gates active! Map nocturnal echolocators",
      gates: 2,
      beltSpeed: 0.046,
      unlockedSolutions: ["carcinization", "torpedo", "camera_eye", "echolocation"],
      lineageIds: ["microbat", "toothed_whale", "oilbird"],
      fact: SOLUTIONS.echolocation.fact
    },
    {
      wave: 5,
      title: "Masters of Flight",
      subtitle: "All 5 convergent body plans unlocked on dual tracks!",
      gates: 2,
      beltSpeed: 0.052,
      unlockedSolutions: ["carcinization", "torpedo", "camera_eye", "echolocation", "flight"],
      lineageIds: ["swift_bird", "flying_fox", "pterosaur"],
      fact: SOLUTIONS.flight.fact
    }
  ];

  // src/game/vectorArt.ts
  function makeCanvasTex(scene, key, size, draw) {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, size, size);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    draw(ctx, size);
    ctx.restore();
    tex.refresh();
  }
  function drawPolygon(ctx, cx, cy, r, sides, rot = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rot + i * Math.PI * 2 / sides;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function drawCrabSilhouette(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.56, cy - r * 0.08);
    ctx.lineTo(cx - r * 0.34, cy - r * 0.42);
    ctx.lineTo(cx + r * 0.34, cy - r * 0.42);
    ctx.lineTo(cx + r * 0.56, cy - r * 0.08);
    ctx.lineTo(cx + r * 0.4, cy + r * 0.32);
    ctx.lineTo(cx - r * 0.4, cy + r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = r * 0.1;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.18, cy - r * 0.38);
      ctx.lineTo(cx + dir * r * 0.24, cy - r * 0.54);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + dir * r * 0.25, cy - r * 0.56, r * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineWidth = r * 0.12;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.46, cy - r * 0.2);
      ctx.lineTo(cx + dir * r * 0.72, cy - r * 0.44);
      ctx.lineTo(cx + dir * r * 0.56, cy - r * 0.68);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + dir * r * 0.54, cy - r * 0.68, r * 0.19, dir === -1 ? 0.5 : Math.PI - 0.5, dir === -1 ? Math.PI * 1.65 : Math.PI * 2.5, dir === 1);
      ctx.fill();
    }
    ctx.lineWidth = r * 0.095;
    const legYs = [-0.02, 0.14, 0.28];
    const legSpans = [0.84, 0.88, 0.74];
    for (let i = 0; i < 3; i++) {
      for (const dir of [-1, 1]) {
        const y0 = cy + r * legYs[i];
        ctx.beginPath();
        ctx.moveTo(cx + dir * r * 0.42, y0);
        ctx.lineTo(cx + dir * r * (legSpans[i] - 0.12), y0 + r * 0.05);
        ctx.lineTo(cx + dir * r * legSpans[i], y0 + r * 0.28);
        ctx.stroke();
      }
    }
  }
  function drawTorpedoSilhouette(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.82, cy);
    ctx.quadraticCurveTo(cx + r * 0.42, cy - r * 0.36, cx - r * 0.18, cy - r * 0.26);
    ctx.lineTo(cx - r * 0.62, cy - r * 0.08);
    ctx.lineTo(cx - r * 0.86, cy - r * 0.46);
    ctx.quadraticCurveTo(cx - r * 0.72, cy, cx - r * 0.86, cy + r * 0.46);
    ctx.lineTo(cx - r * 0.62, cy + r * 0.08);
    ctx.lineTo(cx - r * 0.18, cy + r * 0.26);
    ctx.quadraticCurveTo(cx + r * 0.42, cy + r * 0.36, cx + r * 0.82, cy);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.16, cy - r * 0.24);
    ctx.lineTo(cx - r * 0.12, cy - r * 0.66);
    ctx.lineTo(cx - r * 0.24, cy - r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.24, cy + r * 0.2);
    ctx.lineTo(cx - r * 0.08, cy + r * 0.56);
    ctx.lineTo(cx - r * 0.16, cy + r * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  function drawCameraEyeSilhouette(ctx, cx, cy, r, color, bg) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.84, cy);
    ctx.quadraticCurveTo(cx, cy - r * 0.74, cx + r * 0.84, cy);
    ctx.quadraticCurveTo(cx, cy + r * 0.74, cx - r * 0.84, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx + r * 0.11, cy - r * 0.11, r * 0.095, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawEcholocationSilhouette(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.68, cy - r * 0.52);
    ctx.lineTo(cx - r * 0.44, cy - r * 0.2);
    ctx.lineTo(cx - r * 0.26, cy - r * 0.2);
    ctx.lineTo(cx - r * 0.1, cy - r * 0.52);
    ctx.lineTo(cx - r * 0.14, cy + r * 0.1);
    ctx.quadraticCurveTo(cx - r * 0.36, cy + r * 0.42, cx - r * 0.62, cy + r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = r * 0.11;
    const radii = [0.28, 0.52, 0.76];
    for (const rad of radii) {
      ctx.beginPath();
      ctx.arc(cx - r * 0.06, cy, r * rad, -0.68, 0.68);
      ctx.stroke();
    }
  }
  function drawFlightSilhouette(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.46);
    ctx.lineTo(cx + r * 0.14, cy - r * 0.18);
    ctx.lineTo(cx + r * 0.86, cy - r * 0.44);
    ctx.lineTo(cx + r * 0.64, cy + r * 0.16);
    ctx.lineTo(cx + r * 0.16, cy + r * 0.1);
    ctx.lineTo(cx + r * 0.22, cy + r * 0.58);
    ctx.lineTo(cx, cy + r * 0.42);
    ctx.lineTo(cx - r * 0.22, cy + r * 0.58);
    ctx.lineTo(cx - r * 0.16, cy + r * 0.1);
    ctx.lineTo(cx - r * 0.64, cy + r * 0.16);
    ctx.lineTo(cx - r * 0.86, cy - r * 0.44);
    ctx.lineTo(cx - r * 0.14, cy - r * 0.18);
    ctx.closePath();
    ctx.fill();
  }
  function drawPressureGlyph(ctx, id, cx, cy, r, color) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = r * 0.11;
    if (id === "carcinization") {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.72, cy + r * 0.42);
      ctx.lineTo(cx - r * 0.42, cy + r * 0.18);
      ctx.lineTo(cx - r * 0.1, cy + r * 0.36);
      ctx.lineTo(cx + r * 0.26, cy + r * 0.14);
      ctx.lineTo(cx + r * 0.72, cy + r * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.58, cy - r * 0.18);
      ctx.lineTo(cx + r * 0.58, cy - r * 0.18);
      ctx.moveTo(cx - r * 0.38, cy - r * 0.38);
      ctx.lineTo(cx - r * 0.58, cy - r * 0.18);
      ctx.lineTo(cx - r * 0.38, cy + r * 0.02);
      ctx.moveTo(cx + r * 0.38, cy - r * 0.38);
      ctx.lineTo(cx + r * 0.58, cy - r * 0.18);
      ctx.lineTo(cx + r * 0.38, cy + r * 0.02);
      ctx.stroke();
    } else if (id === "torpedo") {
      for (const dy of [-0.34, 0, 0.34]) {
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.7, cy + r * dy);
        ctx.bezierCurveTo(
          cx - r * 0.2,
          cy + r * (dy - 0.16),
          cx + r * 0.2,
          cy + r * (dy + 0.16),
          cx + r * 0.65,
          cy + r * dy
        );
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.42, cy - r * 0.22);
      ctx.lineTo(cx + r * 0.72, cy);
      ctx.lineTo(cx + r * 0.42, cy + r * 0.22);
      ctx.stroke();
    } else if (id === "camera_eye") {
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.18, r * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (const dy of [-0.38, 0, 0.38]) {
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.74, cy + r * dy);
        ctx.lineTo(cx, cy + r * dy * 0.85);
        ctx.lineTo(cx + r * 0.72, cy);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx + r * 0.72, cy, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === "echolocation") {
      ctx.beginPath();
      ctx.arc(cx - r * 0.32, cy - r * 0.08, r * 0.34, 0.4, Math.PI * 1.75);
      ctx.quadraticCurveTo(cx - r * 0.34, cy - r * 0.08, cx - r * 0.02, cy + r * 0.05);
      ctx.fill();
      for (const rad of [0.24, 0.48, 0.72]) {
        ctx.beginPath();
        ctx.arc(cx + r * 0.02, cy + r * 0.04, r * rad, -0.75, 0.75);
        ctx.stroke();
      }
    } else {
      for (const dx of [-0.36, 0, 0.36]) {
        ctx.beginPath();
        ctx.moveTo(cx + r * dx, cy + r * 0.56);
        ctx.quadraticCurveTo(cx + r * (dx - 0.18), cy, cx + r * dx, cy - r * 0.54);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.28, cy - r * 0.28);
      ctx.lineTo(cx, cy - r * 0.62);
      ctx.lineTo(cx + r * 0.28, cy - r * 0.28);
      ctx.stroke();
    }
  }
  function generateVectorTextures(scene) {
    const S = 128;
    for (const id of SOLUTION_ORDER) {
      const sol = SOLUTIONS[id];
      makeCanvasTex(scene, `badge_${id}`, S, (ctx, s) => {
        const cx = s / 2;
        const cy = s / 2;
        const r = s * 0.44;
        ctx.fillStyle = sol.lightHex;
        ctx.strokeStyle = sol.colorHex;
        ctx.lineWidth = 6;
        if (id === "carcinization") {
          drawPolygon(ctx, cx, cy, r, 6, 0);
        } else if (id === "torpedo") {
          drawPolygon(ctx, cx, cy, r, 4, 0);
        } else if (id === "camera_eye") {
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
        } else if (id === "echolocation") {
          drawPolygon(ctx, cx, cy, r, 8, Math.PI / 8);
        } else {
          drawPolygon(ctx, cx, cy, r, 5, -Math.PI / 2);
        }
        ctx.fill();
        ctx.stroke();
        const ir = s * 0.29;
        if (id === "carcinization") drawCrabSilhouette(ctx, cx, cy + 3, ir, sol.darkHex);
        else if (id === "torpedo") drawTorpedoSilhouette(ctx, cx, cy, ir, sol.darkHex);
        else if (id === "camera_eye") drawCameraEyeSilhouette(ctx, cx, cy, ir, sol.darkHex, sol.lightHex);
        else if (id === "echolocation") drawEcholocationSilhouette(ctx, cx, cy, ir, sol.darkHex);
        else drawFlightSilhouette(ctx, cx, cy + 2, ir, sol.darkHex);
      });
      makeCanvasTex(scene, `pressure_${id}`, S, (ctx, s) => {
        const cx = s / 2;
        const cy = s / 2;
        const r = s * 0.43;
        ctx.fillStyle = "#FFFDF7";
        ctx.strokeStyle = sol.colorHex;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = sol.colorHex;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawPressureGlyph(ctx, id, cx, cy, s * 0.28, sol.darkHex);
      });
    }
    makeCanvasTex(scene, "icon_fossil", S, (ctx, s) => {
      const cx = s / 2;
      const cy = s / 2;
      ctx.fillStyle = "#E5DAC6";
      ctx.strokeStyle = "#6D5D4B";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 5.2; a += 0.12) {
        const rad = 3 + a * 2.2;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    makeCanvasTex(scene, "icon_ancestor", 64, (ctx, s) => {
      const cx = s / 2;
      const cy = s / 2;
      ctx.fillStyle = "#2C3A47";
      ctx.strokeStyle = "#C99A45";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#F5EFE2";
      ctx.fillStyle = "#F5EFE2";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 12);
      ctx.lineTo(cx, cy - 2);
      ctx.lineTo(cx - 10, cy - 11);
      ctx.moveTo(cx, cy - 2);
      ctx.lineTo(cx + 10, cy - 11);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 10, cy - 11, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 10, cy - 11, 3.5, 0, Math.PI * 2);
      ctx.arc(cx, cy + 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    makeCanvasTex(scene, "particle_dot", 32, (ctx, s) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(s / 2, s / 2, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // src/game/TreePanel.ts
  var TreePanel = class {
    scene;
    container;
    bgGfx;
    branchGfx;
    titleText;
    countText;
    rootLabel;
    clusterLabels = /* @__PURE__ */ new Map();
    nodes = /* @__PURE__ */ new Map();
    settled = /* @__PURE__ */ new Set();
    rect = { x: 0, y: 0, w: 300, h: 500 };
    constructor(scene) {
      this.scene = scene;
      this.container = scene.add.container(0, 0).setDepth(20);
      this.bgGfx = scene.add.graphics();
      this.branchGfx = scene.add.graphics();
      this.container.add([this.bgGfx, this.branchGfx]);
      this.titleText = scene.add.text(0, 0, "TREE OF LIFE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#F5EFE2",
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      this.countText = scene.add.text(0, 0, "0 / 16", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#E8C56E",
        fontStyle: "bold"
      }).setOrigin(1, 0.5);
      this.rootLabel = scene.add.text(0, 0, "ROOT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "10px",
        color: "#9FB3C8"
      }).setOrigin(0.5, 0.5);
      this.container.add([this.titleText, this.countText, this.rootLabel]);
      for (const solId of SOLUTION_ORDER) {
        const sol = SOLUTIONS[solId];
        const lbl = scene.add.text(0, 0, sol.shortName.toUpperCase(), {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "10px",
          color: sol.colorHex,
          fontStyle: "bold"
        }).setOrigin(0, 0.5);
        this.clusterLabels.set(solId, lbl);
        this.container.add(lbl);
      }
      for (const lin of LINEAGES) {
        const sol = SOLUTIONS[lin.solutionId];
        const ring = scene.add.arc(0, 0, 10, 0, 360, false, 2372676, 1).setStrokeStyle(2, 4940408, 0.9);
        const badge = scene.add.image(0, 0, `badge_${lin.solutionId}`).setDisplaySize(22, 22).setVisible(false);
        const label = scene.add.text(0, 0, lin.name, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#7B90A6"
        }).setOrigin(0, 0.5);
        this.container.add([ring, badge, label]);
        this.nodes.set(lin.id, {
          lineageId: lin.id,
          solutionId: lin.solutionId,
          x: 0,
          y: 0,
          badge,
          label,
          ring
        });
      }
    }
    setSettled(settledIds) {
      this.settled = new Set(settledIds);
      this.countText.setText(`${this.settled.size} / ${LINEAGES.length}`);
      for (const [id, node] of this.nodes) {
        const isDone = this.settled.has(id);
        const sol = SOLUTIONS[node.solutionId];
        node.badge.setVisible(isDone);
        node.ring.setVisible(!isDone);
        node.label.setColor(isDone ? "#F5EFE2" : "#71879E");
        if (isDone) {
          node.ring.setStrokeStyle(2, sol.colorInt, 1);
        }
      }
      this.redrawBranches();
    }
    markSettledAnimated(lineageId) {
      this.settled.add(lineageId);
      this.countText.setText(`${this.settled.size} / ${LINEAGES.length}`);
      const node = this.nodes.get(lineageId);
      if (node) {
        node.ring.setVisible(false);
        node.badge.setVisible(true);
        node.label.setColor("#F5EFE2");
        const targetScale = node.badge.scaleX;
        node.badge.setScale(targetScale * 1.9);
        this.scene.tweens.add({
          targets: node.badge,
          scaleX: targetScale,
          scaleY: targetScale,
          duration: 380,
          ease: "Back.easeOut"
        });
      }
      this.redrawBranches();
    }
    getNodeWorldPos(lineageId) {
      const node = this.nodes.get(lineageId);
      if (!node) return { x: this.rect.x + this.rect.w * 0.5, y: this.rect.y + this.rect.h * 0.5 };
      return { x: node.x, y: node.y };
    }
    layout(x, y, w, h) {
      this.rect = { x, y, w, h };
      const compact = h < 420 || w < 240;
      this.bgGfx.clear();
      this.bgGfx.fillStyle(1779250, 1);
      this.bgGfx.fillRoundedRect(x, y, w, h, 14);
      this.bgGfx.lineStyle(2, 13212229, 0.75);
      this.bgGfx.strokeRoundedRect(x, y, w, h, 14);
      this.bgGfx.lineStyle(1, 2899794, 0.45);
      const step = compact ? 22 : 28;
      for (let gx = x + step; gx < x + w - 4; gx += step) {
        this.bgGfx.lineBetween(gx, y + 34, gx, y + h - 8);
      }
      for (let gy = y + 36; gy < y + h - 4; gy += step) {
        this.bgGfx.lineBetween(x + 8, gy, x + w - 8, gy);
      }
      const headerH = compact ? 28 : 36;
      this.bgGfx.lineStyle(1, 3887720, 0.85);
      this.bgGfx.lineBetween(x + 12, y + headerH, x + w - 12, y + headerH);
      this.titleText.setFontSize(compact ? "13px" : "15px").setPosition(x + 14, y + headerH * 0.52);
      this.countText.setFontSize(compact ? "12px" : "14px").setPosition(x + w - 14, y + headerH * 0.52);
      const topPad = y + headerH + (compact ? 6 : 10);
      const botPad = y + h - (compact ? 8 : 12);
      const usableH = Math.max(120, botPad - topPad);
      const rootX = x + Math.max(16, w * 0.08);
      const midX = x + w * 0.2;
      const leafX = x + w * 0.34;
      this.rootLabel.setFontSize(compact ? "8px" : "9px").setPosition(rootX, topPad + usableH * 0.5 + (compact ? 12 : 16));
      const headerUnit = compact ? 0.55 : 0.72;
      const gapUnit = compact ? 0.15 : 0.25;
      const totalUnits = LINEAGES.length + SOLUTION_ORDER.length * (headerUnit + gapUnit);
      const unitH = usableH / totalUnits;
      const badgeSize = compact ? Math.max(14, Math.min(18, unitH * 0.88)) : Math.max(18, Math.min(24, unitH * 0.88));
      const fontSize = compact ? "10px" : "12px";
      let cursorY = topPad + unitH * 0.35;
      for (const solId of SOLUTION_ORDER) {
        const group = LINEAGES.filter((l) => l.solutionId === solId);
        const clbl = this.clusterLabels.get(solId);
        if (clbl) {
          clbl.setVisible(true).setFontSize(compact ? "8px" : "10px").setPosition(midX, cursorY);
        }
        cursorY += unitH * headerUnit;
        for (const lin of group) {
          const node = this.nodes.get(lin.id);
          if (node) {
            node.x = leafX;
            node.y = cursorY;
            node.ring.setPosition(leafX, cursorY).setRadius(badgeSize * 0.38);
            node.badge.setPosition(leafX, cursorY).setDisplaySize(badgeSize, badgeSize);
            node.label.setFontSize(fontSize).setPosition(leafX + badgeSize * 0.6 + 5, cursorY);
          }
          cursorY += unitH;
        }
        cursorY += unitH * gapUnit;
      }
      this.redrawBranches();
    }
    redrawBranches() {
      const { x, w } = this.rect;
      this.branchGfx.clear();
      const rootX = x + Math.max(16, w * 0.08);
      const midX = x + w * 0.2;
      const clusterCenters = [];
      for (const solId of SOLUTION_ORDER) {
        const group = LINEAGES.filter((l) => l.solutionId === solId);
        const sol = SOLUTIONS[solId];
        const ys = group.map((g) => this.nodes.get(g.id)?.y ?? 0);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);
        const midY = (minY + maxY) * 0.5;
        const anySettled = group.some((g) => this.settled.has(g.id));
        clusterCenters.push({ solId, y: midY, anySettled });
        this.branchGfx.lineStyle(anySettled ? 2.5 : 1.5, anySettled ? sol.colorInt : 3887720, anySettled ? 0.9 : 0.65);
        this.branchGfx.lineBetween(midX, minY, midX, maxY);
        for (const lin of group) {
          const node = this.nodes.get(lin.id);
          if (!node) continue;
          const isDone = this.settled.has(lin.id);
          this.branchGfx.lineStyle(isDone ? 2.5 : 1.5, isDone ? sol.colorInt : 3887720, isDone ? 1 : 0.6);
          this.branchGfx.lineBetween(midX, node.y, node.x - 10, node.y);
        }
      }
      if (clusterCenters.length > 0) {
        const topY = clusterCenters[0].y;
        const botY = clusterCenters[clusterCenters.length - 1].y;
        const rootY = (topY + botY) * 0.5;
        this.branchGfx.lineStyle(2.5, 13212229, 0.8);
        this.branchGfx.lineBetween(rootX, topY, rootX, botY);
        this.branchGfx.fillStyle(15254894, 1);
        this.branchGfx.fillCircle(rootX, rootY, 5);
        for (const c of clusterCenters) {
          const sol = SOLUTIONS[c.solId];
          this.branchGfx.lineStyle(c.anySettled ? 2.5 : 1.5, c.anySettled ? sol.colorInt : 4940408, c.anySettled ? 0.95 : 0.7);
          this.branchGfx.lineBetween(rootX, c.y, midX, c.y);
          this.branchGfx.fillStyle(c.anySettled ? sol.colorInt : 4940408, 1);
          this.branchGfx.fillCircle(midX, c.y, 3.5);
        }
      }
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

  // src/game/audio.ts
  var LabAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "ebc_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_lab.mp3",
        pickup: "assets/audio/sfx_pickup.wav",
        snap: "assets/audio/sfx_snap.wav",
        converge: "assets/audio/sfx_converge.wav",
        extinct: "assets/audio/sfx_extinct.wav",
        wave: "assets/audio/sfx_wave.wav",
        tick: "assets/audio/sfx_tick.wav",
        ui: "assets/audio/sfx_ui.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(name, opts) {
      this.mgr.unlock();
      this.mgr.playSfx(name, {
        volume: opts?.volume ?? 0.72,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      this.mgr.unlock();
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };
  var labAudio = new LabAudio();

  // src/game/GameScene.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestAccuracy: 0,
    completedRuns: 0
  };
  var GameScene = class extends import_phaser.default.Scene {
    screen = "title";
    score = 0;
    highScore = 0;
    bestAccuracy = 0;
    completedRuns = 0;
    waveIndex = 0;
    extinctions = 0;
    streak = 0;
    paused = false;
    settledIds = /* @__PURE__ */ new Set();
    waveQueue = [];
    beltOffset = 0;
    tickAccum = 0;
    demoOffset = 0;
    lanes = [];
    trayCards = [];
    selectedCard = null;
    dragState = null;
    // Layout bounds
    playArea = { x: 16, y: 64, w: 840, h: 640 };
    conveyorArea = { x: 16, y: 64, w: 840, h: 360 };
    trayArea = { x: 16, y: 440, w: 840, h: 250 };
    treeArea = { x: 876, y: 64, w: 388, h: 640 };
    // Layers
    bgGfx;
    conveyorGfx;
    trayGfx;
    hudGfx;
    treePanel;
    // HUD text
    waveBadgeText;
    settledText;
    scoreText;
    streakText;
    instructionText;
    trayLeftHeader;
    trayRightHeader;
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    // Overlays
    titleContainer;
    modalContainer;
    demoSprites = [];
    resizeHandler;
    constructor() {
      super("GameScene");
    }
    create() {
      this.screen = "title";
      this.score = 0;
      this.waveIndex = 0;
      this.extinctions = 0;
      this.streak = 0;
      this.paused = false;
      this.settledIds.clear();
      this.waveQueue = [];
      this.lanes = [];
      this.trayCards = [];
      this.selectedCard = null;
      this.dragState = null;
      generateVectorTextures(this);
      void labAudio.init();
      void this.hydrateSave();
      this.bgGfx = this.add.graphics().setDepth(0);
      this.conveyorGfx = this.add.graphics().setDepth(5);
      this.trayGfx = this.add.graphics().setDepth(10);
      this.hudGfx = this.add.graphics().setDepth(30);
      this.treePanel = new TreePanel(this);
      this.waveBadgeText = this.add.text(0, 0, "WAVE 1/5 \xB7 CARCINIZATION LAB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#F5EFE2",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setDepth(35);
      this.settledText = this.add.text(0, 0, "SETTLED 0/16", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#1F2A36",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(35);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#1F2A36",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(35);
      this.streakText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#E05A47",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(35);
      this.instructionText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#3B4B59"
      }).setOrigin(0.5, 0.5).setDepth(15);
      this.trayLeftHeader = this.add.text(0, 0, "1. SELECTION PRESSURES", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#2C3A47",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setDepth(15);
      this.trayRightHeader = this.add.text(0, 0, "2. CONVERGENT TRAIT KITS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#2C3A47",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setDepth(15);
      this.muteBtnBg = this.add.graphics().setDepth(34);
      this.muteBtnText = this.add.text(0, 0, "SOUND ON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#F5EFE2",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(36);
      this.muteBtnZone = this.add.zone(0, 0, 96, 36).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(37);
      this.muteBtnZone.on("pointerdown", () => {
        const muted = labAudio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SOUND ON");
        if (!muted) labAudio.play("ui");
      });
      this.demoSprites = SOLUTION_ORDER.map(
        (id) => this.add.image(-100, -100, `badge_${id}`).setDisplaySize(54, 54).setDepth(8).setVisible(true)
      );
      this.titleContainer = this.add.container(0, 0).setDepth(60);
      this.modalContainer = this.add.container(0, 0).setDepth(70).setVisible(false);
      this.setupGlobalPointerHandlers();
      this.setupKeyboard();
      this.registerWindowHandle();
      this.resizeHandler = () => this.layoutAll();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
      });
      this.layoutAll();
      this.buildTitleOverlay();
    }
    async hydrateSave() {
      const raw = await loadState("ebc_save_v1", DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        this.highScore = Number.isFinite(raw.highScore) ? raw.highScore : 0;
        this.bestAccuracy = Number.isFinite(raw.bestAccuracy) ? raw.bestAccuracy : 0;
        this.completedRuns = Number.isFinite(raw.completedRuns) ? raw.completedRuns : 0;
      }
    }
    persistSave() {
      const accuracy = this.settledIds.size + this.extinctions > 0 ? Math.round(this.settledIds.size / (this.settledIds.size + this.extinctions) * 100) : 100;
      this.highScore = Math.max(this.highScore, this.score);
      this.bestAccuracy = Math.max(this.bestAccuracy, accuracy);
      void saveState("ebc_save_v1", {
        schemaVersion: 1,
        highScore: this.highScore,
        bestAccuracy: this.bestAccuracy,
        completedRuns: this.completedRuns
      });
    }
    setupKeyboard() {
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.screen === "title") this.startNewRun();
        else if (this.screen === "wave_clear") this.advanceToNextWave();
        else if (this.screen === "victory") this.startNewRun();
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "title") this.startNewRun();
        else if (this.screen === "wave_clear") this.advanceToNextWave();
        else if (this.screen === "victory") this.startNewRun();
      });
      this.input.keyboard?.on("keydown-M", () => {
        const muted = labAudio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SOUND ON");
      });
    }
    setupGlobalPointerHandlers() {
      this.input.on("pointermove", (p) => {
        if (!this.dragState) return;
        this.dragState.x = p.x;
        this.dragState.y = p.y;
        this.dragState.ghost.setPosition(p.x, p.y);
      });
      this.input.on("pointerup", (p) => {
        if (!this.dragState) return;
        const { kind, solutionId, ghost } = this.dragState;
        this.dragState = null;
        ghost.destroy();
        const hitLane = this.findGateAtPoint(p.x, p.y, kind);
        if (hitLane !== null) {
          this.selectedCard = null;
          this.applyTokenToGate(hitLane, kind, solutionId);
        } else {
          const tappedCard = this.trayCards.find(
            (c) => c.kind === kind && c.solutionId === solutionId && c.rect.contains(p.x, p.y)
          );
          if (tappedCard) {
            this.selectedCard = { kind, solutionId };
          }
        }
        this.redrawTrayCards();
      });
      this.input.on("pointerdown", (p) => {
        labAudio.unlockAndStartBgm();
        if (this.screen !== "playing" || !this.selectedCard) return;
        if (this.trayCards.some((c) => c.rect.contains(p.x, p.y))) return;
        const hitLane = this.findGateAtPoint(p.x, p.y, this.selectedCard.kind);
        if (hitLane !== null) {
          const { kind, solutionId } = this.selectedCard;
          this.selectedCard = null;
          this.applyTokenToGate(hitLane, kind, solutionId);
          this.redrawTrayCards();
        }
      });
    }
    findGateAtPoint(px, py, kind) {
      for (const lane of this.lanes) {
        const pad = 34;
        const slotRect = kind === "pressure" ? lane.pressureSlotRect : lane.kitSlotRect;
        const expandedSlot = new import_phaser.default.Geom.Rectangle(
          slotRect.x - pad,
          slotRect.y - pad,
          slotRect.width + pad * 2,
          slotRect.height + pad * 2
        );
        if (expandedSlot.contains(px, py)) return lane.index;
        const laneGateZone = new import_phaser.default.Geom.Rectangle(
          lane.x + lane.w * 0.12,
          lane.y - 16,
          lane.w * 0.78,
          lane.h + 32
        );
        if (laneGateZone.contains(px, py)) return lane.index;
      }
      return null;
    }
    startNewRun() {
      labAudio.unlockAndStartBgm();
      labAudio.play("ui");
      this.screen = "playing";
      this.score = 0;
      this.waveIndex = 0;
      this.extinctions = 0;
      this.streak = 0;
      this.settledIds.clear();
      this.selectedCard = null;
      this.titleContainer.setVisible(false);
      this.modalContainer.setVisible(false);
      this.demoSprites.forEach((s) => s.setVisible(false));
      this.treePanel.setSettled(this.settledIds);
      this.startWave(0);
    }
    startWave(index) {
      this.waveIndex = index;
      const wave = WAVES[index];
      this.screen = "playing";
      this.modalContainer.setVisible(false);
      this.selectedCard = null;
      this.waveQueue = wave.lineageIds.map((id) => LINEAGE_BY_ID[id]).filter(Boolean);
      this.rebuildLanes(wave.gates);
      this.rebuildTrayCards(wave.unlockedSolutions);
      for (let i = 0; i < this.lanes.length; i++) {
        const next = this.waveQueue.shift();
        if (next) {
          this.spawnPodOnLane(this.lanes[i], next, i === 0 ? 0.08 : 0.01);
        }
      }
      this.updateHudText();
      this.layoutAll();
    }
    advanceToNextWave() {
      labAudio.play("ui");
      if (this.waveIndex + 1 < WAVES.length) {
        this.startWave(this.waveIndex + 1);
      } else {
        this.showVictoryOverlay();
      }
    }
    clearLanes() {
      for (const lane of this.lanes) {
        lane.podContainer.destroy();
        lane.gatePressureIcon.destroy();
        lane.gateKitIcon.destroy();
        lane.gatePressureLbl.destroy();
        lane.gateKitLbl.destroy();
        lane.gateLabel.destroy();
      }
      this.lanes = [];
    }
    rebuildLanes(count) {
      this.clearLanes();
      for (let i = 0; i < count; i++) {
        const podContainer = this.add.container(0, 0).setDepth(14).setVisible(false);
        const podBg = this.add.graphics();
        const podIcon = this.add.image(0, 0, "icon_ancestor").setDisplaySize(32, 32);
        const podName = this.add.text(0, 0, "", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          color: "#1F2A36",
          fontStyle: "bold"
        }).setOrigin(0, 0.5);
        const podClade = this.add.text(0, 0, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "11px",
          color: "#6C7D8E"
        }).setOrigin(0, 0.5);
        const podClue = this.add.text(0, 0, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#2C3A47"
        }).setOrigin(0, 0.5);
        podContainer.add([podBg, podIcon, podName, podClade, podClue]);
        const gatePressureIcon = this.add.image(0, 0, "pressure_carcinization").setDepth(16).setVisible(false);
        const gateKitIcon = this.add.image(0, 0, "badge_carcinization").setDepth(16).setVisible(false);
        const gatePressureLbl = this.add.text(0, 0, "PRESSURE", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "10px",
          color: "#C99A45",
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5).setDepth(16);
        const gateKitLbl = this.add.text(0, 0, "TRAIT KIT", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "10px",
          color: "#5B9AA9",
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5).setDepth(16);
        const gateLabel = this.add.text(0, 0, count === 1 ? "SORTER GATE" : `GATE ${i + 1}`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          color: "#F5EFE2",
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5).setDepth(16);
        this.lanes.push({
          index: i,
          x: 0,
          y: 0,
          w: 600,
          h: 120,
          gateX: 360,
          gateY: 120,
          pressureSlotRect: new import_phaser.default.Geom.Rectangle(0, 0, 56, 56),
          kitSlotRect: new import_phaser.default.Geom.Rectangle(0, 0, 56, 56),
          pod: null,
          slots: { pressure: null, kit: null },
          flashTimer: 0,
          flashColor: 14703175,
          respawnDelay: 0,
          pendingRespawn: null,
          podContainer,
          podBg,
          podIcon,
          podName,
          podClade,
          podClue,
          gatePressureIcon,
          gateKitIcon,
          gatePressureLbl,
          gateKitLbl,
          gateLabel
        });
      }
    }
    clearTrayCards() {
      for (const c of this.trayCards) {
        c.container.destroy();
      }
      this.trayCards = [];
    }
    rebuildTrayCards(solutions) {
      this.clearTrayCards();
      const kinds = ["pressure", "kit"];
      for (const kind of kinds) {
        for (const solId of solutions) {
          const sol = SOLUTIONS[solId];
          const container = this.add.container(0, 0).setDepth(22);
          const bg = this.add.graphics();
          const iconKey = kind === "pressure" ? `pressure_${solId}` : `badge_${solId}`;
          const icon = this.add.image(0, 0, iconKey);
          const title = this.add.text(0, 0, kind === "pressure" ? sol.pressureShort : sol.kitShort, {
            fontFamily: "ChakraPetch, sans-serif",
            fontSize: "12px",
            color: "#1F2A36",
            fontStyle: "bold",
            align: "center",
            wordWrap: { width: 110 }
          }).setOrigin(0.5, 0.5);
          const sub = this.add.text(0, 0, kind === "pressure" ? sol.shortName : sol.kitTraits.split(" \xB7 ")[0], {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "10px",
            color: "#5B6C7C",
            align: "center"
          }).setOrigin(0.5, 0.5);
          container.add([bg, icon, title, sub]);
          const card = {
            kind,
            solutionId: solId,
            rect: new import_phaser.default.Geom.Rectangle(0, 0, 100, 74),
            container,
            bg,
            icon,
            title,
            sub
          };
          this.trayCards.push(card);
        }
      }
      this.layoutTrayCards();
    }
    startDraggingCard(card, px, py) {
      if (this.screen !== "playing") return;
      labAudio.unlockAndStartBgm();
      labAudio.play("pickup");
      const sol = SOLUTIONS[card.solutionId];
      const ghost = this.add.container(px, py).setDepth(55);
      const gBg = this.add.graphics();
      gBg.fillStyle(2042422, 0.22);
      gBg.fillRoundedRect(-54, -30, 112, 66, 12);
      gBg.fillStyle(16776695, 1);
      gBg.fillRoundedRect(-56, -34, 112, 66, 12);
      gBg.lineStyle(3, sol.colorInt, 1);
      gBg.strokeRoundedRect(-56, -34, 112, 66, 12);
      const iconKey = card.kind === "pressure" ? `pressure_${card.solutionId}` : `badge_${card.solutionId}`;
      const gIcon = this.add.image(-30, -1, iconKey).setDisplaySize(40, 40);
      const gLbl = this.add.text(18, -1, card.kind === "pressure" ? sol.pressureShort : sol.kitShort, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#1F2A36",
        fontStyle: "bold",
        wordWrap: { width: 64 },
        align: "center"
      }).setOrigin(0.5, 0.5);
      ghost.add([gBg, gIcon, gLbl]);
      ghost.setScale(1.06);
      this.dragState = {
        kind: card.kind,
        solutionId: card.solutionId,
        x: px,
        y: py,
        ghost
      };
    }
    spawnPodOnLane(lane, lineage, startProgress = 0.06) {
      lane.pod = {
        lineage,
        progress: startProgress,
        resolving: false
      };
      lane.slots = { pressure: null, kit: null };
      lane.gatePressureIcon.setVisible(false);
      lane.gateKitIcon.setVisible(false);
      lane.podName.setText(lineage.name.toUpperCase());
      lane.podClade.setText(lineage.clade);
      lane.podClue.setText(lineage.nicheClue);
      lane.podIcon.setTexture("icon_ancestor");
      lane.podContainer.setVisible(true).setAlpha(1).setScale(1);
      this.positionPodOnLane(lane);
    }
    applyTokenToGate(laneIndex, kind, solutionId) {
      const lane = this.lanes[laneIndex];
      if (!lane || !lane.pod || lane.pod.resolving) return false;
      const targetSolution = lane.pod.lineage.solutionId;
      if (solutionId !== targetSolution) {
        this.triggerExtinction(lane, "MISMATCH! LINEAGE EXTINCT");
        return false;
      }
      if (kind === "pressure") {
        lane.slots.pressure = solutionId;
        lane.gatePressureIcon.setTexture(`pressure_${solutionId}`).setVisible(true);
        this.tweens.add({
          targets: lane.gatePressureIcon,
          scaleX: { from: lane.gatePressureIcon.scaleX * 1.4, to: lane.gatePressureIcon.scaleX },
          scaleY: { from: lane.gatePressureIcon.scaleY * 1.4, to: lane.gatePressureIcon.scaleY },
          duration: 220,
          ease: "Back.easeOut"
        });
      } else {
        lane.slots.kit = solutionId;
        lane.gateKitIcon.setTexture(`badge_${solutionId}`).setVisible(true);
        this.tweens.add({
          targets: lane.gateKitIcon,
          scaleX: { from: lane.gateKitIcon.scaleX * 1.4, to: lane.gateKitIcon.scaleX },
          scaleY: { from: lane.gateKitIcon.scaleY * 1.4, to: lane.gateKitIcon.scaleY },
          duration: 220,
          ease: "Back.easeOut"
        });
      }
      labAudio.play("snap");
      if (lane.slots.pressure === targetSolution && lane.slots.kit === targetSolution) {
        this.triggerConvergence(lane);
      }
      return true;
    }
    triggerConvergence(lane) {
      if (!lane.pod) return;
      lane.pod.resolving = true;
      const lineage = lane.pod.lineage;
      const sol = SOLUTIONS[lineage.solutionId];
      this.streak += 1;
      const gained = 100 + Math.min(this.streak - 1, 5) * 25;
      this.score += gained;
      this.settledIds.add(lineage.id);
      this.persistSave();
      lane.flashColor = sol.colorInt;
      lane.flashTimer = 0.45;
      labAudio.play("converge");
      const startX = lane.podContainer.x;
      const startY = lane.podContainer.y;
      lane.podIcon.setTexture(`badge_${lineage.solutionId}`);
      this.spawnBurst(startX, startY, sol.colorInt, 14);
      this.spawnFloatingBanner(startX, startY - 34, `${sol.shortName.toUpperCase()}! +${gained}`, sol.colorHex);
      const targetPos = this.treePanel.getNodeWorldPos(lineage.id);
      const orb = this.add.image(startX, startY, `badge_${lineage.solutionId}`).setDisplaySize(34, 34).setDepth(50);
      const ctrlX = (startX + targetPos.x) * 0.5;
      const ctrlY = Math.min(startY, targetPos.y) - 65;
      const proxy = { t: 0 };
      this.tweens.add({
        targets: lane.podContainer,
        alpha: 0,
        scaleX: 1.15,
        scaleY: 1.15,
        duration: 260,
        ease: "Quad.easeOut"
      });
      const baseScale = 36 / 128;
      const endScale = 22 / 128;
      orb.setScale(baseScale);
      this.tweens.add({
        targets: proxy,
        t: 1,
        duration: 560,
        ease: "Cubic.easeInOut",
        onUpdate: () => {
          const u = 1 - proxy.t;
          const ox = u * u * startX + 2 * u * proxy.t * ctrlX + proxy.t * proxy.t * targetPos.x;
          const oy = u * u * startY + 2 * u * proxy.t * ctrlY + proxy.t * proxy.t * targetPos.y;
          orb.setPosition(ox, oy);
          orb.setScale(baseScale + (endScale - baseScale) * proxy.t);
        },
        onComplete: () => {
          orb.destroy();
          this.treePanel.markSettledAnimated(lineage.id);
          this.spawnBurst(targetPos.x, targetPos.y, sol.colorInt, 8);
        }
      });
      lane.pod = null;
      lane.slots = { pressure: null, kit: null };
      lane.gatePressureIcon.setVisible(false);
      lane.gateKitIcon.setVisible(false);
      const next = this.waveQueue.shift() ?? null;
      if (next) {
        lane.pendingRespawn = next;
        lane.respawnDelay = 0.45;
      }
      this.updateHudText();
      this.checkWaveCompletion();
    }
    triggerExtinction(lane, reason) {
      if (!lane.pod) return;
      const lineage = lane.pod.lineage;
      lane.pod.resolving = true;
      this.extinctions += 1;
      this.streak = 0;
      lane.flashColor = 13187627;
      lane.flashTimer = 0.55;
      labAudio.play("extinct");
      const px = lane.podContainer.x;
      const py = lane.podContainer.y;
      const fossil = this.add.image(px, py, "icon_fossil").setDisplaySize(44, 44).setDepth(45);
      this.tweens.add({
        targets: fossil,
        y: py - 34,
        angle: 28,
        alpha: 0,
        scaleX: 1.35,
        scaleY: 1.35,
        duration: 650,
        ease: "Quad.easeOut",
        onComplete: () => fossil.destroy()
      });
      this.spawnBurst(px, py, 10193782, 10);
      this.spawnFloatingBanner(px, py - 32, reason, "#B83326");
      this.cameras.main.shake(140, 4e-3);
      lane.podContainer.setVisible(false);
      lane.pod = null;
      lane.slots = { pressure: null, kit: null };
      lane.gatePressureIcon.setVisible(false);
      lane.gateKitIcon.setVisible(false);
      lane.pendingRespawn = lineage;
      lane.respawnDelay = 0.55;
      this.updateHudText();
    }
    checkWaveCompletion() {
      const anyActive = this.lanes.some((l) => l.pod !== null || l.pendingRespawn !== null);
      if (!anyActive && this.waveQueue.length === 0) {
        labAudio.play("wave");
        if (this.waveIndex + 1 < WAVES.length) {
          this.time.delayedCall(620, () => {
            if (this.screen === "playing") this.showWaveClearOverlay();
          });
        } else {
          this.completedRuns += 1;
          this.persistSave();
          this.time.delayedCall(680, () => {
            if (this.screen === "playing") this.showVictoryOverlay();
          });
        }
      }
    }
    spawnBurst(x, y, colorInt, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + Math.random() * 0.35;
        const dist = 24 + Math.random() * 34;
        const dot = this.add.image(x, y, "particle_dot").setTint(colorInt).setDisplaySize(7 + Math.random() * 5, 7 + Math.random() * 5).setDepth(48);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(a) * dist,
          y: y + Math.sin(a) * dist,
          alpha: 0,
          scaleX: 0.2,
          scaleY: 0.2,
          duration: 360 + Math.random() * 180,
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnFloatingBanner(x, y, text, colorHex) {
      const t = this.add.text(x, y, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: colorHex,
        fontStyle: "bold",
        stroke: "#FFFDF7",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(52);
      this.tweens.add({
        targets: t,
        y: y - 30,
        alpha: 0,
        duration: 900,
        ease: "Quad.easeOut",
        onComplete: () => t.destroy()
      });
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.beltOffset = (this.beltOffset + dt * 42) % 32;
      if (this.screen === "title") {
        this.demoOffset = (this.demoOffset + dt * 0.14) % 1;
        const cy = this.conveyorArea.y + this.conveyorArea.h * 0.52;
        this.demoSprites.forEach((spr, idx) => {
          const p = (this.demoOffset + idx / this.demoSprites.length) % 1;
          spr.setPosition(this.conveyorArea.x + 28 + p * (this.conveyorArea.w - 56), cy);
          spr.setVisible(true);
        });
        this.redrawConveyors();
        return;
      }
      if (this.screen !== "playing") {
        this.redrawConveyors();
        return;
      }
      const wave = WAVES[this.waveIndex];
      this.tickAccum += dt;
      if (this.tickAccum >= 1.15) {
        this.tickAccum = 0;
        if (this.lanes.some((l) => l.pod !== null)) {
          labAudio.play("tick", { volume: 0.16 });
        }
      }
      for (const lane of this.lanes) {
        if (lane.flashTimer > 0) {
          lane.flashTimer = Math.max(0, lane.flashTimer - dt);
        }
        if (!lane.pod && lane.pendingRespawn) {
          lane.respawnDelay -= dt;
          if (lane.respawnDelay <= 0) {
            const lin = lane.pendingRespawn;
            lane.pendingRespawn = null;
            this.spawnPodOnLane(lane, lin, 0.06);
          }
        }
        if (lane.pod && !lane.pod.resolving) {
          const inGate = lane.pod.progress >= 0.34 && lane.pod.progress <= 0.72;
          const speedMult = inGate ? 0.45 : 1;
          lane.pod.progress += wave.beltSpeed * speedMult * dt;
          if (lane.pod.progress >= 0.92) {
            this.triggerExtinction(lane, "UNSORTED! LINEAGE EXTINCT");
          } else {
            this.positionPodOnLane(lane);
          }
        }
      }
      this.redrawConveyors();
    }
    positionPodOnLane(lane) {
      if (!lane.pod) return;
      const compact = this.scale.height < 460;
      const podW = Math.min(208, Math.max(144, lane.w * 0.28));
      const podH = compact ? 54 : 68;
      const trackStart = lane.x + podW * 0.5 + 14;
      const trackEnd = lane.x + lane.w - podW * 0.5 - 24;
      const px = trackStart + lane.pod.progress * (trackEnd - trackStart);
      const py = lane.y + lane.h * 0.62;
      lane.podContainer.setPosition(px, py);
      const urgency = Math.max(0, Math.min(1, lane.pod.progress / 0.92));
      const barColor = urgency > 0.74 ? 14239803 : urgency > 0.48 ? 14261030 : 3055211;
      lane.podBg.clear();
      lane.podBg.fillStyle(1779250, 0.2);
      lane.podBg.fillRoundedRect(-podW / 2 + 2, -podH / 2 + 4, podW, podH, 10);
      lane.podBg.fillStyle(16776695, 1);
      lane.podBg.fillRoundedRect(-podW / 2, -podH / 2, podW, podH, 10);
      lane.podBg.lineStyle(2.5, urgency > 0.74 ? 14239803 : 2898503, 1);
      lane.podBg.strokeRoundedRect(-podW / 2, -podH / 2, podW, podH, 10);
      const barW = podW - 16;
      lane.podBg.fillStyle(15064777, 1);
      lane.podBg.fillRoundedRect(-barW / 2, podH / 2 - 8, barW, 4, 2);
      lane.podBg.fillStyle(barColor, 1);
      lane.podBg.fillRoundedRect(-barW / 2, podH / 2 - 8, barW * (1 - urgency), 4, 2);
      const iconSize = compact ? 26 : 34;
      lane.podIcon.setPosition(-podW / 2 + iconSize * 0.65 + 6, -4).setDisplaySize(iconSize, iconSize);
      const textX = -podW / 2 + iconSize + 18;
      const maxTextW = podW - iconSize - 24;
      lane.podName.setFontSize(compact ? "12px" : "14px").setPosition(textX, -podH * 0.22);
      lane.podClade.setFontSize(compact ? "9px" : "10px").setPosition(textX, -podH * 0.01);
      lane.podClue.setFontSize(compact ? "9px" : "11px").setWordWrapWidth(maxTextW).setPosition(textX, podH * 0.2);
    }
    updateHudText() {
      const wave = WAVES[this.waveIndex];
      this.waveBadgeText.setText(`WAVE ${wave.wave}/${WAVES.length} \xB7 ${wave.title.toUpperCase()}`);
      this.settledText.setText(`SETTLED ${this.settledIds.size}/${LINEAGES.length}`);
      this.scoreText.setText(`SCORE ${this.score}`);
      this.streakText.setText(this.streak >= 2 ? `STREAK \xD7${this.streak}` : "");
      this.instructionText.setText(wave.subtitle);
    }
    layoutAll() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 860;
      const pad = compact ? 10 : 16;
      const hudH = compact ? 38 : 48;
      const topY = pad + hudH + (compact ? 6 : 10);
      const availH = h - topY - pad;
      const treeW = Math.round(import_phaser.default.Math.Clamp(w * 0.29, 200, 340));
      const playW = w - treeW - pad * 3;
      this.playArea = { x: pad, y: topY, w: playW, h: availH };
      this.treeArea = { x: pad * 2 + playW, y: topY, w: treeW, h: availH };
      const conveyorH = Math.round(availH * (compact ? 0.56 : 0.54));
      const trayGap = compact ? 8 : 12;
      this.conveyorArea = { x: pad, y: topY, w: playW, h: conveyorH };
      this.trayArea = {
        x: pad,
        y: topY + conveyorH + trayGap,
        w: playW,
        h: availH - conveyorH - trayGap
      };
      this.bgGfx.clear();
      this.bgGfx.fillStyle(16117730, 1);
      this.bgGfx.fillRect(0, 0, w, h);
      this.bgGfx.lineStyle(1, 15064263, 0.85);
      const gridStep = compact ? 28 : 36;
      for (let gx = 0; gx < w; gx += gridStep) this.bgGfx.lineBetween(gx, 0, gx, h);
      for (let gy = 0; gy < h; gy += gridStep) this.bgGfx.lineBetween(0, gy, w, gy);
      this.bgGfx.lineStyle(2, 13944488, 0.9);
      this.bgGfx.strokeRect(6, 6, w - 12, h - 12);
      this.hudGfx.clear();
      const hudLeftInset = compact ? 52 : pad;
      this.hudGfx.fillStyle(2042422, 0.96);
      this.hudGfx.fillRoundedRect(hudLeftInset, pad * 0.6, w - hudLeftInset - pad, hudH, 10);
      const hudCy = pad * 0.6 + hudH * 0.5;
      this.waveBadgeText.setFontSize(compact ? "12px" : "15px").setPosition(hudLeftInset + 14, hudCy);
      const midLeft = hudLeftInset + (w - hudLeftInset - pad) * 0.52;
      this.settledText.setFontSize(compact ? "12px" : "14px").setColor("#E8C56E").setPosition(midLeft, hudCy);
      this.scoreText.setFontSize(compact ? "12px" : "14px").setColor("#F5EFE2").setPosition(midLeft + (compact ? 112 : 146), hudCy);
      this.streakText.setFontSize(compact ? "11px" : "13px").setPosition(midLeft + (compact ? 196 : 248), hudCy);
      const btnW = compact ? 76 : 92;
      const btnH = compact ? 28 : 32;
      const btnX = w - pad - btnW * 0.5 - 8;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(3294808, 1);
      this.muteBtnBg.fillRoundedRect(btnX - btnW / 2, hudCy - btnH / 2, btnW, btnH, 7);
      this.muteBtnBg.lineStyle(1.5, 13212229, 0.85);
      this.muteBtnBg.strokeRoundedRect(btnX - btnW / 2, hudCy - btnH / 2, btnW, btnH, 7);
      this.muteBtnText.setFontSize(compact ? "10px" : "12px").setPosition(btnX, hudCy);
      this.muteBtnZone.setPosition(btnX, hudCy).setSize(btnW + 8, Math.max(44, btnH));
      this.instructionText.setVisible(!compact && this.screen === "playing").setFontSize("13px").setPosition(this.conveyorArea.x + this.conveyorArea.w * 0.5, this.conveyorArea.y + 14);
      this.treePanel.layout(this.treeArea.x, this.treeArea.y, this.treeArea.w, this.treeArea.h);
      this.layoutLanes();
      this.redrawConveyors();
      this.layoutTrayCards();
      if (this.screen === "title") this.buildTitleOverlay();
      else if (this.screen === "wave_clear") this.showWaveClearOverlay();
      else if (this.screen === "victory") this.showVictoryOverlay();
    }
    layoutLanes() {
      const count = this.lanes.length;
      if (count === 0) return;
      const compact = this.scale.height < 460;
      const headerOff = compact ? 22 : 30;
      const usableH = this.conveyorArea.h - headerOff;
      const gap = count === 2 ? compact ? 10 : 16 : 0;
      const laneH = (usableH - gap) / count;
      for (let i = 0; i < count; i++) {
        const lane = this.lanes[i];
        lane.x = this.conveyorArea.x;
        lane.y = this.conveyorArea.y + headerOff + i * (laneH + gap);
        lane.w = this.conveyorArea.w;
        lane.h = laneH;
        lane.gateX = lane.x + lane.w * 0.62;
        lane.gateY = lane.y + lane.h * 0.24;
        const slotSize = compact ? Math.min(44, laneH * 0.44) : Math.min(56, laneH * 0.38);
        const slotGap = compact ? 14 : 20;
        lane.pressureSlotRect.setTo(
          lane.gateX - slotSize - slotGap * 0.5,
          lane.gateY - slotSize * 0.42,
          slotSize,
          slotSize
        );
        lane.kitSlotRect.setTo(
          lane.gateX + slotGap * 0.5,
          lane.gateY - slotSize * 0.42,
          slotSize,
          slotSize
        );
        lane.gatePressureIcon.setPosition(lane.pressureSlotRect.centerX, lane.pressureSlotRect.centerY).setDisplaySize(slotSize - 8, slotSize - 8);
        lane.gateKitIcon.setPosition(lane.kitSlotRect.centerX, lane.kitSlotRect.centerY).setDisplaySize(slotSize - 8, slotSize - 8);
        lane.gatePressureLbl.setFontSize(compact ? "9px" : "10px").setPosition(lane.pressureSlotRect.centerX, lane.pressureSlotRect.y - 8);
        lane.gateKitLbl.setFontSize(compact ? "9px" : "10px").setPosition(lane.kitSlotRect.centerX, lane.kitSlotRect.y - 8);
        lane.gateLabel.setFontSize(compact ? "9px" : "11px").setPosition(lane.gateX, lane.pressureSlotRect.y - (compact ? 20 : 23));
        if (lane.pod) this.positionPodOnLane(lane);
      }
    }
    redrawConveyors() {
      this.conveyorGfx.clear();
      this.conveyorGfx.fillStyle(15590608, 0.72);
      this.conveyorGfx.fillRoundedRect(
        this.conveyorArea.x,
        this.conveyorArea.y,
        this.conveyorArea.w,
        this.conveyorArea.h,
        14
      );
      this.conveyorGfx.lineStyle(1.5, 13286560, 0.9);
      this.conveyorGfx.strokeRoundedRect(
        this.conveyorArea.x,
        this.conveyorArea.y,
        this.conveyorArea.w,
        this.conveyorArea.h,
        14
      );
      if (this.screen === "title") {
        const bx = this.conveyorArea.x + 18;
        const bw = this.conveyorArea.w - 36;
        const by = this.conveyorArea.y + this.conveyorArea.h * 0.52 - 22;
        this.drawBeltStrip(bx, by, bw, 44);
        return;
      }
      const activeKind = this.dragState?.kind ?? this.selectedCard?.kind ?? null;
      for (const lane of this.lanes) {
        const beltH = Math.min(50, lane.h * 0.36);
        const beltY = lane.y + lane.h * 0.62 - beltH * 0.5;
        const beltX = lane.x + 12;
        const beltW = lane.w - 24;
        this.drawBeltStrip(beltX, beltY, beltW, beltH);
        const chuteW = 22;
        this.conveyorGfx.fillStyle(13187627, 0.85);
        this.conveyorGfx.fillRoundedRect(beltX + beltW - chuteW, beltY - 2, chuteW, beltH + 4, 6);
        const archW = lane.kitSlotRect.right - lane.pressureSlotRect.x + 28;
        const archX = lane.gateX - archW * 0.5;
        const archY = lane.pressureSlotRect.y - 32;
        const archH = beltY + beltH - archY + 8;
        const borderCol = lane.flashTimer > 0 ? lane.flashColor : 2898503;
        this.conveyorGfx.fillStyle(2898503, lane.flashTimer > 0 ? 0.25 : 0.12);
        this.conveyorGfx.fillRoundedRect(archX, archY, archW, archH, 12);
        this.conveyorGfx.lineStyle(3, borderCol, 0.95);
        this.conveyorGfx.strokeRoundedRect(archX, archY, archW, archH, 12);
        this.conveyorGfx.fillStyle(borderCol, 1);
        this.conveyorGfx.fillRoundedRect(lane.gateX - 52, archY + 2, 104, 18, 6);
        this.drawGateSlot(
          lane.pressureSlotRect,
          lane.slots.pressure,
          activeKind === "pressure",
          13212229
        );
        this.drawGateSlot(
          lane.kitSlotRect,
          lane.slots.kit,
          activeKind === "kit",
          2001064
        );
      }
    }
    drawBeltStrip(x, y, w, h) {
      this.conveyorGfx.fillStyle(2898503, 1);
      this.conveyorGfx.fillRoundedRect(x, y, w, h, h * 0.45);
      this.conveyorGfx.lineStyle(2.5, 13212229, 0.9);
      this.conveyorGfx.strokeRoundedRect(x, y, w, h, h * 0.45);
      this.conveyorGfx.lineStyle(2.5, 4940408, 0.8);
      const spacing = 32;
      const startX = x + 22 + this.beltOffset;
      const cy = y + h * 0.5;
      const ch = h * 0.26;
      for (let cx = startX; cx < x + w - 28; cx += spacing) {
        this.conveyorGfx.beginPath();
        this.conveyorGfx.moveTo(cx - 6, cy - ch);
        this.conveyorGfx.lineTo(cx + 4, cy);
        this.conveyorGfx.lineTo(cx - 6, cy + ch);
        this.conveyorGfx.strokePath();
      }
      this.conveyorGfx.fillStyle(13212229, 1);
      this.conveyorGfx.fillCircle(x + h * 0.45, cy, 5);
      this.conveyorGfx.fillCircle(x + w - h * 0.45, cy, 5);
    }
    drawGateSlot(rect, filledSol, highlight, accent) {
      const sol = filledSol ? SOLUTIONS[filledSol] : null;
      const fillCol = sol ? sol.colorInt : highlight ? accent : 16776695;
      const fillAlpha = sol ? 0.22 : highlight ? 0.22 : 0.92;
      const strokeCol = sol ? sol.colorInt : highlight ? accent : 6058373;
      this.conveyorGfx.fillStyle(fillCol, fillAlpha);
      this.conveyorGfx.fillRoundedRect(rect.x, rect.y, rect.width, rect.height, 10);
      this.conveyorGfx.lineStyle(highlight ? 3.5 : 2, strokeCol, 1);
      this.conveyorGfx.strokeRoundedRect(rect.x, rect.y, rect.width, rect.height, 10);
    }
    layoutTrayCards() {
      const { x, y, w, h } = this.trayArea;
      const compact = this.scale.height < 460;
      const halfGap = compact ? 8 : 14;
      const halfW = (w - halfGap) * 0.5;
      this.trayGfx.clear();
      const showTray = this.screen !== "title";
      this.trayLeftHeader.setVisible(showTray);
      this.trayRightHeader.setVisible(showTray);
      if (!showTray) {
        return;
      }
      this.trayGfx.fillStyle(15722196, 0.92);
      this.trayGfx.fillRoundedRect(x, y, halfW, h, 14);
      this.trayGfx.lineStyle(2, 13212229, 0.7);
      this.trayGfx.strokeRoundedRect(x, y, halfW, h, 14);
      this.trayGfx.fillStyle(15265520, 0.92);
      this.trayGfx.fillRoundedRect(x + halfW + halfGap, y, halfW, h, 14);
      this.trayGfx.lineStyle(2, 3897996, 0.7);
      this.trayGfx.strokeRoundedRect(x + halfW + halfGap, y, halfW, h, 14);
      const headerH = compact ? 22 : 30;
      this.trayLeftHeader.setFontSize(compact ? "11px" : "13px").setPosition(x + 12, y + headerH * 0.55);
      this.trayRightHeader.setFontSize(compact ? "11px" : "13px").setPosition(x + halfW + halfGap + 12, y + headerH * 0.55);
      const layoutDock = (kind, dockX) => {
        const cards = this.trayCards.filter((c) => c.kind === kind);
        if (cards.length === 0) return;
        const innerPad = compact ? 8 : 12;
        const usableW = halfW - innerPad * 2;
        const usableH = h - headerH - innerPad;
        const cols = cards.length <= 2 ? 2 : cards.length <= 4 ? 2 : 3;
        const rows = Math.ceil(cards.length / cols);
        const cellGap = compact ? 6 : 10;
        const cardW = (usableW - cellGap * (cols - 1)) / cols;
        const rawCardH = (usableH - cellGap * (rows - 1)) / rows;
        const maxCardH = compact ? 64 : 102;
        const cardH = Math.max(46, Math.min(maxCardH, rawCardH));
        const totalGridH = rows * cardH + (rows - 1) * cellGap;
        const startY = y + headerH + Math.max(0, (usableH - totalGridH) * 0.5);
        cards.forEach((card, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const cx = dockX + innerPad + col * (cardW + cellGap);
          const cy = startY + row * (cardH + cellGap);
          card.rect.setTo(cx, cy, cardW, cardH);
          card.container.setPosition(cx, cy);
          const iconSize = Math.min(compact ? 34 : 50, cardH - 12, cardW * 0.34);
          const horizontal = cardW >= 118;
          if (horizontal) {
            card.icon.setPosition(iconSize * 0.5 + 10, cardH * 0.5).setDisplaySize(iconSize, iconSize);
            const tx = iconSize + 16 + (cardW - iconSize - 22) * 0.5;
            card.title.setFontSize(compact ? "11px" : "13px").setWordWrapWidth(cardW - iconSize - 22).setPosition(tx, cardH * (compact ? 0.4 : 0.36));
            card.sub.setVisible(cardH >= 52).setFontSize(compact ? "9px" : "11px").setWordWrapWidth(cardW - iconSize - 22).setPosition(tx, cardH * 0.68);
          } else {
            card.icon.setPosition(cardW * 0.5, iconSize * 0.5 + 5).setDisplaySize(iconSize, iconSize);
            card.title.setFontSize("10px").setWordWrapWidth(cardW - 8).setPosition(cardW * 0.5, cardH - 14);
            card.sub.setVisible(false);
          }
          card.container.removeInteractive();
          card.container.setInteractive(
            new import_phaser.default.Geom.Rectangle(0, 0, cardW, cardH),
            import_phaser.default.Geom.Rectangle.Contains
          );
          card.container.removeAllListeners("pointerdown");
          card.container.on("pointerdown", (p) => {
            this.startDraggingCard(card, p.x, p.y);
          });
        });
      };
      layoutDock("pressure", x);
      layoutDock("kit", x + halfW + halfGap);
      this.redrawTrayCards();
    }
    redrawTrayCards() {
      for (const card of this.trayCards) {
        const sol = SOLUTIONS[card.solutionId];
        const isSelected = this.selectedCard?.kind === card.kind && this.selectedCard?.solutionId === card.solutionId;
        const { width: w, height: h } = card.rect;
        card.bg.clear();
        card.bg.fillStyle(2042422, 0.12);
        card.bg.fillRoundedRect(2, 3, w, h, 10);
        card.bg.fillStyle(isSelected ? sol.colorInt : 16776695, isSelected ? 0.16 : 1);
        card.bg.fillRoundedRect(0, 0, w, h, 10);
        card.bg.lineStyle(isSelected ? 3.5 : 2, isSelected ? sol.colorInt : 12569041, 1);
        card.bg.strokeRoundedRect(0, 0, w, h, 10);
        card.bg.fillStyle(sol.colorInt, 1);
        card.bg.fillRoundedRect(0, 8, 5, h - 16, 3);
      }
    }
    buildTitleOverlay() {
      this.titleContainer.removeAll(true);
      this.titleContainer.setVisible(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460;
      const cx = this.playArea.x + this.playArea.w * 0.5;
      const cy = this.playArea.y + this.playArea.h * 0.5;
      const cardW = Math.min(this.playArea.w - 24, compact ? 470 : 540);
      const cardH = Math.min(this.playArea.h - 20, compact ? 256 : 330);
      const panel = this.add.graphics();
      panel.fillStyle(1779250, 0.2);
      panel.fillRoundedRect(cx - cardW / 2 + 5, cy - cardH / 2 + 6, cardW, cardH, 18);
      panel.fillStyle(16776695, 0.97);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      panel.lineStyle(3, 2898503, 1);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      panel.lineStyle(1.5, 13212229, 0.8);
      panel.strokeRoundedRect(cx - cardW / 2 + 7, cy - cardH / 2 + 7, cardW - 14, cardH - 14, 13);
      const title = this.add.text(cx, cy - cardH * 0.31, "EVERYTHING BECOMES CRAB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "22px" : "30px",
        color: "#1F2A36",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const sub = this.add.text(cx, cy - cardH * 0.16, "Convergent Evolution Conveyor Sorter", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#E05A47",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const badgeY = cy + (compact ? 2 : 6);
      const badgeStep = compact ? 52 : 64;
      const badges = SOLUTION_ORDER.map(
        (id, i) => this.add.image(cx + (i - 2) * badgeStep, badgeY, `badge_${id}`).setDisplaySize(compact ? 38 : 48, compact ? 38 : 48)
      );
      const desc = this.add.text(
        cx,
        cy + cardH * 0.18,
        "Drag matching Selection Pressures & Trait Kits into Sorter Gates\nto map unrelated lineages onto the Tree of Life.",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: "#3B4B59",
          align: "center"
        }
      ).setOrigin(0.5);
      const btnW = compact ? 196 : 228;
      const btnH = compact ? 44 : 50;
      const btnY = cy + cardH * 0.36;
      const btnBg = this.add.graphics();
      const drawBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 13191480 : 14703175, 1);
        btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
        btnBg.lineStyle(2.5, 9317150, 1);
        btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      };
      drawBtn(false);
      const btnText = this.add.text(cx, btnY, "START CURATING", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "16px" : "18px",
        color: "#FFFDF7",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(cx, btnY, btnW, btnH).setOrigin(0.5).setInteractive({ useHandCursor: true });
      btnZone.on("pointerover", () => drawBtn(true));
      btnZone.on("pointerout", () => drawBtn(false));
      btnZone.on("pointerdown", () => this.startNewRun());
      void w;
      this.titleContainer.add([panel, title, sub, ...badges, desc, btnBg, btnText, btnZone]);
    }
    showWaveClearOverlay() {
      this.screen = "wave_clear";
      this.modalContainer.removeAll(true);
      this.modalContainer.setVisible(true);
      const wave = WAVES[this.waveIndex];
      const compact = this.scale.height < 460;
      const cx = this.playArea.x + this.playArea.w * 0.5;
      const cy = this.playArea.y + this.playArea.h * 0.5;
      const cardW = Math.min(this.playArea.w - 28, 460);
      const cardH = compact ? 210 : 250;
      const panel = this.add.graphics();
      panel.fillStyle(1779250, 0.22);
      panel.fillRoundedRect(cx - cardW / 2 + 5, cy - cardH / 2 + 6, cardW, cardH, 16);
      panel.fillStyle(16776695, 0.98);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      panel.lineStyle(3, 3055211, 1);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      const heading = this.add.text(cx, cy - cardH * 0.3, `WAVE ${wave.wave} COMPLETE!`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "20px" : "26px",
        color: "#2E9E6B",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const fact = this.add.text(cx, cy - cardH * 0.04, wave.fact, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "12px" : "14px",
        color: "#2C3A47",
        align: "center",
        wordWrap: { width: cardW - 44 }
      }).setOrigin(0.5);
      const btnW = 196;
      const btnH = 44;
      const btnY = cy + cardH * 0.28;
      const btnBg = this.add.graphics();
      btnBg.fillStyle(3055211, 1);
      btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 11);
      btnBg.lineStyle(2, 1531453, 1);
      btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 11);
      const btnText = this.add.text(cx, btnY, `START WAVE ${wave.wave + 1}`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#FFFDF7",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(cx, btnY, btnW, btnH).setOrigin(0.5).setInteractive({ useHandCursor: true });
      btnZone.on("pointerdown", () => this.advanceToNextWave());
      this.modalContainer.add([panel, heading, fact, btnBg, btnText, btnZone]);
    }
    showVictoryOverlay() {
      this.screen = "victory";
      this.modalContainer.removeAll(true);
      this.modalContainer.setVisible(true);
      const compact = this.scale.height < 460;
      const cx = this.playArea.x + this.playArea.w * 0.5;
      const cy = this.playArea.y + this.playArea.h * 0.5;
      const cardW = Math.min(this.playArea.w - 24, 490);
      const cardH = compact ? 236 : 290;
      const accuracy = this.settledIds.size + this.extinctions > 0 ? Math.round(this.settledIds.size / (this.settledIds.size + this.extinctions) * 100) : 100;
      const panel = this.add.graphics();
      panel.fillStyle(1779250, 0.24);
      panel.fillRoundedRect(cx - cardW / 2 + 5, cy - cardH / 2 + 6, cardW, cardH, 18);
      panel.fillStyle(16776695, 0.98);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      panel.lineStyle(3, 13212229, 1);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      const heading = this.add.text(cx, cy - cardH * 0.33, "TREE OF LIFE COMPLETE!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "20px" : "26px",
        color: "#1F2A36",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const stats = this.add.text(
        cx,
        cy - cardH * 0.06,
        `Settled Lineages: ${this.settledIds.size}/${LINEAGES.length}   \xB7   Accuracy: ${accuracy}%
Final Score: ${this.score}   \xB7   Best Score: ${this.highScore}
Extinctions: ${this.extinctions}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: "#2C3A47",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      const note = this.add.text(cx, cy + cardH * 0.14, "All 5 convergent body plans mapped across 16 independent lineages!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "11px" : "13px",
        color: "#E05A47"
      }).setOrigin(0.5);
      const btnW = 196;
      const btnH = 46;
      const btnY = cy + cardH * 0.32;
      const btnBg = this.add.graphics();
      btnBg.fillStyle(14703175, 1);
      btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      btnBg.lineStyle(2, 9317150, 1);
      btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      const btnText = this.add.text(cx, btnY, "PLAY AGAIN", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#FFFDF7",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(cx, btnY, btnW, btnH).setOrigin(0.5).setInteractive({ useHandCursor: true });
      btnZone.on("pointerdown", () => this.startNewRun());
      this.modalContainer.add([panel, heading, stats, note, btnBg, btnText, btnZone]);
    }
    getStateSnapshot() {
      const firstPod = this.lanes[0]?.podContainer;
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: 3,
        wave: this.waveIndex + 1,
        totalWaves: WAVES.length,
        settledCount: this.settledIds.size,
        totalLineages: LINEAGES.length,
        extinctions: this.extinctions,
        streak: this.streak,
        activeGates: this.lanes.length,
        player: {
          x: Math.round(firstPod?.x ?? 0),
          y: Math.round(firstPod?.y ?? 0)
        }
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
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        start() {
          self.startNewRun();
        },
        nextWave() {
          self.advanceToNextWave();
        },
        restart() {
          self.startNewRun();
        },
        slotToken(gateIndex, kind, solutionId) {
          return self.applyTokenToGate(gateIndex, kind, solutionId);
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#F5EFE2",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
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
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXdXMTE0UC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9nYW1lL0dhbWVTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9nYW1lL2RhdGEudHMiLCAiLi4vc3JjL2dhbWUvdmVjdG9yQXJ0LnRzIiwgIi4uL3NyYy9nYW1lL1RyZWVQYW5lbC50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9nYW1lL2F1ZGlvLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vZ2FtZS9HYW1lU2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRzIGlmIGZvbnQgbG9hZGluZyBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyNGNUVGRTInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbR2FtZVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IExJTkVBR0VTLCBMSU5FQUdFX0JZX0lELCBTT0xVVElPTlMsIFNPTFVUSU9OX09SREVSLCBXQVZFUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBnZW5lcmF0ZVZlY3RvclRleHR1cmVzIH0gZnJvbSAnLi92ZWN0b3JBcnQnO1xuaW1wb3J0IHsgVHJlZVBhbmVsIH0gZnJvbSAnLi9UcmVlUGFuZWwnO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHtcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExpbmVhZ2VEZWYsXG4gIFNhdmVEYXRhLFxuICBTb2x1dGlvbklkLFxuICBUb2tlbktpbmQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEdhdGVTbG90U3RhdGUge1xuICBwcmVzc3VyZTogU29sdXRpb25JZCB8IG51bGw7XG4gIGtpdDogU29sdXRpb25JZCB8IG51bGw7XG59XG5cbmludGVyZmFjZSBMYW5lUnVudGltZSB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgZ2F0ZVg6IG51bWJlcjtcbiAgZ2F0ZVk6IG51bWJlcjtcbiAgcHJlc3N1cmVTbG90UmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xuICBraXRTbG90UmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xuICBwb2Q6IHtcbiAgICBsaW5lYWdlOiBMaW5lYWdlRGVmO1xuICAgIHByb2dyZXNzOiBudW1iZXI7IC8vIDAuLjEgYWxvbmcgYmVsdFxuICAgIHJlc29sdmluZzogYm9vbGVhbjtcbiAgfSB8IG51bGw7XG4gIHNsb3RzOiBHYXRlU2xvdFN0YXRlO1xuICBmbGFzaFRpbWVyOiBudW1iZXI7XG4gIGZsYXNoQ29sb3I6IG51bWJlcjtcbiAgcmVzcGF3bkRlbGF5OiBudW1iZXI7XG4gIHBlbmRpbmdSZXNwYXduOiBMaW5lYWdlRGVmIHwgbnVsbDtcbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHBvZENvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcG9kQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcG9kSWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwb2ROYW1lOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcG9kQ2xhZGU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwb2RDbHVlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZ2F0ZVByZXNzdXJlSWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnYXRlS2l0SWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnYXRlUHJlc3N1cmVMYmw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBnYXRlS2l0TGJsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZ2F0ZUxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIFRyYXlDYXJkIHtcbiAga2luZDogVG9rZW5LaW5kO1xuICBzb2x1dGlvbklkOiBTb2x1dGlvbklkO1xuICByZWN0OiBQaGFzZXIuR2VvbS5SZWN0YW5nbGU7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgaWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB0aXRsZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN1YjogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBEcmFnU3RhdGUge1xuICBraW5kOiBUb2tlbktpbmQ7XG4gIHNvbHV0aW9uSWQ6IFNvbHV0aW9uSWQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBnaG9zdDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbn1cblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0QWNjdXJhY3k6IDAsXG4gIGNvbXBsZXRlZFJ1bnM6IDAsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RBY2N1cmFjeSA9IDA7XG4gIHByaXZhdGUgY29tcGxldGVkUnVucyA9IDA7XG4gIHByaXZhdGUgd2F2ZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBleHRpbmN0aW9ucyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHNldHRsZWRJZHM6IFNldDxzdHJpbmc+ID0gbmV3IFNldCgpO1xuICBwcml2YXRlIHdhdmVRdWV1ZTogTGluZWFnZURlZltdID0gW107XG4gIHByaXZhdGUgYmVsdE9mZnNldCA9IDA7XG4gIHByaXZhdGUgdGlja0FjY3VtID0gMDtcbiAgcHJpdmF0ZSBkZW1vT2Zmc2V0ID0gMDtcblxuICBwcml2YXRlIGxhbmVzOiBMYW5lUnVudGltZVtdID0gW107XG4gIHByaXZhdGUgdHJheUNhcmRzOiBUcmF5Q2FyZFtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkOiB7IGtpbmQ6IFRva2VuS2luZDsgc29sdXRpb25JZDogU29sdXRpb25JZCB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXRlOiBEcmFnU3RhdGUgfCBudWxsID0gbnVsbDtcblxuICAvLyBMYXlvdXQgYm91bmRzXG4gIHByaXZhdGUgcGxheUFyZWEgPSB7IHg6IDE2LCB5OiA2NCwgdzogODQwLCBoOiA2NDAgfTtcbiAgcHJpdmF0ZSBjb252ZXlvckFyZWEgPSB7IHg6IDE2LCB5OiA2NCwgdzogODQwLCBoOiAzNjAgfTtcbiAgcHJpdmF0ZSB0cmF5QXJlYSA9IHsgeDogMTYsIHk6IDQ0MCwgdzogODQwLCBoOiAyNTAgfTtcbiAgcHJpdmF0ZSB0cmVlQXJlYSA9IHsgeDogODc2LCB5OiA2NCwgdzogMzg4LCBoOiA2NDAgfTtcblxuICAvLyBMYXllcnNcbiAgcHJpdmF0ZSBiZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb252ZXlvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmVlUGFuZWwhOiBUcmVlUGFuZWw7XG5cbiAgLy8gSFVEIHRleHRcbiAgcHJpdmF0ZSB3YXZlQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2V0dGxlZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdHJlYWtUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaW5zdHJ1Y3Rpb25UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHJheUxlZnRIZWFkZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0cmF5UmlnaHRIZWFkZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1vZGFsQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBkZW1vU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy53YXZlSW5kZXggPSAwO1xuICAgIHRoaXMuZXh0aW5jdGlvbnMgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dGxlZElkcy5jbGVhcigpO1xuICAgIHRoaXMud2F2ZVF1ZXVlID0gW107XG4gICAgdGhpcy5sYW5lcyA9IFtdO1xuICAgIHRoaXMudHJheUNhcmRzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZENhcmQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1N0YXRlID0gbnVsbDtcblxuICAgIGdlbmVyYXRlVmVjdG9yVGV4dHVyZXModGhpcyk7XG4gICAgdm9pZCBsYWJBdWRpby5pbml0KCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICAvLyBCYXNlIGdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMuYmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDApO1xuICAgIHRoaXMuY29udmV5b3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMudHJheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuaHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCk7XG5cbiAgICAvLyBQaHlsb2dlbmV0aWMgdHJlZSBzaWRlIHBhbmVsXG4gICAgdGhpcy50cmVlUGFuZWwgPSBuZXcgVHJlZVBhbmVsKHRoaXMpO1xuXG4gICAgLy8gSFVEIGVsZW1lbnRzXG4gICAgdGhpcy53YXZlQmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXQVZFIDEvNSBcdTAwQjcgQ0FSQ0lOSVpBVElPTiBMQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI0Y1RUZFMicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDM1KTtcblxuICAgIHRoaXMuc2V0dGxlZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NFVFRMRUQgMC8xNicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMUYyQTM2JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMUYyQTM2JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNSk7XG5cbiAgICB0aGlzLnN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjRTA1QTQ3JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNSk7XG5cbiAgICB0aGlzLmluc3RydWN0aW9uVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyMzQjRCNTknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy50cmF5TGVmdEhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMS4gU0VMRUNUSU9OIFBSRVNTVVJFUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjMkMzQTQ3JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy50cmF5UmlnaHRIZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzIuIENPTlZFUkdFTlQgVFJBSVQgS0lUUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjMkMzQTQ3JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgLy8gTXV0ZSBidXR0b25cbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzQpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NPVU5EIE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNGNUVGRTInLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDM2KTtcbiAgICB0aGlzLm11dGVCdG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDk2LCAzNilcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldERlcHRoKDM3KTtcbiAgICB0aGlzLm11dGVCdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gbGFiQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdTT1VORCBPTicpO1xuICAgICAgaWYgKCFtdXRlZCkgbGFiQXVkaW8ucGxheSgndWknKTtcbiAgICB9KTtcblxuICAgIC8vIEFuaW1hdGVkIGRlbW8gYmFkZ2VzIGZvciB0aGUgdGl0bGUgc2NyZWVuIGNvbnZleW9yXG4gICAgdGhpcy5kZW1vU3ByaXRlcyA9IFNPTFVUSU9OX09SREVSLm1hcCgoaWQpID0+XG4gICAgICB0aGlzLmFkZC5pbWFnZSgtMTAwLCAtMTAwLCBgYmFkZ2VfJHtpZH1gKS5zZXREaXNwbGF5U2l6ZSg1NCwgNTQpLnNldERlcHRoKDgpLnNldFZpc2libGUodHJ1ZSksXG4gICAgKTtcblxuICAgIC8vIE92ZXJsYXlzXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg3MCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnNldHVwR2xvYmFsUG9pbnRlckhhbmRsZXJzKCk7XG4gICAgdGhpcy5zZXR1cEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5sYXlvdXRBbGwoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dEFsbCgpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPignZWJjX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gcmF3LmhpZ2hTY29yZSA6IDA7XG4gICAgICB0aGlzLmJlc3RBY2N1cmFjeSA9IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdEFjY3VyYWN5KSA/IHJhdy5iZXN0QWNjdXJhY3kgOiAwO1xuICAgICAgdGhpcy5jb21wbGV0ZWRSdW5zID0gTnVtYmVyLmlzRmluaXRlKHJhdy5jb21wbGV0ZWRSdW5zKSA/IHJhdy5jb21wbGV0ZWRSdW5zIDogMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjY3VyYWN5ID1cbiAgICAgIHRoaXMuc2V0dGxlZElkcy5zaXplICsgdGhpcy5leHRpbmN0aW9ucyA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKCh0aGlzLnNldHRsZWRJZHMuc2l6ZSAvICh0aGlzLnNldHRsZWRJZHMuc2l6ZSArIHRoaXMuZXh0aW5jdGlvbnMpKSAqIDEwMClcbiAgICAgICAgOiAxMDA7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5iZXN0QWNjdXJhY3kgPSBNYXRoLm1heCh0aGlzLmJlc3RBY2N1cmFjeSwgYWNjdXJhY3kpO1xuICAgIHZvaWQgc2F2ZVN0YXRlPFNhdmVEYXRhPignZWJjX3NhdmVfdjEnLCB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGJlc3RBY2N1cmFjeTogdGhpcy5iZXN0QWNjdXJhY3ksXG4gICAgICBjb21wbGV0ZWRSdW5zOiB0aGlzLmNvbXBsZXRlZFJ1bnMsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnd2F2ZV9jbGVhcicpIHRoaXMuYWR2YW5jZVRvTmV4dFdhdmUoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICd3YXZlX2NsZWFyJykgdGhpcy5hZHZhbmNlVG9OZXh0V2F2ZSgpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JykgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU0nLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IGxhYkF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU09VTkQgT04nKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBHbG9iYWxQb2ludGVySGFuZGxlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnU3RhdGUpIHJldHVybjtcbiAgICAgIHRoaXMuZHJhZ1N0YXRlLnggPSBwLng7XG4gICAgICB0aGlzLmRyYWdTdGF0ZS55ID0gcC55O1xuICAgICAgdGhpcy5kcmFnU3RhdGUuZ2hvc3Quc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ1N0YXRlKSByZXR1cm47XG4gICAgICBjb25zdCB7IGtpbmQsIHNvbHV0aW9uSWQsIGdob3N0IH0gPSB0aGlzLmRyYWdTdGF0ZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXRlID0gbnVsbDtcbiAgICAgIGdob3N0LmRlc3Ryb3koKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgcmVsZWFzZWQgb3ZlciBhbnkgYWN0aXZlIGdhdGUgKGdlbmVyb3VzIGRyb3AgaGl0IGJveClcbiAgICAgIGNvbnN0IGhpdExhbmUgPSB0aGlzLmZpbmRHYXRlQXRQb2ludChwLngsIHAueSwga2luZCk7XG4gICAgICBpZiAoaGl0TGFuZSAhPT0gbnVsbCkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZCA9IG51bGw7XG4gICAgICAgIHRoaXMuYXBwbHlUb2tlblRvR2F0ZShoaXRMYW5lLCBraW5kLCBzb2x1dGlvbklkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEtlZXAgaXQgc2VsZWN0ZWQgaWYgaXQgd2FzIGp1c3QgYSBxdWljayB0YXAgb24gdGhlIGNhcmQgaXRzZWxmXG4gICAgICAgIGNvbnN0IHRhcHBlZENhcmQgPSB0aGlzLnRyYXlDYXJkcy5maW5kKFxuICAgICAgICAgIChjKSA9PiBjLmtpbmQgPT09IGtpbmQgJiYgYy5zb2x1dGlvbklkID09PSBzb2x1dGlvbklkICYmIGMucmVjdC5jb250YWlucyhwLngsIHAueSksXG4gICAgICAgICk7XG4gICAgICAgIGlmICh0YXBwZWRDYXJkKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZENhcmQgPSB7IGtpbmQsIHNvbHV0aW9uSWQgfTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5yZWRyYXdUcmF5Q2FyZHMoKTtcbiAgICB9KTtcblxuICAgIC8vIENsaWNraW5nIGRpcmVjdGx5IG9uIGEgZ2F0ZSB3aGlsZSBhIGNhcmQgaXMgc2VsZWN0ZWQgc2xvdHMgaXQhXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5zZWxlY3RlZENhcmQpIHJldHVybjtcbiAgICAgIC8vIERvbid0IGludGVyY2VwdCBpZiBjbGlja2luZyBhIHRyYXkgY2FyZFxuICAgICAgaWYgKHRoaXMudHJheUNhcmRzLnNvbWUoKGMpID0+IGMucmVjdC5jb250YWlucyhwLngsIHAueSkpKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGhpdExhbmUgPSB0aGlzLmZpbmRHYXRlQXRQb2ludChwLngsIHAueSwgdGhpcy5zZWxlY3RlZENhcmQua2luZCk7XG4gICAgICBpZiAoaGl0TGFuZSAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCB7IGtpbmQsIHNvbHV0aW9uSWQgfSA9IHRoaXMuc2VsZWN0ZWRDYXJkO1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZCA9IG51bGw7XG4gICAgICAgIHRoaXMuYXBwbHlUb2tlblRvR2F0ZShoaXRMYW5lLCBraW5kLCBzb2x1dGlvbklkKTtcbiAgICAgICAgdGhpcy5yZWRyYXdUcmF5Q2FyZHMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZEdhdGVBdFBvaW50KHB4OiBudW1iZXIsIHB5OiBudW1iZXIsIGtpbmQ6IFRva2VuS2luZCk6IG51bWJlciB8IG51bGwge1xuICAgIGZvciAoY29uc3QgbGFuZSBvZiB0aGlzLmxhbmVzKSB7XG4gICAgICAvLyBHZW5lcm91cyBoaXQgYXJlYSBjb3ZlcmluZyB0aGUgZW50aXJlIGdhdGUgKyBwb2QgcmVnaW9uXG4gICAgICBjb25zdCBwYWQgPSAzNDtcbiAgICAgIGNvbnN0IHNsb3RSZWN0ID0ga2luZCA9PT0gJ3ByZXNzdXJlJyA/IGxhbmUucHJlc3N1cmVTbG90UmVjdCA6IGxhbmUua2l0U2xvdFJlY3Q7XG4gICAgICBjb25zdCBleHBhbmRlZFNsb3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKFxuICAgICAgICBzbG90UmVjdC54IC0gcGFkLFxuICAgICAgICBzbG90UmVjdC55IC0gcGFkLFxuICAgICAgICBzbG90UmVjdC53aWR0aCArIHBhZCAqIDIsXG4gICAgICAgIHNsb3RSZWN0LmhlaWdodCArIHBhZCAqIDIsXG4gICAgICApO1xuICAgICAgaWYgKGV4cGFuZGVkU2xvdC5jb250YWlucyhweCwgcHkpKSByZXR1cm4gbGFuZS5pbmRleDtcblxuICAgICAgLy8gQWxzbyBhbGxvdyBkcm9wcGluZyBhbnl3aGVyZSBvbiB0aGF0IGxhbmUncyBjb252ZXlvciBnYXRlIHpvbmVcbiAgICAgIGNvbnN0IGxhbmVHYXRlWm9uZSA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoXG4gICAgICAgIGxhbmUueCArIGxhbmUudyAqIDAuMTIsXG4gICAgICAgIGxhbmUueSAtIDE2LFxuICAgICAgICBsYW5lLncgKiAwLjc4LFxuICAgICAgICBsYW5lLmggKyAzMixcbiAgICAgICk7XG4gICAgICBpZiAobGFuZUdhdGVab25lLmNvbnRhaW5zKHB4LCBweSkpIHJldHVybiBsYW5lLmluZGV4O1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bigpOiB2b2lkIHtcbiAgICBsYWJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGxhYkF1ZGlvLnBsYXkoJ3VpJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy53YXZlSW5kZXggPSAwO1xuICAgIHRoaXMuZXh0aW5jdGlvbnMgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnNldHRsZWRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZCA9IG51bGw7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZGVtb1Nwcml0ZXMuZm9yRWFjaCgocykgPT4gcy5zZXRWaXNpYmxlKGZhbHNlKSk7XG4gICAgdGhpcy50cmVlUGFuZWwuc2V0U2V0dGxlZCh0aGlzLnNldHRsZWRJZHMpO1xuICAgIHRoaXMuc3RhcnRXYXZlKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFdhdmUoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2F2ZUluZGV4ID0gaW5kZXg7XG4gICAgY29uc3Qgd2F2ZSA9IFdBVkVTW2luZGV4XTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkID0gbnVsbDtcbiAgICB0aGlzLndhdmVRdWV1ZSA9IHdhdmUubGluZWFnZUlkcy5tYXAoKGlkKSA9PiBMSU5FQUdFX0JZX0lEW2lkXSkuZmlsdGVyKEJvb2xlYW4pO1xuXG4gICAgdGhpcy5yZWJ1aWxkTGFuZXMod2F2ZS5nYXRlcyk7XG4gICAgdGhpcy5yZWJ1aWxkVHJheUNhcmRzKHdhdmUudW5sb2NrZWRTb2x1dGlvbnMpO1xuXG4gICAgLy8gUG9wdWxhdGUgaW5pdGlhbCBwb2RzIG9udG8gbGFuZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubGFuZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLndhdmVRdWV1ZS5zaGlmdCgpO1xuICAgICAgaWYgKG5leHQpIHtcbiAgICAgICAgdGhpcy5zcGF3blBvZE9uTGFuZSh0aGlzLmxhbmVzW2ldLCBuZXh0LCBpID09PSAwID8gMC4wOCA6IDAuMDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICAgIHRoaXMubGF5b3V0QWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHRXYXZlKCk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLnBsYXkoJ3VpJyk7XG4gICAgaWYgKHRoaXMud2F2ZUluZGV4ICsgMSA8IFdBVkVTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGFydFdhdmUodGhpcy53YXZlSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaG93VmljdG9yeU92ZXJsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyTGFuZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBsYW5lIG9mIHRoaXMubGFuZXMpIHtcbiAgICAgIGxhbmUucG9kQ29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgIGxhbmUuZ2F0ZVByZXNzdXJlSWNvbi5kZXN0cm95KCk7XG4gICAgICBsYW5lLmdhdGVLaXRJY29uLmRlc3Ryb3koKTtcbiAgICAgIGxhbmUuZ2F0ZVByZXNzdXJlTGJsLmRlc3Ryb3koKTtcbiAgICAgIGxhbmUuZ2F0ZUtpdExibC5kZXN0cm95KCk7XG4gICAgICBsYW5lLmdhdGVMYWJlbC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMubGFuZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZExhbmVzKGNvdW50OiAxIHwgMik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJMYW5lcygpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcG9kQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE0KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IHBvZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHBvZEljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaWNvbl9hbmNlc3RvcicpLnNldERpc3BsYXlTaXplKDMyLCAzMik7XG4gICAgICBjb25zdCBwb2ROYW1lID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjMUYyQTM2JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgY29uc3QgcG9kQ2xhZGUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM2QzdEOEUnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBjb25zdCBwb2RDbHVlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjMkMzQTQ3JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICBwb2RDb250YWluZXIuYWRkKFtwb2RCZywgcG9kSWNvbiwgcG9kTmFtZSwgcG9kQ2xhZGUsIHBvZENsdWVdKTtcblxuICAgICAgY29uc3QgZ2F0ZVByZXNzdXJlSWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwcmVzc3VyZV9jYXJjaW5pemF0aW9uJykuc2V0RGVwdGgoMTYpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgZ2F0ZUtpdEljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFkZ2VfY2FyY2luaXphdGlvbicpLnNldERlcHRoKDE2KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGdhdGVQcmVzc3VyZUxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICdQUkVTU1VSRScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6ICcjQzk5QTQ1JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDE2KTtcbiAgICAgIGNvbnN0IGdhdGVLaXRMYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnVFJBSVQgS0lUJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM1QjlBQTknLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgICAgY29uc3QgZ2F0ZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgY291bnQgPT09IDEgPyAnU09SVEVSIEdBVEUnIDogYEdBVEUgJHtpICsgMX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI0Y1RUZFMicsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICAgIHRoaXMubGFuZXMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICB3OiA2MDAsXG4gICAgICAgIGg6IDEyMCxcbiAgICAgICAgZ2F0ZVg6IDM2MCxcbiAgICAgICAgZ2F0ZVk6IDEyMCxcbiAgICAgICAgcHJlc3N1cmVTbG90UmVjdDogbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgwLCAwLCA1NiwgNTYpLFxuICAgICAgICBraXRTbG90UmVjdDogbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgwLCAwLCA1NiwgNTYpLFxuICAgICAgICBwb2Q6IG51bGwsXG4gICAgICAgIHNsb3RzOiB7IHByZXNzdXJlOiBudWxsLCBraXQ6IG51bGwgfSxcbiAgICAgICAgZmxhc2hUaW1lcjogMCxcbiAgICAgICAgZmxhc2hDb2xvcjogMHhlMDVhNDcsXG4gICAgICAgIHJlc3Bhd25EZWxheTogMCxcbiAgICAgICAgcGVuZGluZ1Jlc3Bhd246IG51bGwsXG4gICAgICAgIHBvZENvbnRhaW5lcixcbiAgICAgICAgcG9kQmcsXG4gICAgICAgIHBvZEljb24sXG4gICAgICAgIHBvZE5hbWUsXG4gICAgICAgIHBvZENsYWRlLFxuICAgICAgICBwb2RDbHVlLFxuICAgICAgICBnYXRlUHJlc3N1cmVJY29uLFxuICAgICAgICBnYXRlS2l0SWNvbixcbiAgICAgICAgZ2F0ZVByZXNzdXJlTGJsLFxuICAgICAgICBnYXRlS2l0TGJsLFxuICAgICAgICBnYXRlTGFiZWwsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyVHJheUNhcmRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnRyYXlDYXJkcykge1xuICAgICAgYy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnRyYXlDYXJkcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVHJheUNhcmRzKHNvbHV0aW9uczogU29sdXRpb25JZFtdKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclRyYXlDYXJkcygpO1xuICAgIGNvbnN0IGtpbmRzOiBUb2tlbktpbmRbXSA9IFsncHJlc3N1cmUnLCAna2l0J107XG5cbiAgICBmb3IgKGNvbnN0IGtpbmQgb2Yga2luZHMpIHtcbiAgICAgIGZvciAoY29uc3Qgc29sSWQgb2Ygc29sdXRpb25zKSB7XG4gICAgICAgIGNvbnN0IHNvbCA9IFNPTFVUSU9OU1tzb2xJZF07XG4gICAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMik7XG4gICAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgY29uc3QgaWNvbktleSA9IGtpbmQgPT09ICdwcmVzc3VyZScgPyBgcHJlc3N1cmVfJHtzb2xJZH1gIDogYGJhZGdlXyR7c29sSWR9YDtcbiAgICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGljb25LZXkpO1xuICAgICAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMCwga2luZCA9PT0gJ3ByZXNzdXJlJyA/IHNvbC5wcmVzc3VyZVNob3J0IDogc29sLmtpdFNob3J0LCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzFGMkEzNicsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAxMTAgfSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIDAsIGtpbmQgPT09ICdwcmVzc3VyZScgPyBzb2wuc2hvcnROYW1lIDogc29sLmtpdFRyYWl0cy5zcGxpdCgnIFx1MDBCNyAnKVswXSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgICBjb2xvcjogJyM1QjZDN0MnLFxuICAgICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgICAgY29udGFpbmVyLmFkZChbYmcsIGljb24sIHRpdGxlLCBzdWJdKTtcbiAgICAgICAgY29uc3QgY2FyZDogVHJheUNhcmQgPSB7XG4gICAgICAgICAga2luZCxcbiAgICAgICAgICBzb2x1dGlvbklkOiBzb2xJZCxcbiAgICAgICAgICByZWN0OiBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKDAsIDAsIDEwMCwgNzQpLFxuICAgICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgICBiZyxcbiAgICAgICAgICBpY29uLFxuICAgICAgICAgIHRpdGxlLFxuICAgICAgICAgIHN1YixcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy50cmF5Q2FyZHMucHVzaChjYXJkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCaW5kIHBvaW50ZXJkb3duIG9uIGVhY2ggY2FyZCB2aWEgc2NlbmUgaW5wdXQgaGl0IHRlc3QgaW4gbGF5b3V0VHJheUNhcmRzXG4gICAgdGhpcy5sYXlvdXRUcmF5Q2FyZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnREcmFnZ2luZ0NhcmQoY2FyZDogVHJheUNhcmQsIHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgbGFiQXVkaW8ucGxheSgncGlja3VwJyk7XG5cbiAgICBjb25zdCBzb2wgPSBTT0xVVElPTlNbY2FyZC5zb2x1dGlvbklkXTtcbiAgICBjb25zdCBnaG9zdCA9IHRoaXMuYWRkLmNvbnRhaW5lcihweCwgcHkpLnNldERlcHRoKDU1KTtcbiAgICBjb25zdCBnQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGdCZy5maWxsU3R5bGUoMHgxZjJhMzYsIDAuMjIpO1xuICAgIGdCZy5maWxsUm91bmRlZFJlY3QoLTU0LCAtMzAsIDExMiwgNjYsIDEyKTtcbiAgICBnQmcuZmlsbFN0eWxlKDB4ZmZmZGY3LCAxKTtcbiAgICBnQmcuZmlsbFJvdW5kZWRSZWN0KC01NiwgLTM0LCAxMTIsIDY2LCAxMik7XG4gICAgZ0JnLmxpbmVTdHlsZSgzLCBzb2wuY29sb3JJbnQsIDEpO1xuICAgIGdCZy5zdHJva2VSb3VuZGVkUmVjdCgtNTYsIC0zNCwgMTEyLCA2NiwgMTIpO1xuXG4gICAgY29uc3QgaWNvbktleSA9IGNhcmQua2luZCA9PT0gJ3ByZXNzdXJlJyA/IGBwcmVzc3VyZV8ke2NhcmQuc29sdXRpb25JZH1gIDogYGJhZGdlXyR7Y2FyZC5zb2x1dGlvbklkfWA7XG4gICAgY29uc3QgZ0ljb24gPSB0aGlzLmFkZC5pbWFnZSgtMzAsIC0xLCBpY29uS2V5KS5zZXREaXNwbGF5U2l6ZSg0MCwgNDApO1xuICAgIGNvbnN0IGdMYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTgsIC0xLCBjYXJkLmtpbmQgPT09ICdwcmVzc3VyZScgPyBzb2wucHJlc3N1cmVTaG9ydCA6IHNvbC5raXRTaG9ydCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyMxRjJBMzYnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDY0IH0sXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGdob3N0LmFkZChbZ0JnLCBnSWNvbiwgZ0xibF0pO1xuICAgIGdob3N0LnNldFNjYWxlKDEuMDYpO1xuXG4gICAgdGhpcy5kcmFnU3RhdGUgPSB7XG4gICAgICBraW5kOiBjYXJkLmtpbmQsXG4gICAgICBzb2x1dGlvbklkOiBjYXJkLnNvbHV0aW9uSWQsXG4gICAgICB4OiBweCxcbiAgICAgIHk6IHB5LFxuICAgICAgZ2hvc3QsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Qb2RPbkxhbmUobGFuZTogTGFuZVJ1bnRpbWUsIGxpbmVhZ2U6IExpbmVhZ2VEZWYsIHN0YXJ0UHJvZ3Jlc3MgPSAwLjA2KTogdm9pZCB7XG4gICAgbGFuZS5wb2QgPSB7XG4gICAgICBsaW5lYWdlLFxuICAgICAgcHJvZ3Jlc3M6IHN0YXJ0UHJvZ3Jlc3MsXG4gICAgICByZXNvbHZpbmc6IGZhbHNlLFxuICAgIH07XG4gICAgbGFuZS5zbG90cyA9IHsgcHJlc3N1cmU6IG51bGwsIGtpdDogbnVsbCB9O1xuICAgIGxhbmUuZ2F0ZVByZXNzdXJlSWNvbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBsYW5lLmdhdGVLaXRJY29uLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGxhbmUucG9kTmFtZS5zZXRUZXh0KGxpbmVhZ2UubmFtZS50b1VwcGVyQ2FzZSgpKTtcbiAgICBsYW5lLnBvZENsYWRlLnNldFRleHQobGluZWFnZS5jbGFkZSk7XG4gICAgbGFuZS5wb2RDbHVlLnNldFRleHQobGluZWFnZS5uaWNoZUNsdWUpO1xuICAgIGxhbmUucG9kSWNvbi5zZXRUZXh0dXJlKCdpY29uX2FuY2VzdG9yJyk7XG4gICAgbGFuZS5wb2RDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKS5zZXRTY2FsZSgxKTtcbiAgICB0aGlzLnBvc2l0aW9uUG9kT25MYW5lKGxhbmUpO1xuICB9XG5cbiAgcHVibGljIGFwcGx5VG9rZW5Ub0dhdGUobGFuZUluZGV4OiBudW1iZXIsIGtpbmQ6IFRva2VuS2luZCwgc29sdXRpb25JZDogU29sdXRpb25JZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGxhbmUgPSB0aGlzLmxhbmVzW2xhbmVJbmRleF07XG4gICAgaWYgKCFsYW5lIHx8ICFsYW5lLnBvZCB8fCBsYW5lLnBvZC5yZXNvbHZpbmcpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHRhcmdldFNvbHV0aW9uID0gbGFuZS5wb2QubGluZWFnZS5zb2x1dGlvbklkO1xuXG4gICAgLy8gTWlzbWF0Y2ggY2hlY2sgLT4gRXh0aW5jdGlvbiAmIEJyYW5jaCBSZXNldCFcbiAgICBpZiAoc29sdXRpb25JZCAhPT0gdGFyZ2V0U29sdXRpb24pIHtcbiAgICAgIHRoaXMudHJpZ2dlckV4dGluY3Rpb24obGFuZSwgJ01JU01BVENIISBMSU5FQUdFIEVYVElOQ1QnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDb3JyZWN0IG1hdGNoIGZvciB0aGlzIHNsb3QhXG4gICAgaWYgKGtpbmQgPT09ICdwcmVzc3VyZScpIHtcbiAgICAgIGxhbmUuc2xvdHMucHJlc3N1cmUgPSBzb2x1dGlvbklkO1xuICAgICAgbGFuZS5nYXRlUHJlc3N1cmVJY29uLnNldFRleHR1cmUoYHByZXNzdXJlXyR7c29sdXRpb25JZH1gKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogbGFuZS5nYXRlUHJlc3N1cmVJY29uLFxuICAgICAgICBzY2FsZVg6IHsgZnJvbTogbGFuZS5nYXRlUHJlc3N1cmVJY29uLnNjYWxlWCAqIDEuNCwgdG86IGxhbmUuZ2F0ZVByZXNzdXJlSWNvbi5zY2FsZVggfSxcbiAgICAgICAgc2NhbGVZOiB7IGZyb206IGxhbmUuZ2F0ZVByZXNzdXJlSWNvbi5zY2FsZVkgKiAxLjQsIHRvOiBsYW5lLmdhdGVQcmVzc3VyZUljb24uc2NhbGVZIH0sXG4gICAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGxhbmUuc2xvdHMua2l0ID0gc29sdXRpb25JZDtcbiAgICAgIGxhbmUuZ2F0ZUtpdEljb24uc2V0VGV4dHVyZShgYmFkZ2VfJHtzb2x1dGlvbklkfWApLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBsYW5lLmdhdGVLaXRJY29uLFxuICAgICAgICBzY2FsZVg6IHsgZnJvbTogbGFuZS5nYXRlS2l0SWNvbi5zY2FsZVggKiAxLjQsIHRvOiBsYW5lLmdhdGVLaXRJY29uLnNjYWxlWCB9LFxuICAgICAgICBzY2FsZVk6IHsgZnJvbTogbGFuZS5nYXRlS2l0SWNvbi5zY2FsZVkgKiAxLjQsIHRvOiBsYW5lLmdhdGVLaXRJY29uLnNjYWxlWSB9LFxuICAgICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGxhYkF1ZGlvLnBsYXkoJ3NuYXAnKTtcblxuICAgIC8vIENoZWNrIGlmIEJPVEggUHJlc3N1cmUgYW5kIFRyYWl0IEtpdCBhcmUgbG9ja2VkIGluIVxuICAgIGlmIChsYW5lLnNsb3RzLnByZXNzdXJlID09PSB0YXJnZXRTb2x1dGlvbiAmJiBsYW5lLnNsb3RzLmtpdCA9PT0gdGFyZ2V0U29sdXRpb24pIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbnZlcmdlbmNlKGxhbmUpO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbnZlcmdlbmNlKGxhbmU6IExhbmVSdW50aW1lKTogdm9pZCB7XG4gICAgaWYgKCFsYW5lLnBvZCkgcmV0dXJuO1xuICAgIGxhbmUucG9kLnJlc29sdmluZyA9IHRydWU7XG4gICAgY29uc3QgbGluZWFnZSA9IGxhbmUucG9kLmxpbmVhZ2U7XG4gICAgY29uc3Qgc29sID0gU09MVVRJT05TW2xpbmVhZ2Uuc29sdXRpb25JZF07XG5cbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIGNvbnN0IGdhaW5lZCA9IDEwMCArIE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgNSkgKiAyNTtcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcbiAgICB0aGlzLnNldHRsZWRJZHMuYWRkKGxpbmVhZ2UuaWQpO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcblxuICAgIGxhbmUuZmxhc2hDb2xvciA9IHNvbC5jb2xvckludDtcbiAgICBsYW5lLmZsYXNoVGltZXIgPSAwLjQ1O1xuICAgIGxhYkF1ZGlvLnBsYXkoJ2NvbnZlcmdlJyk7XG5cbiAgICBjb25zdCBzdGFydFggPSBsYW5lLnBvZENvbnRhaW5lci54O1xuICAgIGNvbnN0IHN0YXJ0WSA9IGxhbmUucG9kQ29udGFpbmVyLnk7XG5cbiAgICAvLyBUcmFuc2Zvcm0gcG9kIGljb24gaW50byBnZW9tZXRyaWMgY29udmVyZ2VudCBzaWxob3VldHRlIGJhZGdlXG4gICAgbGFuZS5wb2RJY29uLnNldFRleHR1cmUoYGJhZGdlXyR7bGluZWFnZS5zb2x1dGlvbklkfWApO1xuICAgIHRoaXMuc3Bhd25CdXJzdChzdGFydFgsIHN0YXJ0WSwgc29sLmNvbG9ySW50LCAxNCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nQmFubmVyKHN0YXJ0WCwgc3RhcnRZIC0gMzQsIGAke3NvbC5zaG9ydE5hbWUudG9VcHBlckNhc2UoKX0hICske2dhaW5lZH1gLCBzb2wuY29sb3JIZXgpO1xuXG4gICAgLy8gTGF1bmNoIGdsb3dpbmcgY29udmVyZ2VudCBvcmIgdG8gaXRzIGV4YWN0IGxlYWYgbm9kZSBvbiB0aGUgUGh5bG9nZW5ldGljIFRyZWVcbiAgICBjb25zdCB0YXJnZXRQb3MgPSB0aGlzLnRyZWVQYW5lbC5nZXROb2RlV29ybGRQb3MobGluZWFnZS5pZCk7XG4gICAgY29uc3Qgb3JiID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzdGFydFgsIHN0YXJ0WSwgYGJhZGdlXyR7bGluZWFnZS5zb2x1dGlvbklkfWApXG4gICAgICAuc2V0RGlzcGxheVNpemUoMzQsIDM0KVxuICAgICAgLnNldERlcHRoKDUwKTtcblxuICAgIGNvbnN0IGN0cmxYID0gKHN0YXJ0WCArIHRhcmdldFBvcy54KSAqIDAuNTtcbiAgICBjb25zdCBjdHJsWSA9IE1hdGgubWluKHN0YXJ0WSwgdGFyZ2V0UG9zLnkpIC0gNjU7XG4gICAgY29uc3QgcHJveHkgPSB7IHQ6IDAgfTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBsYW5lLnBvZENvbnRhaW5lcixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgc2NhbGVYOiAxLjE1LFxuICAgICAgc2NhbGVZOiAxLjE1LFxuICAgICAgZHVyYXRpb246IDI2MCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgY29uc3QgYmFzZVNjYWxlID0gMzYgLyAxMjg7XG4gICAgY29uc3QgZW5kU2NhbGUgPSAyMiAvIDEyODtcbiAgICBvcmIuc2V0U2NhbGUoYmFzZVNjYWxlKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBwcm94eSxcbiAgICAgIHQ6IDEsXG4gICAgICBkdXJhdGlvbjogNTYwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbk91dCcsXG4gICAgICBvblVwZGF0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCB1ID0gMSAtIHByb3h5LnQ7XG4gICAgICAgIGNvbnN0IG94ID0gdSAqIHUgKiBzdGFydFggKyAyICogdSAqIHByb3h5LnQgKiBjdHJsWCArIHByb3h5LnQgKiBwcm94eS50ICogdGFyZ2V0UG9zLng7XG4gICAgICAgIGNvbnN0IG95ID0gdSAqIHUgKiBzdGFydFkgKyAyICogdSAqIHByb3h5LnQgKiBjdHJsWSArIHByb3h5LnQgKiBwcm94eS50ICogdGFyZ2V0UG9zLnk7XG4gICAgICAgIG9yYi5zZXRQb3NpdGlvbihveCwgb3kpO1xuICAgICAgICBvcmIuc2V0U2NhbGUoYmFzZVNjYWxlICsgKGVuZFNjYWxlIC0gYmFzZVNjYWxlKSAqIHByb3h5LnQpO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgb3JiLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy50cmVlUGFuZWwubWFya1NldHRsZWRBbmltYXRlZChsaW5lYWdlLmlkKTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRhcmdldFBvcy54LCB0YXJnZXRQb3MueSwgc29sLmNvbG9ySW50LCA4KTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBDbGVhciBsYW5lIGFuZCBzY2hlZHVsZSBuZXh0IGxpbmVhZ2VcbiAgICBsYW5lLnBvZCA9IG51bGw7XG4gICAgbGFuZS5zbG90cyA9IHsgcHJlc3N1cmU6IG51bGwsIGtpdDogbnVsbCB9O1xuICAgIGxhbmUuZ2F0ZVByZXNzdXJlSWNvbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBsYW5lLmdhdGVLaXRJY29uLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgbmV4dCA9IHRoaXMud2F2ZVF1ZXVlLnNoaWZ0KCkgPz8gbnVsbDtcbiAgICBpZiAobmV4dCkge1xuICAgICAgbGFuZS5wZW5kaW5nUmVzcGF3biA9IG5leHQ7XG4gICAgICBsYW5lLnJlc3Bhd25EZWxheSA9IDAuNDU7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG4gICAgdGhpcy5jaGVja1dhdmVDb21wbGV0aW9uKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJFeHRpbmN0aW9uKGxhbmU6IExhbmVSdW50aW1lLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghbGFuZS5wb2QpIHJldHVybjtcbiAgICBjb25zdCBsaW5lYWdlID0gbGFuZS5wb2QubGluZWFnZTtcbiAgICBsYW5lLnBvZC5yZXNvbHZpbmcgPSB0cnVlO1xuICAgIHRoaXMuZXh0aW5jdGlvbnMgKz0gMTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG5cbiAgICBsYW5lLmZsYXNoQ29sb3IgPSAweGM5M2EyYjtcbiAgICBsYW5lLmZsYXNoVGltZXIgPSAwLjU1O1xuICAgIGxhYkF1ZGlvLnBsYXkoJ2V4dGluY3QnKTtcblxuICAgIGNvbnN0IHB4ID0gbGFuZS5wb2RDb250YWluZXIueDtcbiAgICBjb25zdCBweSA9IGxhbmUucG9kQ29udGFpbmVyLnk7XG5cbiAgICAvLyBGb3NzaWxpemUgcG9vZiBhbmltYXRpb25cbiAgICBjb25zdCBmb3NzaWwgPSB0aGlzLmFkZC5pbWFnZShweCwgcHksICdpY29uX2Zvc3NpbCcpLnNldERpc3BsYXlTaXplKDQ0LCA0NCkuc2V0RGVwdGgoNDUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBmb3NzaWwsXG4gICAgICB5OiBweSAtIDM0LFxuICAgICAgYW5nbGU6IDI4LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZVg6IDEuMzUsXG4gICAgICBzY2FsZVk6IDEuMzUsXG4gICAgICBkdXJhdGlvbjogNjUwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBmb3NzaWwuZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zcGF3bkJ1cnN0KHB4LCBweSwgMHg5YjhiNzYsIDEwKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdCYW5uZXIocHgsIHB5IC0gMzIsIHJlYXNvbiwgJyNCODMzMjYnKTtcblxuICAgIC8vIFN1YnRsZSBjYW1lcmEgbWljcm8tc2hha2VcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNDAsIDAuMDA0KTtcblxuICAgIC8vIFJlc2V0IHRoYXQgZXhhY3QgYnJhbmNoIHNvIHRoZSBwbGF5ZXIgcmV0cmllcyBpdCFcbiAgICBsYW5lLnBvZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBsYW5lLnBvZCA9IG51bGw7XG4gICAgbGFuZS5zbG90cyA9IHsgcHJlc3N1cmU6IG51bGwsIGtpdDogbnVsbCB9O1xuICAgIGxhbmUuZ2F0ZVByZXNzdXJlSWNvbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBsYW5lLmdhdGVLaXRJY29uLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGxhbmUucGVuZGluZ1Jlc3Bhd24gPSBsaW5lYWdlO1xuICAgIGxhbmUucmVzcGF3bkRlbGF5ID0gMC41NTtcblxuICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1dhdmVDb21wbGV0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGFueUFjdGl2ZSA9IHRoaXMubGFuZXMuc29tZSgobCkgPT4gbC5wb2QgIT09IG51bGwgfHwgbC5wZW5kaW5nUmVzcGF3biAhPT0gbnVsbCk7XG4gICAgaWYgKCFhbnlBY3RpdmUgJiYgdGhpcy53YXZlUXVldWUubGVuZ3RoID09PSAwKSB7XG4gICAgICBsYWJBdWRpby5wbGF5KCd3YXZlJyk7XG4gICAgICBpZiAodGhpcy53YXZlSW5kZXggKyAxIDwgV0FWRVMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2MjAsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5zaG93V2F2ZUNsZWFyT3ZlcmxheSgpO1xuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVkUnVucyArPSAxO1xuICAgICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2ODAsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5zaG93VmljdG9yeU92ZXJsYXkoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvckludDogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjM1O1xuICAgICAgY29uc3QgZGlzdCA9IDI0ICsgTWF0aC5yYW5kb20oKSAqIDM0O1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHgsIHksICdwYXJ0aWNsZV9kb3QnKVxuICAgICAgICAuc2V0VGludChjb2xvckludClcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDcgKyBNYXRoLnJhbmRvbSgpICogNSwgNyArIE1hdGgucmFuZG9tKCkgKiA1KVxuICAgICAgICAuc2V0RGVwdGgoNDgpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYSkgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGVYOiAwLjIsXG4gICAgICAgIHNjYWxlWTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogMzYwICsgTWF0aC5yYW5kb20oKSAqIDE4MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdCYW5uZXIoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3JIZXg6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogY29sb3JIZXgsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBzdHJva2U6ICcjRkZGREY3JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNTIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogeSAtIDMwLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTAwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJlbHRPZmZzZXQgPSAodGhpcy5iZWx0T2Zmc2V0ICsgZHQgKiA0MikgJSAzMjtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kZW1vT2Zmc2V0ID0gKHRoaXMuZGVtb09mZnNldCArIGR0ICogMC4xNCkgJSAxO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLmNvbnZleW9yQXJlYS55ICsgdGhpcy5jb252ZXlvckFyZWEuaCAqIDAuNTI7XG4gICAgICB0aGlzLmRlbW9TcHJpdGVzLmZvckVhY2goKHNwciwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHAgPSAodGhpcy5kZW1vT2Zmc2V0ICsgaWR4IC8gdGhpcy5kZW1vU3ByaXRlcy5sZW5ndGgpICUgMTtcbiAgICAgICAgc3ByLnNldFBvc2l0aW9uKHRoaXMuY29udmV5b3JBcmVhLnggKyAyOCArIHAgKiAodGhpcy5jb252ZXlvckFyZWEudyAtIDU2KSwgY3kpO1xuICAgICAgICBzcHIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5yZWRyYXdDb252ZXlvcnMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZWRyYXdDb252ZXlvcnMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB3YXZlID0gV0FWRVNbdGhpcy53YXZlSW5kZXhdO1xuICAgIHRoaXMudGlja0FjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLnRpY2tBY2N1bSA+PSAxLjE1KSB7XG4gICAgICB0aGlzLnRpY2tBY2N1bSA9IDA7XG4gICAgICBpZiAodGhpcy5sYW5lcy5zb21lKChsKSA9PiBsLnBvZCAhPT0gbnVsbCkpIHtcbiAgICAgICAgbGFiQXVkaW8ucGxheSgndGljaycsIHsgdm9sdW1lOiAwLjE2IH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgbGFuZSBvZiB0aGlzLmxhbmVzKSB7XG4gICAgICBpZiAobGFuZS5mbGFzaFRpbWVyID4gMCkge1xuICAgICAgICBsYW5lLmZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCBsYW5lLmZsYXNoVGltZXIgLSBkdCk7XG4gICAgICB9XG5cbiAgICAgIGlmICghbGFuZS5wb2QgJiYgbGFuZS5wZW5kaW5nUmVzcGF3bikge1xuICAgICAgICBsYW5lLnJlc3Bhd25EZWxheSAtPSBkdDtcbiAgICAgICAgaWYgKGxhbmUucmVzcGF3bkRlbGF5IDw9IDApIHtcbiAgICAgICAgICBjb25zdCBsaW4gPSBsYW5lLnBlbmRpbmdSZXNwYXduO1xuICAgICAgICAgIGxhbmUucGVuZGluZ1Jlc3Bhd24gPSBudWxsO1xuICAgICAgICAgIHRoaXMuc3Bhd25Qb2RPbkxhbmUobGFuZSwgbGluLCAwLjA2KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAobGFuZS5wb2QgJiYgIWxhbmUucG9kLnJlc29sdmluZykge1xuICAgICAgICAvLyBHZW50bGUgc2xvd2Rvd24gaW5zaWRlIHRoZSBTb3J0ZXIgR2F0ZSBpbnNwZWN0aW9uIHpvbmUgKDAuMzQuLjAuNzIpXG4gICAgICAgIGNvbnN0IGluR2F0ZSA9IGxhbmUucG9kLnByb2dyZXNzID49IDAuMzQgJiYgbGFuZS5wb2QucHJvZ3Jlc3MgPD0gMC43MjtcbiAgICAgICAgY29uc3Qgc3BlZWRNdWx0ID0gaW5HYXRlID8gMC40NSA6IDEuMDtcbiAgICAgICAgbGFuZS5wb2QucHJvZ3Jlc3MgKz0gd2F2ZS5iZWx0U3BlZWQgKiBzcGVlZE11bHQgKiBkdDtcblxuICAgICAgICBpZiAobGFuZS5wb2QucHJvZ3Jlc3MgPj0gMC45Mikge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckV4dGluY3Rpb24obGFuZSwgJ1VOU09SVEVEISBMSU5FQUdFIEVYVElOQ1QnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBvc2l0aW9uUG9kT25MYW5lKGxhbmUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdDb252ZXlvcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25Qb2RPbkxhbmUobGFuZTogTGFuZVJ1bnRpbWUpOiB2b2lkIHtcbiAgICBpZiAoIWxhbmUucG9kKSByZXR1cm47XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNDYwO1xuICAgIGNvbnN0IHBvZFcgPSBNYXRoLm1pbigyMDgsIE1hdGgubWF4KDE0NCwgbGFuZS53ICogMC4yOCkpO1xuICAgIGNvbnN0IHBvZEggPSBjb21wYWN0ID8gNTQgOiA2ODtcbiAgICBjb25zdCB0cmFja1N0YXJ0ID0gbGFuZS54ICsgcG9kVyAqIDAuNSArIDE0O1xuICAgIGNvbnN0IHRyYWNrRW5kID0gbGFuZS54ICsgbGFuZS53IC0gcG9kVyAqIDAuNSAtIDI0O1xuICAgIGNvbnN0IHB4ID0gdHJhY2tTdGFydCArIGxhbmUucG9kLnByb2dyZXNzICogKHRyYWNrRW5kIC0gdHJhY2tTdGFydCk7XG4gICAgY29uc3QgcHkgPSBsYW5lLnkgKyBsYW5lLmggKiAwLjYyO1xuXG4gICAgbGFuZS5wb2RDb250YWluZXIuc2V0UG9zaXRpb24ocHgsIHB5KTtcblxuICAgIC8vIFJlZHJhdyBwb2QgZnJhbWUgd2l0aCBzdWJ0bGUgdXJnZW5jeSBiYXJcbiAgICBjb25zdCB1cmdlbmN5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgbGFuZS5wb2QucHJvZ3Jlc3MgLyAwLjkyKSk7XG4gICAgY29uc3QgYmFyQ29sb3IgPSB1cmdlbmN5ID4gMC43NCA/IDB4ZDk0ODNiIDogdXJnZW5jeSA+IDAuNDggPyAweGQ5OWIyNiA6IDB4MmU5ZTZiO1xuXG4gICAgbGFuZS5wb2RCZy5jbGVhcigpO1xuICAgIC8vIFNoYWRvd1xuICAgIGxhbmUucG9kQmcuZmlsbFN0eWxlKDB4MWIyNjMyLCAwLjIpO1xuICAgIGxhbmUucG9kQmcuZmlsbFJvdW5kZWRSZWN0KC1wb2RXIC8gMiArIDIsIC1wb2RIIC8gMiArIDQsIHBvZFcsIHBvZEgsIDEwKTtcbiAgICAvLyBBcmNoaXZhbCBjYXJkIGJvZHlcbiAgICBsYW5lLnBvZEJnLmZpbGxTdHlsZSgweGZmZmRmNywgMSk7XG4gICAgbGFuZS5wb2RCZy5maWxsUm91bmRlZFJlY3QoLXBvZFcgLyAyLCAtcG9kSCAvIDIsIHBvZFcsIHBvZEgsIDEwKTtcbiAgICBsYW5lLnBvZEJnLmxpbmVTdHlsZSgyLjUsIHVyZ2VuY3kgPiAwLjc0ID8gMHhkOTQ4M2IgOiAweDJjM2E0NywgMSk7XG4gICAgbGFuZS5wb2RCZy5zdHJva2VSb3VuZGVkUmVjdCgtcG9kVyAvIDIsIC1wb2RIIC8gMiwgcG9kVywgcG9kSCwgMTApO1xuXG4gICAgLy8gQm90dG9tIHByb2dyZXNzIGJhclxuICAgIGNvbnN0IGJhclcgPSBwb2RXIC0gMTY7XG4gICAgbGFuZS5wb2RCZy5maWxsU3R5bGUoMHhlNWRlYzksIDEpO1xuICAgIGxhbmUucG9kQmcuZmlsbFJvdW5kZWRSZWN0KC1iYXJXIC8gMiwgcG9kSCAvIDIgLSA4LCBiYXJXLCA0LCAyKTtcbiAgICBsYW5lLnBvZEJnLmZpbGxTdHlsZShiYXJDb2xvciwgMSk7XG4gICAgbGFuZS5wb2RCZy5maWxsUm91bmRlZFJlY3QoLWJhclcgLyAyLCBwb2RIIC8gMiAtIDgsIGJhclcgKiAoMSAtIHVyZ2VuY3kpLCA0LCAyKTtcblxuICAgIGNvbnN0IGljb25TaXplID0gY29tcGFjdCA/IDI2IDogMzQ7XG4gICAgbGFuZS5wb2RJY29uLnNldFBvc2l0aW9uKC1wb2RXIC8gMiArIGljb25TaXplICogMC42NSArIDYsIC00KS5zZXREaXNwbGF5U2l6ZShpY29uU2l6ZSwgaWNvblNpemUpO1xuICAgIGNvbnN0IHRleHRYID0gLXBvZFcgLyAyICsgaWNvblNpemUgKyAxODtcbiAgICBjb25zdCBtYXhUZXh0VyA9IHBvZFcgLSBpY29uU2l6ZSAtIDI0O1xuICAgIGxhbmUucG9kTmFtZVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0UG9zaXRpb24odGV4dFgsIC1wb2RIICogMC4yMik7XG4gICAgbGFuZS5wb2RDbGFkZVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbih0ZXh0WCwgLXBvZEggKiAwLjAxKTtcbiAgICBsYW5lLnBvZENsdWVcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzlweCcgOiAnMTFweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChtYXhUZXh0VylcbiAgICAgIC5zZXRQb3NpdGlvbih0ZXh0WCwgcG9kSCAqIDAuMik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHQoKTogdm9pZCB7XG4gICAgY29uc3Qgd2F2ZSA9IFdBVkVTW3RoaXMud2F2ZUluZGV4XTtcbiAgICB0aGlzLndhdmVCYWRnZVRleHQuc2V0VGV4dChgV0FWRSAke3dhdmUud2F2ZX0vJHtXQVZFUy5sZW5ndGh9IFx1MDBCNyAke3dhdmUudGl0bGUudG9VcHBlckNhc2UoKX1gKTtcbiAgICB0aGlzLnNldHRsZWRUZXh0LnNldFRleHQoYFNFVFRMRUQgJHt0aGlzLnNldHRsZWRJZHMuc2l6ZX0vJHtMSU5FQUdFUy5sZW5ndGh9YCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRUZXh0KHRoaXMuc3RyZWFrID49IDIgPyBgU1RSRUFLIFx1MDBENyR7dGhpcy5zdHJlYWt9YCA6ICcnKTtcbiAgICB0aGlzLmluc3RydWN0aW9uVGV4dC5zZXRUZXh0KHdhdmUuc3VidGl0bGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRBbGwoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA4NjA7XG5cbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgICBjb25zdCBodWRIID0gY29tcGFjdCA/IDM4IDogNDg7XG4gICAgY29uc3QgdG9wWSA9IHBhZCArIGh1ZEggKyAoY29tcGFjdCA/IDYgOiAxMCk7XG4gICAgY29uc3QgYXZhaWxIID0gaCAtIHRvcFkgLSBwYWQ7XG5cbiAgICAvLyBSaWdodCBzaWRlIFRyZWUgUGFuZWwgKH4yOSUgd2lkdGgsIGNsYW1wZWQpXG4gICAgY29uc3QgdHJlZVcgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKHcgKiAwLjI5LCAyMDAsIDM0MCkpO1xuICAgIGNvbnN0IHBsYXlXID0gdyAtIHRyZWVXIC0gcGFkICogMztcblxuICAgIHRoaXMucGxheUFyZWEgPSB7IHg6IHBhZCwgeTogdG9wWSwgdzogcGxheVcsIGg6IGF2YWlsSCB9O1xuICAgIHRoaXMudHJlZUFyZWEgPSB7IHg6IHBhZCAqIDIgKyBwbGF5VywgeTogdG9wWSwgdzogdHJlZVcsIGg6IGF2YWlsSCB9O1xuXG4gICAgY29uc3QgY29udmV5b3JIID0gTWF0aC5yb3VuZChhdmFpbEggKiAoY29tcGFjdCA/IDAuNTYgOiAwLjU0KSk7XG4gICAgY29uc3QgdHJheUdhcCA9IGNvbXBhY3QgPyA4IDogMTI7XG4gICAgdGhpcy5jb252ZXlvckFyZWEgPSB7IHg6IHBhZCwgeTogdG9wWSwgdzogcGxheVcsIGg6IGNvbnZleW9ySCB9O1xuICAgIHRoaXMudHJheUFyZWEgPSB7XG4gICAgICB4OiBwYWQsXG4gICAgICB5OiB0b3BZICsgY29udmV5b3JIICsgdHJheUdhcCxcbiAgICAgIHc6IHBsYXlXLFxuICAgICAgaDogYXZhaWxIIC0gY29udmV5b3JIIC0gdHJheUdhcCxcbiAgICB9O1xuXG4gICAgLy8gRHJhdyB3YXJtIGFyY2hpdmFsIHBhcmNobWVudCBiYWNrZ3JvdW5kICsgZHJhZnRpbmcgZ3JpZFxuICAgIHRoaXMuYmdHZnguY2xlYXIoKTtcbiAgICB0aGlzLmJnR2Z4LmZpbGxTdHlsZSgweGY1ZWZlMiwgMSk7XG4gICAgdGhpcy5iZ0dmeC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIHRoaXMuYmdHZngubGluZVN0eWxlKDEsIDB4ZTVkY2M3LCAwLjg1KTtcbiAgICBjb25zdCBncmlkU3RlcCA9IGNvbXBhY3QgPyAyOCA6IDM2O1xuICAgIGZvciAobGV0IGd4ID0gMDsgZ3ggPCB3OyBneCArPSBncmlkU3RlcCkgdGhpcy5iZ0dmeC5saW5lQmV0d2VlbihneCwgMCwgZ3gsIGgpO1xuICAgIGZvciAobGV0IGd5ID0gMDsgZ3kgPCBoOyBneSArPSBncmlkU3RlcCkgdGhpcy5iZ0dmeC5saW5lQmV0d2VlbigwLCBneSwgdywgZ3kpO1xuXG4gICAgLy8gU3VidGxlIG11c2V1bSBibHVlcHJpbnQgYm9yZGVyXG4gICAgdGhpcy5iZ0dmeC5saW5lU3R5bGUoMiwgMHhkNGM2YTgsIDAuOSk7XG4gICAgdGhpcy5iZ0dmeC5zdHJva2VSZWN0KDYsIDYsIHcgLSAxMiwgaCAtIDEyKTtcblxuICAgIC8vIFRvcCBIVUQgYmFyXG4gICAgdGhpcy5odWRHZnguY2xlYXIoKTtcbiAgICBjb25zdCBodWRMZWZ0SW5zZXQgPSBjb21wYWN0ID8gNTIgOiBwYWQ7IC8vIENsZWFyIHRvcC1sZWZ0IGhvc3QgUGxheSBtZW51IG9uIHBob25lc1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZSgweDFmMmEzNiwgMC45Nik7XG4gICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KGh1ZExlZnRJbnNldCwgcGFkICogMC42LCB3IC0gaHVkTGVmdEluc2V0IC0gcGFkLCBodWRILCAxMCk7XG5cbiAgICBjb25zdCBodWRDeSA9IHBhZCAqIDAuNiArIGh1ZEggKiAwLjU7XG4gICAgdGhpcy53YXZlQmFkZ2VUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihodWRMZWZ0SW5zZXQgKyAxNCwgaHVkQ3kpO1xuXG4gICAgLy8gQ2VudGVyIHBpbGxzIGluc2lkZSBIVURcbiAgICBjb25zdCBtaWRMZWZ0ID0gaHVkTGVmdEluc2V0ICsgKHcgLSBodWRMZWZ0SW5zZXQgLSBwYWQpICogMC41MjtcbiAgICB0aGlzLnNldHRsZWRUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRDb2xvcignI0U4QzU2RScpXG4gICAgICAuc2V0UG9zaXRpb24obWlkTGVmdCwgaHVkQ3kpO1xuICAgIHRoaXMuc2NvcmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRDb2xvcignI0Y1RUZFMicpXG4gICAgICAuc2V0UG9zaXRpb24obWlkTGVmdCArIChjb21wYWN0ID8gMTEyIDogMTQ2KSwgaHVkQ3kpO1xuICAgIHRoaXMuc3RyZWFrVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24obWlkTGVmdCArIChjb21wYWN0ID8gMTk2IDogMjQ4KSwgaHVkQ3kpO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gb24gcmlnaHQgZWRnZSBvZiBIVURcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDc2IDogOTI7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyAyOCA6IDMyO1xuICAgIGNvbnN0IGJ0blggPSB3IC0gcGFkIC0gYnRuVyAqIDAuNSAtIDg7XG4gICAgdGhpcy5tdXRlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsU3R5bGUoMHgzMjQ2NTgsIDEpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdChidG5YIC0gYnRuVyAvIDIsIGh1ZEN5IC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDcpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmxpbmVTdHlsZSgxLjUsIDB4Yzk5YTQ1LCAwLjg1KTtcbiAgICB0aGlzLm11dGVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChidG5YIC0gYnRuVyAvIDIsIGh1ZEN5IC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDcpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4Jykuc2V0UG9zaXRpb24oYnRuWCwgaHVkQ3kpO1xuICAgIHRoaXMubXV0ZUJ0blpvbmUuc2V0UG9zaXRpb24oYnRuWCwgaHVkQ3kpLnNldFNpemUoYnRuVyArIDgsIE1hdGgubWF4KDQ0LCBidG5IKSk7XG5cbiAgICAvLyBJbnN0cnVjdGlvbiBzdWJ0aXRsZSBhdCB0b3Agb2YgY29udmV5b3Igem9uZSAoZGVza3RvcCBvbmx5IHNvIGNvbXBhY3QgbW9iaWxlIGdhdGVzIGhhdmUgZ2VuZXJvdXMgaGVhZHJvb20pXG4gICAgdGhpcy5pbnN0cnVjdGlvblRleHRcbiAgICAgIC5zZXRWaXNpYmxlKCFjb21wYWN0ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpXG4gICAgICAuc2V0Rm9udFNpemUoJzEzcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY29udmV5b3JBcmVhLnggKyB0aGlzLmNvbnZleW9yQXJlYS53ICogMC41LCB0aGlzLmNvbnZleW9yQXJlYS55ICsgMTQpO1xuXG4gICAgLy8gTGF5b3V0IFBoeWxvZ2VuZXRpYyBUcmVlIFBhbmVsXG4gICAgdGhpcy50cmVlUGFuZWwubGF5b3V0KHRoaXMudHJlZUFyZWEueCwgdGhpcy50cmVlQXJlYS55LCB0aGlzLnRyZWVBcmVhLncsIHRoaXMudHJlZUFyZWEuaCk7XG5cbiAgICAvLyBMYXlvdXQgQ29udmV5b3IgTGFuZXNcbiAgICB0aGlzLmxheW91dExhbmVzKCk7XG4gICAgdGhpcy5yZWRyYXdDb252ZXlvcnMoKTtcblxuICAgIC8vIExheW91dCBUcmF5IENhcmRzXG4gICAgdGhpcy5sYXlvdXRUcmF5Q2FyZHMoKTtcblxuICAgIC8vIFJlLWNlbnRlciBvdmVybGF5cyBpZiB2aXNpYmxlXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB0aGlzLmJ1aWxkVGl0bGVPdmVybGF5KCk7XG4gICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICd3YXZlX2NsZWFyJykgdGhpcy5zaG93V2F2ZUNsZWFyT3ZlcmxheSgpO1xuICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHRoaXMuc2hvd1ZpY3RvcnlPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dExhbmVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5sYW5lcy5sZW5ndGg7XG4gICAgaWYgKGNvdW50ID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5zY2FsZS5oZWlnaHQgPCA0NjA7XG4gICAgY29uc3QgaGVhZGVyT2ZmID0gY29tcGFjdCA/IDIyIDogMzA7XG4gICAgY29uc3QgdXNhYmxlSCA9IHRoaXMuY29udmV5b3JBcmVhLmggLSBoZWFkZXJPZmY7XG4gICAgY29uc3QgZ2FwID0gY291bnQgPT09IDIgPyAoY29tcGFjdCA/IDEwIDogMTYpIDogMDtcbiAgICBjb25zdCBsYW5lSCA9ICh1c2FibGVIIC0gZ2FwKSAvIGNvdW50O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBsYW5lID0gdGhpcy5sYW5lc1tpXTtcbiAgICAgIGxhbmUueCA9IHRoaXMuY29udmV5b3JBcmVhLng7XG4gICAgICBsYW5lLnkgPSB0aGlzLmNvbnZleW9yQXJlYS55ICsgaGVhZGVyT2ZmICsgaSAqIChsYW5lSCArIGdhcCk7XG4gICAgICBsYW5lLncgPSB0aGlzLmNvbnZleW9yQXJlYS53O1xuICAgICAgbGFuZS5oID0gbGFuZUg7XG4gICAgICBsYW5lLmdhdGVYID0gbGFuZS54ICsgbGFuZS53ICogMC42MjtcbiAgICAgIGxhbmUuZ2F0ZVkgPSBsYW5lLnkgKyBsYW5lLmggKiAwLjI0O1xuXG4gICAgICBjb25zdCBzbG90U2l6ZSA9IGNvbXBhY3QgPyBNYXRoLm1pbig0NCwgbGFuZUggKiAwLjQ0KSA6IE1hdGgubWluKDU2LCBsYW5lSCAqIDAuMzgpO1xuICAgICAgY29uc3Qgc2xvdEdhcCA9IGNvbXBhY3QgPyAxNCA6IDIwO1xuXG4gICAgICBsYW5lLnByZXNzdXJlU2xvdFJlY3Quc2V0VG8oXG4gICAgICAgIGxhbmUuZ2F0ZVggLSBzbG90U2l6ZSAtIHNsb3RHYXAgKiAwLjUsXG4gICAgICAgIGxhbmUuZ2F0ZVkgLSBzbG90U2l6ZSAqIDAuNDIsXG4gICAgICAgIHNsb3RTaXplLFxuICAgICAgICBzbG90U2l6ZSxcbiAgICAgICk7XG4gICAgICBsYW5lLmtpdFNsb3RSZWN0LnNldFRvKFxuICAgICAgICBsYW5lLmdhdGVYICsgc2xvdEdhcCAqIDAuNSxcbiAgICAgICAgbGFuZS5nYXRlWSAtIHNsb3RTaXplICogMC40MixcbiAgICAgICAgc2xvdFNpemUsXG4gICAgICAgIHNsb3RTaXplLFxuICAgICAgKTtcblxuICAgICAgbGFuZS5nYXRlUHJlc3N1cmVJY29uXG4gICAgICAgIC5zZXRQb3NpdGlvbihsYW5lLnByZXNzdXJlU2xvdFJlY3QuY2VudGVyWCwgbGFuZS5wcmVzc3VyZVNsb3RSZWN0LmNlbnRlclkpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZShzbG90U2l6ZSAtIDgsIHNsb3RTaXplIC0gOCk7XG4gICAgICBsYW5lLmdhdGVLaXRJY29uXG4gICAgICAgIC5zZXRQb3NpdGlvbihsYW5lLmtpdFNsb3RSZWN0LmNlbnRlclgsIGxhbmUua2l0U2xvdFJlY3QuY2VudGVyWSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKHNsb3RTaXplIC0gOCwgc2xvdFNpemUgLSA4KTtcblxuICAgICAgbGFuZS5nYXRlUHJlc3N1cmVMYmxcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKGxhbmUucHJlc3N1cmVTbG90UmVjdC5jZW50ZXJYLCBsYW5lLnByZXNzdXJlU2xvdFJlY3QueSAtIDgpO1xuICAgICAgbGFuZS5nYXRlS2l0TGJsXG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzlweCcgOiAnMTBweCcpXG4gICAgICAgIC5zZXRQb3NpdGlvbihsYW5lLmtpdFNsb3RSZWN0LmNlbnRlclgsIGxhbmUua2l0U2xvdFJlY3QueSAtIDgpO1xuICAgICAgbGFuZS5nYXRlTGFiZWxcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMXB4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKGxhbmUuZ2F0ZVgsIGxhbmUucHJlc3N1cmVTbG90UmVjdC55IC0gKGNvbXBhY3QgPyAyMCA6IDIzKSk7XG5cbiAgICAgIGlmIChsYW5lLnBvZCkgdGhpcy5wb3NpdGlvblBvZE9uTGFuZShsYW5lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0NvbnZleW9ycygpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgY29udGFpbmVyIHBsYXRlIGZvciBjb252ZXlvciBiYXlcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxTdHlsZSgweGVkZTRkMCwgMC43Mik7XG4gICAgdGhpcy5jb252ZXlvckdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmNvbnZleW9yQXJlYS54LFxuICAgICAgdGhpcy5jb252ZXlvckFyZWEueSxcbiAgICAgIHRoaXMuY29udmV5b3JBcmVhLncsXG4gICAgICB0aGlzLmNvbnZleW9yQXJlYS5oLFxuICAgICAgMTQsXG4gICAgKTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmxpbmVTdHlsZSgxLjUsIDB4Y2FiY2EwLCAwLjkpO1xuICAgIHRoaXMuY29udmV5b3JHZnguc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmNvbnZleW9yQXJlYS54LFxuICAgICAgdGhpcy5jb252ZXlvckFyZWEueSxcbiAgICAgIHRoaXMuY29udmV5b3JBcmVhLncsXG4gICAgICB0aGlzLmNvbnZleW9yQXJlYS5oLFxuICAgICAgMTQsXG4gICAgKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gRHJhdyBhIHNpbmdsZSBjbGVhbiBkZWNvcmF0aXZlIGJlbHQgZm9yIHRpdGxlIHNjcmVlblxuICAgICAgY29uc3QgYnggPSB0aGlzLmNvbnZleW9yQXJlYS54ICsgMTg7XG4gICAgICBjb25zdCBidyA9IHRoaXMuY29udmV5b3JBcmVhLncgLSAzNjtcbiAgICAgIGNvbnN0IGJ5ID0gdGhpcy5jb252ZXlvckFyZWEueSArIHRoaXMuY29udmV5b3JBcmVhLmggKiAwLjUyIC0gMjI7XG4gICAgICB0aGlzLmRyYXdCZWx0U3RyaXAoYngsIGJ5LCBidywgNDQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGFjdGl2ZUtpbmQgPSB0aGlzLmRyYWdTdGF0ZT8ua2luZCA/PyB0aGlzLnNlbGVjdGVkQ2FyZD8ua2luZCA/PyBudWxsO1xuXG4gICAgZm9yIChjb25zdCBsYW5lIG9mIHRoaXMubGFuZXMpIHtcbiAgICAgIGNvbnN0IGJlbHRIID0gTWF0aC5taW4oNTAsIGxhbmUuaCAqIDAuMzYpO1xuICAgICAgY29uc3QgYmVsdFkgPSBsYW5lLnkgKyBsYW5lLmggKiAwLjYyIC0gYmVsdEggKiAwLjU7XG4gICAgICBjb25zdCBiZWx0WCA9IGxhbmUueCArIDEyO1xuICAgICAgY29uc3QgYmVsdFcgPSBsYW5lLncgLSAyNDtcblxuICAgICAgdGhpcy5kcmF3QmVsdFN0cmlwKGJlbHRYLCBiZWx0WSwgYmVsdFcsIGJlbHRIKTtcblxuICAgICAgLy8gUmlnaHQtZW5kIEV4dGluY3Rpb24gQ2h1dGUgaGF6YXJkIHpvbmVcbiAgICAgIGNvbnN0IGNodXRlVyA9IDIyO1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5maWxsU3R5bGUoMHhjOTNhMmIsIDAuODUpO1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5maWxsUm91bmRlZFJlY3QoYmVsdFggKyBiZWx0VyAtIGNodXRlVywgYmVsdFkgLSAyLCBjaHV0ZVcsIGJlbHRIICsgNCwgNik7XG5cbiAgICAgIC8vIFNvcnRlciBHYXRlIEFyY2ggRnJhbWVcbiAgICAgIGNvbnN0IGFyY2hXID0gbGFuZS5raXRTbG90UmVjdC5yaWdodCAtIGxhbmUucHJlc3N1cmVTbG90UmVjdC54ICsgMjg7XG4gICAgICBjb25zdCBhcmNoWCA9IGxhbmUuZ2F0ZVggLSBhcmNoVyAqIDAuNTtcbiAgICAgIGNvbnN0IGFyY2hZID0gbGFuZS5wcmVzc3VyZVNsb3RSZWN0LnkgLSAzMjtcbiAgICAgIGNvbnN0IGFyY2hIID0gYmVsdFkgKyBiZWx0SCAtIGFyY2hZICsgODtcblxuICAgICAgY29uc3QgYm9yZGVyQ29sID0gbGFuZS5mbGFzaFRpbWVyID4gMCA/IGxhbmUuZmxhc2hDb2xvciA6IDB4MmMzYTQ3O1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5maWxsU3R5bGUoMHgyYzNhNDcsIGxhbmUuZmxhc2hUaW1lciA+IDAgPyAwLjI1IDogMC4xMik7XG4gICAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxSb3VuZGVkUmVjdChhcmNoWCwgYXJjaFksIGFyY2hXLCBhcmNoSCwgMTIpO1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5saW5lU3R5bGUoMywgYm9yZGVyQ29sLCAwLjk1KTtcbiAgICAgIHRoaXMuY29udmV5b3JHZnguc3Ryb2tlUm91bmRlZFJlY3QoYXJjaFgsIGFyY2hZLCBhcmNoVywgYXJjaEgsIDEyKTtcblxuICAgICAgLy8gR2F0ZSB0b3AgaGVhZGVyIHBpbGxcbiAgICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFN0eWxlKGJvcmRlckNvbCwgMSk7XG4gICAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxSb3VuZGVkUmVjdChsYW5lLmdhdGVYIC0gNTIsIGFyY2hZICsgMiwgMTA0LCAxOCwgNik7XG5cbiAgICAgIC8vIERyYXcgUHJlc3N1cmUgJiBUcmFpdCBLaXQgZHJvcCBzb2NrZXRzXG4gICAgICB0aGlzLmRyYXdHYXRlU2xvdChcbiAgICAgICAgbGFuZS5wcmVzc3VyZVNsb3RSZWN0LFxuICAgICAgICBsYW5lLnNsb3RzLnByZXNzdXJlLFxuICAgICAgICBhY3RpdmVLaW5kID09PSAncHJlc3N1cmUnLFxuICAgICAgICAweGM5OWE0NSxcbiAgICAgICk7XG4gICAgICB0aGlzLmRyYXdHYXRlU2xvdChcbiAgICAgICAgbGFuZS5raXRTbG90UmVjdCxcbiAgICAgICAgbGFuZS5zbG90cy5raXQsXG4gICAgICAgIGFjdGl2ZUtpbmQgPT09ICdraXQnLFxuICAgICAgICAweDFlODhhOCxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmVsdFN0cmlwKHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEJlbHQgaG91c2luZ1xuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFN0eWxlKDB4MmMzYTQ3LCAxKTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCBoICogMC40NSk7XG4gICAgdGhpcy5jb252ZXlvckdmeC5saW5lU3R5bGUoMi41LCAweGM5OWE0NSwgMC45KTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIGggKiAwLjQ1KTtcblxuICAgIC8vIEFuaW1hdGVkIGRpcmVjdGlvbmFsIGNoZXZyb25zXG4gICAgdGhpcy5jb252ZXlvckdmeC5saW5lU3R5bGUoMi41LCAweDRiNjI3OCwgMC44KTtcbiAgICBjb25zdCBzcGFjaW5nID0gMzI7XG4gICAgY29uc3Qgc3RhcnRYID0geCArIDIyICsgdGhpcy5iZWx0T2Zmc2V0O1xuICAgIGNvbnN0IGN5ID0geSArIGggKiAwLjU7XG4gICAgY29uc3QgY2ggPSBoICogMC4yNjtcbiAgICBmb3IgKGxldCBjeCA9IHN0YXJ0WDsgY3ggPCB4ICsgdyAtIDI4OyBjeCArPSBzcGFjaW5nKSB7XG4gICAgICB0aGlzLmNvbnZleW9yR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5tb3ZlVG8oY3ggLSA2LCBjeSAtIGNoKTtcbiAgICAgIHRoaXMuY29udmV5b3JHZngubGluZVRvKGN4ICsgNCwgY3kpO1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5saW5lVG8oY3ggLSA2LCBjeSArIGNoKTtcbiAgICAgIHRoaXMuY29udmV5b3JHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIEJyYXNzIHJvbGxlciBodWJzIGF0IGVhY2ggZW5kXG4gICAgdGhpcy5jb252ZXlvckdmeC5maWxsU3R5bGUoMHhjOTlhNDUsIDEpO1xuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbENpcmNsZSh4ICsgaCAqIDAuNDUsIGN5LCA1KTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxDaXJjbGUoeCArIHcgLSBoICogMC40NSwgY3ksIDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2F0ZVNsb3QoXG4gICAgcmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlLFxuICAgIGZpbGxlZFNvbDogU29sdXRpb25JZCB8IG51bGwsXG4gICAgaGlnaGxpZ2h0OiBib29sZWFuLFxuICAgIGFjY2VudDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzb2wgPSBmaWxsZWRTb2wgPyBTT0xVVElPTlNbZmlsbGVkU29sXSA6IG51bGw7XG4gICAgY29uc3QgZmlsbENvbCA9IHNvbCA/IHNvbC5jb2xvckludCA6IGhpZ2hsaWdodCA/IGFjY2VudCA6IDB4ZmZmZGY3O1xuICAgIGNvbnN0IGZpbGxBbHBoYSA9IHNvbCA/IDAuMjIgOiBoaWdobGlnaHQgPyAwLjIyIDogMC45MjtcbiAgICBjb25zdCBzdHJva2VDb2wgPSBzb2wgPyBzb2wuY29sb3JJbnQgOiBoaWdobGlnaHQgPyBhY2NlbnQgOiAweDVjNzE4NTtcblxuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFN0eWxlKGZpbGxDb2wsIGZpbGxBbHBoYSk7XG4gICAgdGhpcy5jb252ZXlvckdmeC5maWxsUm91bmRlZFJlY3QocmVjdC54LCByZWN0LnksIHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0LCAxMCk7XG4gICAgdGhpcy5jb252ZXlvckdmeC5saW5lU3R5bGUoaGlnaGxpZ2h0ID8gMy41IDogMiwgc3Ryb2tlQ29sLCAxKTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHJlY3QueCwgcmVjdC55LCByZWN0LndpZHRoLCByZWN0LmhlaWdodCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRUcmF5Q2FyZHMoKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLnRyYXlBcmVhO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnNjYWxlLmhlaWdodCA8IDQ2MDtcbiAgICBjb25zdCBoYWxmR2FwID0gY29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBoYWxmVyA9ICh3IC0gaGFsZkdhcCkgKiAwLjU7XG5cbiAgICB0aGlzLnRyYXlHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzaG93VHJheSA9IHRoaXMuc2NyZWVuICE9PSAndGl0bGUnO1xuICAgIHRoaXMudHJheUxlZnRIZWFkZXIuc2V0VmlzaWJsZShzaG93VHJheSk7XG4gICAgdGhpcy50cmF5UmlnaHRIZWFkZXIuc2V0VmlzaWJsZShzaG93VHJheSk7XG5cbiAgICBpZiAoIXNob3dUcmF5KSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTGVmdCBkb2NrOiBTZWxlY3Rpb24gUHJlc3N1cmVzXG4gICAgdGhpcy50cmF5R2Z4LmZpbGxTdHlsZSgweGVmZTZkNCwgMC45Mik7XG4gICAgdGhpcy50cmF5R2Z4LmZpbGxSb3VuZGVkUmVjdCh4LCB5LCBoYWxmVywgaCwgMTQpO1xuICAgIHRoaXMudHJheUdmeC5saW5lU3R5bGUoMiwgMHhjOTlhNDUsIDAuNyk7XG4gICAgdGhpcy50cmF5R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIGhhbGZXLCBoLCAxNCk7XG5cbiAgICAvLyBSaWdodCBkb2NrOiBDb252ZXJnZW50IFRyYWl0IEtpdHNcbiAgICB0aGlzLnRyYXlHZnguZmlsbFN0eWxlKDB4ZThlZWYwLCAwLjkyKTtcbiAgICB0aGlzLnRyYXlHZnguZmlsbFJvdW5kZWRSZWN0KHggKyBoYWxmVyArIGhhbGZHYXAsIHksIGhhbGZXLCBoLCAxNCk7XG4gICAgdGhpcy50cmF5R2Z4LmxpbmVTdHlsZSgyLCAweDNiN2E4YywgMC43KTtcbiAgICB0aGlzLnRyYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QoeCArIGhhbGZXICsgaGFsZkdhcCwgeSwgaGFsZlcsIGgsIDE0KTtcblxuICAgIGNvbnN0IGhlYWRlckggPSBjb21wYWN0ID8gMjIgOiAzMDtcbiAgICB0aGlzLnRyYXlMZWZ0SGVhZGVyXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbih4ICsgMTIsIHkgKyBoZWFkZXJIICogMC41NSk7XG4gICAgdGhpcy50cmF5UmlnaHRIZWFkZXJcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHggKyBoYWxmVyArIGhhbGZHYXAgKyAxMiwgeSArIGhlYWRlckggKiAwLjU1KTtcblxuICAgIGNvbnN0IGxheW91dERvY2sgPSAoa2luZDogVG9rZW5LaW5kLCBkb2NrWDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBjYXJkcyA9IHRoaXMudHJheUNhcmRzLmZpbHRlcigoYykgPT4gYy5raW5kID09PSBraW5kKTtcbiAgICAgIGlmIChjYXJkcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgICAgY29uc3QgaW5uZXJQYWQgPSBjb21wYWN0ID8gOCA6IDEyO1xuICAgICAgY29uc3QgdXNhYmxlVyA9IGhhbGZXIC0gaW5uZXJQYWQgKiAyO1xuICAgICAgY29uc3QgdXNhYmxlSCA9IGggLSBoZWFkZXJIIC0gaW5uZXJQYWQ7XG4gICAgICBjb25zdCBjb2xzID0gY2FyZHMubGVuZ3RoIDw9IDIgPyAyIDogY2FyZHMubGVuZ3RoIDw9IDQgPyAyIDogMztcbiAgICAgIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwoY2FyZHMubGVuZ3RoIC8gY29scyk7XG4gICAgICBjb25zdCBjZWxsR2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICAgIGNvbnN0IGNhcmRXID0gKHVzYWJsZVcgLSBjZWxsR2FwICogKGNvbHMgLSAxKSkgLyBjb2xzO1xuICAgICAgY29uc3QgcmF3Q2FyZEggPSAodXNhYmxlSCAtIGNlbGxHYXAgKiAocm93cyAtIDEpKSAvIHJvd3M7XG4gICAgICBjb25zdCBtYXhDYXJkSCA9IGNvbXBhY3QgPyA2NCA6IDEwMjtcbiAgICAgIGNvbnN0IGNhcmRIID0gTWF0aC5tYXgoNDYsIE1hdGgubWluKG1heENhcmRILCByYXdDYXJkSCkpO1xuICAgICAgY29uc3QgdG90YWxHcmlkSCA9IHJvd3MgKiBjYXJkSCArIChyb3dzIC0gMSkgKiBjZWxsR2FwO1xuICAgICAgY29uc3Qgc3RhcnRZID0geSArIGhlYWRlckggKyBNYXRoLm1heCgwLCAodXNhYmxlSCAtIHRvdGFsR3JpZEgpICogMC41KTtcblxuICAgICAgY2FyZHMuZm9yRWFjaCgoY2FyZCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGNvbCA9IGlkeCAlIGNvbHM7XG4gICAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaWR4IC8gY29scyk7XG4gICAgICAgIGNvbnN0IGN4ID0gZG9ja1ggKyBpbm5lclBhZCArIGNvbCAqIChjYXJkVyArIGNlbGxHYXApO1xuICAgICAgICBjb25zdCBjeSA9IHN0YXJ0WSArIHJvdyAqIChjYXJkSCArIGNlbGxHYXApO1xuXG4gICAgICAgIGNhcmQucmVjdC5zZXRUbyhjeCwgY3ksIGNhcmRXLCBjYXJkSCk7XG4gICAgICAgIGNhcmQuY29udGFpbmVyLnNldFBvc2l0aW9uKGN4LCBjeSk7XG5cbiAgICAgICAgY29uc3QgaWNvblNpemUgPSBNYXRoLm1pbihjb21wYWN0ID8gMzQgOiA1MCwgY2FyZEggLSAxMiwgY2FyZFcgKiAwLjM0KTtcbiAgICAgICAgY29uc3QgaG9yaXpvbnRhbCA9IGNhcmRXID49IDExODtcblxuICAgICAgICBpZiAoaG9yaXpvbnRhbCkge1xuICAgICAgICAgIGNhcmQuaWNvbi5zZXRQb3NpdGlvbihpY29uU2l6ZSAqIDAuNSArIDEwLCBjYXJkSCAqIDAuNSkuc2V0RGlzcGxheVNpemUoaWNvblNpemUsIGljb25TaXplKTtcbiAgICAgICAgICBjb25zdCB0eCA9IGljb25TaXplICsgMTYgKyAoY2FyZFcgLSBpY29uU2l6ZSAtIDIyKSAqIDAuNTtcbiAgICAgICAgICBjYXJkLnRpdGxlXG4gICAgICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgICAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gaWNvblNpemUgLSAyMilcbiAgICAgICAgICAgIC5zZXRQb3NpdGlvbih0eCwgY2FyZEggKiAoY29tcGFjdCA/IDAuNCA6IDAuMzYpKTtcbiAgICAgICAgICBjYXJkLnN1YlxuICAgICAgICAgICAgLnNldFZpc2libGUoY2FyZEggPj0gNTIpXG4gICAgICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzExcHgnKVxuICAgICAgICAgICAgLnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSBpY29uU2l6ZSAtIDIyKVxuICAgICAgICAgICAgLnNldFBvc2l0aW9uKHR4LCBjYXJkSCAqIDAuNjgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNhcmQuaWNvbi5zZXRQb3NpdGlvbihjYXJkVyAqIDAuNSwgaWNvblNpemUgKiAwLjUgKyA1KS5zZXREaXNwbGF5U2l6ZShpY29uU2l6ZSwgaWNvblNpemUpO1xuICAgICAgICAgIGNhcmQudGl0bGVcbiAgICAgICAgICAgIC5zZXRGb250U2l6ZSgnMTBweCcpXG4gICAgICAgICAgICAuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDgpXG4gICAgICAgICAgICAuc2V0UG9zaXRpb24oY2FyZFcgKiAwLjUsIGNhcmRIIC0gMTQpO1xuICAgICAgICAgIGNhcmQuc3ViLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmUtYmluZCBpbnRlcmFjdGl2ZSBoaXQgYXJlYSBjbGVhbmx5XG4gICAgICAgIGNhcmQuY29udGFpbmVyLnJlbW92ZUludGVyYWN0aXZlKCk7XG4gICAgICAgIGNhcmQuY29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoMCwgMCwgY2FyZFcsIGNhcmRIKSxcbiAgICAgICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMsXG4gICAgICAgICk7XG4gICAgICAgIGNhcmQuY29udGFpbmVyLnJlbW92ZUFsbExpc3RlbmVycygncG9pbnRlcmRvd24nKTtcbiAgICAgICAgY2FyZC5jb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgICAgdGhpcy5zdGFydERyYWdnaW5nQ2FyZChjYXJkLCBwLngsIHAueSk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgfTtcblxuICAgIGxheW91dERvY2soJ3ByZXNzdXJlJywgeCk7XG4gICAgbGF5b3V0RG9jaygna2l0JywgeCArIGhhbGZXICsgaGFsZkdhcCk7XG4gICAgdGhpcy5yZWRyYXdUcmF5Q2FyZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3VHJheUNhcmRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2FyZCBvZiB0aGlzLnRyYXlDYXJkcykge1xuICAgICAgY29uc3Qgc29sID0gU09MVVRJT05TW2NhcmQuc29sdXRpb25JZF07XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID1cbiAgICAgICAgdGhpcy5zZWxlY3RlZENhcmQ/LmtpbmQgPT09IGNhcmQua2luZCAmJiB0aGlzLnNlbGVjdGVkQ2FyZD8uc29sdXRpb25JZCA9PT0gY2FyZC5zb2x1dGlvbklkO1xuICAgICAgY29uc3QgeyB3aWR0aDogdywgaGVpZ2h0OiBoIH0gPSBjYXJkLnJlY3Q7XG5cbiAgICAgIGNhcmQuYmcuY2xlYXIoKTtcbiAgICAgIC8vIFN1YnRsZSBkcm9wIHNoYWRvd1xuICAgICAgY2FyZC5iZy5maWxsU3R5bGUoMHgxZjJhMzYsIDAuMTIpO1xuICAgICAgY2FyZC5iZy5maWxsUm91bmRlZFJlY3QoMiwgMywgdywgaCwgMTApO1xuICAgICAgLy8gQ2FyZCBib2R5XG4gICAgICBjYXJkLmJnLmZpbGxTdHlsZShpc1NlbGVjdGVkID8gc29sLmNvbG9ySW50IDogMHhmZmZkZjcsIGlzU2VsZWN0ZWQgPyAwLjE2IDogMSk7XG4gICAgICBjYXJkLmJnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCB3LCBoLCAxMCk7XG4gICAgICBjYXJkLmJnLmxpbmVTdHlsZShpc1NlbGVjdGVkID8gMy41IDogMiwgaXNTZWxlY3RlZCA/IHNvbC5jb2xvckludCA6IDB4YmZjOWQxLCAxKTtcbiAgICAgIGNhcmQuYmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgMCwgdywgaCwgMTApO1xuICAgICAgLy8gTGVmdCBjb2xvciB0YWIgYWNjZW50XG4gICAgICBjYXJkLmJnLmZpbGxTdHlsZShzb2wuY29sb3JJbnQsIDEpO1xuICAgICAgY2FyZC5iZy5maWxsUm91bmRlZFJlY3QoMCwgOCwgNSwgaCAtIDE2LCAzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MDtcblxuICAgIC8vIENlbnRlcmVkIG92ZXIgdGhlIGxlZnQvY2VudGVyIHBsYXkgYXJlYSBzbyB0aGUgbGl2ZSBUcmVlIG9mIExpZmUgcmVtYWlucyB2aXNpYmxlIG9uIHRoZSByaWdodCFcbiAgICBjb25zdCBjeCA9IHRoaXMucGxheUFyZWEueCArIHRoaXMucGxheUFyZWEudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMucGxheUFyZWEueSArIHRoaXMucGxheUFyZWEuaCAqIDAuNTtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHRoaXMucGxheUFyZWEudyAtIDI0LCBjb21wYWN0ID8gNDcwIDogNTQwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKHRoaXMucGxheUFyZWEuaCAtIDIwLCBjb21wYWN0ID8gMjU2IDogMzMwKTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgxYjI2MzIsIDAuMik7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyICsgNSwgY3kgLSBjYXJkSCAvIDIgKyA2LCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHhmZmZkZjcsIDAuOTcpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTgpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLCAweDJjM2E0NywgMSk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICAvLyBXYXJtIGJyYXNzIGlubmVyIHRyaW1cbiAgICBwYW5lbC5saW5lU3R5bGUoMS41LCAweGM5OWE0NSwgMC44KTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDcsIGN5IC0gY2FyZEggLyAyICsgNywgY2FyZFcgLSAxNCwgY2FyZEggLSAxNCwgMTMpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjMxLCAnRVZFUllUSElORyBCRUNPTUVTIENSQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIycHgnIDogJzMwcHgnLFxuICAgICAgICBjb2xvcjogJyMxRjJBMzYnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjE2LCAnQ29udmVyZ2VudCBFdm9sdXRpb24gQ29udmV5b3IgU29ydGVyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjRTA1QTQ3JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gUm93IG9mIDUgY29udmVyZ2VudCBnZW9tZXRyaWMgYmFkZ2VzXG4gICAgY29uc3QgYmFkZ2VZID0gY3kgKyAoY29tcGFjdCA/IDIgOiA2KTtcbiAgICBjb25zdCBiYWRnZVN0ZXAgPSBjb21wYWN0ID8gNTIgOiA2NDtcbiAgICBjb25zdCBiYWRnZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gU09MVVRJT05fT1JERVIubWFwKChpZCwgaSkgPT5cbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjeCArIChpIC0gMikgKiBiYWRnZVN0ZXAsIGJhZGdlWSwgYGJhZGdlXyR7aWR9YClcbiAgICAgICAgLnNldERpc3BsYXlTaXplKGNvbXBhY3QgPyAzOCA6IDQ4LCBjb21wYWN0ID8gMzggOiA0OCksXG4gICAgKTtcblxuICAgIGNvbnN0IGRlc2MgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSArIGNhcmRIICogMC4xOCxcbiAgICAgICAgJ0RyYWcgbWF0Y2hpbmcgU2VsZWN0aW9uIFByZXNzdXJlcyAmIFRyYWl0IEtpdHMgaW50byBTb3J0ZXIgR2F0ZXNcXG50byBtYXAgdW5yZWxhdGVkIGxpbmVhZ2VzIG9udG8gdGhlIFRyZWUgb2YgTGlmZS4nLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyMzQjRCNTknLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSxcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFByaW1hcnkgU3RhcnQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMTk2IDogMjI4O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDQgOiA1MDtcbiAgICBjb25zdCBidG5ZID0gY3kgKyBjYXJkSCAqIDAuMzY7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdCdG4gPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJ0bkJnLmNsZWFyKCk7XG4gICAgICBidG5CZy5maWxsU3R5bGUoaG92ZXIgPyAweGM5NDkzOCA6IDB4ZTA1YTQ3LCAxKTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGJ0blcgLyAyLCBidG5ZIC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEyKTtcbiAgICAgIGJ0bkJnLmxpbmVTdHlsZSgyLjUsIDB4OGUyYjFlLCAxKTtcbiAgICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTIpO1xuICAgIH07XG4gICAgZHJhd0J0bihmYWxzZSk7XG5cbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBidG5ZLCAnU1RBUlQgQ1VSQVRJTkcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE2cHgnIDogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNGRkZERjcnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKGN4LCBidG5ZLCBidG5XLCBidG5IKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd0J0bih0cnVlKSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdCdG4oZmFsc2UpKTtcbiAgICBidG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuc3RhcnROZXdSdW4oKSk7XG5cbiAgICAvLyBLZWVwIHVudXNlZCB2YXJpYWJsZSBxdWlldFxuICAgIHZvaWQgdztcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFtwYW5lbCwgdGl0bGUsIHN1YiwgLi4uYmFkZ2VzLCBkZXNjLCBidG5CZywgYnRuVGV4dCwgYnRuWm9uZV0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93V2F2ZUNsZWFyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd3YXZlX2NsZWFyJztcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICBjb25zdCB3YXZlID0gV0FWRVNbdGhpcy53YXZlSW5kZXhdO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnNjYWxlLmhlaWdodCA8IDQ2MDtcbiAgICBjb25zdCBjeCA9IHRoaXMucGxheUFyZWEueCArIHRoaXMucGxheUFyZWEudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMucGxheUFyZWEueSArIHRoaXMucGxheUFyZWEuaCAqIDAuNTtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHRoaXMucGxheUFyZWEudyAtIDI4LCA0NjApO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDIxMCA6IDI1MDtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgxYjI2MzIsIDAuMjIpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDUsIGN5IC0gY2FyZEggLyAyICsgNiwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4ZmZmZGY3LCAwLjk4KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMywgMHgyZTllNmIsIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNik7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIICogMC4zLCBgV0FWRSAke3dhdmUud2F2ZX0gQ09NUExFVEUhYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyMHB4JyA6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjMkU5RTZCJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZmFjdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAqIDAuMDQsIHdhdmUuZmFjdCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMkMzQTQ3JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA0NCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blcgPSAxOTY7XG4gICAgY29uc3QgYnRuSCA9IDQ0O1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC4yODtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnRuQmcuZmlsbFN0eWxlKDB4MmU5ZTZiLCAxKTtcbiAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoY3ggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMSk7XG4gICAgYnRuQmcubGluZVN0eWxlKDIsIDB4MTc1ZTNkLCAxKTtcbiAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGJ0blcgLyAyLCBidG5ZIC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDExKTtcblxuICAgIGNvbnN0IGJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGJ0blksIGBTVEFSVCBXQVZFICR7d2F2ZS53YXZlICsgMX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGRkRGNycsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoY3gsIGJ0blksIGJ0blcsIGJ0bkgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmFkdmFuY2VUb05leHRXYXZlKCkpO1xuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW3BhbmVsLCBoZWFkaW5nLCBmYWN0LCBidG5CZywgYnRuVGV4dCwgYnRuWm9uZV0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VmljdG9yeU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNDYwO1xuICAgIGNvbnN0IGN4ID0gdGhpcy5wbGF5QXJlYS54ICsgdGhpcy5wbGF5QXJlYS53ICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5wbGF5QXJlYS55ICsgdGhpcy5wbGF5QXJlYS5oICogMC41O1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odGhpcy5wbGF5QXJlYS53IC0gMjQsIDQ5MCk7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gMjM2IDogMjkwO1xuXG4gICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgdGhpcy5zZXR0bGVkSWRzLnNpemUgKyB0aGlzLmV4dGluY3Rpb25zID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoKHRoaXMuc2V0dGxlZElkcy5zaXplIC8gKHRoaXMuc2V0dGxlZElkcy5zaXplICsgdGhpcy5leHRpbmN0aW9ucykpICogMTAwKVxuICAgICAgICA6IDEwMDtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgxYjI2MzIsIDAuMjQpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDUsIGN5IC0gY2FyZEggLyAyICsgNiwgY2FyZFcsIGNhcmRILCAxOCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4ZmZmZGY3LCAwLjk4KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMywgMHhjOTlhNDUsIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxOCk7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIICogMC4zMywgJ1RSRUUgT0YgTElGRSBDT01QTEVURSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyMxRjJBMzYnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGN5IC0gY2FyZEggKiAwLjA2LFxuICAgICAgICBgU2V0dGxlZCBMaW5lYWdlczogJHt0aGlzLnNldHRsZWRJZHMuc2l6ZX0vJHtMSU5FQUdFUy5sZW5ndGh9ICAgXHUwMEI3ICAgQWNjdXJhY3k6ICR7YWNjdXJhY3l9JVxcbkZpbmFsIFNjb3JlOiAke3RoaXMuc2NvcmV9ICAgXHUwMEI3ICAgQmVzdCBTY29yZTogJHt0aGlzLmhpZ2hTY29yZX1cXG5FeHRpbmN0aW9uczogJHt0aGlzLmV4dGluY3Rpb25zfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzJDM0E0NycsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgbm90ZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgKyBjYXJkSCAqIDAuMTQsICdBbGwgNSBjb252ZXJnZW50IGJvZHkgcGxhbnMgbWFwcGVkIGFjcm9zcyAxNiBpbmRlcGVuZGVudCBsaW5lYWdlcyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNFMDVBNDcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blcgPSAxOTY7XG4gICAgY29uc3QgYnRuSCA9IDQ2O1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC4zMjtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnRuQmcuZmlsbFN0eWxlKDB4ZTA1YTQ3LCAxKTtcbiAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoY3ggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMik7XG4gICAgYnRuQmcubGluZVN0eWxlKDIsIDB4OGUyYjFlLCAxKTtcbiAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGJ0blcgLyAyLCBidG5ZIC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEyKTtcblxuICAgIGNvbnN0IGJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGJ0blksICdQTEFZIEFHQUlOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNGRkZERjcnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKGN4LCBidG5ZLCBidG5XLCBidG5IKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zdGFydE5ld1J1bigpKTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFtwYW5lbCwgaGVhZGluZywgc3RhdHMsIG5vdGUsIGJ0bkJnLCBidG5UZXh0LCBidG5ab25lXSk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGZpcnN0UG9kID0gdGhpcy5sYW5lc1swXT8ucG9kQ29udGFpbmVyO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICB3YXZlOiB0aGlzLndhdmVJbmRleCArIDEsXG4gICAgICB0b3RhbFdhdmVzOiBXQVZFUy5sZW5ndGgsXG4gICAgICBzZXR0bGVkQ291bnQ6IHRoaXMuc2V0dGxlZElkcy5zaXplLFxuICAgICAgdG90YWxMaW5lYWdlczogTElORUFHRVMubGVuZ3RoLFxuICAgICAgZXh0aW5jdGlvbnM6IHRoaXMuZXh0aW5jdGlvbnMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYWN0aXZlR2F0ZXM6IHRoaXMubGFuZXMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQoZmlyc3RQb2Q/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQoZmlyc3RQb2Q/LnkgPz8gMCksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBzdGFydCgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydE5ld1J1bigpO1xuICAgICAgfSxcbiAgICAgIG5leHRXYXZlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLmFkdmFuY2VUb05leHRXYXZlKCk7XG4gICAgICB9LFxuICAgICAgcmVzdGFydCgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydE5ld1J1bigpO1xuICAgICAgfSxcbiAgICAgIHNsb3RUb2tlbihnYXRlSW5kZXg6IG51bWJlciwga2luZDogVG9rZW5LaW5kLCBzb2x1dGlvbklkOiBTb2x1dGlvbklkKTogYm9vbGVhbiB7XG4gICAgICAgIHJldHVybiBzZWxmLmFwcGx5VG9rZW5Ub0dhdGUoZ2F0ZUluZGV4LCBraW5kLCBzb2x1dGlvbklkKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29udmVyZ2VudFNvbHV0aW9uLCBMaW5lYWdlRGVmLCBTb2x1dGlvbklkLCBXYXZlRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU09MVVRJT05fT1JERVI6IFNvbHV0aW9uSWRbXSA9IFtcbiAgJ2NhcmNpbml6YXRpb24nLFxuICAndG9ycGVkbycsXG4gICdjYW1lcmFfZXllJyxcbiAgJ2VjaG9sb2NhdGlvbicsXG4gICdmbGlnaHQnLFxuXTtcblxuZXhwb3J0IGNvbnN0IFNPTFVUSU9OUzogUmVjb3JkPFNvbHV0aW9uSWQsIENvbnZlcmdlbnRTb2x1dGlvbj4gPSB7XG4gIGNhcmNpbml6YXRpb246IHtcbiAgICBpZDogJ2NhcmNpbml6YXRpb24nLFxuICAgIG5hbWU6ICdDYXJjaW5pemF0aW9uJyxcbiAgICBzaG9ydE5hbWU6ICdDcmFiIFBsYW4nLFxuICAgIHByZXNzdXJlTmFtZTogJ0RlZmVuc2l2ZSBTZWFmbG9vciBTY3V0dGxpbmcnLFxuICAgIHByZXNzdXJlU2hvcnQ6ICdTZWFmbG9vciBTY3V0dGxpbmcnLFxuICAgIGtpdE5hbWU6ICdDcmFiIFRyYWl0IEtpdCcsXG4gICAga2l0U2hvcnQ6ICdDcmFiIEtpdCcsXG4gICAga2l0VHJhaXRzOiAnQnJvYWQgY2FyYXBhY2UgXHUwMEI3IFR1Y2tlZCB0YWlsIFx1MDBCNyBTaWRlIGNsYXdzJyxcbiAgICBjb2xvckhleDogJyNFMDVBNDcnLFxuICAgIGNvbG9ySW50OiAweGUwNWE0NyxcbiAgICBsaWdodEhleDogJyNGQ0U2RTInLFxuICAgIGRhcmtIZXg6ICcjOEUyQjFFJyxcbiAgICBmYWN0OiAnQ3J1c3RhY2VhbnMgZXZvbHZlZCB0aGUgY3JhYiBib2R5IHBsYW4gaW5kZXBlbmRlbnRseSBhdCBsZWFzdCBmaXZlIHNlcGFyYXRlIHRpbWVzIScsXG4gIH0sXG4gIHRvcnBlZG86IHtcbiAgICBpZDogJ3RvcnBlZG8nLFxuICAgIG5hbWU6ICdIeWRyb2R5bmFtaWMgVG9ycGVkbycsXG4gICAgc2hvcnROYW1lOiAnVG9ycGVkbyBQbGFuJyxcbiAgICBwcmVzc3VyZU5hbWU6ICdGYXN0IE9wZW4tT2NlYW4gU3dpbW1pbmcnLFxuICAgIHByZXNzdXJlU2hvcnQ6ICdPcGVuLU9jZWFuIFN3aW0nLFxuICAgIGtpdE5hbWU6ICdUb3JwZWRvIFRyYWl0IEtpdCcsXG4gICAga2l0U2hvcnQ6ICdUb3JwZWRvIEtpdCcsXG4gICAga2l0VHJhaXRzOiAnU3RyZWFtbGluZWQgaHVsbCBcdTAwQjcgRG9yc2FsIGZpbiBcdTAwQjcgTHVuYXRlIHRhaWwnLFxuICAgIGNvbG9ySGV4OiAnIzFFODhBOCcsXG4gICAgY29sb3JJbnQ6IDB4MWU4OGE4LFxuICAgIGxpZ2h0SGV4OiAnI0UxRjJGNycsXG4gICAgZGFya0hleDogJyMwRjRGNjQnLFxuICAgIGZhY3Q6ICdTaGFya3MsIGRvbHBoaW5zLCBhbmQgaWNodGh5b3NhdXJzIGNvbnZlcmdlZCBvbiBpZGVudGljYWwgbG93LWRyYWcgdG9ycGVkbyBib2RpZXMuJyxcbiAgfSxcbiAgY2FtZXJhX2V5ZToge1xuICAgIGlkOiAnY2FtZXJhX2V5ZScsXG4gICAgbmFtZTogJ0NhbWVyYS1UeXBlIEV5ZScsXG4gICAgc2hvcnROYW1lOiAnQ2FtZXJhIEV5ZScsXG4gICAgcHJlc3N1cmVOYW1lOiAnSGlnaC1BY3VpdHkgVmlzaW9uJyxcbiAgICBwcmVzc3VyZVNob3J0OiAnSGlnaC1BY3VpdHkgVmlzaW9uJyxcbiAgICBraXROYW1lOiAnQ2FtZXJhLUV5ZSBLaXQnLFxuICAgIGtpdFNob3J0OiAnQ2FtZXJhLUV5ZSBLaXQnLFxuICAgIGtpdFRyYWl0czogJ1NpbmdsZSBsZW5zIFx1MDBCNyBBZGp1c3RhYmxlIGlyaXMgXHUwMEI3IFJldGluYScsXG4gICAgY29sb3JIZXg6ICcjRDk5QjI2JyxcbiAgICBjb2xvckludDogMHhkOTliMjYsXG4gICAgbGlnaHRIZXg6ICcjRkNGM0RDJyxcbiAgICBkYXJrSGV4OiAnIzdENTQwQicsXG4gICAgZmFjdDogJ1NxdWlkcyBhbmQgdmVydGVicmF0ZXMgZXZvbHZlZCBjYW1lcmEgZXllcyBzZXBhcmF0ZWx5XHUyMDE0YW5kIHNxdWlkcyBoYXZlIG5vIGJsaW5kIHNwb3QhJyxcbiAgfSxcbiAgZWNob2xvY2F0aW9uOiB7XG4gICAgaWQ6ICdlY2hvbG9jYXRpb24nLFxuICAgIG5hbWU6ICdOb2N0dXJuYWwgRWNob2xvY2F0aW9uJyxcbiAgICBzaG9ydE5hbWU6ICdFY2hvbG9jYXRpb24nLFxuICAgIHByZXNzdXJlTmFtZTogJ0RhcmstU3BhY2UgTmF2aWdhdGlvbicsXG4gICAgcHJlc3N1cmVTaG9ydDogJ0RhcmstU3BhY2UgU29uYXInLFxuICAgIGtpdE5hbWU6ICdTb25hciBUcmFpdCBLaXQnLFxuICAgIGtpdFNob3J0OiAnU29uYXIgS2l0JyxcbiAgICBraXRUcmFpdHM6ICdQdWxzZSBlbWl0dGVyIFx1MDBCNyBBY291c3RpYyBkaXNoIFx1MDBCNyBFY2hvIG1hcCcsXG4gICAgY29sb3JIZXg6ICcjN0M1MkI4JyxcbiAgICBjb2xvckludDogMHg3YzUyYjgsXG4gICAgbGlnaHRIZXg6ICcjRUZFN0ZBJyxcbiAgICBkYXJrSGV4OiAnIzQ4Mjg3NScsXG4gICAgZmFjdDogJ0JhdHMgYW5kIHRvb3RoZWQgd2hhbGVzIGV2ZW4gc2hhcmUgY29udmVyZ2VudCBtdXRhdGlvbnMgaW4gdGhlIFByZXN0aW4gaGVhcmluZyBnZW5lLicsXG4gIH0sXG4gIGZsaWdodDoge1xuICAgIGlkOiAnZmxpZ2h0JyxcbiAgICBuYW1lOiAnUG93ZXJlZCBGbGlnaHQgV2luZ3MnLFxuICAgIHNob3J0TmFtZTogJ0ZsaWdodCBXaW5ncycsXG4gICAgcHJlc3N1cmVOYW1lOiAnU3VzdGFpbmVkIEFlcmlhbCBMaWZ0JyxcbiAgICBwcmVzc3VyZVNob3J0OiAnQWVyaWFsIExpZnQnLFxuICAgIGtpdE5hbWU6ICdGbGlnaHQtV2luZyBLaXQnLFxuICAgIGtpdFNob3J0OiAnRmxpZ2h0LVdpbmcgS2l0JyxcbiAgICBraXRUcmFpdHM6ICdBaXJmb2lsIHdpbmcgXHUwMEI3IExpZ2h0IGZyYW1lIFx1MDBCNyBLZWVsZWQgYW5jaG9yJyxcbiAgICBjb2xvckhleDogJyMyRTlFNkInLFxuICAgIGNvbG9ySW50OiAweDJlOWU2YixcbiAgICBsaWdodEhleDogJyNFMkY1RUMnLFxuICAgIGRhcmtIZXg6ICcjMTc1RTNEJyxcbiAgICBmYWN0OiAnQmlyZHMsIGJhdHMsIGFuZCBwdGVyb3NhdXJzIGVhY2ggcmUtZW5naW5lZXJlZCBmb3JlbGltYnMgaW50byBwb3dlcmVkIGFpcmZvaWwgd2luZ3MuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBMSU5FQUdFUzogTGluZWFnZURlZltdID0gW1xuICAvLyBDYXJjaW5pemF0aW9uICg0KVxuICB7XG4gICAgaWQ6ICd0cnVlX2NyYWInLFxuICAgIG5hbWU6ICdUcnVlIENyYWInLFxuICAgIGNsYWRlOiAnQnJhY2h5dXJhJyxcbiAgICBuaWNoZUNsdWU6ICdBcm1vcmVkIHRpZGFsIHJlZWYgc2lkZXN0ZXBwZXInLFxuICAgIHNvbHV0aW9uSWQ6ICdjYXJjaW5pemF0aW9uJyxcbiAgICB3YXZlOiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdraW5nX2NyYWInLFxuICAgIG5hbWU6ICdLaW5nIENyYWInLFxuICAgIGNsYWRlOiAnQW5vbXVyYScsXG4gICAgbmljaGVDbHVlOiAnSGVybWl0IGFuY2VzdG9yIHR1cm5lZCBzZWFmbG9vciB0YW5rJyxcbiAgICBzb2x1dGlvbklkOiAnY2FyY2luaXphdGlvbicsXG4gICAgd2F2ZTogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAncG9yY2VsYWluX2NyYWInLFxuICAgIG5hbWU6ICdQb3JjZWxhaW4gQ3JhYicsXG4gICAgY2xhZGU6ICdHYWxhdGhlb2lkZWEnLFxuICAgIG5pY2hlQ2x1ZTogJ0ZsYXQgYm91bGRlci1jcmV2aWNlIGZpbHRlciBzY3V0dGxlcicsXG4gICAgc29sdXRpb25JZDogJ2NhcmNpbml6YXRpb24nLFxuICAgIHdhdmU6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NxdWF0X2xvYnN0ZXInLFxuICAgIG5hbWU6ICdTcXVhdCBMb2JzdGVyJyxcbiAgICBjbGFkZTogJ0NoaXJvc3R5bG9pZGVhJyxcbiAgICBuaWNoZUNsdWU6ICdUdWNrZWQtdGFpbCBiZW50aGljIHJvY2sgZGVmZW5kZXInLFxuICAgIHNvbHV0aW9uSWQ6ICdjYXJjaW5pemF0aW9uJyxcbiAgICB3YXZlOiAyLFxuICB9LFxuXG4gIC8vIEh5ZHJvZHluYW1pYyBUb3JwZWRvICgzKVxuICB7XG4gICAgaWQ6ICdzaGFyaycsXG4gICAgbmFtZTogJ01ha28gU2hhcmsnLFxuICAgIGNsYWRlOiAnQ2hvbmRyaWNodGh5ZXMnLFxuICAgIG5pY2hlQ2x1ZTogJ0hpZ2gtc3BlZWQgcGVsYWdpYyBzcHJpbnQgaHVudGVyJyxcbiAgICBzb2x1dGlvbklkOiAndG9ycGVkbycsXG4gICAgd2F2ZTogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnZG9scGhpbicsXG4gICAgbmFtZTogJ0RvbHBoaW4nLFxuICAgIGNsYWRlOiAnQ2V0YWNlYScsXG4gICAgbmljaGVDbHVlOiAnTGFuZCBtYW1tYWwgdHVybmVkIG9wZW4tb2NlYW4gY3J1aXNlcicsXG4gICAgc29sdXRpb25JZDogJ3RvcnBlZG8nLFxuICAgIHdhdmU6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ljaHRoeW9zYXVyJyxcbiAgICBuYW1lOiAnSWNodGh5b3NhdXInLFxuICAgIGNsYWRlOiAnTWFyaW5lIFJlcHRpbGUnLFxuICAgIG5pY2hlQ2x1ZTogJ01lc296b2ljIG9wZW4tc2VhIHB1cnN1aXQgc3dpbW1lcicsXG4gICAgc29sdXRpb25JZDogJ3RvcnBlZG8nLFxuICAgIHdhdmU6IDIsXG4gIH0sXG5cbiAgLy8gQ2FtZXJhLVR5cGUgRXllICgzKVxuICB7XG4gICAgaWQ6ICdzcXVpZCcsXG4gICAgbmFtZTogJ1JlZWYgU3F1aWQnLFxuICAgIGNsYWRlOiAnQ2VwaGFsb3BvZGEnLFxuICAgIG5pY2hlQ2x1ZTogJ1NoYXJwIHR3aWxpZ2h0IHZpc3VhbCBhbWJ1c2ggcHJlZGF0b3InLFxuICAgIHNvbHV0aW9uSWQ6ICdjYW1lcmFfZXllJyxcbiAgICB3YXZlOiAzLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZXJ0ZWJyYXRlJyxcbiAgICBuYW1lOiAnVmVydGVicmF0ZScsXG4gICAgY2xhZGU6ICdDaG9yZGF0YScsXG4gICAgbmljaGVDbHVlOiAnSGlnaC1yZXNvbHV0aW9uIGZvY3VzZWQgZGVwdGggc2lnaHQnLFxuICAgIHNvbHV0aW9uSWQ6ICdjYW1lcmFfZXllJyxcbiAgICB3YXZlOiAzLFxuICB9LFxuICB7XG4gICAgaWQ6ICdib3hfamVsbHknLFxuICAgIG5hbWU6ICdCb3ggSmVsbHlmaXNoJyxcbiAgICBjbGFkZTogJ0N1Ym96b2EnLFxuICAgIG5pY2hlQ2x1ZTogJ1Zpc3VhbCBzdGVlcmluZyB0aHJvdWdoIG1hbmdyb3ZlIHJvb3RzJyxcbiAgICBzb2x1dGlvbklkOiAnY2FtZXJhX2V5ZScsXG4gICAgd2F2ZTogMyxcbiAgfSxcblxuICAvLyBOb2N0dXJuYWwgRWNob2xvY2F0aW9uICgzKVxuICB7XG4gICAgaWQ6ICdtaWNyb2JhdCcsXG4gICAgbmFtZTogJ01pY3JvYmF0JyxcbiAgICBjbGFkZTogJ0NoaXJvcHRlcmEnLFxuICAgIG5pY2hlQ2x1ZTogJ1BpdGNoLWJsYWNrIGFlcmlhbCBpbnNlY3QgcGluZy10cmFja2luZycsXG4gICAgc29sdXRpb25JZDogJ2VjaG9sb2NhdGlvbicsXG4gICAgd2F2ZTogNCxcbiAgfSxcbiAge1xuICAgIGlkOiAndG9vdGhlZF93aGFsZScsXG4gICAgbmFtZTogJ1Rvb3RoZWQgV2hhbGUnLFxuICAgIGNsYWRlOiAnT2RvbnRvY2V0aScsXG4gICAgbmljaGVDbHVlOiAnRGFyayBhYnlzcyBhY291c3RpYyBwcmV5IG1hcHBpbmcnLFxuICAgIHNvbHV0aW9uSWQ6ICdlY2hvbG9jYXRpb24nLFxuICAgIHdhdmU6IDQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ29pbGJpcmQnLFxuICAgIG5hbWU6ICdPaWxiaXJkJyxcbiAgICBjbGFkZTogJ1N0ZWF0b3JuaXRoaWRhZScsXG4gICAgbmljaGVDbHVlOiAnTm9jdHVybmFsIGNsaWNrLW5hdmlnYXRpb24gaW4gY2F2ZXMnLFxuICAgIHNvbHV0aW9uSWQ6ICdlY2hvbG9jYXRpb24nLFxuICAgIHdhdmU6IDQsXG4gIH0sXG5cbiAgLy8gUG93ZXJlZCBGbGlnaHQgV2luZ3MgKDMpXG4gIHtcbiAgICBpZDogJ3N3aWZ0X2JpcmQnLFxuICAgIG5hbWU6ICdTd2lmdCBCaXJkJyxcbiAgICBjbGFkZTogJ0F2ZXMnLFxuICAgIG5pY2hlQ2x1ZTogJ0ZlYXRoZXJlZCB0aGVybWFsIHNvYXJpbmcgJiBsaWZ0JyxcbiAgICBzb2x1dGlvbklkOiAnZmxpZ2h0JyxcbiAgICB3YXZlOiA1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdmbHlpbmdfZm94JyxcbiAgICBuYW1lOiAnRnJ1aXQgQmF0JyxcbiAgICBjbGFkZTogJ01hbW1hbGlhJyxcbiAgICBuaWNoZUNsdWU6ICdNZW1icmFuZS13aW5nZWQgbm9jdHVybmFsIHNreSBnbGlkZXInLFxuICAgIHNvbHV0aW9uSWQ6ICdmbGlnaHQnLFxuICAgIHdhdmU6IDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B0ZXJvc2F1cicsXG4gICAgbmFtZTogJ1B0ZXJvc2F1cicsXG4gICAgY2xhZGU6ICdQdGVyb3NhdXJpYScsXG4gICAgbmljaGVDbHVlOiAnTGlnaHR3ZWlnaHQgTWVzb3pvaWMgYWlyYm9ybmUgZ2lhbnQnLFxuICAgIHNvbHV0aW9uSWQ6ICdmbGlnaHQnLFxuICAgIHdhdmU6IDUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTElORUFHRV9CWV9JRDogUmVjb3JkPHN0cmluZywgTGluZWFnZURlZj4gPSBPYmplY3QuZnJvbUVudHJpZXMoXG4gIExJTkVBR0VTLm1hcCgobCkgPT4gW2wuaWQsIGxdKSxcbik7XG5cbmV4cG9ydCBjb25zdCBXQVZFUzogV2F2ZURlZltdID0gW1xuICB7XG4gICAgd2F2ZTogMSxcbiAgICB0aXRsZTogJ0NhcmNpbml6YXRpb24gTGFiJyxcbiAgICBzdWJ0aXRsZTogJ0RyYWcgdGhlIG1hdGNoaW5nIFNlbGVjdGlvbiBQcmVzc3VyZSAmIFRyYWl0IEtpdCBpbnRvIHRoZSBnYXRlJyxcbiAgICBnYXRlczogMSxcbiAgICBiZWx0U3BlZWQ6IDAuMDQyLFxuICAgIHVubG9ja2VkU29sdXRpb25zOiBbJ2NhcmNpbml6YXRpb24nLCAndG9ycGVkbyddLFxuICAgIGxpbmVhZ2VJZHM6IFsndHJ1ZV9jcmFiJywgJ2tpbmdfY3JhYicsICdwb3JjZWxhaW5fY3JhYiddLFxuICAgIGZhY3Q6IFNPTFVUSU9OUy5jYXJjaW5pemF0aW9uLmZhY3QsXG4gIH0sXG4gIHtcbiAgICB3YXZlOiAyLFxuICAgIHRpdGxlOiAnRGVlcCBDdXJyZW50cycsXG4gICAgc3VidGl0bGU6ICdTb3J0IHNlYWZsb29yIHNjdXR0bGVycyB2cy4gZmFzdCBvcGVuLW9jZWFuIHRvcnBlZG9lcycsXG4gICAgZ2F0ZXM6IDEsXG4gICAgYmVsdFNwZWVkOiAwLjA0OCxcbiAgICB1bmxvY2tlZFNvbHV0aW9uczogWydjYXJjaW5pemF0aW9uJywgJ3RvcnBlZG8nXSxcbiAgICBsaW5lYWdlSWRzOiBbJ3NoYXJrJywgJ3NxdWF0X2xvYnN0ZXInLCAnZG9scGhpbicsICdpY2h0aHlvc2F1ciddLFxuICAgIGZhY3Q6IFNPTFVUSU9OUy50b3JwZWRvLmZhY3QsXG4gIH0sXG4gIHtcbiAgICB3YXZlOiAzLFxuICAgIHRpdGxlOiAnT3B0aWNzICYgRGVwdGgnLFxuICAgIHN1YnRpdGxlOiAnQ2FtZXJhLXR5cGUgZXllcyBlbWVyZ2UgYWNyb3NzIGRpc3RhbnQgYW5pbWFsIHBoeWxhJyxcbiAgICBnYXRlczogMSxcbiAgICBiZWx0U3BlZWQ6IDAuMDUyLFxuICAgIHVubG9ja2VkU29sdXRpb25zOiBbJ2NhcmNpbml6YXRpb24nLCAndG9ycGVkbycsICdjYW1lcmFfZXllJ10sXG4gICAgbGluZWFnZUlkczogWydzcXVpZCcsICd2ZXJ0ZWJyYXRlJywgJ2JveF9qZWxseSddLFxuICAgIGZhY3Q6IFNPTFVUSU9OUy5jYW1lcmFfZXllLmZhY3QsXG4gIH0sXG4gIHtcbiAgICB3YXZlOiA0LFxuICAgIHRpdGxlOiAnVHdpbi1HYXRlIFNvbmFyJyxcbiAgICBzdWJ0aXRsZTogJ1R3byBjb252ZXlvciBnYXRlcyBhY3RpdmUhIE1hcCBub2N0dXJuYWwgZWNob2xvY2F0b3JzJyxcbiAgICBnYXRlczogMixcbiAgICBiZWx0U3BlZWQ6IDAuMDQ2LFxuICAgIHVubG9ja2VkU29sdXRpb25zOiBbJ2NhcmNpbml6YXRpb24nLCAndG9ycGVkbycsICdjYW1lcmFfZXllJywgJ2VjaG9sb2NhdGlvbiddLFxuICAgIGxpbmVhZ2VJZHM6IFsnbWljcm9iYXQnLCAndG9vdGhlZF93aGFsZScsICdvaWxiaXJkJ10sXG4gICAgZmFjdDogU09MVVRJT05TLmVjaG9sb2NhdGlvbi5mYWN0LFxuICB9LFxuICB7XG4gICAgd2F2ZTogNSxcbiAgICB0aXRsZTogJ01hc3RlcnMgb2YgRmxpZ2h0JyxcbiAgICBzdWJ0aXRsZTogJ0FsbCA1IGNvbnZlcmdlbnQgYm9keSBwbGFucyB1bmxvY2tlZCBvbiBkdWFsIHRyYWNrcyEnLFxuICAgIGdhdGVzOiAyLFxuICAgIGJlbHRTcGVlZDogMC4wNTIsXG4gICAgdW5sb2NrZWRTb2x1dGlvbnM6IFsnY2FyY2luaXphdGlvbicsICd0b3JwZWRvJywgJ2NhbWVyYV9leWUnLCAnZWNob2xvY2F0aW9uJywgJ2ZsaWdodCddLFxuICAgIGxpbmVhZ2VJZHM6IFsnc3dpZnRfYmlyZCcsICdmbHlpbmdfZm94JywgJ3B0ZXJvc2F1ciddLFxuICAgIGZhY3Q6IFNPTFVUSU9OUy5mbGlnaHQuZmFjdCxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU09MVVRJT05TLCBTT0xVVElPTl9PUkRFUiB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IFNvbHV0aW9uSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmZ1bmN0aW9uIG1ha2VDYW52YXNUZXgoXG4gIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gIGtleTogc3RyaW5nLFxuICBzaXplOiBudW1iZXIsXG4gIGRyYXc6IChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgczogbnVtYmVyKSA9PiB2b2lkLFxuKTogdm9pZCB7XG4gIGlmIChzY2VuZS50ZXh0dXJlcy5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICBjb25zdCB0ZXggPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoa2V5LCBzaXplLCBzaXplKTtcbiAgaWYgKCF0ZXgpIHJldHVybjtcbiAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCBzaXplLCBzaXplKTtcbiAgY3R4LnNhdmUoKTtcbiAgZHJhdyhjdHgsIHNpemUpO1xuICBjdHgucmVzdG9yZSgpO1xuICB0ZXgucmVmcmVzaCgpO1xufVxuXG5mdW5jdGlvbiBkcmF3UG9seWdvbihcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgc2lkZXM6IG51bWJlcixcbiAgcm90ID0gLU1hdGguUEkgLyAyLFxuKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzaWRlczsgaSsrKSB7XG4gICAgY29uc3QgYSA9IHJvdCArIChpICogTWF0aC5QSSAqIDIpIC8gc2lkZXM7XG4gICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MoYSkgKiByO1xuICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKGEpICogcjtcbiAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gIH1cbiAgY3R4LmNsb3NlUGF0aCgpO1xufVxuXG5mdW5jdGlvbiBkcmF3Q3JhYlNpbGhvdWV0dGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgLy8gQnJvYWQgaGV4YWdvbmFsIGNhcmFwYWNlXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeCAtIHIgKiAwLjU2LCBjeSAtIHIgKiAwLjA4KTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjM0LCBjeSAtIHIgKiAwLjQyKTtcbiAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjM0LCBjeSAtIHIgKiAwLjQyKTtcbiAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjU2LCBjeSAtIHIgKiAwLjA4KTtcbiAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjQwLCBjeSArIHIgKiAwLjMyKTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjQwLCBjeSArIHIgKiAwLjMyKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIEV5ZSBzdGFsa3NcbiAgY3R4LmxpbmVXaWR0aCA9IHIgKiAwLjE7XG4gIGZvciAoY29uc3QgZGlyIG9mIFstMSwgMV0pIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCArIGRpciAqIHIgKiAwLjE4LCBjeSAtIHIgKiAwLjM4KTtcbiAgICBjdHgubGluZVRvKGN4ICsgZGlyICogciAqIDAuMjQsIGN5IC0gciAqIDAuNTQpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCArIGRpciAqIHIgKiAwLjI1LCBjeSAtIHIgKiAwLjU2LCByICogMC4wNzUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgLy8gVHdpbiBjaGVsYWUgKGNsYXdzKSBjdXJ2aW5nIHVwXG4gIGN0eC5saW5lV2lkdGggPSByICogMC4xMjtcbiAgZm9yIChjb25zdCBkaXIgb2YgWy0xLCAxXSkge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4ICsgZGlyICogciAqIDAuNDYsIGN5IC0gciAqIDAuMik7XG4gICAgY3R4LmxpbmVUbyhjeCArIGRpciAqIHIgKiAwLjcyLCBjeSAtIHIgKiAwLjQ0KTtcbiAgICBjdHgubGluZVRvKGN4ICsgZGlyICogciAqIDAuNTYsIGN5IC0gciAqIDAuNjgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBpbmNlciBjcmVzY2VudFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4ICsgZGlyICogciAqIDAuNTQsIGN5IC0gciAqIDAuNjgsIHIgKiAwLjE5LCBkaXIgPT09IC0xID8gMC41IDogTWF0aC5QSSAtIDAuNSwgZGlyID09PSAtMSA/IE1hdGguUEkgKiAxLjY1IDogTWF0aC5QSSAqIDIuNSwgZGlyID09PSAxKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgLy8gMyBwYWlycyBvZiBzaWRlLXN0ZXBwaW5nIGxlZ3NcbiAgY3R4LmxpbmVXaWR0aCA9IHIgKiAwLjA5NTtcbiAgY29uc3QgbGVnWXMgPSBbLTAuMDIsIDAuMTQsIDAuMjhdO1xuICBjb25zdCBsZWdTcGFucyA9IFswLjg0LCAwLjg4LCAwLjc0XTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICBmb3IgKGNvbnN0IGRpciBvZiBbLTEsIDFdKSB7XG4gICAgICBjb25zdCB5MCA9IGN5ICsgciAqIGxlZ1lzW2ldO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCArIGRpciAqIHIgKiAwLjQyLCB5MCk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgZGlyICogciAqIChsZWdTcGFuc1tpXSAtIDAuMTIpLCB5MCArIHIgKiAwLjA1KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBkaXIgKiByICogbGVnU3BhbnNbaV0sIHkwICsgciAqIDAuMjgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3VG9ycGVkb1NpbGhvdWV0dGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgLy8gU3RyZWFtbGluZWQgZnVzZWxhZ2UgZmFjaW5nIHJpZ2h0XG4gIGN0eC5tb3ZlVG8oY3ggKyByICogMC44MiwgY3kpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCArIHIgKiAwLjQyLCBjeSAtIHIgKiAwLjM2LCBjeCAtIHIgKiAwLjE4LCBjeSAtIHIgKiAwLjI2KTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjYyLCBjeSAtIHIgKiAwLjA4KTtcbiAgLy8gTHVuYXRlIHRhaWwgZmluXG4gIGN0eC5saW5lVG8oY3ggLSByICogMC44NiwgY3kgLSByICogMC40Nik7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4IC0gciAqIDAuNzIsIGN5LCBjeCAtIHIgKiAwLjg2LCBjeSArIHIgKiAwLjQ2KTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjYyLCBjeSArIHIgKiAwLjA4KTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjE4LCBjeSArIHIgKiAwLjI2KTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3ggKyByICogMC40MiwgY3kgKyByICogMC4zNiwgY3ggKyByICogMC44MiwgY3kpO1xuICBjdHguY2xvc2VQYXRoKCk7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gRG9yc2FsIHN0YWJpbGl6ZXIgZmluXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeCArIHIgKiAwLjE2LCBjeSAtIHIgKiAwLjI0KTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjEyLCBjeSAtIHIgKiAwLjY2KTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjI0LCBjeSAtIHIgKiAwLjIyKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIFBlY3RvcmFsIGh5ZHJvZm9pbFxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oY3ggKyByICogMC4yNCwgY3kgKyByICogMC4yKTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjA4LCBjeSArIHIgKiAwLjU2KTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjE2LCBjeSArIHIgKiAwLjIpO1xuICBjdHguY2xvc2VQYXRoKCk7XG4gIGN0eC5maWxsKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdDYW1lcmFFeWVTaWxob3VldHRlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCByOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGJnOiBzdHJpbmcpOiB2b2lkIHtcbiAgLy8gQWxtb25kIG9wdGljYWwgY2hhbWJlclxuICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeCAtIHIgKiAwLjg0LCBjeSk7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4LCBjeSAtIHIgKiAwLjc0LCBjeCArIHIgKiAwLjg0LCBjeSk7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4LCBjeSArIHIgKiAwLjc0LCBjeCAtIHIgKiAwLjg0LCBjeSk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY3R4LmZpbGwoKTtcblxuICAvLyBJbm5lciBzY2xlcmEgcmluZ1xuICBjdHguZmlsbFN0eWxlID0gYmc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjQyLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gSXJpcyArIGxlbnMgYXBlcnR1cmVcbiAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCByICogMC4yOCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIENyaXNwIHNwZWN1bGFyIGxlbnMgZ2xpbnRcbiAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3ggKyByICogMC4xMSwgY3kgLSByICogMC4xMSwgciAqIDAuMDk1LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdFY2hvbG9jYXRpb25TaWxob3VldHRlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCByOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuXG4gIC8vIFN0eWxpemVkIGFjb3VzdGljIGVtaXR0ZXIgaGVhZCAobGVmdCBzaWRlKVxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oY3ggLSByICogMC42OCwgY3kgLSByICogMC41Mik7XG4gIGN0eC5saW5lVG8oY3ggLSByICogMC40NCwgY3kgLSByICogMC4yKTtcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjI2LCBjeSAtIHIgKiAwLjIpO1xuICBjdHgubGluZVRvKGN4IC0gciAqIDAuMSwgY3kgLSByICogMC41Mik7XG4gIGN0eC5saW5lVG8oY3ggLSByICogMC4xNCwgY3kgKyByICogMC4xKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3ggLSByICogMC4zNiwgY3kgKyByICogMC40MiwgY3ggLSByICogMC42MiwgY3kgKyByICogMC4xKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIFJhZGlhdGluZyBjb25jZW50cmljIHNvbmFyIGFyY3MgdG8gdGhlIHJpZ2h0XG4gIGN0eC5saW5lV2lkdGggPSByICogMC4xMTtcbiAgY29uc3QgcmFkaWkgPSBbMC4yOCwgMC41MiwgMC43Nl07XG4gIGZvciAoY29uc3QgcmFkIG9mIHJhZGlpKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3ggLSByICogMC4wNiwgY3ksIHIgKiByYWQsIC0wLjY4LCAwLjY4KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0ZsaWdodFNpbGhvdWV0dGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gIC8vIFN3ZXB0IGdlb21ldHJpYyBhaXJmb2lsIHdpbmdzICsga2VlbGVkIGJvZHlcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKGN4LCBjeSAtIHIgKiAwLjQ2KTsgLy8gYmVhay9oZWFkXG4gIGN0eC5saW5lVG8oY3ggKyByICogMC4xNCwgY3kgLSByICogMC4xOCk7XG4gIGN0eC5saW5lVG8oY3ggKyByICogMC44NiwgY3kgLSByICogMC40NCk7IC8vIHJpZ2h0IHdpbmd0aXBcbiAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjY0LCBjeSArIHIgKiAwLjE2KTtcbiAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjE2LCBjeSArIHIgKiAwLjEpO1xuICBjdHgubGluZVRvKGN4ICsgciAqIDAuMjIsIGN5ICsgciAqIDAuNTgpOyAvLyB0YWlsIGZsYXJlIHJpZ2h0XG4gIGN0eC5saW5lVG8oY3gsIGN5ICsgciAqIDAuNDIpO1xuICBjdHgubGluZVRvKGN4IC0gciAqIDAuMjIsIGN5ICsgciAqIDAuNTgpOyAvLyB0YWlsIGZsYXJlIGxlZnRcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjE2LCBjeSArIHIgKiAwLjEpO1xuICBjdHgubGluZVRvKGN4IC0gciAqIDAuNjQsIGN5ICsgciAqIDAuMTYpO1xuICBjdHgubGluZVRvKGN4IC0gciAqIDAuODYsIGN5IC0gciAqIDAuNDQpOyAvLyBsZWZ0IHdpbmd0aXBcbiAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjE0LCBjeSAtIHIgKiAwLjE4KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xufVxuXG5mdW5jdGlvbiBkcmF3UHJlc3N1cmVHbHlwaChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgaWQ6IFNvbHV0aW9uSWQsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gIGN0eC5saW5lV2lkdGggPSByICogMC4xMTtcblxuICBpZiAoaWQgPT09ICdjYXJjaW5pemF0aW9uJykge1xuICAgIC8vIFNlYWZsb29yIHJvY2t5IGJlZCArIGJpZGlyZWN0aW9uYWwgc2lkZXdheXMgYXJyb3dzXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3ggLSByICogMC43MiwgY3kgKyByICogMC40Mik7XG4gICAgY3R4LmxpbmVUbyhjeCAtIHIgKiAwLjQyLCBjeSArIHIgKiAwLjE4KTtcbiAgICBjdHgubGluZVRvKGN4IC0gciAqIDAuMSwgY3kgKyByICogMC4zNik7XG4gICAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjI2LCBjeSArIHIgKiAwLjE0KTtcbiAgICBjdHgubGluZVRvKGN4ICsgciAqIDAuNzIsIGN5ICsgciAqIDAuNDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNpZGUtc2N1dHRsaW5nIGRvdWJsZSBhcnJvdyBhYm92ZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gciAqIDAuNTgsIGN5IC0gciAqIDAuMTgpO1xuICAgIGN0eC5saW5lVG8oY3ggKyByICogMC41OCwgY3kgLSByICogMC4xOCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIHIgKiAwLjM4LCBjeSAtIHIgKiAwLjM4KTtcbiAgICBjdHgubGluZVRvKGN4IC0gciAqIDAuNTgsIGN5IC0gciAqIDAuMTgpO1xuICAgIGN0eC5saW5lVG8oY3ggLSByICogMC4zOCwgY3kgKyByICogMC4wMik7XG4gICAgY3R4Lm1vdmVUbyhjeCArIHIgKiAwLjM4LCBjeSAtIHIgKiAwLjM4KTtcbiAgICBjdHgubGluZVRvKGN4ICsgciAqIDAuNTgsIGN5IC0gciAqIDAuMTgpO1xuICAgIGN0eC5saW5lVG8oY3ggKyByICogMC4zOCwgY3kgKyByICogMC4wMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9IGVsc2UgaWYgKGlkID09PSAndG9ycGVkbycpIHtcbiAgICAvLyBUaHJlZSBsYW1pbmFyIGZsb3cgY3VycmVudCBzdHJlYW1saW5lcyArIGNoZXZyb25cbiAgICBmb3IgKGNvbnN0IGR5IG9mIFstMC4zNCwgMCwgMC4zNF0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSByICogMC43LCBjeSArIHIgKiBkeSk7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyhcbiAgICAgICAgY3ggLSByICogMC4yLFxuICAgICAgICBjeSArIHIgKiAoZHkgLSAwLjE2KSxcbiAgICAgICAgY3ggKyByICogMC4yLFxuICAgICAgICBjeSArIHIgKiAoZHkgKyAwLjE2KSxcbiAgICAgICAgY3ggKyByICogMC42NSxcbiAgICAgICAgY3kgKyByICogZHksXG4gICAgICApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCArIHIgKiAwLjQyLCBjeSAtIHIgKiAwLjIyKTtcbiAgICBjdHgubGluZVRvKGN4ICsgciAqIDAuNzIsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgciAqIDAuNDIsIGN5ICsgciAqIDAuMjIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfSBlbHNlIGlmIChpZCA9PT0gJ2NhbWVyYV9leWUnKSB7XG4gICAgLy8gRm9jYWwgbGlnaHQgcmF5cyBjb252ZXJnaW5nIHRocm91Z2ggYSBiaWNvbnZleCBsZW5zXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgciAqIDAuMTgsIHIgKiAwLjU2LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGZvciAoY29uc3QgZHkgb2YgWy0wLjM4LCAwLCAwLjM4XSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCAtIHIgKiAwLjc0LCBjeSArIHIgKiBkeSk7XG4gICAgICBjdHgubGluZVRvKGN4LCBjeSArIHIgKiBkeSAqIDAuODUpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjcyLCBjeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4ICsgciAqIDAuNzIsIGN5LCByICogMC4xMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH0gZWxzZSBpZiAoaWQgPT09ICdlY2hvbG9jYXRpb24nKSB7XG4gICAgLy8gQ3Jlc2NlbnQgbW9vbiArIGRhcmsgZWNobyB3YXZlc1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4IC0gciAqIDAuMzIsIGN5IC0gciAqIDAuMDgsIHIgKiAwLjM0LCAwLjQsIE1hdGguUEkgKiAxLjc1KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCAtIHIgKiAwLjM0LCBjeSAtIHIgKiAwLjA4LCBjeCAtIHIgKiAwLjAyLCBjeSArIHIgKiAwLjA1KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGZvciAoY29uc3QgcmFkIG9mIFswLjI0LCAwLjQ4LCAwLjcyXSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCArIHIgKiAwLjAyLCBjeSArIHIgKiAwLjA0LCByICogcmFkLCAtMC43NSwgMC43NSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIFVwd2FyZCB0aGVybWFsIGxpZnQgd2luZCBjdXJyZW50c1xuICAgIGZvciAoY29uc3QgZHggb2YgWy0wLjM2LCAwLCAwLjM2XSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCArIHIgKiBkeCwgY3kgKyByICogMC41Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCArIHIgKiAoZHggLSAwLjE4KSwgY3ksIGN4ICsgciAqIGR4LCBjeSAtIHIgKiAwLjU0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3ggLSByICogMC4yOCwgY3kgLSByICogMC4yOCk7XG4gICAgY3R4LmxpbmVUbyhjeCwgY3kgLSByICogMC42Mik7XG4gICAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjI4LCBjeSAtIHIgKiAwLjI4KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlVmVjdG9yVGV4dHVyZXMoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICBjb25zdCBTID0gMTI4OyAvLyBwb3dlci1vZi10d28gZm9yIGNyaXNwIFdlYkdMIG1pcG1hcHBpbmdcblxuICAvLyAxLiBDb252ZXJnZW50IEdlb21ldHJpYyBTaWxob3VldHRlIEJhZGdlcyAoZm9yIFRyYWl0IEtpdHMgJiBQaHlsb2dlbmV0aWMgVHJlZSlcbiAgZm9yIChjb25zdCBpZCBvZiBTT0xVVElPTl9PUkRFUikge1xuICAgIGNvbnN0IHNvbCA9IFNPTFVUSU9OU1tpZF07XG4gICAgbWFrZUNhbnZhc1RleChzY2VuZSwgYGJhZGdlXyR7aWR9YCwgUywgKGN0eCwgcykgPT4ge1xuICAgICAgY29uc3QgY3ggPSBzIC8gMjtcbiAgICAgIGNvbnN0IGN5ID0gcyAvIDI7XG4gICAgICBjb25zdCByID0gcyAqIDAuNDQ7XG5cbiAgICAgIC8vIERpc3RpbmN0IGdlb21ldHJpYyBiYWRnZSBiYWNraW5nIHBlciBzb2x1dGlvblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNvbC5saWdodEhleDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNvbC5jb2xvckhleDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgaWYgKGlkID09PSAnY2FyY2luaXphdGlvbicpIHtcbiAgICAgICAgZHJhd1BvbHlnb24oY3R4LCBjeCwgY3ksIHIsIDYsIDApO1xuICAgICAgfSBlbHNlIGlmIChpZCA9PT0gJ3RvcnBlZG8nKSB7XG4gICAgICAgIGRyYXdQb2x5Z29uKGN0eCwgY3gsIGN5LCByLCA0LCAwKTsgLy8gZGlhbW9uZFxuICAgICAgfSBlbHNlIGlmIChpZCA9PT0gJ2NhbWVyYV9leWUnKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjk0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICB9IGVsc2UgaWYgKGlkID09PSAnZWNob2xvY2F0aW9uJykge1xuICAgICAgICBkcmF3UG9seWdvbihjdHgsIGN4LCBjeSwgciwgOCwgTWF0aC5QSSAvIDgpOyAvLyBvY3RhZ29uXG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3UG9seWdvbihjdHgsIGN4LCBjeSwgciwgNSwgLU1hdGguUEkgLyAyKTsgLy8gcGVudGFnb25cbiAgICAgIH1cbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIHNpbGhvdWV0dGVcbiAgICAgIGNvbnN0IGlyID0gcyAqIDAuMjk7XG4gICAgICBpZiAoaWQgPT09ICdjYXJjaW5pemF0aW9uJykgZHJhd0NyYWJTaWxob3VldHRlKGN0eCwgY3gsIGN5ICsgMywgaXIsIHNvbC5kYXJrSGV4KTtcbiAgICAgIGVsc2UgaWYgKGlkID09PSAndG9ycGVkbycpIGRyYXdUb3JwZWRvU2lsaG91ZXR0ZShjdHgsIGN4LCBjeSwgaXIsIHNvbC5kYXJrSGV4KTtcbiAgICAgIGVsc2UgaWYgKGlkID09PSAnY2FtZXJhX2V5ZScpIGRyYXdDYW1lcmFFeWVTaWxob3VldHRlKGN0eCwgY3gsIGN5LCBpciwgc29sLmRhcmtIZXgsIHNvbC5saWdodEhleCk7XG4gICAgICBlbHNlIGlmIChpZCA9PT0gJ2VjaG9sb2NhdGlvbicpIGRyYXdFY2hvbG9jYXRpb25TaWxob3VldHRlKGN0eCwgY3gsIGN5LCBpciwgc29sLmRhcmtIZXgpO1xuICAgICAgZWxzZSBkcmF3RmxpZ2h0U2lsaG91ZXR0ZShjdHgsIGN4LCBjeSArIDIsIGlyLCBzb2wuZGFya0hleCk7XG4gICAgfSk7XG5cbiAgICAvLyAyLiBTZWxlY3Rpb24gUHJlc3N1cmUgQmFkZ2VzIChjaXJjdWxhciBkcmFmdGluZyBzdGFtcClcbiAgICBtYWtlQ2FudmFzVGV4KHNjZW5lLCBgcHJlc3N1cmVfJHtpZH1gLCBTLCAoY3R4LCBzKSA9PiB7XG4gICAgICBjb25zdCBjeCA9IHMgLyAyO1xuICAgICAgY29uc3QgY3kgPSBzIC8gMjtcbiAgICAgIGNvbnN0IHIgPSBzICogMC40MztcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGREY3JztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNvbC5jb2xvckhleDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA1O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBkYXNoZWQgaW5uZXIgbWVhc3VyZW1lbnQgcmluZ1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc29sLmNvbG9ySGV4O1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC40NTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciAqIDAuODIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIGRyYXdQcmVzc3VyZUdseXBoKGN0eCwgaWQsIGN4LCBjeSwgcyAqIDAuMjgsIHNvbC5kYXJrSGV4KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIDMuIEZvc3NpbCAvIEV4dGluY3Rpb24gaWNvbiAoYW1tb25pdGUgc3BpcmFsKVxuICBtYWtlQ2FudmFzVGV4KHNjZW5lLCAnaWNvbl9mb3NzaWwnLCBTLCAoY3R4LCBzKSA9PiB7XG4gICAgY29uc3QgY3ggPSBzIC8gMjtcbiAgICBjb25zdCBjeSA9IHMgLyAyO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0U1REFDNic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2RDVENEInO1xuICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcyAqIDAuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQW1tb25pdGUgc3BpcmFsXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGEgPSAwOyBhIDwgTWF0aC5QSSAqIDUuMjsgYSArPSAwLjEyKSB7XG4gICAgICBjb25zdCByYWQgPSAzICsgYSAqIDIuMjtcbiAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKGEpICogcmFkO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4oYSkgKiByYWQ7XG4gICAgICBpZiAoYSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICAvLyA0LiBOZXV0cmFsIEFuY2VzdHJhbCBTcGVjaW1lbiBpY29uIChETkEvZW1icnlvbmljIGdlb21ldHJpYyBidWQpXG4gIG1ha2VDYW52YXNUZXgoc2NlbmUsICdpY29uX2FuY2VzdG9yJywgNjQsIChjdHgsIHMpID0+IHtcbiAgICBjb25zdCBjeCA9IHMgLyAyO1xuICAgIGNvbnN0IGN5ID0gcyAvIDI7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMkMzQTQ3JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0M5OUE0NSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHMgKiAwLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNpbXBsZSBicmFuY2hpbmcgbm9kZSBnbHlwaFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRjVFRkUyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGNUVGRTInO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSArIDEyKTtcbiAgICBjdHgubGluZVRvKGN4LCBjeSAtIDIpO1xuICAgIGN0eC5saW5lVG8oY3ggLSAxMCwgY3kgLSAxMSk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgY3kgLSAyKTtcbiAgICBjdHgubGluZVRvKGN4ICsgMTAsIGN5IC0gMTEpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCAtIDEwLCBjeSAtIDExLCAzLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKGN4ICsgMTAsIGN5IC0gMTEsIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5hcmMoY3gsIGN5ICsgMTIsIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH0pO1xuXG4gIC8vIDUuIFBhcnRpY2xlIGRvdFxuICBtYWtlQ2FudmFzVGV4KHNjZW5lLCAncGFydGljbGVfZG90JywgMzIsIChjdHgsIHMpID0+IHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZGRkYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHMgLyAyLCBzIC8gMiwgcyAqIDAuNDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBMSU5FQUdFUywgU09MVVRJT05TLCBTT0xVVElPTl9PUkRFUiB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IFNvbHV0aW9uSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHJlZU5vZGVWaXN1YWwge1xuICBsaW5lYWdlSWQ6IHN0cmluZztcbiAgc29sdXRpb25JZDogU29sdXRpb25JZDtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuZXhwb3J0IGNsYXNzIFRyZWVQYW5lbCB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBicmFuY2hHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvdW50VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcm9vdExhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjbHVzdGVyTGFiZWxzOiBNYXA8U29sdXRpb25JZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIG5vZGVzOiBNYXA8c3RyaW5nLCBUcmVlTm9kZVZpc3VhbD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgc2V0dGxlZDogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG5cbiAgcHJpdmF0ZSByZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAzMDAsIGg6IDUwMCB9O1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5jb250YWluZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmJnR2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5icmFuY2hHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNvbnRhaW5lci5hZGQoW3RoaXMuYmdHZngsIHRoaXMuYnJhbmNoR2Z4XSk7XG5cbiAgICB0aGlzLnRpdGxlVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RSRUUgT0YgTElGRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjRjVFRkUyJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5jb3VudFRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwIC8gMTYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI0U4QzU2RScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMucm9vdExhYmVsID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUk9PVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjOUZCM0M4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuY29udGFpbmVyLmFkZChbdGhpcy50aXRsZVRleHQsIHRoaXMuY291bnRUZXh0LCB0aGlzLnJvb3RMYWJlbF0pO1xuXG4gICAgZm9yIChjb25zdCBzb2xJZCBvZiBTT0xVVElPTl9PUkRFUikge1xuICAgICAgY29uc3Qgc29sID0gU09MVVRJT05TW3NvbElkXTtcbiAgICAgIGNvbnN0IGxibCA9IHNjZW5lLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBzb2wuc2hvcnROYW1lLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6IHNvbC5jb2xvckhleCxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgdGhpcy5jbHVzdGVyTGFiZWxzLnNldChzb2xJZCwgbGJsKTtcbiAgICAgIHRoaXMuY29udGFpbmVyLmFkZChsYmwpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgbGluIG9mIExJTkVBR0VTKSB7XG4gICAgICBjb25zdCBzb2wgPSBTT0xVVElPTlNbbGluLnNvbHV0aW9uSWRdO1xuICAgICAgY29uc3QgcmluZyA9IHNjZW5lLmFkZFxuICAgICAgICAuYXJjKDAsIDAsIDEwLCAwLCAzNjAsIGZhbHNlLCAweDI0MzQ0NCwgMSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4NGI2Mjc4LCAwLjkpO1xuICAgICAgY29uc3QgYmFkZ2UgPSBzY2VuZS5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsIGBiYWRnZV8ke2xpbi5zb2x1dGlvbklkfWApXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSgyMiwgMjIpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gc2NlbmUuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGxpbi5uYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzdCOTBBNicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgdGhpcy5jb250YWluZXIuYWRkKFtyaW5nLCBiYWRnZSwgbGFiZWxdKTtcbiAgICAgIHRoaXMubm9kZXMuc2V0KGxpbi5pZCwge1xuICAgICAgICBsaW5lYWdlSWQ6IGxpbi5pZCxcbiAgICAgICAgc29sdXRpb25JZDogbGluLnNvbHV0aW9uSWQsXG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIGJhZGdlLFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgcmluZyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRTZXR0bGVkKHNldHRsZWRJZHM6IFNldDxzdHJpbmc+KTogdm9pZCB7XG4gICAgdGhpcy5zZXR0bGVkID0gbmV3IFNldChzZXR0bGVkSWRzKTtcbiAgICB0aGlzLmNvdW50VGV4dC5zZXRUZXh0KGAke3RoaXMuc2V0dGxlZC5zaXplfSAvICR7TElORUFHRVMubGVuZ3RofWApO1xuICAgIGZvciAoY29uc3QgW2lkLCBub2RlXSBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBjb25zdCBpc0RvbmUgPSB0aGlzLnNldHRsZWQuaGFzKGlkKTtcbiAgICAgIGNvbnN0IHNvbCA9IFNPTFVUSU9OU1tub2RlLnNvbHV0aW9uSWRdO1xuICAgICAgbm9kZS5iYWRnZS5zZXRWaXNpYmxlKGlzRG9uZSk7XG4gICAgICBub2RlLnJpbmcuc2V0VmlzaWJsZSghaXNEb25lKTtcbiAgICAgIG5vZGUubGFiZWwuc2V0Q29sb3IoaXNEb25lID8gJyNGNUVGRTInIDogJyM3MTg3OUUnKTtcbiAgICAgIGlmIChpc0RvbmUpIHtcbiAgICAgICAgbm9kZS5yaW5nLnNldFN0cm9rZVN0eWxlKDIsIHNvbC5jb2xvckludCwgMSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucmVkcmF3QnJhbmNoZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBtYXJrU2V0dGxlZEFuaW1hdGVkKGxpbmVhZ2VJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zZXR0bGVkLmFkZChsaW5lYWdlSWQpO1xuICAgIHRoaXMuY291bnRUZXh0LnNldFRleHQoYCR7dGhpcy5zZXR0bGVkLnNpemV9IC8gJHtMSU5FQUdFUy5sZW5ndGh9YCk7XG4gICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZXMuZ2V0KGxpbmVhZ2VJZCk7XG4gICAgaWYgKG5vZGUpIHtcbiAgICAgIG5vZGUucmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIG5vZGUuYmFkZ2Uuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIG5vZGUubGFiZWwuc2V0Q29sb3IoJyNGNUVGRTInKTtcbiAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gbm9kZS5iYWRnZS5zY2FsZVg7XG4gICAgICBub2RlLmJhZGdlLnNldFNjYWxlKHRhcmdldFNjYWxlICogMS45KTtcbiAgICAgIHRoaXMuc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IG5vZGUuYmFkZ2UsXG4gICAgICAgIHNjYWxlWDogdGFyZ2V0U2NhbGUsXG4gICAgICAgIHNjYWxlWTogdGFyZ2V0U2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3QnJhbmNoZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXROb2RlV29ybGRQb3MobGluZWFnZUlkOiBzdHJpbmcpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLm5vZGVzLmdldChsaW5lYWdlSWQpO1xuICAgIGlmICghbm9kZSkgcmV0dXJuIHsgeDogdGhpcy5yZWN0LnggKyB0aGlzLnJlY3QudyAqIDAuNSwgeTogdGhpcy5yZWN0LnkgKyB0aGlzLnJlY3QuaCAqIDAuNSB9O1xuICAgIHJldHVybiB7IHg6IG5vZGUueCwgeTogbm9kZS55IH07XG4gIH1cblxuICBwdWJsaWMgbGF5b3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmVjdCA9IHsgeCwgeSwgdywgaCB9O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDIwIHx8IHcgPCAyNDA7XG5cbiAgICB0aGlzLmJnR2Z4LmNsZWFyKCk7XG4gICAgLy8gTXVzZXVtIHNsYXRlIGJsdWVwcmludCBpbnNldFxuICAgIHRoaXMuYmdHZnguZmlsbFN0eWxlKDB4MWIyNjMyLCAxKTtcbiAgICB0aGlzLmJnR2Z4LmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxNCk7XG4gICAgdGhpcy5iZ0dmeC5saW5lU3R5bGUoMiwgMHhjOTlhNDUsIDAuNzUpO1xuICAgIHRoaXMuYmdHZnguc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMTQpO1xuXG4gICAgLy8gU3VidGxlIGJsdWVwcmludCBncmlkIGxpbmVzIGluc2lkZSBwYW5lbFxuICAgIHRoaXMuYmdHZngubGluZVN0eWxlKDEsIDB4MmMzZjUyLCAwLjQ1KTtcbiAgICBjb25zdCBzdGVwID0gY29tcGFjdCA/IDIyIDogMjg7XG4gICAgZm9yIChsZXQgZ3ggPSB4ICsgc3RlcDsgZ3ggPCB4ICsgdyAtIDQ7IGd4ICs9IHN0ZXApIHtcbiAgICAgIHRoaXMuYmdHZngubGluZUJldHdlZW4oZ3gsIHkgKyAzNCwgZ3gsIHkgKyBoIC0gOCk7XG4gICAgfVxuICAgIGZvciAobGV0IGd5ID0geSArIDM2OyBneSA8IHkgKyBoIC0gNDsgZ3kgKz0gc3RlcCkge1xuICAgICAgdGhpcy5iZ0dmeC5saW5lQmV0d2Vlbih4ICsgOCwgZ3ksIHggKyB3IC0gOCwgZ3kpO1xuICAgIH1cblxuICAgIC8vIEhlYWRlciBzZXBhcmF0b3JcbiAgICBjb25zdCBoZWFkZXJIID0gY29tcGFjdCA/IDI4IDogMzY7XG4gICAgdGhpcy5iZ0dmeC5saW5lU3R5bGUoMSwgMHgzYjUyNjgsIDAuODUpO1xuICAgIHRoaXMuYmdHZngubGluZUJldHdlZW4oeCArIDEyLCB5ICsgaGVhZGVySCwgeCArIHcgLSAxMiwgeSArIGhlYWRlckgpO1xuXG4gICAgdGhpcy50aXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHggKyAxNCwgeSArIGhlYWRlckggKiAwLjUyKTtcbiAgICB0aGlzLmNvdW50VGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0UG9zaXRpb24oeCArIHcgLSAxNCwgeSArIGhlYWRlckggKiAwLjUyKTtcblxuICAgIC8vIFBvc2l0aW9uIHRoZSAxNiBsaW5lYWdlIGxlYWYgbm9kZXMgZ3JvdXBlZCBieSBjb252ZXJnZW50IGNsdXN0ZXIgd2l0aCBjbGVhbiBjbHVzdGVyIGhlYWRlcnNcbiAgICBjb25zdCB0b3BQYWQgPSB5ICsgaGVhZGVySCArIChjb21wYWN0ID8gNiA6IDEwKTtcbiAgICBjb25zdCBib3RQYWQgPSB5ICsgaCAtIChjb21wYWN0ID8gOCA6IDEyKTtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTIwLCBib3RQYWQgLSB0b3BQYWQpO1xuXG4gICAgY29uc3Qgcm9vdFggPSB4ICsgTWF0aC5tYXgoMTYsIHcgKiAwLjA4KTtcbiAgICBjb25zdCBtaWRYID0geCArIHcgKiAwLjIwO1xuICAgIGNvbnN0IGxlYWZYID0geCArIHcgKiAwLjM0O1xuXG4gICAgdGhpcy5yb290TGFiZWxcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzhweCcgOiAnOXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihyb290WCwgdG9wUGFkICsgdXNhYmxlSCAqIDAuNSArIChjb21wYWN0ID8gMTIgOiAxNikpO1xuXG4gICAgLy8gRWFjaCBjbHVzdGVyIGdldHMgYSBkZWRpY2F0ZWQgaGVhZGVyIHJvdyAoMC43NSB1bml0KSArIDEgdW5pdCBwZXIgbGluZWFnZSArIDAuMjUgZ2FwXG4gICAgY29uc3QgaGVhZGVyVW5pdCA9IGNvbXBhY3QgPyAwLjU1IDogMC43MjtcbiAgICBjb25zdCBnYXBVbml0ID0gY29tcGFjdCA/IDAuMTUgOiAwLjI1O1xuICAgIGNvbnN0IHRvdGFsVW5pdHMgPSBMSU5FQUdFUy5sZW5ndGggKyBTT0xVVElPTl9PUkRFUi5sZW5ndGggKiAoaGVhZGVyVW5pdCArIGdhcFVuaXQpO1xuICAgIGNvbnN0IHVuaXRIID0gdXNhYmxlSCAvIHRvdGFsVW5pdHM7XG4gICAgY29uc3QgYmFkZ2VTaXplID0gY29tcGFjdFxuICAgICAgPyBNYXRoLm1heCgxNCwgTWF0aC5taW4oMTgsIHVuaXRIICogMC44OCkpXG4gICAgICA6IE1hdGgubWF4KDE4LCBNYXRoLm1pbigyNCwgdW5pdEggKiAwLjg4KSk7XG4gICAgY29uc3QgZm9udFNpemUgPSBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnO1xuXG4gICAgbGV0IGN1cnNvclkgPSB0b3BQYWQgKyB1bml0SCAqIDAuMzU7XG4gICAgZm9yIChjb25zdCBzb2xJZCBvZiBTT0xVVElPTl9PUkRFUikge1xuICAgICAgY29uc3QgZ3JvdXAgPSBMSU5FQUdFUy5maWx0ZXIoKGwpID0+IGwuc29sdXRpb25JZCA9PT0gc29sSWQpO1xuXG4gICAgICAvLyBDbHVzdGVyIGhlYWRlciBuZWF0bHkgYWJvdmUgaXRzIGdyb3VwIFx1MjAxNCB6ZXJvIG92ZXJsYXAgd2l0aCBjaXJjbGVzIVxuICAgICAgY29uc3QgY2xibCA9IHRoaXMuY2x1c3RlckxhYmVscy5nZXQoc29sSWQpO1xuICAgICAgaWYgKGNsYmwpIHtcbiAgICAgICAgY2xibFxuICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOHB4JyA6ICcxMHB4JylcbiAgICAgICAgICAuc2V0UG9zaXRpb24obWlkWCwgY3Vyc29yWSk7XG4gICAgICB9XG4gICAgICBjdXJzb3JZICs9IHVuaXRIICogaGVhZGVyVW5pdDtcblxuICAgICAgZm9yIChjb25zdCBsaW4gb2YgZ3JvdXApIHtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZXMuZ2V0KGxpbi5pZCk7XG4gICAgICAgIGlmIChub2RlKSB7XG4gICAgICAgICAgbm9kZS54ID0gbGVhZlg7XG4gICAgICAgICAgbm9kZS55ID0gY3Vyc29yWTtcbiAgICAgICAgICBub2RlLnJpbmcuc2V0UG9zaXRpb24obGVhZlgsIGN1cnNvclkpLnNldFJhZGl1cyhiYWRnZVNpemUgKiAwLjM4KTtcbiAgICAgICAgICBub2RlLmJhZGdlLnNldFBvc2l0aW9uKGxlYWZYLCBjdXJzb3JZKS5zZXREaXNwbGF5U2l6ZShiYWRnZVNpemUsIGJhZGdlU2l6ZSk7XG4gICAgICAgICAgbm9kZS5sYWJlbFxuICAgICAgICAgICAgLnNldEZvbnRTaXplKGZvbnRTaXplKVxuICAgICAgICAgICAgLnNldFBvc2l0aW9uKGxlYWZYICsgYmFkZ2VTaXplICogMC42ICsgNSwgY3Vyc29yWSk7XG4gICAgICAgIH1cbiAgICAgICAgY3Vyc29yWSArPSB1bml0SDtcbiAgICAgIH1cblxuICAgICAgY3Vyc29yWSArPSB1bml0SCAqIGdhcFVuaXQ7XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdCcmFuY2hlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdCcmFuY2hlcygpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHcgfSA9IHRoaXMucmVjdDtcbiAgICB0aGlzLmJyYW5jaEdmeC5jbGVhcigpO1xuXG4gICAgY29uc3Qgcm9vdFggPSB4ICsgTWF0aC5tYXgoMTYsIHcgKiAwLjA4KTtcbiAgICBjb25zdCBtaWRYID0geCArIHcgKiAwLjIwO1xuXG4gICAgY29uc3QgY2x1c3RlckNlbnRlcnM6IHsgc29sSWQ6IFNvbHV0aW9uSWQ7IHk6IG51bWJlcjsgYW55U2V0dGxlZDogYm9vbGVhbiB9W10gPSBbXTtcblxuICAgIGZvciAoY29uc3Qgc29sSWQgb2YgU09MVVRJT05fT1JERVIpIHtcbiAgICAgIGNvbnN0IGdyb3VwID0gTElORUFHRVMuZmlsdGVyKChsKSA9PiBsLnNvbHV0aW9uSWQgPT09IHNvbElkKTtcbiAgICAgIGNvbnN0IHNvbCA9IFNPTFVUSU9OU1tzb2xJZF07XG4gICAgICBjb25zdCB5cyA9IGdyb3VwLm1hcCgoZykgPT4gdGhpcy5ub2Rlcy5nZXQoZy5pZCk/LnkgPz8gMCk7XG4gICAgICBjb25zdCBtaW5ZID0gTWF0aC5taW4oLi4ueXMpO1xuICAgICAgY29uc3QgbWF4WSA9IE1hdGgubWF4KC4uLnlzKTtcbiAgICAgIGNvbnN0IG1pZFkgPSAobWluWSArIG1heFkpICogMC41O1xuICAgICAgY29uc3QgYW55U2V0dGxlZCA9IGdyb3VwLnNvbWUoKGcpID0+IHRoaXMuc2V0dGxlZC5oYXMoZy5pZCkpO1xuICAgICAgY2x1c3RlckNlbnRlcnMucHVzaCh7IHNvbElkLCB5OiBtaWRZLCBhbnlTZXR0bGVkIH0pO1xuXG4gICAgICAvLyBWZXJ0aWNhbCBzcGluZSBmb3IgdGhpcyBjb252ZXJnZW50IGNsYWRlXG4gICAgICB0aGlzLmJyYW5jaEdmeC5saW5lU3R5bGUoYW55U2V0dGxlZCA/IDIuNSA6IDEuNSwgYW55U2V0dGxlZCA/IHNvbC5jb2xvckludCA6IDB4M2I1MjY4LCBhbnlTZXR0bGVkID8gMC45IDogMC42NSk7XG4gICAgICB0aGlzLmJyYW5jaEdmeC5saW5lQmV0d2VlbihtaWRYLCBtaW5ZLCBtaWRYLCBtYXhZKTtcblxuICAgICAgLy8gSG9yaXpvbnRhbCB0d2lncyB0byBlYWNoIGxpbmVhZ2UgbGVhZlxuICAgICAgZm9yIChjb25zdCBsaW4gb2YgZ3JvdXApIHtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZXMuZ2V0KGxpbi5pZCk7XG4gICAgICAgIGlmICghbm9kZSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGlzRG9uZSA9IHRoaXMuc2V0dGxlZC5oYXMobGluLmlkKTtcbiAgICAgICAgdGhpcy5icmFuY2hHZngubGluZVN0eWxlKGlzRG9uZSA/IDIuNSA6IDEuNSwgaXNEb25lID8gc29sLmNvbG9ySW50IDogMHgzYjUyNjgsIGlzRG9uZSA/IDEgOiAwLjYpO1xuICAgICAgICB0aGlzLmJyYW5jaEdmeC5saW5lQmV0d2VlbihtaWRYLCBub2RlLnksIG5vZGUueCAtIDEwLCBub2RlLnkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChjbHVzdGVyQ2VudGVycy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCB0b3BZID0gY2x1c3RlckNlbnRlcnNbMF0ueTtcbiAgICAgIGNvbnN0IGJvdFkgPSBjbHVzdGVyQ2VudGVyc1tjbHVzdGVyQ2VudGVycy5sZW5ndGggLSAxXS55O1xuICAgICAgY29uc3Qgcm9vdFkgPSAodG9wWSArIGJvdFkpICogMC41O1xuXG4gICAgICAvLyBNYWluIHRydW5rIHNwaW5lXG4gICAgICB0aGlzLmJyYW5jaEdmeC5saW5lU3R5bGUoMi41LCAweGM5OWE0NSwgMC44KTtcbiAgICAgIHRoaXMuYnJhbmNoR2Z4LmxpbmVCZXR3ZWVuKHJvb3RYLCB0b3BZLCByb290WCwgYm90WSk7XG5cbiAgICAgIC8vIFJvb3Qgbm9kZSBkb3RcbiAgICAgIHRoaXMuYnJhbmNoR2Z4LmZpbGxTdHlsZSgweGU4YzU2ZSwgMSk7XG4gICAgICB0aGlzLmJyYW5jaEdmeC5maWxsQ2lyY2xlKHJvb3RYLCByb290WSwgNSk7XG5cbiAgICAgIC8vIEJyYW5jaGVzIGZyb20gbWFpbiB0cnVuayB0byBlYWNoIGNvbnZlcmdlbnQgY2x1c3RlclxuICAgICAgZm9yIChjb25zdCBjIG9mIGNsdXN0ZXJDZW50ZXJzKSB7XG4gICAgICAgIGNvbnN0IHNvbCA9IFNPTFVUSU9OU1tjLnNvbElkXTtcbiAgICAgICAgdGhpcy5icmFuY2hHZngubGluZVN0eWxlKGMuYW55U2V0dGxlZCA/IDIuNSA6IDEuNSwgYy5hbnlTZXR0bGVkID8gc29sLmNvbG9ySW50IDogMHg0YjYyNzgsIGMuYW55U2V0dGxlZCA/IDAuOTUgOiAwLjcpO1xuICAgICAgICB0aGlzLmJyYW5jaEdmeC5saW5lQmV0d2Vlbihyb290WCwgYy55LCBtaWRYLCBjLnkpO1xuICAgICAgICB0aGlzLmJyYW5jaEdmeC5maWxsU3R5bGUoYy5hbnlTZXR0bGVkID8gc29sLmNvbG9ySW50IDogMHg0YjYyNzgsIDEpO1xuICAgICAgICB0aGlzLmJyYW5jaEdmeC5maWxsQ2lyY2xlKG1pZFgsIGMueSwgMy41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdwaWNrdXAnXG4gIHwgJ3NuYXAnXG4gIHwgJ2NvbnZlcmdlJ1xuICB8ICdleHRpbmN0J1xuICB8ICd3YXZlJ1xuICB8ICd0aWNrJ1xuICB8ICd1aSc7XG5cbmNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2ViY19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2xhYi5tcDMnLFxuICAgICAgcGlja3VwOiAnYXNzZXRzL2F1ZGlvL3NmeF9waWNrdXAud2F2JyxcbiAgICAgIHNuYXA6ICdhc3NldHMvYXVkaW8vc2Z4X3NuYXAud2F2JyxcbiAgICAgIGNvbnZlcmdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb252ZXJnZS53YXYnLFxuICAgICAgZXh0aW5jdDogJ2Fzc2V0cy9hdWRpby9zZnhfZXh0aW5jdC53YXYnLFxuICAgICAgd2F2ZTogJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZS53YXYnLFxuICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgICAgdWk6ICdhc3NldHMvYXVkaW8vc2Z4X3VpLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KG5hbWU6IFNmeE5hbWUsIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KG5hbWUsIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNzIsXG4gICAgICByYXRlOiBvcHRzPy5yYXRlID8/IDEsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA0LFxuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxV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QUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFNBQVM7QUFBQSxJQUNuQjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBRW5DLFVBQU0sU0FBUyxLQUFLO0FBQ3BCLFFBQUksUUFBUTtBQUNWLGFBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsVUFBRSxlQUFlO0FBQUEsTUFDbkIsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
