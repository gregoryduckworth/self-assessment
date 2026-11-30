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
    <div className="flex items-center gap-2 text-sm">
      <p role="status">
        {status === "saved" && (
          <span
            className="inline-flex items-center gap-1 text-muted"
            title="Your details are saved automatically in this browser"
          >
            <Check size={14} aria-hidden="true" />
            Saved<span className="hidden sm:inline"> in this browser</span>
          </span>
        )}
        {status === "unavailable" && (
          <span
            className="text-muted"
            title="This browser blocks local storage, so your details aren't saved"
          >
            Not saved<span className="hidden sm:inline"> – storage is blocked</span>
          </span>
        )}
        {error && (
          <span className="text-caution">{error}</span>
        )}
      </p>
      {canClear && (
        <button
          type="button"
          onClick={onClear}
          title="Clear saved data and start again"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-muted transition-colors hover:bg-well hover:text-ink"
        >
          <Trash2 size={14} aria-hidden="true" />
          Start again
        </button>
      )}
    </div>
  );
}
