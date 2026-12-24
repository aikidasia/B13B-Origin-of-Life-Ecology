import { EraConfig, RegionId, RegionInfo, SoundShiftRule } from '../types';

export const HOMELAND_POS = { nx: 0.40, ny: 0.37 };

export const REGIONS: Record<RegionId, RegionInfo> = {
  highland: {
    id: 'highland',
    name: 'Highland',
    dialect: 'Khoric',
    barrier: 'Northern Peaks',
    nx: 0.44,
    ny: 0.19,
    color: 0xb86b3a,
    hexColor: '#b86b3a',
  },
  archipelago: {
    id: 'archipelago',
    name: 'Archipelago',
    dialect: 'Pelagic',
    barrier: 'Eastern Strait',
    nx: 0.74,
    ny: 0.49,
    color: 0x2b7a8c,
    hexColor: '#2b7a8c',
  },
  valley: {
    id: 'valley',
    name: 'River Valley',
    dialect: 'Deltan',
    barrier: 'Western Gorge',
    nx: 0.22,
    ny: 0.72,
    color: 0x3b7d54,
    hexColor: '#3b7d54',
  },
  steppe: {
    id: 'steppe',
    name: 'Steppe',
    dialect: 'Veldic',
    barrier: 'Southern Ridge',
    nx: 0.62,
    ny: 0.76,
    color: 0xa67c2e,
    hexColor: '#a67c2e',
  },
};

export const REGION_ORDER: RegionId[] = ['highland', 'archipelago', 'valley', 'steppe'];

/** Deterministic sound-shift application */
export function applySoundShift(word: string, rule: SoundShiftRule): string {
  return word.split(rule.from).join(rule.to);
}

/** Apply a sequence of rules for one region */
export function evolveWordForRegion(
  protoRoot: string,
  regionId: RegionId,
  rules: SoundShiftRule[],
  appliedRuleIds: Set<string>
): string {
  let current = protoRoot;
  for (const rule of rules) {
    if (rule.regionId === regionId && appliedRuleIds.has(rule.id)) {
      current = applySoundShift(current, rule);
    }
  }
  return current;
}

/** Get the modern attested word for a region in a given era & wordIndex, accounting for trade borrowing */
export function getAttestedWord(
  era: EraConfig,
  wordIndex: number,
  regionId: RegionId,
  appliedRuleIds: Set<string>,
  tradeApplied: boolean
): { word: string; isLoanword: boolean; donorRegion: RegionId | null } {
  const proto = era.words[wordIndex].root;
  if (tradeApplied) {
    const borrowing = era.borrowings.find(
      (b) => b.wordIndex === wordIndex && b.toRegion === regionId
    );
    if (borrowing) {
      const donorWord = evolveWordForRegion(proto, borrowing.fromRegion, era.rules, appliedRuleIds);
      return { word: donorWord, isLoanword: true, donorRegion: borrowing.fromRegion };
    }
  }
  return {
    word: evolveWordForRegion(proto, regionId, era.rules, appliedRuleIds),
    isLoanword: false,
    donorRegion: null,
  };
}

export const ERAS: EraConfig[] = [
  {
    id: 1,
    roman: 'I',
    name: 'The First Split',
    subtitle: 'Four migrating tribes cross mountains, rivers, and straits—each developing a distinct sound law.',
    words: [
      {
        id: 'e1_pater',
        root: 'pater',
        meaning: 'father',
        candidates: ['pater', 'poter', 'patel', 'peter'],
        hint: 'All four dialects follow their own laws cleanly here! Reverse Highland (o → a) or Archipelago (l → r).',
      },
      {
        id: 'e1_mater',
        root: 'mater',
        meaning: 'mother',
        candidates: ['moter', 'mater', 'meter', 'matel'],
        hint: 'River Valley shifts a → e, yet its word has "o" instead of "e"—it borrowed Highland\'s form!',
      },
      {
        id: 'e1_kard',
        root: 'kard',
        meaning: 'heart',
        candidates: ['kord', 'kald', 'kard', 'kerd'],
        hint: 'Archipelago always turns r → l, yet "kaard" keeps its "r" and has Steppe\'s doubled "aa"!',
      },
    ],
    rules: [
      {
        id: 'e1_r1',
        regionId: 'highland',
        label: 'a → o',
        title: 'Highland Rounding',
        description: 'Vowel "a" rounds into "o" across the peaks.',
        from: 'a',
        to: 'o',
      },
      {
        id: 'e1_r2',
        regionId: 'archipelago',
        label: 'r → l',
        title: 'Pelagic Liquid Shift',
        description: 'Trilled "r" softens to "l" on the islands.',
        from: 'r',
        to: 'l',
      },
      {
        id: 'e1_r3',
        regionId: 'valley',
        label: 'a → e',
        title: 'Deltan Fronting',
        description: 'Low "a" raises toward "e" in the river delta.',
        from: 'a',
        to: 'e',
      },
      {
        id: 'e1_r4',
        regionId: 'steppe',
        label: 'a → aa',
        title: 'Veldic Lengthening',
        description: 'Open "a" stretches into a long vowel "aa".',
        from: 'a',
        to: 'aa',
      },
    ],
    borrowings: [
      {
        wordIndex: 1,
        fromRegion: 'highland',
        toRegion: 'valley',
        routeType: 'pass',
        note: 'Highland merchants traded "moter" down into River Valley.',
      },
      {
        wordIndex: 2,
        fromRegion: 'steppe',
        toRegion: 'archipelago',
        routeType: 'sea',
        note: 'Steppe seafarers carried "kaard" across the eastern strait.',
      },
    ],
  },
  {
    id: 2,
    roman: 'II',
    name: 'Mountain & Sea',
    subtitle: 'Generations pass and each dialect stacks two consecutive sound shifts, deepening divergence.',
    words: [
      {
        id: 'e2_nokt',
        root: 'nokt',
        meaning: 'night',
        candidates: ['nokt', 'noht', 'nekt', 'nukd'],
        hint: 'Steppe does not shift k → h, so "noht" must have arrived by sea from the Archipelago.',
      },
      {
        id: 'e2_wodr',
        root: 'wodr',
        meaning: 'water',
        candidates: ['wudr', 'wodr', 'wedr', 'wotr'],
        hint: 'Highland shifts o → u, yet it says "wedr" with River Valley\'s "e"!',
      },
      {
        id: 'e2_star',
        root: 'star',
        meaning: 'star',
        candidates: ['sdar', 'stal', 'stor', 'star'],
        hint: 'River Valley shifts s → sh, not r → l. "stal" is a maritime loanword from the Archipelago!',
      },
    ],
    rules: [
      {
        id: 'e2_r1',
        regionId: 'highland',
        label: 't → d, o → u',
        title: 'Highland Voicing',
        description: 'Stops voice (t → d) and "o" raises to "u".',
        from: 't',
        to: 'd',
      },
      {
        id: 'e2_r1b',
        regionId: 'highland',
        label: 'o → u',
        title: 'Highland Raising',
        description: 'Mid vowel "o" rises to "u".',
        from: 'o',
        to: 'u',
      },
      {
        id: 'e2_r2',
        regionId: 'archipelago',
        label: 'r → l',
        title: 'Island Lateralization',
        description: '"r" shifts to "l" across the archipelago.',
        from: 'r',
        to: 'l',
      },
      {
        id: 'e2_r2b',
        regionId: 'archipelago',
        label: 'k → h',
        title: 'Island Spirantization',
        description: 'Hard "k" breathes into "h".',
        from: 'k',
        to: 'h',
      },
      {
        id: 'e2_r3',
        regionId: 'valley',
        label: 'o → e',
        title: 'Valley Unrounding',
        description: 'Rounded "o" fronts to "e".',
        from: 'o',
        to: 'e',
      },
      {
        id: 'e2_r3b',
        regionId: 'valley',
        label: 's → sh',
        title: 'Valley Palatalization',
        description: 'Initial "s" softens to "sh".',
        from: 's',
        to: 'sh',
      },
      {
        id: 'e2_r4',
        regionId: 'steppe',
        label: 'd → t',
        title: 'Steppe Devoicing',
        description: 'Voiced "d" hardens to "t".',
        from: 'd',
        to: 't',
      },
      {
        id: 'e2_r4b',
        regionId: 'steppe',
        label: 'a → o',
        title: 'Steppe Backing',
        description: 'Open "a" darkens into "o".',
        from: 'a',
        to: 'o',
      },
    ],
    borrowings: [
      {
        wordIndex: 0,
        fromRegion: 'archipelago',
        toRegion: 'steppe',
        routeType: 'sea',
        note: 'Archipelago navigators brought "noht" to Steppe ports.',
      },
      {
        wordIndex: 1,
        fromRegion: 'valley',
        toRegion: 'highland',
        routeType: 'pass',
        note: 'River Valley traders carried "wedr" up into the Highlands.',
      },
      {
        wordIndex: 2,
        fromRegion: 'archipelago',
        toRegion: 'valley',
        routeType: 'sea',
        note: 'Pelagic astronomers lent "stal" to River Valley harbors.',
      },
    ],
  },
  {
    id: 3,
    roman: 'III',
    name: 'The Great Trade Web',
    subtitle: 'Centuries of maritime and overland commerce entangle all four dialects. Untangle the true etymologies!',
    words: [
      {
        id: 'e3_pisk',
        root: 'pisk',
        meaning: 'fish',
        candidates: ['fisk', 'pisk', 'pihk', 'pisg'],
        hint: 'River Valley has no s → h shift—its "pihk" was borrowed from Archipelago fishermen!',
      },
      {
        id: 'e3_dent',
        root: 'dent',
        meaning: 'tooth',
        candidates: ['tent', 'dind', 'demt', 'dent'],
        hint: 'Archipelago never shifts n → m; "demt" came from Steppe caravans.',
      },
      {
        id: 'e3_ped',
        root: 'ped',
        meaning: 'foot',
        candidates: ['fet', 'pid', 'ped', 'fed'],
        hint: 'Steppe does not apply p → f or d → t; "fet" is a Highland loanword.',
      },
      {
        id: 'e3_sunu',
        root: 'sunu',
        meaning: 'son',
        candidates: ['sunu', 'hono', 'sumu', 'suno'],
        hint: 'Highland does not shift s → h or u → o; "hono" is borrowed from the Archipelago!',
      },
    ],
    rules: [
      {
        id: 'e3_r1',
        regionId: 'highland',
        label: 'p → f',
        title: 'Highland Fricativization',
        description: 'Bilabial "p" softens to "f".',
        from: 'p',
        to: 'f',
      },
      {
        id: 'e3_r1b',
        regionId: 'highland',
        label: 'd → t',
        title: 'Highland Hardening',
        description: 'Voiced "d" shifts to "t".',
        from: 'd',
        to: 't',
      },
      {
        id: 'e3_r2',
        regionId: 'archipelago',
        label: 's → h',
        title: 'Pelagic Debuccalization',
        description: '"s" softens into breathy "h".',
        from: 's',
        to: 'h',
      },
      {
        id: 'e3_r2b',
        regionId: 'archipelago',
        label: 'u → o',
        title: 'Pelagic Lowering',
        description: 'High "u" lowers to "o".',
        from: 'u',
        to: 'o',
      },
      {
        id: 'e3_r3',
        regionId: 'valley',
        label: 'e → i',
        title: 'Deltan Raising',
        description: 'Mid vowel "e" rises to "i".',
        from: 'e',
        to: 'i',
      },
      {
        id: 'e3_r3b',
        regionId: 'valley',
        label: 't → d',
        title: 'Deltan Voicing',
        description: 'Final "t" voices into "d".',
        from: 't',
        to: 'd',
      },
      {
        id: 'e3_r4',
        regionId: 'steppe',
        label: 'k → g',
        title: 'Steppe Lenition',
        description: 'Velar "k" voices into "g".',
        from: 'k',
        to: 'g',
      },
      {
        id: 'e3_r4b',
        regionId: 'steppe',
        label: 'n → m',
        title: 'Steppe Labialization',
        description: 'Nasal "n" shifts to "m".',
        from: 'n',
        to: 'm',
      },
    ],
    borrowings: [
      {
        wordIndex: 0,
        fromRegion: 'archipelago',
        toRegion: 'valley',
        routeType: 'sea',
        note: 'Island fleets traded "pihk" along the River Valley delta.',
      },
      {
        wordIndex: 1,
        fromRegion: 'steppe',
        toRegion: 'archipelago',
        routeType: 'sea',
        note: 'Steppe bone-carvers introduced "demt" to island markets.',
      },
      {
        wordIndex: 2,
        fromRegion: 'highland',
        toRegion: 'steppe',
        routeType: 'pass',
        note: 'Highland guides brought "fet" to the southern plains.',
      },
      {
        wordIndex: 3,
        fromRegion: 'archipelago',
        toRegion: 'highland',
        routeType: 'sea',
        note: 'Pelagic envoys popularized "hono" in the Highlands.',
      },
    ],
  },
];

export const TOTAL_ROOTS = ERAS.reduce((acc, era) => acc + era.words.length, 0);

/** Helper: summarize all rules for a region in an era as a single compact string, e.g. "p → f, d → t" */
export function getRegionLawSummary(era: EraConfig, regionId: RegionId): string {
  const regionRules = era.rules.filter((r) => r.regionId === regionId);
  return regionRules.map((r) => `${r.from} → ${r.to}`).join(', ');
}
