import { useState } from "react";
import { Check, Save, Trash2 } from "lucide-react";
import {
  browserStorage,
  clearSavedState,
  saveState,
  serialiseState,
  type SavedState,
} from "../utils/savedState";

interface Props {
  /** The current form, saved when the button is pressed. */
  state: SavedState;
  /** What was in storage when the page loaded, if anything. */
  initialSaved: SavedState | null;
}

/**
 * Saves the form to this browser's local storage. The button reads "Saved"
 * while the form matches what is stored, and "Save" once anything changes.
 */
export function SaveControls({ state, initialSaved }: Props) {
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    initialSaved ? serialiseState(initialSaved) : null,
  );
  const [failed, setFailed] = useState(false);

  const current = serialiseState(state);
  const isSaved = savedSnapshot === current;

  const save = () => {
    const ok = saveState(browserStorage(), state);
    setFailed(!ok);
    if (ok) setSavedSnapshot(current);
  };

  const clear = () => {
    clearSavedState(browserStorage());
    setSavedSnapshot(null);
    setFailed(false);
  };

  return (
    <div className="flex items-center gap-2">
      <p role="status" className="text-xs text-red-600 dark:text-red-400">
        {failed && "Couldn't save – browser storage is blocked or full"}
      </p>
      <button
        type="button"
        onClick={save}
        title="Save your details in this browser"
        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500 ${
          isSaved
            ? "border-gray-300 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            : "border-blue-600 bg-blue-600 text-white hover:bg-blue-700"
        }`}
      >
        {isSaved ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Save size={16} aria-hidden="true" />
        )}
        {isSaved ? "Saved" : "Save"}
      </button>
      {savedSnapshot !== null && (
        <button
          type="button"
          onClick={clear}
          title="Clear saved data"
          aria-label="Clear saved data"
          className="rounded-md border border-gray-300 bg-white p-1.5 text-gray-500 transition hover:text-red-600 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:text-red-400"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
