import type { FossilSite } from '../types';

export interface GeoPolygon {
  name: string;
  /** Array of [lat, lon] degree pairs */
  coords: [number, number][];
}

/** Chicxulub Crater epicenter on the Yucatan carbonate platform (66 Ma) */
export const CHICXULUB_LAT = 21.4;
export const CHICXULUB_LON = -89.5;

/**
 * Stylized Late Cretaceous (66 Ma) continental polygons for the orthographic globe.
 * Crisp infographic vectors with recognizable Americas, Eurasia, Africa, India, and Gondwana.
 */
export const CONTINENT_POLYGONS: GeoPolygon[] = [
  {
    name: 'North America (Laramidia & Appalachia)',
    coords: [
      [68, -162], [70, -140], [67, -112], [62, -92], [58, -76],
      [48, -60], [41, -70], [34, -76], [26, -80], [29, -86],
      [28, -94], [21, -97], [17, -92], [20, -87], [15, -84],
      [11, -85], [16, -98], [22, -106], [30, -114], [38, -123],
      [49, -126], [58, -138], [62, -155], [68, -162],
    ],
  },
  {
    name: 'Greenland',
    coords: [
      [78, -56], [81, -24], [73, -18], [62, -40], [61, -48], [72, -58], [78, -56],
    ],
  },
  {
    name: 'South America',
    coords: [
      [10, -75], [11, -62], [4, -50], [-4, -36], [-15, -38],
      [-26, -48], [-38, -58], [-52, -68], [-55, -72], [-44, -75],
      [-24, -71], [-6, -81], [4, -78], [10, -75],
    ],
  },
  {
    name: 'Europe (Cretaceous Archipelago)',
    coords: [
      [37, -9], [43, -9], [48, -4], [54, 4], [60, 6], [68, 16],
      [70, 32], [62, 42], [52, 40], [45, 32], [41, 24], [38, 14],
      [42, 4], [36, -5], [37, -9],
    ],
  },
  {
    name: 'Africa',
    coords: [
      [35, -6], [37, 10], [31, 32], [18, 40], [11, 51], [0, 44],
      [-14, 40], [-26, 33], [-34, 20], [-28, 14], [-12, 13], [4, 9],
      [5, -8], [15, -17], [28, -13], [35, -6],
    ],
  },
  {
    name: 'Asia',
    coords: [
      [68, 42], [72, 78], [72, 120], [66, 165], [54, 158], [44, 140],
      [32, 122], [20, 110], [10, 105], [16, 95], [24, 88], [26, 68],
      [28, 50], [38, 42], [50, 42], [68, 42],
    ],
  },
  {
    name: 'Deccan India (66 Ma Drift)',
    coords: [
      [-6, 64], [-10, 74], [-20, 75], [-25, 67], [-16, 59], [-6, 64],
    ],
  },
  {
    name: 'Australia',
    coords: [
      [-28, 118], [-25, 136], [-30, 152], [-44, 150], [-48, 134], [-42, 116], [-28, 118],
    ],
  },
  {
    name: 'Antarctica',
    coords: [
      [-68, -60], [-72, -10], [-70, 45], [-68, 105], [-74, 160], [-78, -140], [-72, -90], [-68, -60],
    ],
  },
];

/** Six interactive paleogeophysical fossil & K–Pg boundary clay discovery sites */
export const FOSSIL_SITES: FossilSite[] = [
  {
    id: 'chicxulub_core',
    name: 'Chicxulub Peak Ring Core',
    region: 'Yucatan Shelf, Mexico',
    lat: 21.4,
    lon: -89.5,
    unlockT: 0,
    rewardRp: 25,
    clue: 'Shocked quartz and vaporized anhydrite-gypsum evaporites confirm >325 gigatons of sulfur injected into the stratosphere.',
    scienceNote: 'Shallow carbonate-sulfate bedrock made this exact strike location uniquely lethal to global climate.',
  },
  {
    id: 'tanis_bed',
    name: 'Tanis Seiche Deposit',
    region: 'North Dakota, Laramidia',
    lat: 46.2,
    lon: -103.5,
    unlockT: 8,
    rewardRp: 30,
    clue: 'Sturgeon gills packed with glassy impact spherules—deposited within 30–60 minutes by a seismic seiche wave.',
    scienceNote: 'Captures the exact hour of impact, showing ballistic ejecta raining down 3,000 km north of Yucatan.',
  },
  {
    id: 'hell_creek',
    name: 'Hell Creek Iridium Clay',
    region: 'Montana, Laramidia',
    lat: 47.6,
    lon: -106.8,
    unlockT: 22,
    rewardRp: 30,
    clue: 'A 2 cm iridium-rich clay layer marks the abrupt disappearance of Triceratops and Tyrannosaurus, topped by a massive fern-spore spike.',
    scienceNote: 'Above the clay, burrowing multituberculates and seed-eating birds rapidly radiate.',
  },
  {
    id: 'gorgonilla',
    name: 'Gorgonilla Microtektite Bed',
    region: 'Pacific Margin, Colombia',
    lat: 2.9,
    lon: -78.2,
    unlockT: 18,
    rewardRp: 25,
    clue: 'Pristine millimeter glass spherules preserved on the seafloor record molten rock-rain quenching in the Pacific.',
    scienceNote: 'Confirms global re-entry heating that ignited continental firestorms within hours.',
  },
  {
    id: 'gubbio_clay',
    name: 'Gubbio Boundary Limestone',
    region: 'Umbria, Tethys Sea',
    lat: 43.3,
    lon: 12.6,
    unlockT: 38,
    rewardRp: 35,
    clue: 'Anomalous 30× iridium spike separating rich Cretaceous foraminifera from barren Paleogene ooze.',
    scienceNote: 'The historic discovery site that linked the K–Pg extinction to an extraterrestrial bolide.',
  },
  {
    id: 'seymour_island',
    name: 'Seymour Island Marine Bed',
    region: 'Antarctic Peninsula',
    lat: -64.2,
    lon: -56.7,
    unlockT: 58,
    rewardRp: 40,
    clue: 'Even at high southern latitudes, marine ammonites and mosasaurs vanish abruptly as oceanic food webs collapse.',
    scienceNote: 'Proves the sulfate impact winter was truly global, leaving no sunlit tropical refuge.',
  },
];
