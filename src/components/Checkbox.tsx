import { useId } from "react";

interface Props {
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Extra detail shown under the label. */
  hint?: React.ReactNode;
}

/** A checkbox with its label and an optional hint underneath. */
export function Checkbox({ label, checked, onChange, hint }: Props) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={hint ? hintId : undefined}
        className="mt-0.5 size-5 shrink-0 cursor-pointer"
      />
      <div>
        <label htmlFor={id} className="text-base font-semibold cursor-pointer">
          {label}
        </label>
        {hint && (
          <p id={hintId} className="text-sm text-muted mt-0.5">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
