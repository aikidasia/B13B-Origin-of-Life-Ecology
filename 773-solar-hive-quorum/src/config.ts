import type { RoundConfig, SiteGrade } from './types';

export const COLORS = {
  gold: 0xf5b935,
  goldBright: 0xffe07d,
  amber: 0xd97a19,
  brass: 0x9c6e27,
  obsidian: 0x140f0a,
  crimson: 0xf87171,
  crimsonDeep: 0xb91c1c,
  cyan: 0x5eead4,
  emerald: 0x4ade80,
  cream: 0xfdf6e3,
};

export const POLARIZE_DURATION = 10.0;
export const POLARIZE_COOLDOWN = 14.0;
export const AMPLIFY_COOLDOWN = 2.0;
export const AMPLIFY_BOOST_DURATION = 4.5;

export function computeQuality(volumeL: number, drynessPct: number): { score: number; grade: SiteGrade } {
  // Ideal honeybee nest cavity is ~40L (35-48L) and >= 88% dry
  const volDiff = Math.abs(volumeL - 42);
  const volScore = Math.max(0, 100 - volDiff * 3.1);
  const dryScore = Math.max(0, Math.min(100, (drynessPct - 35) * 1.58));
  const score = Math.round(volScore * 0.45 + dryScore * 0.55);
  let grade: SiteGrade = 'POOR';
  if (score >= 78) grade = 'OPTIMAL';
  else if (score >= 52) grade = 'FAIR';
  return { score, grade };
}

export const ROUNDS: RoundConfig[] = [
  {
    roundNumber: 1,
    title: 'Morning Meadow',
    duskSeconds: 95,
    sunDriftSpeed: 0.045,
    stormInterval: 34,
    stormDuration: 11,
    rivalIntensity: 0.72,
    windStrength: 42,
    cavities: [
      { name: 'Oak Spire', relativeAngleDeg: 48, distanceNorm: 0.66, volumeL: 43, drynessPct: 94, isRivalFavored: false },
      { name: 'Mossy Stump', relativeAngleDeg: 175, distanceNorm: 0.48, volumeL: 24, drynessPct: 58, isRivalFavored: true },
      { name: 'Birch Cleft', relativeAngleDeg: -82, distanceNorm: 0.78, volumeL: 34, drynessPct: 74, isRivalFavored: false },
    ],
  },
  {
    roundNumber: 2,
    title: 'Rival Factions',
    duskSeconds: 90,
    sunDriftSpeed: 0.068,
    stormInterval: 26,
    stormDuration: 13,
    rivalIntensity: 1.05,
    windStrength: 68,
    cavities: [
      { name: 'Cedar Crown', relativeAngleDeg: -38, distanceNorm: 0.76, volumeL: 41, drynessPct: 96, isRivalFavored: false },
      { name: 'Damp Hollow', relativeAngleDeg: 95, distanceNorm: 0.44, volumeL: 22, drynessPct: 49, isRivalFavored: true },
      { name: 'Alder Knot', relativeAngleDeg: 158, distanceNorm: 0.64, volumeL: 33, drynessPct: 72, isRivalFavored: false },
      { name: 'Pine Snag', relativeAngleDeg: -132, distanceNorm: 0.82, volumeL: 58, drynessPct: 62, isRivalFavored: true },
    ],
  },
  {
    roundNumber: 3,
    title: 'Equinox Squall',
    duskSeconds: 88,
    sunDriftSpeed: 0.088,
    stormInterval: 21,
    stormDuration: 14,
    rivalIntensity: 1.28,
    windStrength: 92,
    cavities: [
      { name: 'Sunlit Elm', relativeAngleDeg: 122, distanceNorm: 0.80, volumeL: 42, drynessPct: 97, isRivalFavored: false },
      { name: 'Soggy Trunk', relativeAngleDeg: -22, distanceNorm: 0.46, volumeL: 20, drynessPct: 44, isRivalFavored: true },
      { name: 'Willow Arch', relativeAngleDeg: -115, distanceNorm: 0.62, volumeL: 36, drynessPct: 78, isRivalFavored: false },
      { name: 'Drafty Cliff', relativeAngleDeg: 36, distanceNorm: 0.72, volumeL: 64, drynessPct: 55, isRivalFavored: true },
    ],
  },
];
