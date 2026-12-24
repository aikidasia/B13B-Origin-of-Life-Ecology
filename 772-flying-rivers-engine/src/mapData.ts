import type { SectorConfig } from './types';

/**
 * 36 hex-arranged continental sectors mapped directly onto
 * assets/backgrounds/south_america_sat.png (2048x1024).
 */
export const SECTOR_CONFIGS: SectorConfig[] = [
  // --- Atlantic Gateway / Eastern & NE Amazon (Moisture Entry) ---
  { id: 0, name: 'Guyana Shield', zone: 'atlantic_gateway', u: 0.46, v: 0.22, inlandDepth: 0.1, initialCanopy: 92 },
  { id: 1, name: 'Suriname Coast', zone: 'atlantic_gateway', u: 0.52, v: 0.25, inlandDepth: 0.05, initialCanopy: 90 },
  { id: 2, name: 'Amapa Delta', zone: 'atlantic_gateway', u: 0.57, v: 0.30, inlandDepth: 0.0, initialCanopy: 88 },
  { id: 3, name: 'Marajo Estuary', zone: 'atlantic_gateway', u: 0.61, v: 0.38, inlandDepth: 0.0, initialCanopy: 84 },
  { id: 4, name: 'Maranhao Coast', zone: 'atlantic_gateway', u: 0.67, v: 0.43, inlandDepth: 0.08, initialCanopy: 72 },
  { id: 5, name: 'Lower Para', zone: 'atlantic_gateway', u: 0.56, v: 0.41, inlandDepth: 0.15, initialCanopy: 86 },

  // --- Central Amazon Core (Primary Evapotranspiration Engine) ---
  { id: 6, name: 'Orinoco Divide', zone: 'central_amazon', u: 0.39, v: 0.24, inlandDepth: 0.25, initialCanopy: 90 },
  { id: 7, name: 'Upper Rio Negro', zone: 'central_amazon', u: 0.34, v: 0.31, inlandDepth: 0.35, initialCanopy: 94 },
  { id: 8, name: 'Roraima Canopy', zone: 'central_amazon', u: 0.43, v: 0.31, inlandDepth: 0.25, initialCanopy: 92 },
  { id: 9, name: 'Trombetas Basin', zone: 'central_amazon', u: 0.50, v: 0.35, inlandDepth: 0.2, initialCanopy: 93 },
  { id: 10, name: 'Central Solimoes', zone: 'central_amazon', u: 0.38, v: 0.40, inlandDepth: 0.4, initialCanopy: 95 },
  { id: 11, name: 'Manaus Confluence', zone: 'central_amazon', u: 0.46, v: 0.43, inlandDepth: 0.32, initialCanopy: 92 },
  { id: 12, name: 'Tapajos Heart', zone: 'central_amazon', u: 0.52, v: 0.47, inlandDepth: 0.3, initialCanopy: 86 },
  { id: 13, name: 'Xingu North', zone: 'central_amazon', u: 0.58, v: 0.49, inlandDepth: 0.28, initialCanopy: 80 },
  { id: 14, name: 'Purus Floodplain', zone: 'central_amazon', u: 0.35, v: 0.49, inlandDepth: 0.48, initialCanopy: 94 },
  { id: 15, name: 'Madeira Corridor', zone: 'central_amazon', u: 0.43, v: 0.51, inlandDepth: 0.42, initialCanopy: 88 },
  { id: 16, name: 'Jurua Canopy', zone: 'central_amazon', u: 0.29, v: 0.44, inlandDepth: 0.55, initialCanopy: 95 },

  // --- Western Amazon & Andean Foothills (Moisture Deflection Wall) ---
  { id: 17, name: 'Caqueta Foothills', zone: 'andean_foothills', u: 0.29, v: 0.35, inlandDepth: 0.52, initialCanopy: 92 },
  { id: 18, name: 'Napo Cloud Forest', zone: 'andean_foothills', u: 0.24, v: 0.39, inlandDepth: 0.6, initialCanopy: 93 },
  { id: 19, name: 'Ucayali Basin', zone: 'andean_foothills', u: 0.26, v: 0.51, inlandDepth: 0.65, initialCanopy: 90 },
  { id: 20, name: 'Madre de Dios', zone: 'andean_foothills', u: 0.32, v: 0.58, inlandDepth: 0.68, initialCanopy: 88 },
  { id: 21, name: 'Beni Yungas', zone: 'andean_foothills', u: 0.38, v: 0.65, inlandDepth: 0.72, initialCanopy: 82 },

  // --- Southern Arc of Deforestation (High Firestorm & Clearing Frontline) ---
  { id: 22, name: 'Rondonia Frontier', zone: 'southern_arc', u: 0.41, v: 0.58, inlandDepth: 0.58, initialCanopy: 66 },
  { id: 23, name: 'Juruena Arc', zone: 'southern_arc', u: 0.49, v: 0.56, inlandDepth: 0.5, initialCanopy: 68 },
  { id: 24, name: 'Upper Xingu Arc', zone: 'southern_arc', u: 0.56, v: 0.58, inlandDepth: 0.46, initialCanopy: 64 },
  { id: 25, name: 'Tocantins Edge', zone: 'southern_arc', u: 0.63, v: 0.53, inlandDepth: 0.35, initialCanopy: 62 },
  { id: 26, name: 'Mato Grosso North', zone: 'southern_arc', u: 0.47, v: 0.64, inlandDepth: 0.62, initialCanopy: 60 },
  { id: 27, name: 'Araguaia Corridor', zone: 'southern_arc', u: 0.55, v: 0.66, inlandDepth: 0.56, initialCanopy: 58 },
  { id: 28, name: 'Cerrado North', zone: 'southern_arc', u: 0.63, v: 0.62, inlandDepth: 0.52, initialCanopy: 56 },
  { id: 29, name: 'Caatinga Border', zone: 'southern_arc', u: 0.71, v: 0.53, inlandDepth: 0.42, initialCanopy: 50 },

  // --- Inland & Southern Plains (Downstream Flying-River Rain Basin) ---
  { id: 30, name: 'Santa Cruz Plains', zone: 'inland_plains', u: 0.43, v: 0.73, inlandDepth: 0.8, initialCanopy: 68 },
  { id: 31, name: 'Pantanal Wetlands', zone: 'inland_plains', u: 0.51, v: 0.74, inlandDepth: 0.78, initialCanopy: 72 },
  { id: 32, name: 'Goias Highlands', zone: 'inland_plains', u: 0.60, v: 0.72, inlandDepth: 0.72, initialCanopy: 62 },
  { id: 33, name: 'Gran Chaco North', zone: 'inland_plains', u: 0.47, v: 0.83, inlandDepth: 0.9, initialCanopy: 60 },
  { id: 34, name: 'Parana Basin', zone: 'inland_plains', u: 0.57, v: 0.82, inlandDepth: 0.88, initialCanopy: 64 },
  { id: 35, name: 'Sao Paulo Shield', zone: 'inland_plains', u: 0.66, v: 0.77, inlandDepth: 0.84, initialCanopy: 58 },
];

export interface RiverRibbonPath {
  id: string;
  /** Control points in normalized map coords (0..1, 0..1) */
  points: Array<{ u: number; v: number }>;
  /** Sector IDs that feed this atmospheric river */
  feederSectors: number[];
  widthFactor: number;
}

/**
 * Three major sweeping atmospheric "Flying River" corridors:
 * Atlantic Trade Winds -> Amazon Evapotranspiration Pump -> Andes Deflection -> Southern Plains Rain
 */
export const FLYING_RIVER_PATHS: RiverRibbonPath[] = [
  {
    id: 'northern_jet',
    widthFactor: 1.0,
    feederSectors: [1, 2, 8, 9, 7, 17, 18, 19, 20, 21, 30, 33],
    points: [
      { u: 0.96, v: 0.14 },
      { u: 0.76, v: 0.19 },
      { u: 0.56, v: 0.27 },
      { u: 0.42, v: 0.31 },
      { u: 0.29, v: 0.38 },
      { u: 0.27, v: 0.50 },
      { u: 0.35, v: 0.62 },
      { u: 0.43, v: 0.74 },
      { u: 0.49, v: 0.88 },
    ],
  },
  {
    id: 'central_river',
    widthFactor: 1.25,
    feederSectors: [2, 3, 5, 11, 10, 14, 16, 19, 20, 22, 26, 31, 34],
    points: [
      { u: 0.98, v: 0.26 },
      { u: 0.78, v: 0.31 },
      { u: 0.60, v: 0.38 },
      { u: 0.46, v: 0.42 },
      { u: 0.34, v: 0.47 },
      { u: 0.33, v: 0.57 },
      { u: 0.43, v: 0.66 },
      { u: 0.53, v: 0.77 },
      { u: 0.59, v: 0.90 },
    ],
  },
  {
    id: 'southern_branch',
    widthFactor: 0.88,
    feederSectors: [3, 4, 5, 12, 13, 15, 23, 24, 27, 32, 35],
    points: [
      { u: 0.96, v: 0.37 },
      { u: 0.76, v: 0.41 },
      { u: 0.60, v: 0.46 },
      { u: 0.49, v: 0.52 },
      { u: 0.45, v: 0.61 },
      { u: 0.55, v: 0.69 },
      { u: 0.64, v: 0.78 },
      { u: 0.69, v: 0.87 },
    ],
  },
];

/** Compute neighbor lists based on normalized Euclidean proximity (accounting for 2:1 aspect ratio) */
export function buildSectorNeighbors(configs: SectorConfig[]): Map<number, number[]> {
  const map = new Map<number, number[]>();
  for (const a of configs) {
    const neighbors: number[] = [];
    for (const b of configs) {
      if (a.id === b.id) continue;
      const dx = (a.u - b.u) * 2.0; // aspect 2048:1024 = 2:1
      const dy = a.v - b.v;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.205) {
        neighbors.push(b.id);
      }
    }
    map.set(a.id, neighbors);
  }
  return map;
}
