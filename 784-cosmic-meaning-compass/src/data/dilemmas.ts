import type { DilemmaScenario, HorizonLens, StarlightPrompt } from '../types';

export const HORIZON_LENSES: readonly HorizonLens[] = [
  {
    index: 0,
    shortLabel: 'Today',
    fullLabel: "Today's Embarrassment",
    zoomValue: 0.06,
  },
  {
    index: 1,
    shortLabel: '1 Year',
    fullLabel: '1 Year Later',
    zoomValue: 0.36,
  },
  {
    index: 2,
    shortLabel: '10 Years',
    fullLabel: '10 Years Later',
    zoomValue: 0.68,
  },
  {
    index: 3,
    shortLabel: '100 Years',
    fullLabel: '100-Year Cosmic Horizon',
    zoomValue: 0.96,
  },
] as const;

export const DILEMMAS: readonly DilemmaScenario[] = [
  {
    id: 'fear-of-failure',
    category: 'Fear of Failure',
    title: 'The Stumbled Pitch',
    thoughts: [
      '"My voice shook in front of the whole room. Everyone saw me falter—I blew my one shot."',
      '"A year from now, most people will barely recall the slides—only that I cared enough to show up."',
      '"In ten years, this shaky morning is just chapter one of how I learned to speak with courage."',
      '"Under a 13.8-billion-year sky, trying something brave with a trembling voice is pure stardust in motion."',
    ],
    targetZoomMin: 0.62,
    resonantZoom: 0.72,
    reframes: [
      {
        id: 'fof-curiosity',
        tone: 'curiosity',
        label: 'Curiosity Lens',
        reframedMemory: 'Every shaky attempt is an experiment—I gathered live data on courage today.',
        calmBonus: 18,
      },
      {
        id: 'fof-kindness',
        tone: 'kindness',
        label: 'Kindness Lens',
        reframedMemory: 'A trembling voice means I cared deeply; I can offer myself the grace I would give a friend.',
        calmBonus: 18,
      },
    ],
  },
  {
    id: 'perfectionism',
    category: 'Perfectionism',
    title: 'The Unfinished Canvas',
    thoughts: [
      '"If this work isn\'t spotless, I shouldn\'t share it at all. Every small flaw feels blinding."',
      '"Next year, I won\'t notice the tiny uneven seam—I\'ll be grateful I finished and kept creating."',
      '"A decade from now, the imperfect pieces I dared to release will tell the truest story of my growth."',
      '"Even galaxies spiral asymmetrically; the universe never waited for perfection to shine."',
    ],
    targetZoomMin: 0.78,
    resonantZoom: 0.92,
    reframes: [
      {
        id: 'perf-curiosity',
        tone: 'curiosity',
        label: 'Curiosity Lens',
        reframedMemory: 'Sharing unfinished beauty invites discovery; perfection is a wall, curiosity is a door.',
        calmBonus: 18,
      },
      {
        id: 'perf-kindness',
        tone: 'kindness',
        label: 'Kindness Lens',
        reframedMemory: 'Human fingerprints are what make art warm—I am allowed to be a work in progress.',
        calmBonus: 18,
      },
    ],
  },
  {
    id: 'comparing-timelines',
    category: 'Comparing Timelines',
    title: 'The Scrolling Mirror',
    thoughts: [
      '"Everyone my age seems three chapters ahead. I\'m falling permanently behind my own life."',
      '"A year later, those highlight reels blur together while my quiet daily steps quietly compound."',
      '"Ten years out, no one measures a meaningful life by who sprinted fastest in their twenties."',
      '"In cosmic time, our lives are brief firefly sparks—each glowing on its own unrepeatable rhythm."',
    ],
    targetZoomMin: 0.62,
    resonantZoom: 0.74,
    reframes: [
      {
        id: 'comp-curiosity',
        tone: 'curiosity',
        label: 'Curiosity Lens',
        reframedMemory: 'Other people\'s paths aren\'t a scoreboard; they\'re proof of how many ways a life can bloom.',
        calmBonus: 18,
      },
      {
        id: 'comp-kindness',
        tone: 'kindness',
        label: 'Kindness Lens',
        reframedMemory: 'My timeline is not late—it is simply mine, unfolding at the pace of real roots.',
        calmBonus: 18,
      },
    ],
  },
  {
    id: 'awkward-moment',
    category: 'Awkward Social Moment',
    title: 'The 2 A.M. Replay',
    thoughts: [
      '"Why did I tell that clunky joke at dinner? I can\'t stop replaying the two seconds of silence."',
      '"A year from now, nobody remembers the punchline—only the warmth of sharing a table together."',
      '"In ten years, my harmless awkwardness is just endearing proof that I reached out for connection."',
      '"Out of infinite empty space, two clusters of atoms laughed clumsily over warm food. What a miracle."',
    ],
    targetZoomMin: 0.56,
    resonantZoom: 0.68,
    reframes: [
      {
        id: 'awk-curiosity',
        tone: 'curiosity',
        label: 'Curiosity Lens',
        reframedMemory: 'Awkwardness is just the harmless static of being genuinely human in real time.',
        calmBonus: 18,
      },
      {
        id: 'awk-kindness',
        tone: 'kindness',
        label: 'Kindness Lens',
        reframedMemory: 'I forgive my 2 A.M. self—reaching for laughter and warmth is always worth a clumsy beat.',
        calmBonus: 18,
      },
    ],
  },
  {
    id: 'creative-block',
    category: 'Creative Block',
    title: 'The Blank Horizon',
    thoughts: [
      '"The page is empty and nothing feels original. Maybe my spark has finally run dry."',
      '"A year from now, this quiet winter will look like the rest period right before a new season."',
      '"Ten years on, every fallow week was simply compost for ideas I hadn\'t lived enough to write yet."',
      '"The cosmos spent billions of years in quiet dark before igniting a single star—rest is part of creation."',
    ],
    targetZoomMin: 0.80,
    resonantZoom: 0.94,
    reframes: [
      {
        id: 'blk-curiosity',
        tone: 'curiosity',
        label: 'Curiosity Lens',
        reframedMemory: 'I don\'t need a masterpiece today—just one tiny playful question to follow.',
        calmBonus: 20,
      },
      {
        id: 'blk-kindness',
        tone: 'kindness',
        label: 'Kindness Lens',
        reframedMemory: 'Even when I make nothing, I am still worthy of music, rest, and wonder.',
        calmBonus: 20,
      },
    ],
  },
];

export const STARLIGHT_PROMPTS: readonly StarlightPrompt[] = [
  {
    id: 'smallness-freedom',
    question: 'What if smallness is freedom?',
    insight: 'When the universe is vast, you are free to explore without the pressure of perfection.',
  },
  {
    id: 'one-song',
    question: 'What song feels like sunrise?',
    insight: 'Out of all cosmic possibilities, you get to hear melodies and feel them resonate.',
  },
  {
    id: 'gentle-friend',
    question: 'How would you comfort a friend right now?',
    insight: 'Kindness turns inward just as easily as it reaches outward.',
  },
  {
    id: 'failure-data',
    question: 'What if mistakes are just stardust?',
    insight: 'Every misstep simply reshapes the orbit—never erasing your worth.',
  },
  {
    id: 'quiet-wonder',
    question: 'Notice one improbable beauty today.',
    insight: 'Warm tea, a friend\'s laugh, evening light—small wonders are the whole point.',
  },
  {
    id: 'curious-step',
    question: 'What would curiosity try next?',
    insight: 'Curiosity asks "what happens if?" instead of "what if I fail?"',
  },
];
