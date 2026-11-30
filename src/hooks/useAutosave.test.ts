// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useAutosave } from "./useAutosave";
import {
  DEFAULT_STATE,
  STORAGE_KEY,
  loadState,
  saveState,
  type SavedState,
} from "../utils/savedState";
import { memoryStorage } from "../test/storage";

/** The default form with a salary filled in. */
function withSalary(grossSalary: number): SavedState {
  const state = structuredClone(DEFAULT_STATE);
  state.inputs.employment.grossSalary = grossSalary;
  return state;
}

/** Renders the hook against `storage`, starting from whatever it holds. */
function renderAutosave(storage: Storage | null) {
  const initialSaved = storage ? loadState(storage) : null;
  const onReplace = vi.fn<(state: SavedState) => void>();
  const hook = renderHook(
    ({ state }: { state: SavedState }) =>
      useAutosave({ state, initialSaved, onReplace, storage }),
    { initialProps: { state: initialSaved ?? DEFAULT_STATE } },
  );
  return { ...hook, onReplace };
}

/** Fires the event the browser sends when another tab changes storage. */
function otherTabChanged(key: string | null = STORAGE_KEY) {
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key }));
  });
}

// Vitest globals are off, so Testing Library can't unmount hooks on its own.
afterEach(cleanup);

describe("useAutosave", () => {
  it("writes nothing while the form is untouched", () => {
    const storage = memoryStorage();

    const { result } = renderAutosave(storage);

    expect(storage.getItem(STORAGE_KEY)).toBeNull();
    expect(result.current.status).toBe("idle");
  });

  it("saves the form as soon as it changes", () => {
    const storage = memoryStorage();
    const { rerender } = renderAutosave(storage);

    rerender({ state: withSalary(40000) });

    expect(loadState(storage)).toEqual(withSalary(40000));
  });

  it("reports the form as saved after a change", () => {
    const { result, rerender } = renderAutosave(memoryStorage());

    rerender({ state: withSalary(40000) });

    expect(result.current.status).toBe("saved");
  });

  it("reports a failed write", () => {
    const storage = memoryStorage();
    vi.spyOn(storage, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    const { result, rerender } = renderAutosave(storage);

    rerender({ state: withSalary(40000) });

    expect(result.current.status).toBe("failed");
  });

  it("keeps the Clear option when a write fails but an older copy is saved", () => {
    const storage = memoryStorage();
    saveState(storage, withSalary(40000));
    const { result, rerender } = renderAutosave(storage);
    vi.spyOn(storage, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    rerender({ state: withSalary(50000) });

    expect(result.current.hasSavedCopy).toBe(true);
  });

  it("shows the form as saved again after undoing a change that failed to save", () => {
    const storage = memoryStorage();
    saveState(storage, withSalary(40000));
    const { result, rerender } = renderAutosave(storage);
    vi.spyOn(storage, "setItem").mockImplementationOnce(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    rerender({ state: withSalary(50000) });

    rerender({ state: withSalary(40000) });

    expect(result.current.status).toBe("saved");
  });

  it("clears the error after undoing a failed first save back to a blank form", () => {
    const storage = memoryStorage();
    vi.spyOn(storage, "setItem").mockImplementationOnce(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    const { result, rerender } = renderAutosave(storage);
    rerender({ state: withSalary(40000) });

    rerender({ state: DEFAULT_STATE });

    expect(result.current.status).toBe("idle");
  });

  it("retries a failed write on the next change", () => {
    const storage = memoryStorage();
    vi.spyOn(storage, "setItem").mockImplementationOnce(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    const { rerender } = renderAutosave(storage);
    rerender({ state: withSalary(40000) });

    rerender({ state: withSalary(41000) });

    expect(loadState(storage)).toEqual(withSalary(41000));
  });

  it("reports storage as unavailable when the browser blocks it", () => {
    const { result, rerender } = renderAutosave(null);

    rerender({ state: withSalary(40000) });

    expect(result.current.status).toBe("unavailable");
  });

  describe("clear", () => {
    it("removes the saved copy", () => {
      const storage = memoryStorage();
      saveState(storage, withSalary(40000));
      const { result } = renderAutosave(storage);

      act(() => {
        result.current.clear();
      });

      expect(storage.getItem(STORAGE_KEY)).toBeNull();
    });

    it("resets the form to the defaults", () => {
      const storage = memoryStorage();
      saveState(storage, withSalary(40000));
      const { result, onReplace } = renderAutosave(storage);

      act(() => {
        result.current.clear();
      });

      expect(onReplace).toHaveBeenCalledWith(DEFAULT_STATE);
    });

    it("doesn't save the reset form again", () => {
      const storage = memoryStorage();
      saveState(storage, withSalary(40000));
      const { result, rerender } = renderAutosave(storage);
      act(() => {
        result.current.clear();
      });

      rerender({ state: DEFAULT_STATE });

      expect(storage.getItem(STORAGE_KEY)).toBeNull();
    });

    it("reports a failure and leaves the form alone when removal fails", () => {
      const storage = memoryStorage();
      saveState(storage, withSalary(40000));
      vi.spyOn(storage, "removeItem").mockImplementation(() => {
        throw new DOMException("Denied", "SecurityError");
      });
      const { result, onReplace } = renderAutosave(storage);

      act(() => {
        result.current.clear();
      });

      expect(result.current.status).toBe("clearFailed");
      expect(onReplace).not.toHaveBeenCalled();
    });
  });

  describe("another tab", () => {
    it("loads the details another tab saved", () => {
      const storage = memoryStorage();
      const { onReplace } = renderAutosave(storage);
      saveState(storage, withSalary(60000));

      otherTabChanged();

      expect(onReplace).toHaveBeenCalledWith(withSalary(60000));
    });

    it("doesn't write the other tab's details back", () => {
      const storage = memoryStorage();
      const { rerender } = renderAutosave(storage);
      saveState(storage, withSalary(60000));
      otherTabChanged();
      const setItem = vi.spyOn(storage, "setItem");

      rerender({ state: withSalary(60000) });

      expect(setItem).not.toHaveBeenCalled();
    });

    it("resets the form when another tab clears the saved copy", () => {
      const storage = memoryStorage();
      saveState(storage, withSalary(40000));
      const { result, onReplace } = renderAutosave(storage);
      storage.removeItem(STORAGE_KEY);

      otherTabChanged();

      expect(onReplace).toHaveBeenCalledWith(DEFAULT_STATE);
      expect(result.current.hasSavedCopy).toBe(false);
    });

    it("ignores changes to other storage keys", () => {
      const { onReplace } = renderAutosave(memoryStorage());

      otherTabChanged("theme");

      expect(onReplace).not.toHaveBeenCalled();
    });
  });
});
