import { OceanZoneConfig, WavelengthMode } from './types';

export const MAX_DEPTH = 11000;

export const OCEAN_ZONES: OceanZoneConfig[] = [
  {
    id: 'epipelagic',
    name: 'EPIPELAGIC',
    minDepth: 0,
    maxDepth: 200,
    bgTint: 0x3b86d6,
    ambientAlpha: 0.08,
    sunRaysAlpha: 0.34,
    pressureFactor: 0.65,
    scrollSpeed: 135,
    descentRate: 36,
  },
  {
    id: 'twilight',
    name: 'TWILIGHT ZONE',
    minDepth: 200,
    maxDepth: 1000,
    bgTint: 0x204088,
    ambientAlpha: 0.24,
    sunRaysAlpha: 0.08,
    pressureFactor: 0.85,
    scrollSpeed: 155,
    descentRate: 62,
  },
  {
    id: 'midnight',
    name: 'MIDNIGHT ZONE',
    minDepth: 1000,
    maxDepth: 4000,
    bgTint: 0x101c4a,
    ambientAlpha: 0.42,
    sunRaysAlpha: 0.0,
    pressureFactor: 1.05,
    scrollSpeed: 175,
    descentRate: 115,
  },
  {
    id: 'abyssal',
    name: 'ABYSSAL ZONE',
    minDepth: 4000,
    maxDepth: 6500,
    bgTint: 0x090e2b,
    ambientAlpha: 0.56,
    sunRaysAlpha: 0.0,
    pressureFactor: 1.25,
    scrollSpeed: 192,
    descentRate: 145,
  },
  {
    id: 'mariana',
    name: 'MARIANA TRENCH',
    minDepth: 6500,
    maxDepth: MAX_DEPTH,
    bgTint: 0x06071c,
    ambientAlpha: 0.68,
    sunRaysAlpha: 0.0,
    pressureFactor: 1.48,
    scrollSpeed: 210,
    descentRate: 180,
  },
];

export const OPTICS = {
  MIN_NM: 450,
  MAX_NM: 700,
  BLUE_DEFAULT: 470,
  DRIFT_DEFAULT: 550,
  RED_DEFAULT: 675,
  FLASH_COOLDOWN: 3.4,
  FLASH_ENERGY_COST: 14,
  FLASH_RADIUS: 340,
  SCAN_RANGE: 350,
  SCAN_CONE_HALF_ANGLE: 0.46,
};

export function getZoneForDepth(depth: number): OceanZoneConfig {
  for (let i = OCEAN_ZONES.length - 1; i >= 0; i--) {
    if (depth >= OCEAN_ZONES[i].minDepth) {
      return OCEAN_ZONES[i];
    }
  }
  return OCEAN_ZONES[0];
}

export function classifyWavelength(nm: number): WavelengthMode {
  if (nm <= 505) return 'blue';
  if (nm >= 615) return 'red';
  return 'drift';
}

export function wavelengthToColorHex(nm: number): string {
  const mode = classifyWavelength(nm);
  if (mode === 'blue') return '#38b6ff';
  if (mode === 'red') return '#ff3855';
  return '#2ee6a6';
}

export function wavelengthToColorInt(nm: number): number {
  const mode = classifyWavelength(nm);
  if (mode === 'blue') return 0x38b6ff;
  if (mode === 'red') return 0xff3855;
  return 0x2ee6a6;
}
