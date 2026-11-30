import {
  MARRIAGE_ALLOWANCE_CLAIMS,
  type SelfAssessmentInputs,
} from "../types/tax";
import { TAX_RATES_BY_YEAR } from "../data/rates";
import {
  DEFAULT_INPUTS,
  DEFAULT_SECTIONS,
  type EnabledSections,
} from "../data/defaults";

export const STORAGE_KEY = "self-assessment:saved";

export interface SavedState {
  inputs: SelfAssessmentInputs;
  enabled: EnabledSections;
}

/** A fresh form: what the app shows when nothing has been saved. */
export const DEFAULT_STATE: SavedState = {
  inputs: DEFAULT_INPUTS,
  enabled: DEFAULT_SECTIONS,
};

/** localStorage, or null where the browser blocks it (e.g. privacy mode). */
export function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Stable text form of a state, used both for storage and change detection. */
export function serialiseState(state: SavedState): string {
  return JSON.stringify({ version: 1, ...state });
}

/** Returns false if the browser refused to store it (blocked or full). */
export function saveState(storage: Storage | null, state: SavedState): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, serialiseState(state));
    return true;
  } catch {
    return false;
  }
}

/** Returns false if the browser refused to remove the saved copy. */
export function clearSavedState(storage: Storage | null): boolean {
  if (!storage) return true; // Nothing can have been stored.
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads the saved state, keeping only fields that still exist with the right
 * type so an old or hand-edited entry can't break the calculator. Missing or
 * invalid fields take their default value. Returns null if nothing usable is
 * stored.
 */
export function loadState(storage: Storage | null): SavedState | null {
  let raw: string | null;
  try {
    raw = storage?.getItem(STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
  if (!raw) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;

  const inputs = mergeKnown(DEFAULT_INPUTS, parsed.inputs);
  if (!Object.hasOwn(TAX_RATES_BY_YEAR, inputs.taxYear)) {
    inputs.taxYear = DEFAULT_INPUTS.taxYear;
  }
  if (!MARRIAGE_ALLOWANCE_CLAIMS.includes(inputs.deductions.marriageAllowance)) {
    inputs.deductions.marriageAllowance = DEFAULT_INPUTS.deductions.marriageAllowance;
  }
  return { inputs, enabled: mergeKnown(DEFAULT_SECTIONS, parsed.enabled) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Copies `saved` onto a clone of `defaults`, field by field, where types match. */
function mergeKnown<T>(defaults: T, saved: unknown): T {
  if (!isRecord(defaults) || !isRecord(saved)) return structuredClone(defaults);
  const result: Record<string, unknown> = {};
  for (const [key, fallback] of Object.entries(defaults)) {
    const value = saved[key];
    if (isRecord(fallback)) {
      result[key] = mergeKnown(fallback, value);
    } else if (
      typeof value === typeof fallback &&
      (typeof value !== "number" || Number.isFinite(value))
    ) {
      result[key] = value;
    } else {
      result[key] = fallback;
    }
  }
  return result as T;
}
