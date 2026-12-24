import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveProgress } from './types';

const STORAGE_KEY = 'supercolony_atlas_v1';

const DEFAULT_PROGRESS: SaveProgress = {
  schemaVersion: 1,
  clearedSectors: [],
  bestScores: {},
  selectedSectorId: 'mediterranean',
};

export async function loadProgress(): Promise<SaveProgress> {
  try {
    const raw = await loadState<Partial<SaveProgress> | null>(STORAGE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return structuredClone(DEFAULT_PROGRESS);
    }
    return {
      schemaVersion: 1,
      clearedSectors: Array.isArray(raw.clearedSectors)
        ? raw.clearedSectors.filter((s): s is string => typeof s === 'string')
        : [],
      bestScores:
        raw.bestScores && typeof raw.bestScores === 'object'
          ? { ...raw.bestScores }
          : {},
      selectedSectorId:
        typeof raw.selectedSectorId === 'string'
          ? raw.selectedSectorId
          : DEFAULT_PROGRESS.selectedSectorId,
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export async function persistProgress(progress: SaveProgress): Promise<void> {
  try {
    await saveState(STORAGE_KEY, progress);
  } catch {
    // Ignore storage quota/iframe errors silently
  }
}

export function bindAutoSave(getSnapshot: () => SaveProgress): () => void {
  return registerAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), {
    intervalMs: 15000,
  });
}
