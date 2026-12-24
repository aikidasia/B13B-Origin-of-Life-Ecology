import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { DEFAULT_SAVE, getBudgetMax, getBudgetUsed } from './config';
import { BodyPlanConfig, SaveData } from './types';

const SAVE_KEY = 'cambrian_lab_save_v1';

function clampTier(val: unknown, max = 3): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : 0;
  return Math.max(0, Math.min(max, n));
}

export function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw as Partial<SaveData>;
  const unlockedRaw = (r.unlockedTiers ?? {}) as Partial<BodyPlanConfig>;
  const equippedRaw = (r.equipped ?? {}) as Partial<BodyPlanConfig>;
  const mutRaw = (r.mutations ?? {}) as Partial<SaveData['mutations']>;

  const unlockedTiers: BodyPlanConfig = {
    eyes: Math.max(1, clampTier(unlockedRaw.eyes ?? 1)),
    shell: Math.max(1, clampTier(unlockedRaw.shell ?? 1)),
    limbs: Math.max(1, clampTier(unlockedRaw.limbs ?? 1)),
    fins: Math.max(1, clampTier(unlockedRaw.fins ?? 1)),
  };

  const equipped: BodyPlanConfig = {
    eyes: Math.min(unlockedTiers.eyes, clampTier(equippedRaw.eyes ?? 1)),
    shell: Math.min(unlockedTiers.shell, clampTier(equippedRaw.shell ?? 1)),
    limbs: Math.min(unlockedTiers.limbs, clampTier(equippedRaw.limbs ?? 1)),
    fins: Math.min(unlockedTiers.fins, clampTier(equippedRaw.fins ?? 1)),
  };

  const hydrated: SaveData = {
    schemaVersion: 1,
    dnaBank: Number.isFinite(r.dnaBank) ? Math.max(0, Math.floor(r.dnaBank!)) : DEFAULT_SAVE.dnaBank,
    unlockedTiers,
    equipped,
    mutations: {
      metabolicExpansion: clampTier(mutRaw.metabolicExpansion ?? 0, 3),
      inkPotency: clampTier(mutRaw.inkPotency ?? 0, 3),
    },
    highScore: Number.isFinite(r.highScore) ? Math.max(0, Math.floor(r.highScore!)) : 0,
    bestTimeSec: Number.isFinite(r.bestTimeSec) ? Math.max(0, r.bestTimeSec!) : 0,
    bestEpochIndex: clampTier(r.bestEpochIndex ?? 0, 3),
  };

  // Ensure equipped fits within budget
  const budgetMax = getBudgetMax(hydrated);
  if (getBudgetUsed(hydrated.equipped) > budgetMax) {
    hydrated.equipped = { eyes: 1, shell: 1, limbs: 1, fins: 1 };
  }

  return hydrated;
}

export async function loadProgression(): Promise<SaveData> {
  const raw = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
  return hydrateSave(raw);
}

export async function persistProgression(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getSave: () => SaveData): () => void {
  return registerAutoSave(() => getSave(), { intervalMs: 12000, key: SAVE_KEY });
}
