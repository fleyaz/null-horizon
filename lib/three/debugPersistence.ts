import { SceneConfig } from '@/lib/config/sceneConfig';

// Only an explicitly applied configuration affects the live site. Debug edits
// are live-preview only until the user presses "Apply Config".
export const APPLIED_CONFIG_KEY = 'abyss:applied-config:v1';
const LEGACY_DEBUG_KEYS = ['abyss:debug-config:v1', 'abyss:debug-config:v2'];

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

export function loadAppliedConfig(config: SceneConfig): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of LEGACY_DEBUG_KEYS) {
      window.localStorage.removeItem(key);
    }
    const raw = window.localStorage.getItem(APPLIED_CONFIG_KEY);
    if (!raw) return;
    applyConfigOverrides(config, JSON.parse(raw));
  } catch {
    // Corrupt or blocked storage: keep defaults.
  }
}

export function saveAppliedConfig(config: SceneConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(APPLIED_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Storage unavailable or full: ignore.
  }
}

export function clearAppliedConfig(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(APPLIED_CONFIG_KEY);
  } catch {
    // ignore
  }
}
