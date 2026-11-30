import { useId } from "react";

interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  help?: string;
  min?: number;
  max?: number;
}

export function CurrencyInput({
  label,
  value,
  onChange,
  prefix = "£",
  help,
  min = 0,
  max,
}: Props) {
  const id = useId();
  const helpId = `${id}-help`;

  return (
    // h-full + mt-auto keeps inputs aligned across a grid row even when the
    // help text above them wraps to a different number of lines.
    <div className="flex flex-col gap-1 h-full">
      <label htmlFor={id} className="text-sm font-medium text-gray-700 dark:text-gray-200">
        {label}
      </label>
      {help && (
        <p id={helpId} className="text-xs text-gray-500 dark:text-gray-400">
          {help}
        </p>
      )}
      <div className="relative mt-auto rounded-md shadow-xs">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <span className="text-gray-500 dark:text-gray-400 sm:text-sm">{prefix}</span>
        </div>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          value={value || ""}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          aria-describedby={help ? helpId : undefined}
          className="block w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-600 pl-7 pr-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-hidden transition"
          placeholder="0.00"
          step="0.01"
        />
      </div>
    </div>
  );
}
