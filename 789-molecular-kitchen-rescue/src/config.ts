import type { RoundConfig } from './types';

export const PALETTE = {
  inkDark: 0x0f3542,
  tealGlow: 0x00f5c4,
  saltBlue: 0x29c5ff,
  sugarGold: 0xffc83d,
  virusCoral: 0xff3b7f,
  mintSuccess: 0x3dffb8,
  warnRed: 0xff4b3e,
  waterClear: 0x62e5f5,
  darkness: 0x061022,
} as const;

export const AUDIO_TRACKS = {
  bgm_lab: 'assets/audio/bgm_lab.mp3',
  sfx_snap: 'assets/audio/sfx_snap.wav',
  sfx_pop: 'assets/audio/sfx_pop.wav',
  sfx_pour_salt: 'assets/audio/sfx_pour_salt.wav',
  sfx_pour_sugar: 'assets/audio/sfx_pour_sugar.wav',
  sfx_cheer: 'assets/audio/sfx_cheer.wav',
  sfx_warn: 'assets/audio/sfx_warn.wav',
  sfx_powercut: 'assets/audio/sfx_powercut.wav',
  sfx_poweron: 'assets/audio/sfx_poweron.wav',
  sfx_flush: 'assets/audio/sfx_flush.wav',
  sfx_click: 'assets/audio/sfx_click.wav',
} as const;

export const ROUNDS: RoundConfig[] = [
  {
    round: 1,
    title: 'Morning Clinic',
    subtitle: 'Cage 1 lipid virus with soap and mix 1 exact 2:2 ORS batch.',
    timeLimit: 75,
    virusesTarget: 1,
    virusSlots: 4,
    virusSpeed: 28,
    orsRecipes: [{ salt: 2, sugar: 2 }],
    powerCuts: [],
  },
  {
    round: 2,
    title: 'Stormy Outbreak',
    subtitle: 'Watch for a sudden power cut! Rely on glowing chemical cues.',
    timeLimit: 80,
    virusesTarget: 2,
    virusSlots: 4,
    virusSpeed: 38,
    orsRecipes: [{ salt: 3, sugar: 3 }],
    powerCuts: [{ triggerAtElapsed: 14, duration: 8 }],
  },
  {
    round: 3,
    title: 'Field Lab Rush',
    subtitle: '2 larger viruses & 2 ORS batches. Keep sodium balanced!',
    timeLimit: 90,
    virusesTarget: 2,
    virusSlots: 5,
    virusSpeed: 46,
    orsRecipes: [
      { salt: 2, sugar: 2 },
      { salt: 3, sugar: 3 },
    ],
    powerCuts: [{ triggerAtElapsed: 16, duration: 9 }],
  },
  {
    round: 4,
    title: 'Blackout Emergency',
    subtitle: 'Frequent grid failures — follow bioluminescent colors in the dark!',
    timeLimit: 95,
    virusesTarget: 3,
    virusSlots: 5,
    virusSpeed: 54,
    orsRecipes: [
      { salt: 3, sugar: 3 },
      { salt: 3, sugar: 3 },
    ],
    powerCuts: [
      { triggerAtElapsed: 10, duration: 9 },
      { triggerAtElapsed: 36, duration: 9 },
    ],
  },
  {
    round: 5,
    title: 'Global Rescue Finale',
    subtitle: 'Master biochemist test: 3 fortified viruses & 2 large 4:4 ORS mixes!',
    timeLimit: 110,
    virusesTarget: 3,
    virusSlots: 6,
    virusSpeed: 62,
    orsRecipes: [
      { salt: 4, sugar: 4 },
      { salt: 4, sugar: 4 },
    ],
    powerCuts: [
      { triggerAtElapsed: 12, duration: 9 },
      { triggerAtElapsed: 42, duration: 10 },
    ],
  },
];

export const SAVE_KEY = 'molecular_kitchen_rescue_v1';
