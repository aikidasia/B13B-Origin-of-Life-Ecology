import { deleteState, loadState, saveState } from '@pillowfort/web-kit/platform';
import { SaveData } from '../types';

const SAVE_KEY = 'seismic_core_probe_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bankedData: 0,
  maxDepthKm: 0,
  upgrades: {
    cooling: 0,
    pulse: 0,
    hull: 0,
    engine: 0,
  },
  scannedIds: [],
  discoveredAnomalyIds: [],
  shadowZoneDiscovered: false,
};

export async function loadSurveySave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const u = raw.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : DEFAULT_SAVE.upgrades;
  return {
    schemaVersion: 1,
    bankedData: Number.isFinite(raw.bankedData) ? Math.max(0, raw.bankedData!) : 0,
    maxDepthKm: Number.isFinite(raw.maxDepthKm) ? Math.max(0, raw.maxDepthKm!) : 0,
    upgrades: {
      cooling: Number.isFinite(u.cooling) ? Math.max(0, Math.min(4, u.cooling)) : 0,
      pulse: Number.isFinite(u.pulse) ? Math.max(0, Math.min(4, u.pulse)) : 0,
      hull: Number.isFinite(u.hull) ? Math.max(0, Math.min(4, u.hull)) : 0,
      engine: Number.isFinite(u.engine) ? Math.max(0, Math.min(4, u.engine)) : 0,
    },
    scannedIds: Array.isArray(raw.scannedIds) ? raw.scannedIds.filter((s) => typeof s === 'string') : [],
    discoveredAnomalyIds: Array.isArray(raw.discoveredAnomalyIds)
      ? raw.discoveredAnomalyIds.filter((s) => typeof s === 'string')
      : [],
    shadowZoneDiscovered: Boolean(raw.shadowZoneDiscovered),
  };
}

export async function persistSurveySave(data: SaveData): Promise<void> {
  try {
    await saveState(SAVE_KEY, data);
  } catch {
    // Ignore storage quota / sandbox fallback errors
  }
}

export async function clearSurveySave(): Promise<void> {
  try {
    await deleteState(SAVE_KEY);
  } catch {
    // Ignore
  }
}
