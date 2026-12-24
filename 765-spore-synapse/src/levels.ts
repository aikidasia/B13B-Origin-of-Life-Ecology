import type { LevelDef, PipeShape, TileKind } from './types';

type CellSpec = LevelDef['tiles'][number];

function pipe(
  x: number,
  y: number,
  shape: PipeShape,
  rotation: number,
  opts: Partial<CellSpec> = {},
): CellSpec {
  return {
    x,
    y,
    kind: 'pipe',
    shape,
    rotation: ((rotation % 4) + 4) % 4,
    rotatable: opts.rotatable ?? true,
    foliage: opts.foliage ?? false,
    ...opts,
  };
}

function guard(x: number, y: number): CellSpec {
  return { x, y, kind: 'guard', shape: 'none', rotation: 0, rotatable: false };
}

function gap(x: number, y: number): CellSpec {
  return { x, y, kind: 'gap', shape: 'none', rotation: 0, rotatable: false };
}

function node(
  x: number,
  y: number,
  kind: TileKind,
  species: CellSpec['species'],
  hostLabel: string,
  opts: Partial<CellSpec> = {},
): CellSpec {
  return {
    x,
    y,
    kind,
    shape: 'cross',
    rotation: 0,
    rotatable: false,
    species,
    hostLabel,
    requiredHost: kind === 'host',
    fixedPorts: [0, 1, 2, 3],
    ...opts,
  };
}

export const LEVELS: LevelDef[] = [
  // =========================================================================
  // LEVEL 1: Canopy Climb (Ophiocordyceps) — 6x5
  // Introduces pipe rotation, live mycelial flow, intermediate Ant host -> Canopy Leaf
  // Solution path: (0,2) -> (1,2) -> (2,2) -> (3,2)[Ant] -> (4,2) -> (4,1) -> (5,1)[Canopy]
  // =========================================================================
  {
    id: 1,
    title: 'Canopy Climb',
    subtitle: 'Ophiocordyceps unilateralis',
    ecologyNote:
      'Zombie-ant fungi infiltrate carpenter ant motor nerves, compelling the host to climb and clamp onto an elevated canopy leaf for wind-borne spore dispersal.',
    objective: 'Connect Spore Source -> Ant Host -> Canopy Leaf, then release spores.',
    tutorialHint: 'Click or tap pipe tiles to rotate them. Press RELEASE SPORES when the violet circuit glows.',
    cols: 6,
    rows: 5,
    timeLimit: 12,
    baseSpeed: 2.3,
    storms: [],
    tools: { canopy_bridge: 0, stealth_toxin: 0, storm_mycelium: 0 },
    rapidSporulationAvailable: false,
    rewardMutation: {
      id: 'canopy_bridge',
      name: 'Canopy Bridge',
      description: 'Weave dense foliage vines across forest gaps to bridge chasms and shield pathways.',
    },
    tiles: [
      node(0, 2, 'source', 'spore_source', 'Spore Source', { fixedPorts: [1] }),
      pipe(1, 2, 'straight', 1), // Needs 0 (E-W)
      pipe(2, 2, 'tee', 3), // Needs 0 or 2 (connects E-W)
      node(3, 2, 'host', 'ant', 'Ant Host'),
      pipe(4, 2, 'corner', 1), // Needs 2 (W-N)
      pipe(4, 1, 'corner', 2), // Needs 0 (E-S)
      node(5, 1, 'target', 'canopy_leaf', 'Canopy Leaf'),

      // Decorative / alternate forest floor pipes
      pipe(1, 1, 'corner', 0, { foliage: true }),
      pipe(2, 1, 'straight', 1, { foliage: true }),
      pipe(2, 3, 'corner', 3),
      pipe(3, 3, 'straight', 0),
      pipe(4, 3, 'corner', 0),
      pipe(1, 3, 'straight', 1),
      pipe(5, 2, 'corner', 2),
    ],
  },

  // =========================================================================
  // LEVEL 2: Nest Quarantine (Colony Counter-Defense) — 6x5
  // Introduces Colony Guard ants + Dense Foliage stealth cover
  // Guard at (2,2) watches (1,2), (3,2), (2,1), (2,3).
  // (2,1) has Dense Foliage, so routing up & over via foliage evades the guard!
  // Solution: (0,2)->(0,1)->(1,1)[F]->(2,1)[F]->(3,1)[Ant]->(4,1)->(4,2)->(5,2)[Canopy]
  // =========================================================================
  {
    id: 2,
    title: 'Nest Quarantine',
    subtitle: 'Social Immunity Counter-Defense',
    ecologyNote:
      'Healthy colony ants detect chemical cues on infected nestmates and carry them far from the nest. Routing beneath dense foliage masks the fungus from patrolling guards.',
    objective: 'Route through Dense Foliage cover to evade the Colony Guard.',
    tutorialHint: 'Tiles glowing amber-red are watched by the Colony Guard. Route through green Foliage tiles for stealth!',
    cols: 6,
    rows: 5,
    timeLimit: 12,
    baseSpeed: 2.3,
    storms: [],
    tools: { canopy_bridge: 0, stealth_toxin: 0, storm_mycelium: 0 },
    rapidSporulationAvailable: false,
    rewardMutation: {
      id: 'stealth_toxin',
      name: 'Stealth Neurotoxin',
      description: 'Coat an exposed pipe tile to mask infected hosts from adjacent Colony Guards.',
    },
    tiles: [
      node(0, 2, 'source', 'spore_source', 'Spore Source', { fixedPorts: [0, 1, 2] }),
      pipe(0, 1, 'corner', 2), // Needs 0 (E-S)
      pipe(1, 1, 'straight', 1, { foliage: true }), // Needs 0 (E-W)
      pipe(2, 1, 'straight', 1, { foliage: true }), // Needs 0 (E-W), shielded from guard at (2,2)!
      node(3, 1, 'host', 'ant', 'Ant Host'),
      pipe(4, 1, 'corner', 3), // Needs 1 (S-W)
      pipe(4, 2, 'corner', 1), // Needs 3 (N-E)
      node(5, 2, 'target', 'canopy_leaf', 'Canopy Leaf'),

      // Guard and tempting exposed direct/lower lanes
      guard(2, 2),
      pipe(1, 2, 'straight', 0),
      pipe(3, 2, 'straight', 0),
      pipe(0, 3, 'corner', 0),
      pipe(1, 3, 'straight', 0),
      pipe(2, 3, 'straight', 0), // Exposed to guard!
      pipe(3, 3, 'corner', 1),
      pipe(4, 3, 'corner', 2),
    ],
  },

  // =========================================================================
  // LEVEL 3: Monsoon Drift (Rainstorm & Canopy Bridging) — 7x5
  // Introduces Rainstorms (t=2.4..5.2s) and Forest Stream Gaps bridged with Canopy Bridge
  // Solution: (0,2)->(1,2)[F]->(2,2)[GAP->Bridge]->(3,2)[Ant]->(4,2)[F]->(5,2)[GAP->Bridge]->(6,2)[Canopy]
  // Player has 2 Canopy Bridge charges! Exposed top/bottom routes get washed out by rain.
  // =========================================================================
  {
    id: 3,
    title: 'Monsoon Drift',
    subtitle: 'Canopy Bridging & Storm Washout',
    ecologyNote:
      'Tropical cloudbursts strip exposed fungal spores from open bark. Bridging stream gaps with dense canopy foliage creates a sheltered aerial highway.',
    objective: 'Bridge the stream gaps with Canopy Bridges so spores survive the rainstorm.',
    tutorialHint: 'Select Canopy Bridge below, then click the dark Stream Gap tiles to build a storm-proof foliage bridge.',
    cols: 7,
    rows: 5,
    timeLimit: 10,
    baseSpeed: 2.1,
    storms: [{ start: 2.0, end: 5.5 }],
    tools: { canopy_bridge: 2, stealth_toxin: 0, storm_mycelium: 0 },
    rapidSporulationAvailable: false,
    rewardMutation: {
      id: 'storm_mycelium',
      name: 'Storm-Proof Mycelium',
      description: 'Coat an exposed pipe with hydrophobic chitin so rainstorms cannot wash away spores.',
    },
    tiles: [
      node(0, 2, 'source', 'spore_source', 'Spore Source', { fixedPorts: [0, 1, 2] }),
      pipe(1, 2, 'straight', 1, { foliage: true }),
      gap(2, 2),
      node(3, 2, 'host', 'ant', 'Ant Host'),
      pipe(4, 2, 'straight', 1, { foliage: true }),
      gap(5, 2),
      node(6, 2, 'target', 'canopy_leaf', 'Canopy Leaf'),

      // Exposed upper & lower stream-bypass paths (vulnerable to rainstorm!)
      pipe(1, 1, 'corner', 1),
      pipe(2, 1, 'straight', 0),
      pipe(3, 1, 'corner', 2),
      pipe(4, 1, 'corner', 0),
      pipe(5, 1, 'straight', 0),
      pipe(6, 1, 'corner', 3),

      pipe(1, 3, 'corner', 2),
      pipe(2, 3, 'straight', 1),
      pipe(3, 3, 'corner', 0),
      pipe(4, 3, 'corner', 3),
      pipe(5, 3, 'straight', 1),
      pipe(6, 3, 'corner', 1),
    ],
  },

  // =========================================================================
  // LEVEL 4: Fatal Attraction (Toxoplasma Multi-Host & Backup Host Delay) — 7x5
  // Source(0,2) -> Rodent(3,2) -> Feline(6,2).
  // Colony Guard at (2,1) watches (2,2). Rainstorm hits at t=3.2..5.5s.
  // Path A (Fast + Stealth): Apply Stealth Neurotoxin on (2,2), go straight through
  //   (0,2)->(1,2)->(2,2)[Stealth]->(3,2)[Rodent]->(4,2)[F]->(5,2)[StormProof]->(6,2)[Feline] (6 steps ~2.6s, beats storm or shielded!)
  // Path B (Backup Host): Detour via (1,3)->(2,3)[Backup +2.5s]->(3,3)->(3,2), then needs Storm-Proof on (5,2).
  // =========================================================================
  {
    id: 4,
    title: 'Fatal Attraction',
    subtitle: 'Toxoplasma gondii Life Cycle',
    ecologyNote:
      'Toxoplasma reprograms rodent amygdalae to erase fear of feline scent, guiding the prey straight to its final feline reproductive host. Backup hosts add costly metabolic delays.',
    objective: 'Route Source -> Rodent -> Feline Host using Stealth Neurotoxin or the Backup Host.',
    tutorialHint: 'Apply Stealth Neurotoxin to sneak past the Guard, or detour via the amber Backup Host (+2.5s delay).',
    cols: 7,
    rows: 5,
    timeLimit: 11,
    baseSpeed: 2.2,
    storms: [{ start: 3.0, end: 5.8 }],
    tools: { canopy_bridge: 0, stealth_toxin: 1, storm_mycelium: 1 },
    rapidSporulationAvailable: false,
    rewardMutation: {
      id: 'rapid_sporulation',
      name: 'Rapid Sporulation',
      description: 'Accelerates spore pulse velocity by +40% to outrun rainstorms and offset backup host delays.',
    },
    tiles: [
      node(0, 2, 'source', 'spore_source', 'Oocyst Source', { fixedPorts: [1] }),
      pipe(1, 2, 'tee', 2), // Can go E to (2,2) or S to (1,3)
      pipe(2, 2, 'straight', 1), // Watched by Guard at (2,1) -> apply Stealth!
      node(3, 2, 'host', 'rodent', 'Rodent Host'),
      pipe(4, 2, 'straight', 1, { foliage: true }),
      pipe(5, 2, 'straight', 1), // Exposed to storm -> apply Storm-Proof!
      node(6, 2, 'target', 'feline', 'Feline Apex'),

      guard(2, 1),
      pipe(1, 1, 'corner', 0),
      pipe(3, 1, 'corner', 1),

      // Lower Backup Host detour (+2.5s delay)
      pipe(1, 3, 'corner', 1), // Needs 3 (N-E)
      node(2, 3, 'backup_host', 'larva_backup', 'Backup Host', {
        requiredHost: false,
        delaySeconds: 2.5,
      }),
      pipe(3, 3, 'corner', 0), // Needs 2 (W-N)
      pipe(4, 3, 'straight', 1),
      pipe(5, 3, 'corner', 2),
    ],
  },

  // =========================================================================
  // LEVEL 5: Neural Hijack (Jewel Wasp Dual-Host) — 7x6
  // Dual Intermediate Hosts: Ant(2,1) AND Jewel Wasp(4,4) -> Canopy Leaf(6,2)
  // Guard at (2,2) watches (2,3) and (3,2). Gap at (4,3). Storm at t=2.8..5.5s.
  // Solution:
  //   (0,3)->(0,2)->(0,1)->(1,1)[F]->(2,1)[Ant]->(3,1)[F]->(3,2)[Stealth]->(3,3)[F]
  //   ->(3,4)[F]->(4,4)[Wasp]->(4,3)[GAP->Bridge]->(5,3)[F]->(5,2)[StormProof]->(6,2)[Target]
  // Toggle Rapid Sporulation (+40% speed) to easily finish within timeLimit!
  // =========================================================================
  {
    id: 5,
    title: 'Neural Hijack',
    subtitle: 'Ampulex compressa & Multi-Host Chain',
    ecologyNote:
      'Emerald jewel wasps deliver a precision neurotoxic sting directly into the host subesophageal ganglion, suppressing escape reflexes to steer the host like a living vehicle.',
    objective: 'Hijack both Ant and Jewel Wasp hosts before reaching the Canopy Dispersal node.',
    tutorialHint: 'Activate Rapid Sporulation to boost pulse speed, bridge the gap, and shield exposed tiles.',
    cols: 7,
    rows: 6,
    timeLimit: 10,
    baseSpeed: 2.1,
    storms: [{ start: 2.6, end: 5.6 }],
    tools: { canopy_bridge: 1, stealth_toxin: 1, storm_mycelium: 1 },
    rapidSporulationAvailable: true,
    rewardMutation: {
      id: 'apex_symbiosis',
      name: 'Apex Symbiosis',
      description: 'Grants expanded mutation reserves for the final co-evolutionary arms race.',
    },
    tiles: [
      node(0, 3, 'source', 'spore_source', 'Spore Source', { fixedPorts: [0, 1] }),
      pipe(0, 2, 'straight', 0), // Needs 1 (N-S)
      pipe(0, 1, 'corner', 3), // Needs 0 (E-S)
      pipe(1, 1, 'straight', 1, { foliage: true }),
      node(2, 1, 'host', 'ant', 'Ant Host'),
      pipe(3, 1, 'corner', 2, { foliage: true }), // Needs 1 (S-W)
      pipe(3, 2, 'straight', 0), // Needs 1 (N-S), watched by guard(2,2) -> Stealth!
      pipe(3, 3, 'straight', 0, { foliage: true }), // Needs 1 (N-S)
      pipe(3, 4, 'corner', 1, { foliage: true }), // Needs 3 (N-E)
      node(4, 4, 'host', 'wasp', 'Jewel Wasp'),
      gap(4, 3), // Bridge -> connects N-S and E-W!
      pipe(5, 3, 'corner', 0, { foliage: true }), // Needs 2 (W-N)
      pipe(5, 2, 'corner', 2), // Needs 0 (E-S), exposed to storm -> Storm-Proof!
      node(6, 2, 'target', 'canopy_leaf', 'Canopy Leaf'),

      // Obstacles & alternate decoy branches
      guard(2, 2),
      pipe(1, 3, 'straight', 0),
      pipe(2, 3, 'straight', 0), // Watched by guard(2,2)
      pipe(1, 4, 'corner', 3),
      pipe(2, 4, 'straight', 1),
      pipe(5, 4, 'corner', 1),
      pipe(4, 2, 'corner', 0),
      pipe(4, 1, 'straight', 1),
    ],
  },

  // =========================================================================
  // LEVEL 6: Co-Evolutionary Apex — 8x6
  // Triple Intermediate Host Finale: Ant(2,1) -> Jewel Wasp(4,3) -> Rodent(6,4) -> Feline Apex(7,1)
  // Guards at (2,2) and (6,2). Gaps at (3,3) and (6,3). Periodic storms!
  // Solution:
  //   (0,2)->(0,1)->(1,1)[F]->(2,1)[Ant]->(2,0)[F]->(3,0)[F]->(3,1)[F]->(3,2)[Stealth]
  //   ->(3,3)[GAP->Bridge]->(4,3)[Wasp]->(5,3)[F]->(5,4)[F]->(6,4)[Rodent]->(6,3)[GAP->Bridge]
  //   ->(7,3)[StormProof]->(7,2)[Stealth]->(7,1)[Feline Apex]
  // =========================================================================
  {
    id: 6,
    title: 'Co-Evolutionary Apex',
    subtitle: 'Full Trophic Cascade',
    ecologyNote:
      'Across millennia, parasites and hosts escalate in an endless neural arms race—weaving fungi, insects, rodents, and apex predators into a single glowing web of behavioral control.',
    objective: 'Link Ant -> Jewel Wasp -> Rodent -> Feline Apex through guards, gaps, and dual storms.',
    cols: 8,
    rows: 6,
    timeLimit: 11,
    baseSpeed: 2.2,
    storms: [
      { start: 2.5, end: 4.8 },
      { start: 6.2, end: 8.8 },
    ],
    tools: { canopy_bridge: 2, stealth_toxin: 2, storm_mycelium: 2 },
    rapidSporulationAvailable: true,
    tiles: [
      node(0, 2, 'source', 'spore_source', 'Apex Spore', { fixedPorts: [0, 1] }),
      pipe(0, 1, 'corner', 2), // Needs 0 (E-S)
      pipe(1, 1, 'straight', 1, { foliage: true }),
      node(2, 1, 'host', 'ant', 'Ant Host'),
      pipe(2, 0, 'corner', 1, { foliage: true }), // Needs 0 (E-S)
      pipe(3, 0, 'corner', 2, { foliage: true }), // Needs 1 (S-W)
      pipe(3, 1, 'straight', 0, { foliage: true }), // Needs 1 (N-S)
      pipe(3, 2, 'straight', 0), // Needs 1 (N-S), guarded by (2,2) -> Stealth #1
      gap(3, 3), // Bridge #1 -> connects N to (3,2) and E to (4,3)
      node(4, 3, 'host', 'wasp', 'Jewel Wasp'),
      pipe(5, 3, 'corner', 3, { foliage: true }), // Needs 1 (S-W)
      pipe(5, 4, 'corner', 0, { foliage: true }), // Needs 3 (N-E)
      node(6, 4, 'host', 'rodent', 'Rodent Host'),
      gap(6, 3), // Bridge #2 -> connects S to (6,4) and E to (7,3)
      pipe(7, 3, 'corner', 0), // Needs 2 (W-N), exposed to storm -> Storm-Proof #1
      pipe(7, 2, 'straight', 0), // Needs 1 (N-S), guarded by (6,2) -> Stealth #2 (+ Storm-Proof #2 if needed!)
      node(7, 1, 'target', 'feline', 'Feline Apex'),

      // Colony Guards & alternative routes
      guard(2, 2),
      guard(6, 2),

      pipe(1, 2, 'straight', 0),
      pipe(1, 3, 'corner', 3),
      node(2, 3, 'backup_host', 'larva_backup', 'Backup Host', {
        requiredHost: false,
        delaySeconds: 2.5,
      }),
      pipe(4, 2, 'corner', 1, { foliage: true }),
      pipe(5, 2, 'straight', 1),
      pipe(4, 4, 'corner', 0),
      pipe(6, 1, 'straight', 0),
    ],
  },
];
