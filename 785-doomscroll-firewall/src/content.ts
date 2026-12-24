import type { CardTemplate, UpgradeDef } from './types';

export const ROUND_DURATION_SECONDS = 45;

export const CURIOSITY_CARDS: CardTemplate[] = [
  { category: 'curiosity', title: 'Deep-Dive Essay', source: 'LONGFORM' },
  { category: 'curiosity', title: "Friend's Voice Note", source: 'INNER CIRCLE' },
  { category: 'curiosity', title: 'Research Breakthrough', source: 'SCIENCE DIGEST' },
  { category: 'curiosity', title: 'Creative Prompt', source: 'STUDIO LOG' },
  { category: 'curiosity', title: 'Book Excerpt', source: 'READING QUEUE' },
  { category: 'curiosity', title: 'Mentor Feedback', source: 'CRAFT NOTES' },
  { category: 'curiosity', title: 'Field Notes', source: 'CURIOSITY LAB' },
  { category: 'curiosity', title: 'Design Pattern', source: 'ARCHITECTURE' },
  { category: 'curiosity', title: 'Acoustic Demo', source: 'SOUND SKETCH' },
  { category: 'curiosity', title: 'Calm Walk Reminder', source: 'WELLBEING' },
];

export const OUTRAGE_CARDS: CardTemplate[] = [
  { category: 'outrage', title: 'BREAKING: Outrage!', source: 'VIRAL FEED' },
  { category: 'outrage', title: "You Won't Believe...", source: 'CLICKBAIT' },
  { category: 'outrage', title: 'Hot Take Fight', source: 'REPLY WAR' },
  { category: 'outrage', title: 'Doomsday Thread', source: 'PANIC LOOP' },
  { category: 'outrage', title: '10 Reasons to Rage', source: 'ENGAGEMENT' },
  { category: 'outrage', title: 'Drama Alert Live', source: 'TRENDING #1' },
  { category: 'outrage', title: 'FOMO Countdown!', source: 'URGENT PING' },
  { category: 'outrage', title: 'Viral Panic Clip', source: 'AUTOPLAY' },
  { category: 'outrage', title: 'Endless Reply War', source: 'MENTIONS +99' },
  { category: 'outrage', title: 'Shocking Betrayal!', source: 'ALGO BOOST' },
];

export const MUTATED_TRAP_CARDS: CardTemplate[] = [
  {
    category: 'outrage',
    disguiseTitle: 'Deep-Dive Study...',
    disguiseSource: 'DIGEST?',
    title: 'Deep-Dive: RAGE BAIT!',
    source: 'MUTATED TRAP',
  },
  {
    category: 'outrage',
    disguiseTitle: 'Science Update...',
    disguiseSource: 'JOURNAL?',
    title: 'PANIC: Everything Broken!',
    source: 'MUTATED TRAP',
  },
  {
    category: 'outrage',
    disguiseTitle: 'Friend Shared Link',
    disguiseSource: 'MESSAGE?',
    title: 'Viral Outrage Thread!',
    source: 'MUTATED TRAP',
  },
  {
    category: 'outrage',
    disguiseTitle: 'Creative Notes...',
    disguiseSource: 'STUDIO?',
    title: 'Hot Take: Worst Ever!',
    source: 'MUTATED TRAP',
  },
  {
    category: 'outrage',
    disguiseTitle: 'Calm Guide...',
    disguiseSource: 'WELLBEING?',
    title: 'FOMO: Act In 10 Sec!',
    source: 'MUTATED TRAP',
  },
];

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    id: 'deep_focus_booster',
    name: 'Deep Focus Booster',
    shortName: 'Focus Boost',
    tag: 'ENERGY',
    description:
      'Boosts passive Focus recovery during calm windows (+3.5/s) and adds +4 bonus Focus when accepting Curiosity.',
  },
  {
    id: 'curiosity_beacon',
    name: 'Curiosity Beacon',
    shortName: 'Beacon',
    tag: 'SIGNAL',
    description:
      'Illuminates genuine High-Signal Curiosity with a verified crystal halo, exposing disguised Algorithm Mutations early.',
  },
  {
    id: 'smart_filter_autoblocker',
    name: 'Smart Filter Auto-Blocker',
    shortName: 'Auto-Block',
    tag: 'FIREWALL',
    description:
      'Periodically fires an automated firewall pulse that detects and shatters incoming Outrage-Bait traps.',
  },
];

export interface RoundConfig {
  baseSpeed: number; // px/sec on 1280 reference width
  spawnInterval: number; // seconds
  outrageRatio: number; // 0..1
  mutationStartSec: number; // elapsed seconds in round when mutation begins
  mutationChance: number; // chance an outrage card spawns disguised
  surgeTimes: number[]; // elapsed seconds when surges trigger
  surgeCount: number; // cards per surge
}

export function getRoundConfig(round: number): RoundConfig {
  const r = Math.max(1, round);
  return {
    baseSpeed: Math.min(340, 148 + (r - 1) * 26),
    spawnInterval: Math.max(0.72, 1.85 - (r - 1) * 0.16),
    outrageRatio: Math.min(0.68, 0.5 + (r - 1) * 0.03),
    mutationStartSec: r === 1 ? 22 : Math.max(8, 16 - (r - 2) * 3),
    mutationChance: Math.min(0.62, 0.32 + (r - 1) * 0.08),
    surgeTimes: r === 1 ? [16, 33] : [13, 27, 38],
    surgeCount: Math.min(8, 4 + r),
  };
}
