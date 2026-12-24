import type { ShockType } from '../types';

export const PETRI_RADIUS = 370;

export const INITIAL_WATER = 45;
export const INITIAL_MOSS = 35;
export const INITIAL_POPULATION = 3;
export const INITIAL_MOSS_PATCHES = 3;
export const MAX_MOSS_PATCHES = 8;
export const BASE_MAX_POP = 6;
export const POP_PER_EXTRA_MOSS = 2;
export const MAX_DSUP_LEVEL = 5;

export const REHYDRATE_WATER_COST = 1.5;

export const SHOCK_INFO: Record<
  ShockType,
  {
    name: string;
    shortName: string;
    warningTip: string;
    activeTip: string;
    colorHex: string;
    tint: number;
  }
> = {
  desiccation: {
    name: 'DESICCATION WAVE',
    shortName: 'Desiccation',
    warningTip: 'Dry heat incoming! Toggle TUN to preserve water',
    activeTip: 'Droplets evaporating — keep water bears in Tun!',
    colorHex: '#d9822b',
    tint: 0xffb347,
  },
  freeze: {
    name: 'DEEP FREEZE',
    shortName: 'Deep Freeze',
    warningTip: 'Cryo frost creeping in! Retract into glass Tuns',
    activeTip: 'Sub-zero ice crystals — active bears freeze!',
    colorHex: '#2196b8',
    tint: 0x70e1ff,
  },
  uv: {
    name: 'SOLAR UV BLAST',
    shortName: 'Solar UV',
    warningTip: 'Blinding UV flare! Engage DSUP glass shields',
    activeTip: 'Radiation surge — DSUP Tuns block all UV!',
    colorHex: '#a832b5',
    tint: 0xe066ff,
  },
};

export function getHatchCost(currentPop: number): { water: number; moss: number } {
  const extra = Math.max(0, currentPop - INITIAL_POPULATION);
  return {
    water: 16 + extra * 4,
    moss: 20 + extra * 5,
  };
}

export function getMossExpandCost(mossCount: number): { water: number; moss: number } {
  const extra = Math.max(0, mossCount - INITIAL_MOSS_PATCHES);
  return {
    water: 15 + extra * 6,
    moss: 24 + extra * 8,
  };
}

export function getDsupUpgradeCost(dsupLevel: number): { water: number; moss: number } {
  const extra = Math.max(0, dsupLevel - 1);
  return {
    water: 20 + extra * 10,
    moss: 20 + extra * 10,
  };
}

export function getTunTransitionSeconds(dsupLevel: number): number {
  return Math.max(0.32, 1.15 - (dsupLevel - 1) * 0.2);
}

export function getShockResilienceMultiplier(dsupLevel: number): number {
  // Higher DSUP level reduces damage taken while active or mid-transition
  return Math.max(0.45, 1.0 - (dsupLevel - 1) * 0.13);
}

export function getPhaseDurations(cycle: number): {
  calm: number;
  warning: number;
  shock: number;
  recovery: number;
} {
  return {
    calm: Math.max(9.5, 14.0 - (cycle - 1) * 0.45),
    warning: Math.max(4.0, 5.5 - (cycle - 1) * 0.12),
    shock: Math.min(11.5, 7.2 + (cycle - 1) * 0.45),
    recovery: 5.5,
  };
}
