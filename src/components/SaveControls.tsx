import { Check, Trash2 } from "lucide-react";
import type { AutosaveStatus } from "../hooks/useAutosave";

interface Props {
  status: AutosaveStatus;
  /** Whether a saved copy exists that can be cleared. */
  canClear: boolean;
  /** Clears the saved copy and resets the form. */
  onClear: () => void;
}

const ERRORS: Partial<Record<AutosaveStatus, string>> = {
  failed: "Couldn't save your latest changes",
  clearFailed: "Couldn't clear saved data",
};

/** Shows whether the form is saved in this browser, with a way to clear it. */
export function SaveControls({ status, canClear, onClear }: Props) {
  const error = ERRORS[status];

  return (
    <div className="flex items-center gap-2">
      <p role="status" className="text-xs">
        {status === "saved" && (
          <span
            className="inline-flex items-center gap-1 text-gray-500 dark:text-gray-400"
            title="Your details are saved automatically in this browser"
          >
            <Check size={14} aria-hidden="true" />
            Saved<span className="hidden sm:inline"> in this browser</span>
          </span>
        )}
        {status === "unavailable" && (
          <span
            className="text-gray-500 dark:text-gray-400"
            title="This browser blocks local storage, so your details aren't saved"
          >
            Not saved<span className="hidden sm:inline"> – storage is blocked</span>
          </span>
        )}
        {error && (
          <span className="text-red-600 dark:text-red-400">{error}</span>
        )}
      </p>
      {canClear && (
        <button
          type="button"
          onClick={onClear}
          title="Clear saved data and start again"
          aria-label="Clear saved data and start again"
          className="rounded-md border border-gray-300 bg-white p-1.5 text-gray-500 transition hover:text-red-600 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:text-red-400"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
