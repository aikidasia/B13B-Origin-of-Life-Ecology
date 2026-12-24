import type { SpeciesConfig, SpeciesId } from './types';

export const SPECIES_LIST: SpeciesConfig[] = [
  {
    id: 'corn',
    title: 'Teosinte -> Sweet Corn',
    shortTitle: 'Teosinte -> Corn',
    wildName: 'Wild Teosinte',
    tameName: 'Sweet Corn',
    scientificName: 'Zea mays',
    resourceName: 'Soil',
    tagline: 'Transform stony grass seeds into plump golden ears of sweet corn.',
    goalHint: 'Reach 70+ in all 3 traits (keep <= 92 & Diversity >= 25%)',
    accentColor: '#D99B26',
    traits: [
      {
        key: 'plumpness',
        label: 'Plumpness',
        shortLabel: 'Plump',
        color: '#D99B26',
        wildRange: [8, 22],
        targetMin: 70,
        extremeThreshold: 92,
        extremeName: 'Bursting Kernels',
        extremePenaltyText: 'Fragile swollen kernels (+1 Soil, -5% Div)'
      },
      {
        key: 'cobSize',
        label: 'Cob Size',
        shortLabel: 'Cob',
        color: '#2D6A4F',
        wildRange: [10, 24],
        targetMin: 70,
        extremeThreshold: 92,
        extremeName: 'Brittle Giant Cob',
        extremePenaltyText: 'Stalk snaps under weight (+1 Soil, -5% Div)'
      },
      {
        key: 'sweetness',
        label: 'Sweetness',
        shortLabel: 'Sweet',
        color: '#E07A5F',
        wildRange: [6, 20],
        targetMin: 70,
        extremeThreshold: 92,
        extremeName: 'Sugar-Rot Magnet',
        extremePenaltyText: 'Attracts pests & blight (+1 Soil, -5% Div)'
      }
    ],
    cultivars: [
      {
        id: 'sweet_corn',
        name: 'Golden Heirloom Sweet Corn',
        scientificName: 'Zea mays saccharata',
        summary: 'Lush, full-rowed cobs bursting with tender golden kernels and resilient stalks.',
        check: ([p, c, s]) => p >= 70 && c >= 70 && s >= 70
      }
    ]
  },
  {
    id: 'dog',
    title: 'Wild Wolf -> Sled & Herding Dog',
    shortTitle: 'Wolf -> Dog',
    wildName: 'Timber Wolf',
    tameName: 'Sled & Herding Dog',
    scientificName: 'Canis lupus familiaris',
    resourceName: 'Feed',
    tagline: 'Co-evolve wary wild wolves into loyal, tireless sled and herding companions.',
    goalHint: 'Reach 70+ in all 3 traits (keep <= 92 & Diversity >= 25%)',
    accentColor: '#35606C',
    traits: [
      {
        key: 'tameness',
        label: 'Tameness',
        shortLabel: 'Tame',
        color: '#35606C',
        wildRange: [6, 20],
        targetMin: 70,
        extremeThreshold: 92,
        extremeName: 'Perpetual Napper',
        extremePenaltyText: 'Too docile to work (+1 Feed, -5% Div)'
      },
      {
        key: 'endurance',
        label: 'Endurance',
        shortLabel: 'Endure',
        color: '#2D6A4F',
        wildRange: [22, 38],
        targetMin: 70,
        extremeThreshold: 92,
        extremeName: 'Hyper-Zoomies',
        extremePenaltyText: 'Burns double rations (+1 Feed, -5% Div)'
      },
      {
        key: 'herding',
        label: 'Herding',
        shortLabel: 'Herd',
        color: '#C85A32',
        wildRange: [10, 26],
        targetMin: 70,
        extremeThreshold: 92,
        extremeName: 'Obsessive Circler',
        extremePenaltyText: 'Herds shadows nonstop (+1 Feed, -5% Div)'
      }
    ],
    cultivars: [
      {
        id: 'sled_herding_dog',
        name: 'Arctic Sled & Herding Dog',
        scientificName: 'Canis lupus familiaris',
        summary: 'Floppy-eared, warm-eyed working partner with thick winter stamina and keen herding focus.',
        check: ([t, e, h]) => t >= 70 && e >= 70 && h >= 70
      }
    ]
  },
  {
    id: 'brassica',
    title: 'Wild Mustard -> Brassica Trio',
    shortTitle: 'Mustard -> Brassica',
    wildName: 'Wild Mustard',
    tameName: 'Kale / Broccoli / Cabbage',
    scientificName: 'Brassica oleracea',
    resourceName: 'Plot',
    tagline: 'Branch one humble coastal weed into Kale, Broccoli, or Cabbage.',
    goalHint: 'Push any branch trait to 75+ (keep <= 92 & Diversity >= 25%)',
    accentColor: '#2D6A4F',
    traits: [
      {
        key: 'leafFrill',
        label: 'Leaf Frill (Kale)',
        shortLabel: 'Kale',
        color: '#2D6A4F',
        wildRange: [12, 26],
        targetMin: 75,
        extremeThreshold: 92,
        extremeName: 'Frill Tangle',
        extremePenaltyText: 'Traps dew & wilts (+1 Plot, -5% Div)'
      },
      {
        key: 'floretDensity',
        label: 'Florets (Broccoli)',
        shortLabel: 'Broccoli',
        color: '#40916C',
        wildRange: [10, 24],
        targetMin: 75,
        extremeThreshold: 92,
        extremeName: 'Bolted Mega-Crown',
        extremePenaltyText: 'Crown splits open (+1 Plot, -5% Div)'
      },
      {
        key: 'heartTightness',
        label: 'Head (Cabbage)',
        shortLabel: 'Cabbage',
        color: '#5B8E7D',
        wildRange: [8, 22],
        targetMin: 75,
        extremeThreshold: 92,
        extremeName: 'Stone-Hard Head',
        extremePenaltyText: 'Pressure-cracks core (+1 Plot, -5% Div)'
      }
    ],
    cultivars: [
      {
        id: 'brassica_kale',
        name: 'Emerald Curly Kale',
        scientificName: 'Brassica oleracea var. sabellica',
        summary: 'Deeply ruffled, nutrient-dense emerald leaves branching dramatically from the wild stem.',
        check: ([k, b, c]) => k >= 75 && k >= b && k >= c
      },
      {
        id: 'brassica_broccoli',
        name: 'Crown Heading Broccoli',
        scientificName: 'Brassica oleracea var. italica',
        summary: 'A lush, tightly packed dome of tender flower buds atop a sturdy garden stalk.',
        check: ([k, b, c]) => b >= 75 && b >= k && b >= c
      },
      {
        id: 'brassica_cabbage',
        name: 'Heirloom Head Cabbage',
        scientificName: 'Brassica oleracea var. capitata',
        summary: 'Crisp, densely folded terminal bud leaves forming a sweet, compact harvest head.',
        check: ([k, b, c]) => c >= 75 && c >= k && c >= b
      }
    ]
  }
];

export const SPECIES_MAP: Record<SpeciesId, SpeciesConfig> = {
  corn: SPECIES_LIST[0],
  dog: SPECIES_LIST[1],
  brassica: SPECIES_LIST[2]
};
