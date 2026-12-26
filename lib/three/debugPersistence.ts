import { SceneConfig } from '@/lib/config/sceneConfig';

export const DEBUG_STORAGE_KEY = 'abyss:debug-config:v1';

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

export function loadSavedDebugConfig(config: SceneConfig): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(DEBUG_STORAGE_KEY);
    if (!raw) return;
    applyConfigOverrides(config, JSON.parse(raw));
  } catch {
    // Corrupt or blocked storage: keep defaults.
  }
}

export function saveDebugConfig(config: SceneConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEBUG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Storage unavailable or full: ignore.
  }
}

export function clearSavedDebugConfig(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DEBUG_STORAGE_KEY);
  } catch {
    // ignore
  }
}
