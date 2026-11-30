import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_STATE,
  browserStorage,
  clearSavedState,
  saveState,
  serialiseState,
  type SavedState,
} from "../utils/savedState";

export type AutosaveStatus = "idle" | "saved" | "failed";

/**
 * Saves the form to local storage whenever it changes. Nothing is written
 * until the form differs from what was loaded (or from the defaults), so an
 * untouched form leaves storage empty. A failed write is retried on the next
 * change.
 */
export function useAutosave(state: SavedState, initialSaved: SavedState | null) {
  const lastSaved = useRef(serialiseState(initialSaved ?? DEFAULT_STATE));
  const [status, setStatus] = useState<AutosaveStatus>(
    initialSaved ? "saved" : "idle",
  );

  useEffect(() => {
    const serialised = serialiseState(state);
    if (serialised === lastSaved.current) return;
    const ok = saveState(browserStorage(), state);
    if (ok) lastSaved.current = serialised;
    setStatus(ok ? "saved" : "failed");
  }, [state]);

  /** Forgets the saved copy. The caller should reset the form to defaults. */
  const clear = () => {
    clearSavedState(browserStorage());
    lastSaved.current = serialiseState(DEFAULT_STATE);
    setStatus("idle");
  };

  return { status, clear };
}
