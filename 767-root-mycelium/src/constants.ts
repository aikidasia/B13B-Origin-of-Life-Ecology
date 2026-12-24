export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const SURFACE_Y = 126; // Forest floor cutaway line
export const SOIL_TOP_Y = 148;
export const SOIL_BOTTOM_Y = 670;

export const VICTORY_SCORE = 1200;
export const HUB_COST = 45;
export const FILAMENT_COST = 4;
export const MAX_FILAMENT_LENGTH = 360;
export const MIN_HUB_CLEARANCE = 62;

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'] as const;
export const SEASON_DURATION_SEC = 34;

export const COLORS = {
  gold: 0xffd166,
  goldBright: 0xfff0b3,
  amber: 0xe89b2d,
  cyan: 0x64dfdf,
  cyanBright: 0xbefafa,
  emerald: 0x7ae582,
  orchid: 0xe056fd,
  orchidDark: 0x7a1c8c,
  acid: 0xa8e03c,
  acidPurple: 0x6f2da8,
  warning: 0xff9f1c,
  danger: 0xff5964,
  soilDark: 0x1b1109,
};

export interface TreeSlot {
  x: number;
  y: number;
}

export const INITIAL_TREES: TreeSlot[] = [
  { x: 185, y: 150 },
  { x: 435, y: 146 },
  { x: 660, y: 152 },
  { x: 895, y: 146 },
  { x: 1110, y: 150 },
];

export const INITIAL_FUNGI: Array<{ x: number; y: number }> = [
  { x: 225, y: 540 },
  { x: 525, y: 590 },
  { x: 790, y: 555 },
  { x: 1055, y: 530 },
  { x: 375, y: 420 },
  { x: 935, y: 405 },
];

export const INITIAL_ACID_POCKETS: Array<{ x: number; y: number; rx: number; ry: number }> = [
  { x: 350, y: 315, rx: 64, ry: 36 },
  { x: 660, y: 440, rx: 72, ry: 40 },
  { x: 970, y: 295, rx: 62, ry: 35 },
];
