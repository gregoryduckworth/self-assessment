import { Check, Trash2 } from "lucide-react";
import type { AutosaveStatus } from "../hooks/useAutosave";

interface Props {
  status: AutosaveStatus;
  /** Clears the saved copy and resets the form. */
  onClear: () => void;
}

/** Shows whether the form is saved in this browser, with a way to clear it. */
export function SaveControls({ status, onClear }: Props) {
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
        {status === "failed" && (
          <span className="text-red-600 dark:text-red-400">
            Couldn't save – browser storage is blocked or full
          </span>
        )}
      </p>
      {status === "saved" && (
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
