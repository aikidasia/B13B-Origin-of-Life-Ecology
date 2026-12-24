import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SavedProgress } from './types';

const STORAGE_KEY = 'micron_biosphere_progress';

const DEFAULT_PROGRESS: SavedProgress = {
  schemaVersion: 1,
  bestScore: 0,
  bestTimeSec: 0,
  petriTried: false,
};

export async function loadProgress(): Promise<SavedProgress> {
  const raw = await loadState<Partial<SavedProgress> | null>(STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS };
  }
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Math.floor(raw.bestScore!)) : 0,
    bestTimeSec: Number.isFinite(raw.bestTimeSec) ? Math.max(0, raw.bestTimeSec!) : 0,
    petriTried: Boolean(raw.petriTried),
  };
}

export async function persistProgress(progress: SavedProgress): Promise<void> {
  await saveState(STORAGE_KEY, progress);
}

export function attachAutoSave(getProgress: () => SavedProgress): () => void {
  return registerAutoSave(() => ({ [STORAGE_KEY]: getProgress() }), {
    intervalMs: 12000,
    key: STORAGE_KEY,
  });
}
