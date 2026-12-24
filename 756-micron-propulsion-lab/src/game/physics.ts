import type {
  DebrisParticle,
  FluidZoneDef,
  FluidZoneId,
  PropulsionType,
  SwimmerState,
  TargetCluster,
  ZoneBand,
} from '../types';

export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 900;
export const CHAMBER_PADDING = 52;

export const FLUID_ZONES: Record<FluidZoneId, FluidZoneDef> = {
  water: {
    id: 'water',
    name: 'THIN WATER',
    reynolds: 100,
    reLabel: 'Re = 100',
    dragCoeff: 1.15,
    inertiaFactor: 0.96,
    streamSpeed: 88,
    streamDensity: 1.0,
    bgColor: 0x052531,
    tintHex: '#38f2e6',
    lineColor: 0x38f2e6,
    accentColor: 0x62fff5,
  },
  glycerol: {
    id: 'glycerol',
    name: 'GLYCEROL',
    reynolds: 1.0,
    reLabel: 'Re = 1.0',
    dragCoeff: 5.2,
    inertiaFactor: 0.45,
    streamSpeed: 42,
    streamDensity: 1.35,
    bgColor: 0x072e2b,
    tintHex: '#6ef7b2',
    lineColor: 0x4de6a8,
    accentColor: 0x8dffca,
  },
  honey: {
    id: 'honey',
    name: 'COLD HONEY',
    reynolds: 0.001,
    reLabel: 'Re = 10⁻³',
    dragCoeff: 17.5,
    inertiaFactor: 0.03,
    streamSpeed: 14,
    streamDensity: 1.8,
    bgColor: 0x1d2c1e,
    tintHex: '#f5b942',
    lineColor: 0xd9a841,
    accentColor: 0xffd269,
  },
};

export interface StageConfig {
  stage: number;
  name: string;
  bands: ZoneBand[];
  spawnX: number;
  spawnY: number;
  clusters: TargetCluster[];
  debris: DebrisParticle[];
}

const STAGE_NAMES = [
  'LAMINAR CALIBRATION',
  'STOKES BOUNDARY TRIAL',
  'VISCOSITY GAUNTLET',
  'HELICAL SHEAR CHAMBER',
  'CATALYST CASCADE',
  'MOLASSES LABYRINTH',
];

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildStage(stageNum: number): StageConfig {
  const rng = seededRandom(stageNum * 7919 + 1337);
  const name = STAGE_NAMES[(stageNum - 1) % STAGE_NAMES.length];

  // Construct fluid zone bands across the 2400px chamber
  let bands: ZoneBand[];
  if (stageNum === 1) {
    // Classic introductory progression: Water -> Glycerol -> Cold Honey
    bands = [
      { xStart: 0, xEnd: 820, zone: FLUID_ZONES.water },
      { xStart: 820, xEnd: 1560, zone: FLUID_ZONES.glycerol },
      { xStart: 1560, xEnd: WORLD_WIDTH, zone: FLUID_ZONES.honey },
    ];
  } else if (stageNum % 3 === 2) {
    // Alternating high/low viscosity gates to reward coasting & rapid shape swaps
    bands = [
      { xStart: 0, xEnd: 560, zone: FLUID_ZONES.water },
      { xStart: 560, xEnd: 1180, zone: FLUID_ZONES.honey },
      { xStart: 1180, xEnd: 1740, zone: FLUID_ZONES.water },
      { xStart: 1740, xEnd: WORLD_WIDTH, zone: FLUID_ZONES.honey },
    ];
  } else if (stageNum % 3 === 0) {
    // Starts in Glycerol, plunges into deep Honey, exits into Water
    bands = [
      { xStart: 0, xEnd: 600, zone: FLUID_ZONES.glycerol },
      { xStart: 600, xEnd: 1450, zone: FLUID_ZONES.honey },
      { xStart: 1450, xEnd: 1950, zone: FLUID_ZONES.glycerol },
      { xStart: 1950, xEnd: WORLD_WIDTH, zone: FLUID_ZONES.water },
    ];
  } else {
    bands = [
      { xStart: 0, xEnd: 520, zone: FLUID_ZONES.water },
      { xStart: 520, xEnd: 1040, zone: FLUID_ZONES.glycerol },
      { xStart: 1040, xEnd: 1780, zone: FLUID_ZONES.honey },
      { xStart: 1780, xEnd: WORLD_WIDTH, zone: FLUID_ZONES.glycerol },
    ];
  }

  const spawnX = 165;
  const spawnY = WORLD_HEIGHT * 0.5;

  // Target catalyst clusters spaced along the chamber
  const clusterCount = Math.min(4 + Math.floor((stageNum - 1) / 2), 6);
  const clusters: TargetCluster[] = [];
  const xSpan = WORLD_WIDTH - 460;
  for (let i = 0; i < clusterCount; i++) {
    const frac = (i + 0.55) / clusterCount;
    const cx = 340 + frac * xSpan + (rng() - 0.5) * 90;
    const cy = 175 + rng() * (WORLD_HEIGHT - 350);
    const nodes: { ox: number; oy: number; r: number }[] = [];
    const nodeCount = 5;
    for (let n = 0; n < nodeCount; n++) {
      const a = (n / nodeCount) * Math.PI * 2 + rng() * 0.4;
      const dist = n === 0 ? 0 : 12 + rng() * 8;
      nodes.push({
        ox: Math.cos(a) * dist,
        oy: Math.sin(a) * dist,
        r: n === 0 ? 11 : 6.5 + rng() * 3.5,
      });
    }
    clusters.push({
      id: i + 1,
      x: Math.max(280, Math.min(WORLD_WIDTH - 140, cx)),
      y: cy,
      radius: 30,
      blastRadius: 270,
      phase: rng() * Math.PI * 2,
      collected: false,
      nodes,
    });
  }

  // Suspended debris particles distributed across chamber (kept clear of spawn)
  const debrisCount = Math.min(26 + (stageNum - 1) * 7, 56);
  const debris: DebrisParticle[] = [];
  for (let i = 0; i < debrisCount; i++) {
    let dx = 280 + rng() * (WORLD_WIDTH - 360);
    let dy = CHAMBER_PADDING + 35 + rng() * (WORLD_HEIGHT - (CHAMBER_PADDING + 35) * 2);

    // Keep immediate spawn corridor clear
    if (Math.hypot(dx - spawnX, dy - spawnY) < 170) {
      dx += 200;
    }

    const radius = 12 + rng() * 14;
    const sides = 5 + Math.floor(rng() * 4);
    const vertices: { x: number; y: number }[] = [];
    for (let v = 0; v < sides; v++) {
      const ang = (v / sides) * Math.PI * 2;
      const r = radius * (0.76 + rng() * 0.34);
      vertices.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r });
    }

    const band = getZoneAtX(dx, bands);
    const driftScale = band.id === 'water' ? 28 : band.id === 'glycerol' ? 14 : 5;
    debris.push({
      id: i + 1,
      x: dx,
      y: dy,
      vx: (rng() - 0.5) * driftScale,
      vy: (rng() - 0.5) * driftScale,
      radius,
      angle: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * (band.id === 'honey' ? 0.35 : 1.1),
      sides,
      vertices,
      alive: true,
      dissolve: 0,
    });
  }

  return {
    stage: stageNum,
    name,
    bands,
    spawnX,
    spawnY,
    clusters,
    debris,
  };
}

export function getZoneAtX(x: number, bands: ZoneBand[]): FluidZoneDef {
  for (let i = 0; i < bands.length; i++) {
    if (x >= bands[i].xStart && x <= bands[i].xEnd) {
      return bands[i].zone;
    }
  }
  return bands[bands.length - 1]?.zone ?? FLUID_ZONES.water;
}

export interface FluidSample {
  zone: FluidZoneDef;
  dragCoeff: number;
  inertiaFactor: number;
  reynolds: number;
}

/**
 * Samples local fluid properties with a smooth 90px blend across zone transitions
 * so coasting across drag boundaries feels continuous and responsive.
 */
export function sampleFluidAtX(x: number, bands: ZoneBand[]): FluidSample {
  const blendHalf = 45;
  for (let i = 0; i < bands.length - 1; i++) {
    const boundary = bands[i].xEnd;
    if (Math.abs(x - boundary) < blendHalf) {
      const t = (x - (boundary - blendHalf)) / (blendHalf * 2);
      const smooth = t * t * (3 - 2 * t);
      const a = bands[i].zone;
      const b = bands[i + 1].zone;
      return {
        zone: t < 0.5 ? a : b,
        dragCoeff: a.dragCoeff + (b.dragCoeff - a.dragCoeff) * smooth,
        inertiaFactor: a.inertiaFactor + (b.inertiaFactor - a.inertiaFactor) * smooth,
        reynolds: Math.pow(
          10,
          Math.log10(a.reynolds) + (Math.log10(b.reynolds) - Math.log10(a.reynolds)) * smooth
        ),
      };
    }
  }
  const z = getZoneAtX(x, bands);
  return {
    zone: z,
    dragCoeff: z.dragCoeff,
    inertiaFactor: z.inertiaFactor,
    reynolds: z.reynolds,
  };
}

export interface PropulsionResult {
  ax: number;
  ay: number;
  strokeTriggered: boolean;
  scallopLocked: boolean;
}

/**
 * Computes propulsion acceleration for the active microscopic engine.
 * - Scallop: Symmetric reciprocal open/close cycle. At high Re (Water), fast power stroke
 *   overcomes drag and inertia carries you forward. At low Re (Honey), closing pushes forward
 *   and opening pulls straight back to ~zero net progress (Scallop Theorem!).
 * - Whip: Non-reciprocal traveling wave tail. Steady, agile thrust in all viscosities.
 * - Corkscrew: Rotary helical flagellum. Excels in thick low-Re fluid (Honey & Glycerol).
 */
export function stepPropulsionPhysics(
  swimmer: SwimmerState,
  fluid: FluidSample,
  dt: number,
  pulseBoost: boolean
): PropulsionResult {
  const prevPhase = swimmer.phase;
  let ax = 0;
  let ay = 0;
  let strokeTriggered = false;
  let scallopLocked = false;

  const dirX = Math.cos(swimmer.angle);
  const dirY = Math.sin(swimmer.angle);

  if (swimmer.thrusting || pulseBoost) {
    if (swimmer.propulsion === 'scallop') {
      const cycleSpeed = fluid.zone.id === 'honey' ? 5.6 : 7.4;
      swimmer.phase += dt * cycleSpeed;
      const sinNow = Math.sin(swimmer.phase);
      const sinPrev = Math.sin(prevPhase);

      if (sinPrev <= 0 && sinNow > 0) {
        strokeTriggered = true;
      }

      // Power stroke (sin > 0): pushes forward; Recovery stroke (sin < 0): pulls back!
      // At high Re (inertiaFactor ~ 0.96), forward vortex shedding dominates and recovery barely pulls back.
      // At low Re (inertiaFactor ~ 0.03), Stokes flow is time-reversible -> recovery cancels forward stroke!
      const forwardForce = (pulseBoost ? 980 : 820) * (0.55 + 0.65 * fluid.inertiaFactor);
      const reverseCancel = 1.0 - fluid.inertiaFactor * 0.92; // 0.97 in Honey, 0.12 in Water

      if (sinNow >= 0) {
        const power = Math.pow(sinNow, 0.75) * forwardForce;
        ax = dirX * power;
        ay = dirY * power;
      } else {
        const pullBack = Math.pow(-sinNow, 0.75) * forwardForce * reverseCancel;
        ax = -dirX * pullBack;
        ay = -dirY * pullBack;
      }

      if (fluid.zone.id === 'honey') {
        scallopLocked = true;
      }
    } else if (swimmer.propulsion === 'whip') {
      const waveSpeed = 13.0;
      swimmer.phase += dt * waveSpeed;
      if (Math.floor(swimmer.phase / (Math.PI * 2)) > Math.floor(prevPhase / (Math.PI * 2))) {
        strokeTriggered = true;
      }

      // Non-reciprocal traveling wave: steady thrust across all viscosities.
      // Compensates smoothly for Stokes drag so it remains reliably playable everywhere.
      const baseThrust =
        fluid.zone.id === 'water'
          ? 520
          : fluid.zone.id === 'glycerol'
            ? 1120
            : 2350;
      const ripple = 0.88 + 0.16 * Math.sin(swimmer.phase);
      const total = baseThrust * ripple * (pulseBoost ? 1.22 : 1.0);
      ax = dirX * total;
      ay = dirY * total;
    } else {
      // Rotary Corkscrew (Helical Flagellum)
      const spinSpeed = 16.5;
      swimmer.phase += dt * spinSpeed;
      if (Math.floor(swimmer.phase / (Math.PI * 3)) > Math.floor(prevPhase / (Math.PI * 3))) {
        strokeTriggered = true;
      }

      // Helical drag anisotropy shines in thick low-Re fluids!
      // In Honey (drag 17.5), thrust ~4650 -> steady speed ~265 px/s (fastest in honey!).
      // In Water (drag 1.15), thrust ~340 -> moderate speed, less snappy than Scallop glide.
      const baseThrust =
        fluid.zone.id === 'water'
          ? 350
          : fluid.zone.id === 'glycerol'
            ? 1450
            : 4650;
      const total = baseThrust * (pulseBoost ? 1.18 : 1.0);
      ax = dirX * total;
      ay = dirY * total;
    }
  } else {
    // Gentle idle animation when coasting
    swimmer.phase += dt * (swimmer.propulsion === 'corkscrew' ? 2.2 : 1.5);
  }

  // Apply acceleration + exponential viscous Stokes drag
  swimmer.vx += ax * dt;
  swimmer.vy += ay * dt;

  const dragDecay = Math.exp(-fluid.dragCoeff * dt);
  swimmer.vx *= dragDecay;
  swimmer.vy *= dragDecay;

  // Clamp peak speed for clean readability
  const maxSpeed = fluid.zone.id === 'water' ? 430 : fluid.zone.id === 'glycerol' ? 320 : 295;
  const speed = Math.hypot(swimmer.vx, swimmer.vy);
  if (speed > maxSpeed) {
    const scale = maxSpeed / speed;
    swimmer.vx *= scale;
    swimmer.vy *= scale;
  }

  swimmer.x += swimmer.vx * dt;
  swimmer.y += swimmer.vy * dt;

  // Soft elastic chamber wall containment
  const minX = CHAMBER_PADDING;
  const maxX = WORLD_WIDTH - CHAMBER_PADDING;
  const minY = CHAMBER_PADDING;
  const maxY = WORLD_HEIGHT - CHAMBER_PADDING;

  if (swimmer.x < minX) {
    swimmer.x = minX;
    swimmer.vx = Math.abs(swimmer.vx) * 0.45;
  } else if (swimmer.x > maxX) {
    swimmer.x = maxX;
    swimmer.vx = -Math.abs(swimmer.vx) * 0.45;
  }

  if (swimmer.y < minY) {
    swimmer.y = minY;
    swimmer.vy = Math.abs(swimmer.vy) * 0.45;
  } else if (swimmer.y > maxY) {
    swimmer.y = maxY;
    swimmer.vy = -Math.abs(swimmer.vy) * 0.45;
  }

  return { ax, ay, strokeTriggered, scallopLocked };
}

export function getPhysicsNote(propulsion: PropulsionType, zoneId: FluidZoneId): string {
  if (propulsion === 'scallop') {
    if (zoneId === 'honey') {
      return 'SCALLOP THEOREM — Symmetric flap cancels out in Honey! Switch to Corkscrew [3] or Whip [2]';
    }
    if (zoneId === 'glycerol') {
      return 'SCALLOP FLAP — Moderate drag reduces coasting; recovery stroke pulls you back';
    }
    return 'SCALLOP FLAP — High inertia in Water lets each power stroke glide smoothly';
  }
  if (propulsion === 'whip') {
    if (zoneId === 'honey') {
      return 'WHIP FLAGELLUM — Non-reciprocal wave breaks symmetry; Corkscrew [3] is even faster here';
    }
    return 'WHIP FLAGELLUM — Asymmetric traveling wave gives steady, agile thrust in any fluid';
  }
  // corkscrew
  if (zoneId === 'honey') {
    return 'ROTARY CORKSCREW — Optimal in Cold Honey! Continuous helical torque drills through thick fluid';
  }
  if (zoneId === 'glycerol') {
    return 'ROTARY CORKSCREW — Strong, smooth helical propulsion through viscous Glycerol';
  }
  return 'ROTARY CORKSCREW — Steady in Water, though Scallop [1] bursts glide further here';
}
