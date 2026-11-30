import { useId, useState } from "react";
import { formatAmount, parseAmount } from "../utils/format";

interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
  help?: string;
  min?: number;
}

/**
 * A money field. While you type it shows exactly what you typed; once you
 * leave it the amount is shown with thousands separators (55,000).
 */
export function CurrencyInput({ label, value, onChange, help, min = 0 }: Props) {
  const id = useId();
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  // The text being edited, or null when the field isn't being edited.
  const [draft, setDraft] = useState<string | null>(null);

  // Text that isn't a number, or a number below the minimum, is flagged rather
  // than quietly replaced, and the last valid amount is kept.
  const parsedDraft = draft === null ? null : parseAmount(draft);
  const invalid = draft !== null && (parsedDraft === null || parsedDraft < min);
  const shown = draft ?? (value ? formatAmount(value) : "");
  const describedBy =
    [help && helpId, invalid && errorId].filter(Boolean).join(" ") || undefined;

  return (
    // h-full + mt-auto keeps inputs aligned across a grid row even when the
    // help text above them wraps to a different number of lines.
    <div className="flex flex-col gap-1 h-full">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {help && (
        <p id={helpId} className="text-sm text-muted">
          {help}
        </p>
      )}
      <div className="relative mt-auto pt-1">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-muted"
        >
          £
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={shown}
          onFocus={() => setDraft(value ? String(value) : "")}
          onBlur={() => setDraft(null)}
          onChange={(e) => {
            setDraft(e.target.value);
            const parsed = parseAmount(e.target.value);
            if (parsed !== null && parsed >= min) onChange(parsed);
          }}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={`figures block w-full rounded-md border bg-sheet pl-7 pr-3 py-2 text-base text-ink transition-colors focus:outline-none focus-visible:outline-none focus:ring-2 ${
            invalid
              ? "border-caution focus:border-caution focus:ring-caution/25"
              : "border-rule focus:border-accent focus:ring-accent/25"
          }`}
        />
      </div>
      {invalid && (
        <p id={errorId} className="text-sm text-caution">
          Enter an amount in pounds, like 1,250.50
        </p>
      )}
    </div>
  );
}
