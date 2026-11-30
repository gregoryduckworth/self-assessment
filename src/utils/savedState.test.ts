import { describe, expect, it } from "vitest";
import { DEFAULT_INPUTS, DEFAULT_SECTIONS } from "../data/defaults";
import {
  STORAGE_KEY,
  clearSavedState,
  loadState,
  saveState,
  type SavedState,
} from "./savedState";

/** A minimal in-memory stand-in for the browser's localStorage. */
function memoryStorage(initial: Record<string, string> = {}): Storage {
  const items = new Map(Object.entries(initial));
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key);
    },
    setItem: (key, value) => {
      items.set(key, String(value));
    },
  };
}

/** Storage that refuses every write, like a full or blocked localStorage. */
function failingStorage(): Storage {
  return {
    ...memoryStorage(),
    setItem: () => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    },
  };
}

function exampleState(): SavedState {
  const state = structuredClone({
    inputs: DEFAULT_INPUTS,
    enabled: DEFAULT_SECTIONS,
  });
  state.inputs.taxYear = "2026-27";
  state.inputs.taxCode.code = "1100L";
  state.inputs.employment.grossSalary = 45000;
  state.enabled.savings = true;
  return state;
}

describe("saved state", () => {
  it("loads back exactly what was saved", () => {
    const storage = memoryStorage();
    const state = exampleState();

    saveState(storage, state);

    expect(loadState(storage)).toEqual(state);
  });

  it("returns null when nothing has been saved", () => {
    expect(loadState(memoryStorage())).toBeNull();
  });

  it("returns null when storage is unavailable", () => {
    expect(loadState(null)).toBeNull();
  });

  it("returns null when the saved entry isn't valid JSON", () => {
    const storage = memoryStorage({ [STORAGE_KEY]: "{not json" });

    expect(loadState(storage)).toBeNull();
  });

  it("fills fields missing from an older save with their defaults", () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        inputs: { employment: { grossSalary: 30000 } },
      }),
    });

    const loaded = loadState(storage);

    expect(loaded?.inputs.employment).toEqual({
      ...DEFAULT_INPUTS.employment,
      grossSalary: 30000,
    });
  });

  it.each([
    { field: "a string salary", employment: { grossSalary: "lots" } },
    { field: "a null salary", employment: { grossSalary: null } },
  ])("replaces $field with the default", ({ employment }) => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ inputs: { employment } }),
    });

    expect(loadState(storage)?.inputs.employment.grossSalary).toBe(0);
  });

  it.each(["2019-20", "toString", "constructor"])(
    "falls back to the default tax year when the saved one is '%s'",
    (taxYear) => {
      const storage = memoryStorage({
        [STORAGE_KEY]: JSON.stringify({ inputs: { taxYear } }),
      });

      expect(loadState(storage)?.inputs.taxYear).toBe(DEFAULT_INPUTS.taxYear);
    },
  );

  it.each([
    { label: "an unknown choice", deductions: { marriageAllowance: "maybe" } },
    { label: "the old numeric field", deductions: { marriageAllowanceTransferred: 1260 } },
  ])(
    "leaves the Marriage Allowance unclaimed when the save has $label",
    ({ deductions }) => {
      const storage = memoryStorage({
        [STORAGE_KEY]: JSON.stringify({ inputs: { deductions } }),
      });

      expect(loadState(storage)?.inputs.deductions.marriageAllowance).toBe("none");
    },
  );

  it("ignores fields the app no longer has", () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ enabled: { retiredSection: true } }),
    });

    expect(loadState(storage)?.enabled).toEqual(DEFAULT_SECTIONS);
  });

  it("reports failure when the browser refuses to store", () => {
    expect(saveState(failingStorage(), exampleState())).toBe(false);
  });

  it("forgets the saved state when cleared", () => {
    const storage = memoryStorage();
    saveState(storage, exampleState());

    clearSavedState(storage);

    expect(loadState(storage)).toBeNull();
  });
});
