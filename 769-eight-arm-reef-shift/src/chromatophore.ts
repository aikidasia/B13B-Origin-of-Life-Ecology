import type { TerrainType } from './types';

export interface CamoPalette {
  id: TerrainType;
  label: string;
  base: number;
  mid: number;
  highlight: number;
  accent: number;
  outline: number;
  sucker: number;
  papillae: number;
  pattern: 'speckle' | 'maze' | 'branch' | 'stripe';
}

export const CAMO_PALETTES: Record<TerrainType, CamoPalette> = {
  sand: {
    id: 'sand',
    label: 'SAND',
    base: 0xdfb97a,
    mid: 0xc49c60,
    highlight: 0xf7e1b5,
    accent: 0x8f7449,
    outline: 0x3b3526,
    sucker: 0xfef3db,
    papillae: 0xfff0cc,
    pattern: 'speckle',
  },
  brain: {
    id: 'brain',
    label: 'BRAIN CORAL',
    base: 0xd9387d,
    mid: 0x9c1e5a,
    highlight: 0xff7eb3,
    accent: 0xffc6df,
    outline: 0x3b0d2c,
    sucker: 0xffd9eb,
    papillae: 0xff9ec7,
    pattern: 'maze',
  },
  staghorn: {
    id: 'staghorn',
    label: 'STAGHORN',
    base: 0xe67a1e,
    mid: 0xb84a10,
    highlight: 0xffb84d,
    accent: 0xfff0c2,
    outline: 0x3e1e08,
    sucker: 0xffe8c2,
    papillae: 0xffd27d,
    pattern: 'branch',
  },
  kelp: {
    id: 'kelp',
    label: 'KELP',
    base: 0x169c6b,
    mid: 0x0c6b4a,
    highlight: 0x45e6a3,
    accent: 0xa6ffdb,
    outline: 0x063024,
    sucker: 0xc2ffe8,
    papillae: 0x6bffc4,
    pattern: 'stripe',
  },
};

export const TERRAIN_ORDER: TerrainType[] = ['sand', 'brain', 'staghorn', 'kelp'];

export function lerpColor(c1: number, c2: number, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return (r << 16) | (g << 8) | b;
}

/**
 * Deterministic fast hash for pixel-shifting chromatophore cell flickering.
 */
export function hashCell(ix: number, iy: number, step: number): number {
  let n = ix * 374761393 + iy * 668265263 + step * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}
