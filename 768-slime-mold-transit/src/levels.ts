import type { GameMode, LevelConfig } from './types';

export const LEVELS: Record<GameMode, LevelConfig> = {
  tokyo: {
    mode: 'tokyo',
    title: 'Tokyo Transit',
    subtitle: 'Link all 10 Greater Tokyo oat-flake hubs and beat baseline rail score 82',
    targetScore: 82,
    timeLimit: 120,
    budget: { oat: 6, hazard: 10, inhibitor: 6 },
    defaultReinforcement: 1.45,
    defaultDecay: 0.58,
    placements: [
      // Central Tokyo seed hub
      { x: 0.04, y: 0.06, kind: 'oat', cityName: 'Tokyo', isTarget: true, isSeed: true },
      // Inner / surrounding Greater Tokyo rail hubs (inspired by Tero et al. 2010)
      { x: -0.14, y: 0.34, kind: 'oat', cityName: 'Yokohama', isTarget: true },
      { x: -0.26, y: 0.58, kind: 'oat', cityName: 'Kamakura', isTarget: true },
      { x: -0.34, y: 0.02, kind: 'oat', cityName: 'Tachikawa', isTarget: true },
      { x: -0.58, y: 0.14, kind: 'oat', cityName: 'Hachioji', isTarget: true },
      { x: -0.08, y: -0.32, kind: 'oat', cityName: 'Omiya', isTarget: true },
      { x: -0.36, y: -0.50, kind: 'oat', cityName: 'Kawagoe', isTarget: true },
      { x: 0.34, y: -0.46, kind: 'oat', cityName: 'Tsukuba', isTarget: true },
      { x: 0.44, y: 0.12, kind: 'oat', cityName: 'Chiba', isTarget: true },
      { x: 0.64, y: -0.14, kind: 'oat', cityName: 'Narita', isTarget: true },
      // Tokyo Bay coastal bitter inhibitor hint (mild marine repulsion)
      { x: 0.12, y: 0.42, kind: 'inhibitor' },
    ],
    // Geographic light-hazard barriers: Tokyo Bay & Western Mountain Ridge
    hazardLines: [
      // Tokyo Bay inlet (south-east of Tokyo, between Yokohama and Chiba)
      { x1: 0.10, y1: 0.25, x2: 0.24, y2: 0.46, radius: 0.09 },
      { x1: 0.18, y1: 0.56, x2: 0.36, y2: 0.68, radius: 0.09 },
      // Western Okutama / Fuji foothills barrier
      { x1: -0.76, y1: -0.24, x2: -0.68, y2: -0.02, radius: 0.085 },
      { x1: -0.66, y1: 0.36, x2: -0.52, y2: 0.52, radius: 0.085 },
    ],
  },

  maze: {
    mode: 'maze',
    title: 'Maze Solver',
    subtitle: 'Flood the agar labyrinth, link Start & Goal, and prune dead-end branches to score 85+',
    targetScore: 85,
    timeLimit: 90,
    budget: { oat: 3, hazard: 6, inhibitor: 5 },
    defaultReinforcement: 1.55,
    defaultDecay: 0.72,
    placements: [
      { x: -0.66, y: 0.04, kind: 'oat', cityName: 'Start', isTarget: true, isSeed: true },
      { x: 0.66, y: -0.04, kind: 'oat', cityName: 'Goal', isTarget: true },
      // Midpoint nutrient relay inside the upper corridor
      { x: 0.02, y: -0.46, kind: 'oat', cityName: 'Nexus', isTarget: true },
    ],
    // Classic agar maze walls made of Light-Hazard mountains
    hazardLines: [
      // Left-center vertical wall with top & bottom gaps
      { x1: -0.34, y1: -0.36, x2: -0.34, y2: 0.44, radius: 0.068 },
      // Center horizontal barrier splitting upper & lower maze routes
      { x1: -0.22, y1: 0.06, x2: 0.28, y2: 0.06, radius: 0.068 },
      // Right-center vertical wall with upper & lower passages
      { x1: 0.34, y1: -0.46, x2: 0.34, y2: 0.34, radius: 0.068 },
      // Dead-end pocket wall at bottom-left
      { x1: -0.58, y1: 0.44, x2: -0.08, y2: 0.44, radius: 0.065 },
      // Dead-end pocket wall at top-right
      { x1: 0.02, y1: -0.22, x2: 0.02, y2: -0.02, radius: 0.065 },
    ],
  },

  sandbox: {
    mode: 'sandbox',
    title: 'Free Petri Dish',
    subtitle: 'Experiment freely with oat-flake cities, UV light barriers, and bitter inhibitors',
    targetScore: 0,
    timeLimit: 0,
    budget: { oat: -1, hazard: -1, inhibitor: -1 },
    defaultReinforcement: 1.4,
    defaultDecay: 0.52,
    placements: [
      { x: 0.0, y: 0.0, kind: 'oat', cityName: 'Origin', isTarget: true, isSeed: true },
      { x: -0.45, y: -0.28, kind: 'oat', cityName: 'North-West', isTarget: true },
      { x: 0.46, y: -0.22, kind: 'oat', cityName: 'North-East', isTarget: true },
      { x: 0.08, y: 0.46, kind: 'oat', cityName: 'South', isTarget: true },
    ],
  },
};
