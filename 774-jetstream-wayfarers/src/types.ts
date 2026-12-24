export type SpeciesId = 'tern' | 'monarch';

export type ScreenState = 'title' | 'playing' | 'leg_complete' | 'campaign_complete' | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface JetStreamDef {
  id: string;
  points: Vec2[];
  width: number;
  strength: number;
  phaseOffset: number;
  oscillationAmp: number;
  oscillationFreq: number;
  hiddenUntilScouted?: boolean;
}

export interface StopoverDef {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  kind: 'wetland' | 'milkweed';
}

export interface CityHazardDef {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  intensity: number;
}

export interface StormHazardDef {
  id: string;
  name: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  radius: number;
  speed: number;
  phase: number;
}

export interface LegConfig {
  id: string;
  index: number;
  badge: string;
  name: string;
  season: string;
  distanceKm: number;
  worldWidth: number;
  worldHeight: number;
  start: Vec2;
  goal: Vec2;
  goalName: string;
  goalRadius: number;
  ambientWind: Vec2;
  sunBaseAngleDeg: number;
  jetStreams: JetStreamDef[];
  stopovers: StopoverDef[];
  cities: CityHazardDef[];
  storms: StormHazardDef[];
  briefing: string;
}

export interface CampaignConfig {
  id: SpeciesId;
  name: string;
  subtitle: string;
  totalDistanceKm: number;
  initialFlockSize: number;
  baseSpeed: number;
  turnRate: number;
  fatDrainPerSec: number;
  primaryColor: number;
  accentColor: number;
  legs: LegConfig[];
}

export interface ContinentPoly {
  name: string;
  points: Vec2[]; // Normalized 0..1 coordinates on the map
}

export interface SaveData {
  schemaVersion: number;
  bestScoreTern: number;
  bestScoreMonarch: number;
  completedTern: boolean;
  completedMonarch: boolean;
}

export interface HudSnapshot {
  species: SpeciesId;
  speciesName: string;
  legBadge: string;
  legName: string;
  distanceRemainingKm: number;
  distanceTotalKm: number;
  progress01: number;
  fatPct: number;
  flockSize: number;
  maxFlockSize: number;
  score: number;
  season: string;
  sunAngleDeg: number;
  inJetstream: boolean;
  inStopover: boolean;
  inCity: boolean;
  inStorm: boolean;
  isSplit: boolean;
  splitTimeLeft: number;
  splitCooldown: number;
  scoutActive: boolean;
  scoutCooldown: number;
  statusMessage: string;
  statusTone: 'neutral' | 'boost' | 'refuel' | 'warn' | 'scout';
}

export interface GameStateSnapshot {
  screen: ScreenState;
  species: SpeciesId;
  legIndex: number;
  score: number;
  lives: number;
  fat: number;
  distanceRemainingKm: number;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    isSplit: boolean;
    inJetstream: boolean;
    inStopover: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startCampaign(species: SpeciesId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
