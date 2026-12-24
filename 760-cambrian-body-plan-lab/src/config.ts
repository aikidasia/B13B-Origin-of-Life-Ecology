import { BodyPlanConfig, EpochDef, MutationDef, OrganismStats, SaveData, TraitDef, TraitId } from './types';

export const WORLD_SIZE = 2400;
export const MILESTONE_TIME_SEC = 130; // 2:10 survival milestone

export const TRAIT_LIST: TraitDef[] = [
  {
    id: 'eyes',
    name: 'Compound Eyes',
    shortDesc: 'Widens reef FOV, reveals early predator arrows & highlights DNA shards.',
    tierEnergyCost: [0, 15, 25, 35],
    unlockDnaCost: [0, 0, 12, 26],
    accentColor: '#48dbd4',
  },
  {
    id: 'shell',
    name: 'Mineralized Shell',
    shortDesc: 'Adds geometric armor plates, boosts HP & unlocks heavy Shell Tuck defense.',
    tierEnergyCost: [0, 20, 35, 50],
    unlockDnaCost: [0, 0, 14, 30],
    accentColor: '#f5b942',
  },
  {
    id: 'limbs',
    name: 'Segmented Limbs',
    shortDesc: 'Adds articulated scuttling legs for crisp agility & lower travel drain.',
    tierEnergyCost: [0, 15, 25, 35],
    unlockDnaCost: [0, 0, 12, 26],
    accentColor: '#ff8f5c',
  },
  {
    id: 'fins',
    name: 'Active Fins',
    shortDesc: 'Adds undulating side fins for fast swim bursts & faster Ink Cloud recovery.',
    tierEnergyCost: [0, 20, 30, 45],
    unlockDnaCost: [0, 0, 14, 28],
    accentColor: '#7bf1a8',
  },
];

export const TRAIT_MAP: Record<TraitId, TraitDef> = {
  eyes: TRAIT_LIST[0],
  shell: TRAIT_LIST[1],
  limbs: TRAIT_LIST[2],
  fins: TRAIT_LIST[3],
};

export const MUTATIONS: MutationDef[] = [
  {
    id: 'metabolicExpansion',
    name: 'Metabolic Expansion',
    desc: '+20 Max Energy Budget in Lab & +15 Reef Energy',
    maxLevel: 3,
    dnaCosts: [15, 30, 50],
  },
  {
    id: 'inkPotency',
    name: 'Ink Sac Potency',
    desc: '+25% Ink Cloud radius & longer predator confusion',
    maxLevel: 3,
    dnaCosts: [14, 28, 46],
  },
];

export const EPOCHS: EpochDef[] = [
  {
    index: 0,
    name: 'Epoch I: Ediacaran Dawn',
    shortName: 'Epoch I',
    startTimeSec: 0,
    subtitle: 'Graze green microbial mats & catch small Trilobites for DNA shards.',
    dnaBonus: 0,
  },
  {
    index: 1,
    name: 'Epoch II: The Great Eyesight Boom',
    shortName: 'Epoch II',
    startTimeSec: 25,
    subtitle: 'Predator vision evolves! Stalker Trilobites now hunt on sight.',
    dnaBonus: 8,
  },
  {
    index: 2,
    name: 'Epoch III: Armored Arms Race',
    shortName: 'Epoch III',
    startTimeSec: 55,
    subtitle: 'Spiky Hallucigenia & Charger Trilobites swarm! Use Ink Cloud & Shell Tuck.',
    dnaBonus: 14,
  },
  {
    index: 3,
    name: 'Epoch IV: Apex Anomalocaris Reign',
    shortName: 'Epoch IV',
    startTimeSec: 90,
    subtitle: 'Giant segmented Anomalocaris apex predators enter the Cambrian reef!',
    dnaBonus: 20,
  },
];

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  dnaBank: 12, // Start with enough DNA to try an immediate mutation or save for Tier 2
  unlockedTiers: {
    eyes: 1,
    shell: 1,
    limbs: 1,
    fins: 1,
  },
  equipped: {
    eyes: 1,
    shell: 1,
    limbs: 1,
    fins: 1,
  },
  mutations: {
    metabolicExpansion: 0,
    inkPotency: 0,
  },
  highScore: 0,
  bestTimeSec: 0,
  bestEpochIndex: 0,
};

export function getBudgetMax(save: SaveData): number {
  return 100 + save.mutations.metabolicExpansion * 20;
}

export function getBudgetUsed(plan: BodyPlanConfig): number {
  return (
    TRAIT_MAP.eyes.tierEnergyCost[plan.eyes] +
    TRAIT_MAP.shell.tierEnergyCost[plan.shell] +
    TRAIT_MAP.limbs.tierEnergyCost[plan.limbs] +
    TRAIT_MAP.fins.tierEnergyCost[plan.fins]
  );
}

export function computeOrganismStats(plan: BodyPlanConfig, save: SaveData): OrganismStats {
  const budgetMax = getBudgetMax(save);
  const budgetUsed = getBudgetUsed(plan);
  const maxHp = 100 + plan.shell * 30;
  const maxEnergy = 100 + save.mutations.metabolicExpansion * 15;
  const armorReduction = [0, 0.14, 0.28, 0.42][plan.shell] ?? 0;
  const tuckDamageReduction = [0.35, 0.72, 0.82, 0.90][plan.shell] ?? 0.35;
  const moveSpeed = 165 + plan.limbs * 28 + plan.fins * 34;
  const turnRate = 5.5 + plan.limbs * 1.4 + plan.fins * 0.8;
  const visionZoom = [1.06, 0.96, 0.87, 0.78][plan.eyes] ?? 0.96;
  const radarRange = [260, 480, 680, 920][plan.eyes] ?? 480;

  // Higher total mass/traits slightly raise metabolic upkeep, mitigated by Segmented Limbs
  const traitMass = plan.eyes + plan.shell + plan.limbs + plan.fins;
  const passiveDrainPerSec = 1.6 + traitMass * 0.16;
  const moveDrainPerSec = Math.max(1.2, 3.2 + plan.fins * 0.45 - plan.limbs * 0.55);

  const inkCost = 18;
  const inkCooldown = Math.max(2.6, 5.2 - plan.fins * 0.65);
  const inkRadius = 115 * (1 + save.mutations.inkPotency * 0.22);
  const inkDuration = 4.2 + save.mutations.inkPotency * 1.1;

  return {
    maxHp,
    maxEnergy,
    budgetUsed,
    budgetMax,
    armorReduction,
    tuckDamageReduction,
    moveSpeed,
    turnRate,
    visionZoom,
    radarRange,
    passiveDrainPerSec,
    moveDrainPerSec,
    inkCost,
    inkCooldown,
    inkRadius,
    inkDuration,
    hasShell: plan.shell > 0,
  };
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
