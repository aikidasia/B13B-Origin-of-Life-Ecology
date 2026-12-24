import {
  BreakthroughDefinition,
  BuildingDefinition,
  EraDefinition,
  PlotDefinition,
  SocialEventDefinition,
} from './types';

export const WORLD_WIDTH = 2048;
export const WORLD_HEIGHT = 1024;
export const TARGET_POPULATION = 50000;
export const BASE_COOPERATION_CAP = 50;

export const ERAS: EraDefinition[] = [
  {
    index: 0,
    kicker: 'Era I',
    name: 'Warm Campfires',
    minPop: 0,
    ambientTint: 0xffd7a8,
    citizenTarget: 14,
    boatCount: 0,
  },
  {
    index: 1,
    kicker: 'Era II',
    name: 'Bustling Village',
    minPop: 150,
    ambientTint: 0xffe8c2,
    citizenTarget: 28,
    boatCount: 2,
  },
  {
    index: 2,
    kicker: 'Era III',
    name: 'Sunlit River City',
    minPop: 1500,
    ambientTint: 0xfff3dc,
    citizenTarget: 46,
    boatCount: 4,
  },
  {
    index: 3,
    kicker: 'Era IV',
    name: 'Metropolis of Myths',
    minPop: 10000,
    ambientTint: 0xfff8eb,
    citizenTarget: 64,
    boatCount: 6,
  },
];

export const BUILDINGS: BuildingDefinition[] = [
  {
    id: 'campfire',
    name: 'Campfire',
    spriteKey: 'bldg_campfire',
    spritePath: 'assets/sprites/bldg_campfire.png',
    foodCost: 15,
    tokenCost: 10,
    foodRate: 0,
    cohesionRate: 1.5,
    tokenRate: 0.9,
    growthBonus: 0.12,
    fertileFoodMult: 1,
    summary: '+1.5 Cohesion/s · +0.9 Tokens/s',
  },
  {
    id: 'foraging_camp',
    name: 'Foraging Camp',
    spriteKey: 'bldg_foraging_camp',
    spritePath: 'assets/sprites/bldg_foraging_camp.png',
    foodCost: 20,
    tokenCost: 10,
    foodRate: 4.8,
    cohesionRate: 0.1,
    tokenRate: 0.3,
    growthBonus: 0.14,
    fertileFoodMult: 1.45,
    summary: '+4.8 Food/s (+45% Riverbank)',
  },
  {
    id: 'granary',
    name: 'Shared Granary',
    spriteKey: 'bldg_granary',
    spritePath: 'assets/sprites/bldg_granary.png',
    foodCost: 35,
    tokenCost: 30,
    foodRate: 9.0,
    cohesionRate: 0.9,
    tokenRate: 0.6,
    growthBonus: 0.24,
    fertileFoodMult: 1.3,
    requiredBreakthrough: 'symbolic_language',
    summary: '+9.0 Food/s · +0.9 Cohesion/s',
  },
  {
    id: 'trade_post',
    name: 'Trade Post',
    spriteKey: 'bldg_trade_post',
    spritePath: 'assets/sprites/bldg_trade_post.png',
    foodCost: 45,
    tokenCost: 45,
    foodRate: 3.5,
    cohesionRate: 0.5,
    tokenRate: 7.5,
    growthBonus: 0.38,
    fertileFoodMult: 1.15,
    requiredBreakthrough: 'barter_tokens',
    summary: '+7.5 Tokens/s · +3.5 Food/s',
  },
  {
    id: 'scribal_hall',
    name: 'Scribal Hall',
    spriteKey: 'bldg_scribal_hall',
    spritePath: 'assets/sprites/bldg_scribal_hall.png',
    foodCost: 75,
    tokenCost: 85,
    foodRate: 2.0,
    cohesionRate: 2.6,
    tokenRate: 13.5,
    growthBonus: 0.55,
    fertileFoodMult: 1,
    requiredBreakthrough: 'written_tallies',
    summary: '+13.5 Tokens/s · +2.6 Cohesion/s',
  },
  {
    id: 'civic_plaza',
    name: 'Civic Plaza',
    spriteKey: 'bldg_civic_plaza',
    spritePath: 'assets/sprites/bldg_civic_plaza.png',
    foodCost: 115,
    tokenCost: 140,
    foodRate: 4.0,
    cohesionRate: 4.8,
    tokenRate: 18.0,
    growthBonus: 1.15,
    fertileFoodMult: 1,
    requiredBreakthrough: 'civic_laws',
    summary: '+4.8 Cohesion/s · Metropolis Growth',
  },
];

export const BUILDING_MAP = Object.fromEntries(
  BUILDINGS.map((b) => [b.id, b])
) as Record<BuildingDefinition['id'], BuildingDefinition>;

export const BREAKTHROUGHS: BreakthroughDefinition[] = [
  {
    id: 'symbolic_language',
    name: 'Symbolic Language',
    foodCost: 22,
    tokenCost: 18,
    newCap: 150,
    minPop: 35,
    summary:
      'Shared myths and oral storytelling unite strangers beyond kinship, raising cooperation to Dunbar’s Number (150).',
    unlocksText: 'Cap -> 150 · Unlocks Shared Granary · +1.0 Cohesion/s',
  },
  {
    id: 'shared_calendars',
    name: 'Shared Calendars',
    foodCost: 50,
    tokenCost: 42,
    newCap: 250,
    requires: 'symbolic_language',
    summary:
      'Lunar and solar festival cycles synchronize planting, harvests, and river-flood readiness across clans.',
    unlocksText: 'Cap -> 250 · +35% Food Output · Buffers Droughts',
  },
  {
    id: 'barter_tokens',
    name: 'Barter Tokens',
    foodCost: 80,
    tokenCost: 70,
    newCap: 1000,
    requires: 'shared_calendars',
    summary:
      'Stamped clay tokens let distant neighbors trade grain and craft goods without personal acquaintance.',
    unlocksText: 'Cap -> 1,000 · Unlocks Trade Post · +35% Tokens',
  },
  {
    id: 'shared_granary_rules',
    name: 'Shared Granary Rules',
    foodCost: 135,
    tokenCost: 115,
    newCap: 2500,
    requires: 'barter_tokens',
    summary:
      'Collective storage oaths prevent hoarding during lean seasons and stabilize growing river districts.',
    unlocksText: 'Cap -> 2,500 · -30% Food Upkeep · +1.2 Cohesion/s',
  },
  {
    id: 'written_tallies',
    name: 'Written Tallies',
    foodCost: 210,
    tokenCost: 200,
    newCap: 10000,
    requires: 'shared_granary_rules',
    summary:
      'Cuneiform-style clay ledgers track grain tributes, irrigation rosters, and regional treaties at scale.',
    unlocksText: 'Cap -> 10,000 · Unlocks Scribal Hall · +45% Tokens',
  },
  {
    id: 'civic_laws',
    name: 'Civic Laws & Shared Myths',
    foodCost: 340,
    tokenCost: 340,
    newCap: 50000,
    requires: 'written_tallies',
    summary:
      'Codified charters and grand civic sanctuaries bind fifty thousand strangers into one sunlit river city.',
    unlocksText: 'Cap -> 50,000 · Unlocks Civic Plaza · Rapid City Growth',
  },
];

export const BREAKTHROUGH_MAP = Object.fromEntries(
  BREAKTHROUGHS.map((b) => [b.id, b])
) as Record<BreakthroughDefinition['id'], BreakthroughDefinition>;

/**
 * 22 curated settlement plots positioned strictly on open buildable plains
 * and fertile olive-green riverbanks of river_valley.png (2048x1024),
 * avoiding the winding turquoise river and corner cliffs/palms.
 */
export const VALLEY_PLOTS: PlotDefinition[] = [
  // Upper plateau row 1
  { id: 0, x: 460, y: 210, terrain: 'plain' },
  { id: 1, x: 690, y: 195, terrain: 'plain' },
  { id: 2, x: 920, y: 185, terrain: 'plain' },
  { id: 3, x: 1150, y: 185, terrain: 'plain' },
  { id: 4, x: 1380, y: 195, terrain: 'plain' },
  { id: 5, x: 1600, y: 215, terrain: 'plain' },

  // Central plain row 2 (heart of the settlement)
  { id: 6, x: 350, y: 345, terrain: 'plain' },
  { id: 7, x: 585, y: 335, terrain: 'plain' },
  { id: 8, x: 825, y: 330, terrain: 'plain' }, // Starting Campfire
  { id: 9, x: 1065, y: 330, terrain: 'plain' },
  { id: 10, x: 1305, y: 335, terrain: 'plain' },
  { id: 11, x: 1545, y: 345, terrain: 'plain' },
  { id: 12, x: 1755, y: 355, terrain: 'plain' },

  // North fertile riverbank row 3 (bonus Food)
  { id: 13, x: 440, y: 495, terrain: 'fertile' },
  { id: 14, x: 690, y: 535, terrain: 'fertile' }, // Starting Foraging Camp
  { id: 15, x: 955, y: 492, terrain: 'fertile' },
  { id: 16, x: 1215, y: 455, terrain: 'fertile' },
  { id: 17, x: 1470, y: 445, terrain: 'fertile' },

  // South fertile riverbank & terrace row 4
  { id: 18, x: 580, y: 865, terrain: 'fertile' },
  { id: 19, x: 855, y: 875, terrain: 'fertile' },
  { id: 20, x: 1135, y: 845, terrain: 'fertile' },
  { id: 21, x: 1405, y: 835, terrain: 'fertile' },
];

export const SOCIAL_EVENTS: SocialEventDefinition[] = [
  {
    id: 'rival_migration',
    kicker: 'Migration Event',
    title: 'Rival Band at the Riverbend',
    body: 'A neighboring foraging clan arrives seeking water and hearth-fire. Welcoming them swells your numbers, but unfamiliar customs test local trust.',
    minEra: 0,
    choices: [
      {
        label: 'Share the Hearth & Welcome Them',
        effectSummary: '+25% Population · +20 Tokens · -10 Cohesion',
        popDelta: 0.25,
        tokenDelta: 20,
        cohesionDelta: -10,
      },
      {
        label: 'Exchange Gifts & Form an Alliance',
        effectSummary: '-20 Food · +14 Cohesion · +15 Tokens',
        foodDelta: -20,
        cohesionDelta: 14,
        tokenDelta: 15,
      },
    ],
  },
  {
    id: 'harvest_festival',
    kicker: 'Seasonal Opportunity',
    title: 'Golden Silt Harvest',
    body: 'Rich river silt yields an abundant harvest of wild barley and figs. Elders ask whether to hold a uniting myth-festival or fill the stores.',
    minEra: 0,
    choices: [
      {
        label: 'Host a Grand Storytelling Feast',
        effectSummary: '+18 Cohesion · +25 Tokens',
        cohesionDelta: 18,
        tokenDelta: 25,
      },
      {
        label: 'Seal the Surplus in Clay Jars',
        effectSummary: '+65 Food · +5 Cohesion',
        foodDelta: 65,
        cohesionDelta: 5,
      },
    ],
  },
  {
    id: 'faction_split',
    kicker: 'Social Friction',
    title: 'Whispered Faction Split',
    body: 'Rumors spread across the outer shelters that inner-circle elders keep the choicest river plots. Without mediation, families may break away.',
    minEra: 0,
    choices: [
      {
        label: 'Hold an Open Council & Redistribute',
        effectSummary: '-25 Food · -15 Tokens · +16 Cohesion',
        foodDelta: -25,
        tokenDelta: -15,
        cohesionDelta: 16,
      },
      {
        label: 'Invoke Ancestral Myths of Unity',
        effectSummary: '-12 Cohesion · +35 Tokens',
        cohesionDelta: -12,
        tokenDelta: 35,
      },
    ],
  },
  {
    id: 'drought',
    kicker: 'Environmental Crisis',
    title: 'Dry Winds Over the Valley',
    body: 'Summer rains arrive late and the turquoise river runs shallow. Families look to the community leaders for calm coordination.',
    minEra: 0,
    choices: [
      {
        label: 'Enforce Fair Rationing Rules',
        effectSummary: '-35 Food · +10 Cohesion',
        foodDelta: -35,
        cohesionDelta: 10,
      },
      {
        label: 'Barter Tokens with Upstream Clans',
        effectSummary: '-35 Tokens · +45 Food',
        tokenDelta: -35,
        foodDelta: 45,
      },
    ],
  },
  {
    id: 'wandering_bards',
    kicker: 'Cultural Milestone',
    title: 'Chants of the River Founders',
    body: 'Traveling singers compose a rhythmic fresco-ballad about your valley’s shared origins, drawing curious traders and pilgrims.',
    minEra: 1,
    choices: [
      {
        label: 'Sponsor the Singers at Every Plaza',
        effectSummary: '-30 Tokens · +20 Cohesion · +18% Population',
        tokenDelta: -30,
        cohesionDelta: 20,
        popDelta: 0.18,
      },
      {
        label: 'Inscribe the Myth on Clay Tablets',
        effectSummary: '+60 Tokens · +8 Cohesion',
        tokenDelta: 60,
        cohesionDelta: 8,
      },
    ],
  },
  {
    id: 'token_dispute',
    kicker: 'Trade Crisis',
    title: 'Counterfeit Clay Tokens',
    body: 'Merchants discover unstamped clay tokens circulating near the river docks, threatening faith in regional barter.',
    minEra: 1,
    choices: [
      {
        label: 'Issue Official Lapis-Stamped Seals',
        effectSummary: '-40 Tokens · +16 Cohesion',
        tokenDelta: -40,
        cohesionDelta: 16,
      },
      {
        label: 'Declare a One-Time Market Jubilee',
        effectSummary: '-45 Food · +55 Tokens · +6 Cohesion',
        foodDelta: -45,
        tokenDelta: 55,
        cohesionDelta: 6,
      },
    ],
  },
  {
    id: 'pilgrim_caravan',
    kicker: 'Metropolis Boom',
    title: 'Caravan of the Sunlit River',
    body: 'Word of your peaceful civic laws reaches distant valleys. Thousands of artisans and river-folk ask to settle beneath your banners.',
    minEra: 2,
    choices: [
      {
        label: 'Grant Civic Charters to All Arrivals',
        effectSummary: '+30% Population · +80 Tokens · -8 Cohesion',
        popDelta: 0.3,
        tokenDelta: 80,
        cohesionDelta: -8,
      },
      {
        label: 'Welcome Artisans & Share Granary Bread',
        effectSummary: '-70 Food · +15% Population · +14 Cohesion',
        foodDelta: -70,
        popDelta: 0.15,
        cohesionDelta: 14,
      },
    ],
  },
];
