import { SPECIES_MAP } from './species';
import type {
  CultivarTarget,
  ExtremeMutation,
  SpeciesConfig,
  SpeciesId,
  Specimen
} from './types';

export const STERILITY_THRESHOLD = 20;
export const WARNING_THRESHOLD = 35;
export const BASE_FEED_CAPACITY = 2;

let specimenCounter = 1;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function evaluateExtremes(species: SpeciesConfig, traits: [number, number, number]): ExtremeMutation[] {
  const extremes: ExtremeMutation[] = [];
  for (let i = 0; i < 3; i++) {
    const def = species.traits[i];
    if (traits[i] > def.extremeThreshold) {
      extremes.push({
        traitIndex: i,
        name: def.extremeName,
        penaltyText: def.extremePenaltyText
      });
    }
  }
  return extremes;
}

function makeCode(gen: number, idx: number): string {
  const letter = String.fromCharCode(65 + (idx % 26));
  return `G${gen}-${letter}`;
}

export function createWildSpecimen(speciesId: SpeciesId, generation: number, idx: number, isOutcross = false): Specimen {
  const species = SPECIES_MAP[speciesId];
  const traits: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const [lo, hi] = species.traits[i].wildRange;
    // Give one trait a mild natural edge so early choices are interesting
    const bonus = idx % 3 === i ? randRange(5, 13) : randRange(-2, 4);
    traits[i] = Math.round(clamp(randRange(lo, hi) + bonus, 4, 48));
  }

  // Fresh, widely spread wild alleles
  const alleles = Array.from({ length: 6 }, () => Number(Math.random().toFixed(3)));
  const extremes = evaluateExtremes(species, traits);

  return {
    id: `sp_${specimenCounter++}`,
    code: isOutcross ? `WILD-${generation}` : makeCode(generation, idx),
    generation,
    traits,
    alleles,
    tag: isOutcross ? 'Outcross' : 'Wild',
    viability: Math.round(randRange(86, 98)),
    sterile: false,
    culled: false,
    selected: false,
    feedCost: 1,
    extremes,
    seed: Math.floor(Math.random() * 100000)
  };
}

export function createInitialPopulation(speciesId: SpeciesId): Specimen[] {
  const litter: Specimen[] = [];
  for (let i = 0; i < 5; i++) {
    litter.push(createWildSpecimen(speciesId, 1, i, false));
  }
  return litter;
}

/**
 * Measures genetic distance between two parents in [0, 1].
 * Higher distance = more diverse cross; lower = inbred/similar.
 */
export function computeParentDistance(a: Specimen, b: Specimen): number {
  let alleleDiff = 0;
  for (let i = 0; i < a.alleles.length; i++) {
    alleleDiff += Math.abs(a.alleles[i] - b.alleles[i]);
  }
  alleleDiff /= a.alleles.length; // ~0..0.55

  let traitDiff = 0;
  for (let i = 0; i < 3; i++) {
    traitDiff += Math.abs(a.traits[i] - b.traits[i]) / 100;
  }
  traitDiff /= 3;

  return clamp(alleleDiff * 1.15 + traitDiff * 0.75, 0, 1);
}

export interface BreedResult {
  offspring: Specimen[];
  newDiversity: number;
  diversityDelta: number;
  sterilityCrisis: boolean;
  hadExtreme: boolean;
  hadOutcross: boolean;
}

export function breedParents(
  speciesId: SpeciesId,
  generation: number,
  parentA: Specimen,
  parentB: Specimen,
  currentDiversity: number
): BreedResult {
  const species = SPECIES_MAP[speciesId];
  const distance = computeParentDistance(parentA, parentB);
  const hadOutcross = parentA.tag === 'Outcross' || parentB.tag === 'Outcross';

  // Genetic diversity dynamics:
  // - Outcrossing restores significant diversity (+18 to +26)
  // - Diverse non-wild parents lose less diversity (-4 to +2)
  // - Similar high-trait parents narrow the bottleneck strongly (-10 to -18)
  let diversityDelta: number;
  if (hadOutcross) {
    diversityDelta = Math.round(randRange(18, 25));
  } else {
    const similarityPenalty = (1 - distance) * 16; // 0..16
    const selectionPressure = ((parentA.traits[0] + parentA.traits[1] + parentA.traits[2] + parentB.traits[0] + parentB.traits[1] + parentB.traits[2]) / 600) * 8;
    diversityDelta = Math.round(4 - similarityPenalty - selectionPressure);
  }

  // Over-correction extremes on parents add extra fragility/inbreeding cost
  const parentExtremes = parentA.extremes.length + parentB.extremes.length;
  if (parentExtremes > 0) {
    diversityDelta -= parentExtremes * 5;
  }

  const newDiversity = clamp(Math.round(currentDiversity + diversityDelta), 4, 100);
  const sterilityCrisis = newDiversity < STERILITY_THRESHOLD;

  // Litter size: 5 normally, 4 under bottleneck warning, 4 mostly sterile during sterility wall
  const count = sterilityCrisis ? 4 : newDiversity < WARNING_THRESHOLD ? 4 : 5;
  const offspring: Specimen[] = [];
  let hadExtreme = false;

  for (let i = 0; i < count; i++) {
    const traits: [number, number, number] = [0, 0, 0];
    // Give each offspring slightly different recombination emphasis so player has real choices
    const specialtyIdx = i % 3;

    for (let t = 0; t < 3; t++) {
      const avg = (parentA.traits[t] + parentB.traits[t]) * 0.5;
      const top = Math.max(parentA.traits[t], parentB.traits[t]);
      // Artificial selection amplification: stronger upward gain when diversity is healthy,
      // plus risk of overshooting past 92 when parents are already very high!
      const vigorBonus = newDiversity >= WARNING_THRESHOLD ? randRange(3, 10) : randRange(-3, 5);
      const specBoost = t === specialtyIdx ? randRange(4, 12) : randRange(-5, 5);
      const drift = (top - avg) * 0.45;
      const raw = avg + drift + vigorBonus + specBoost;
      traits[t] = Math.round(clamp(raw, 4, 100));
    }

    // Recombine alleles with small mutation
    const alleles = parentA.alleles.map((alA, idx) => {
      const alB = parentB.alleles[idx];
      const pick = Math.random() < 0.5 ? alA : alB;
      const blend = pick * 0.8 + ((alA + alB) * 0.5) * 0.2;
      const mut = (Math.random() - 0.5) * (newDiversity < WARNING_THRESHOLD ? 0.04 : 0.14);
      return Number(clamp(blend + mut, 0, 1).toFixed(3));
    });

    const extremes = evaluateExtremes(species, traits);
    if (extremes.length > 0) hadExtreme = true;

    // During Sterility Wall Crisis (<20% diversity), offspring fail to reproduce (non-viable)
    const isSterile = sterilityCrisis;
    const viability = isSterile
      ? Math.round(randRange(5, 18))
      : Math.round(clamp(newDiversity * 0.85 + randRange(8, 22) - extremes.length * 14, 24, 99));

    let tag: Specimen['tag'] = 'Bred';
    if (isSterile) {
      tag = 'Sterile';
    } else if (extremes.length > 0) {
      tag = 'Extreme';
    } else if (hadOutcross) {
      tag = 'Hybrid';
    } else if (newDiversity < WARNING_THRESHOLD) {
      tag = 'Inbred';
    }

    offspring.push({
      id: `sp_${specimenCounter++}`,
      code: makeCode(generation, i),
      generation,
      traits,
      alleles,
      tag,
      viability,
      sterile: isSterile,
      culled: false,
      selected: false,
      feedCost: extremes.length > 0 ? 2 : 1,
      extremes,
      seed: Math.floor(Math.random() * 100000)
    });
  }

  return {
    offspring,
    newDiversity,
    diversityDelta,
    sterilityCrisis,
    hadExtreme,
    hadOutcross
  };
}

export function checkMilestone(
  speciesId: SpeciesId,
  specimens: Specimen[],
  diversity: number
): { cultivar: CultivarTarget; champion: Specimen } | null {
  if (diversity < 25) return null;
  const species = SPECIES_MAP[speciesId];

  for (const sp of specimens) {
    if (sp.sterile || sp.culled || sp.extremes.length > 0) continue;
    for (const cultivar of species.cultivars) {
      if (cultivar.check(sp.traits)) {
        return { cultivar, champion: sp };
      }
    }
  }
  return null;
}

export function computeGenerationScore(specimens: Specimen[], diversity: number, generation: number): number {
  const active = specimens.filter((s) => !s.culled && !s.sterile);
  if (active.length === 0) return 0;
  let bestAvg = 0;
  for (const s of active) {
    const avg = (s.traits[0] + s.traits[1] + s.traits[2]) / 3;
    if (avg > bestAvg) bestAvg = avg;
  }
  const diversityFactor = diversity / 100;
  const efficiencyBonus = Math.max(0, 18 - generation) * 12;
  return Math.round(bestAvg * 10 * (0.55 + 0.45 * diversityFactor) + efficiencyBonus);
}
