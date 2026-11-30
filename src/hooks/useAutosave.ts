import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_STATE,
  STORAGE_KEY,
  browserStorage,
  clearSavedState,
  loadState,
  saveState,
  serialiseState,
  type SavedState,
} from "../utils/savedState";

export type AutosaveStatus =
  /** Nothing saved yet. */
  | "idle"
  /** A saved copy exists. */
  | "saved"
  /** The latest change couldn't be written; retried on the next change. */
  | "failed"
  /** The browser blocks storage, so nothing is ever saved. */
  | "unavailable"
  /** The saved copy couldn't be removed. */
  | "clearFailed";

interface Options {
  /** The current form. */
  state: SavedState;
  /** What was in storage when the page loaded, if anything. */
  initialSaved: SavedState | null;
  /**
   * Replaces the form. Called on Clear, and when another tab changes or
   * clears the saved copy so this tab doesn't later overwrite it.
   * Should be a stable function.
   */
  onReplace: (state: SavedState) => void;
  /** Defaults to the browser's localStorage; null when it's blocked. */
  storage?: Storage | null;
}

interface SaveRecord {
  /** The serialised form held in storage, or null if nothing is saved. */
  stored: string | null;
  /** Set when the last write failed; cleared by the next successful one. */
  writeFailed: boolean;
  clearFailed: boolean;
}

const DEFAULT_SERIALISED = serialiseState(DEFAULT_STATE);

/**
 * Saves the form to local storage whenever it changes. Nothing is written
 * while the form is untouched, so a fresh visit leaves storage empty.
 */
export function useAutosave({
  state,
  initialSaved,
  onReplace,
  storage: givenStorage,
}: Options) {
  const [storage] = useState(() =>
    givenStorage === undefined ? browserStorage() : givenStorage,
  );
  const [record, setRecord] = useState<SaveRecord>(() => ({
    stored: initialSaved ? serialiseState(initialSaved) : null,
    writeFailed: false,
    clearFailed: false,
  }));
  const { stored } = record;
  // Mirrors record.stored so the save effect doesn't re-run when it changes.
  const storedRef = useRef(stored);

  // Storage is an external system, so writing to it belongs in an effect.
  useEffect(() => {
    if (!storage) return;
    const current = serialiseState(state);
    const previous = storedRef.current;
    if (current === previous) return;
    if (previous === null && current === DEFAULT_SERIALISED) return;
    const ok = saveState(storage, state);
    if (ok) storedRef.current = current;
    // On failure the old copy (if any) is still what storage holds.
    setRecord({
      stored: storedRef.current,
      writeFailed: !ok,
      clearFailed: false,
    });
  }, [state, storage]);

  // The browser fires "storage" only in the other tabs of this site, so this
  // tab follows changes made elsewhere instead of overwriting them later.
  useEffect(() => {
    if (!storage) return;
    const onStorage = (event: StorageEvent) => {
      // A null key means another tab cleared all of storage.
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      const loaded = loadState(storage);
      storedRef.current = loaded ? serialiseState(loaded) : null;
      setRecord({
        stored: storedRef.current,
        writeFailed: false,
        clearFailed: false,
      });
      onReplace(loaded ?? DEFAULT_STATE);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storage, onReplace]);

  /** Removes the saved copy and resets the form. Returns false if it failed. */
  const clear = (): boolean => {
    if (!clearSavedState(storage)) {
      setRecord((prev) => ({ ...prev, clearFailed: true }));
      return false;
    }
    storedRef.current = null;
    setRecord({ stored: null, writeFailed: false, clearFailed: false });
    onReplace(DEFAULT_STATE);
    return true;
  };

  const current = serialiseState(state);
  let status: AutosaveStatus;
  if (!storage) status = "unavailable";
  else if (record.clearFailed) status = "clearFailed";
  else if (current === stored) status = "saved";
  // An untouched form with nothing stored needs no save, even after a failure.
  else if (stored === null && current === DEFAULT_SERIALISED) status = "idle";
  else if (record.writeFailed) status = "failed";
  else status = stored === null ? "idle" : "saved";

  return { status, hasSavedCopy: stored !== null, clear };
}
