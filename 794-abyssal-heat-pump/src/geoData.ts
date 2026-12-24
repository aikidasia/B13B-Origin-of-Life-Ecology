import { RegionStation } from './types';

export type LonLat = [number, number];

export interface LandPolygon {
  id: string;
  name: string;
  points: LonLat[];
  isNorthEurope?: boolean;
  isGreenland?: boolean;
  isSahel?: boolean;
}

/**
 * Atlantic-centered vector coastlines in [longitude, latitude] degrees.
 * Viewport covers roughly lon [-96, +38], lat [-24, +78].
 */
export const LAND_POLYGONS: LandPolygon[] = [
  {
    id: 'north-america',
    name: 'North America',
    points: [
      [-105, 76], [-84, 74], [-74, 70], [-64, 65], [-61, 60], [-55, 53],
      [-53, 47], [-60, 45], [-66, 44], [-70, 42], [-74, 40], [-76, 35],
      [-81, 31], [-80, 25], [-82, 26], [-84, 30], [-90, 29], [-97, 26],
      [-96, 19], [-90, 21], [-87, 21], [-88, 16], [-83, 15], [-83, 9],
      [-78, 8], [-105, 8], [-105, 76],
    ],
  },
  {
    id: 'cuba',
    name: 'Cuba',
    points: [
      [-84.5, 22], [-80, 23.2], [-74.5, 20.4], [-77.5, 19.8], [-82.5, 21.5], [-84.5, 22],
    ],
  },
  {
    id: 'south-america',
    name: 'South America',
    points: [
      [-78, 9], [-72, 11.5], [-63, 10.5], [-58, 7], [-51, 2], [-48, -1],
      [-41, -3], [-35, -6], [-35, -10], [-38, -14], [-40, -21], [-44, -23],
      [-49, -28], [-54, -34], [-82, -34], [-82, 4], [-78, 9],
    ],
  },
  {
    id: 'greenland',
    name: 'Greenland',
    isGreenland: true,
    points: [
      [-44, 60], [-37, 65], [-26, 70], [-19, 75], [-21, 80], [-42, 82],
      [-56, 78], [-59, 73], [-54, 67], [-51, 62], [-44, 60],
    ],
  },
  {
    id: 'iceland',
    name: 'Iceland',
    isNorthEurope: true,
    points: [
      [-24, 65.5], [-19, 66.2], [-14, 65.4], [-15, 63.8], [-21, 63.6], [-24, 65.5],
    ],
  },
  {
    id: 'uk-ireland',
    name: 'British Isles',
    isNorthEurope: true,
    points: [
      [-6.5, 58.6], [-2.5, 58.5], [-1.5, 55.2], [1.6, 52.6], [1.2, 51.1],
      [-5.5, 50.1], [-5.2, 52.5], [-3.8, 54.4], [-6.5, 58.6],
    ],
  },
  {
    id: 'ireland',
    name: 'Ireland',
    isNorthEurope: true,
    points: [
      [-10.2, 54.2], [-6.2, 55.2], [-6.0, 52.2], [-9.8, 51.6], [-10.2, 54.2],
    ],
  },
  {
    id: 'europe',
    name: 'Europe',
    isNorthEurope: true,
    points: [
      [-9.2, 37.0], [-9.4, 43.2], [-1.8, 43.4], [-4.5, 48.4], [1.8, 51.0],
      [5.5, 53.3], [8.5, 54.0], [8.2, 57.2], [10.8, 57.7], [11.0, 55.0],
      [14.2, 54.0], [18.8, 54.6], [21.0, 56.8], [24.5, 59.5], [29.5, 60.2],
      [21.5, 63.5], [25.0, 65.8], [20.5, 63.5], [17.8, 59.5], [16.0, 56.2],
      [12.5, 56.0], [10.6, 59.2], [5.2, 59.0], [5.0, 62.2], [10.5, 64.8],
      [15.0, 68.5], [25.5, 71.2], [32.0, 69.8], [68.0, 68.0], [68.0, 36.0],
      [26.0, 38.0], [18.5, 40.2], [12.5, 42.0], [8.5, 44.3], [3.2, 42.8],
      [-0.5, 38.2], [-5.5, 36.1], [-9.2, 37.0],
    ],
  },
  {
    id: 'africa',
    name: 'Africa',
    isSahel: true,
    points: [
      [-6.0, 35.8], [2.5, 36.8], [10.5, 37.2], [11.5, 33.2], [20.0, 32.0],
      [32.5, 31.2], [68.0, 28.0], [68.0, -34.0], [18.0, -34.0], [14.0, -22.0],
      [12.2, -13.0], [9.2, -2.0], [9.5, 4.0], [2.5, 6.3], [-7.5, 4.5],
      [-13.5, 9.5], [-17.4, 14.8], [-16.2, 21.0], [-13.5, 27.5], [-9.8, 31.0],
      [-6.0, 35.8],
    ],
  },
];

/** Mid-Atlantic Ridge bathymetric vector spine */
export const MID_ATLANTIC_RIDGE: LonLat[] = [
  [-21, 64], [-28, 56], [-32, 48], [-29, 39], [-36, 30],
  [-45, 21], [-44, 11], [-32, 2], [-16, -4], [-13, -15], [-14, -26],
];

/**
 * Primary warm surface current: Florida Current -> Gulf Stream -> North Atlantic Drift -> Norwegian Current -> GIN Seas Sink
 */
export const SURFACE_WARM_PRIMARY: LonLat[] = [
  [-52, 4], [-63, 12], [-74, 18.5], [-79.2, 24.5], [-78.2, 29.0],
  [-74.5, 34.8], [-66, 38.8], [-53, 42.5], [-40, 47.0], [-27, 52.5],
  [-15, 57.5], [-6, 62.5], [1, 67.5], [-4, 71.0], [-9, 69.5],
];

/**
 * Secondary warm surface branch: Irminger branch toward Iceland/Labrador + Subtropical Azores return
 */
export const SURFACE_WARM_GYRE: LonLat[] = [
  [-53, 42.5], [-38, 41.0], [-26, 35.5], [-21, 26.5], [-26, 17.5],
  [-38, 13.0], [-52, 13.5], [-63, 16.5],
];

export const SURFACE_WARM_IRMINGER: LonLat[] = [
  [-27, 52.5], [-26, 59.5], [-33, 62.5], [-44, 59.0], [-51, 57.5],
];

/**
 * Primary deep-return abyssal current: GIN Seas Downwelling -> Denmark Strait -> Deep Western Boundary Current (DWBC)
 */
export const DEEP_RETURN_PRIMARY: LonLat[] = [
  [-9, 69.5], [-19, 66.8], [-31, 62.0], [-42, 57.5], [-49, 51.5],
  [-48, 44.0], [-56, 37.5], [-68, 32.5], [-71, 25.0], [-64, 18.0],
  [-52, 11.5], [-42, 4.0], [-34, -3.5], [-32, -13.0], [-36, -24.0],
];

/**
 * Secondary deep-return branch from Labrador Sea sink
 */
export const DEEP_RETURN_LABRADOR: LonLat[] = [
  [-51, 57.5], [-53, 52.0], [-48, 44.0],
];

/** Primary and secondary downwelling sink coordinates */
export const SINK_ZONES = [
  { id: 'gin-sink', name: 'GIN Seas Sink', lon: -8.5, lat: 69.2, radiusDeg: 5.5, primary: true },
  { id: 'labrador-sink', name: 'Labrador Sink', lon: -50.5, lat: 57.5, radiusDeg: 3.6, primary: false },
];

/** Interactive telemetry beacons on the map */
export const REGION_STATIONS: RegionStation[] = [
  { id: 'gin-seas', name: 'GIN Seas Downwelling', lon: -8.5, lat: 69.2, coordsLabel: '69°N 9°W' },
  { id: 'north-europe', name: 'Northern Europe', lon: 5.0, lat: 57.5, coordsLabel: '58°N 5°E' },
  { id: 'gulf-stream', name: 'Gulf Stream Core', lon: -65.0, lat: 38.5, coordsLabel: '39°N 65°W' },
  { id: 'itcz-sahel', name: 'ITCZ / Sahel Belt', lon: -14.0, lat: 10.5, coordsLabel: '11°N 14°W' },
];
