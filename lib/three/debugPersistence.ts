import { SceneConfig } from '@/lib/config/sceneConfig';

// Source defaults in lib/config/sceneConfig.ts are the single source of truth.
// Older builds kept browser-local overrides under these keys; purge them so
// stale applied snapshots can never shadow updated source defaults.
const LEGACY_STORAGE_KEYS = [
  'abyss:applied-config:v1',
  'abyss:debug-config:v1',
  'abyss:debug-config:v2',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Copies known values from `source` into `target` in place, preserving object
 * identity so live module references and lil-gui bindings stay valid.
 * Unknown keys, mismatched types and non-finite numbers are ignored.
 */
export function applyConfigOverrides(target: unknown, source: unknown): void {
  if (!isRecord(target) || !isRecord(source)) return;
  for (const [key, value] of Object.entries(source)) {
    if (!(key in target)) continue;
    const current = target[key];
    if (Array.isArray(current)) {
      if (
        Array.isArray(value) &&
        value.length === current.length &&
        value.every(isFiniteNumber) &&
        current.every(isFiniteNumber)
      ) {
        for (let i = 0; i < current.length; i++) {
          current[i] = value[i];
        }
      }
      continue;
    }
    if (isRecord(current) && isRecord(value)) {
      applyConfigOverrides(current, value);
      continue;
    }
    if (typeof value === typeof current) {
      if (typeof value === 'number') {
        if (Number.isFinite(value)) target[key] = value;
      } else {
        target[key] = value;
      }
    }
  }
}

export function purgeLegacyConfigStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Storage blocked: nothing to purge.
  }
}
