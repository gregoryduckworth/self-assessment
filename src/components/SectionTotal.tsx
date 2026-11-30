import { formatMoney } from "../utils/format";

/** The running result of a form section, such as taxable profit. */
export function SectionTotal({ label, value }: { label: string; value: number }) {
  return (
    <p
      aria-live="polite"
      className="flex items-baseline justify-between gap-4 border-t border-rule pt-3 font-semibold"
    >
      <span>{label}</span>
      <span className="figures text-lg">{formatMoney(value)}</span>
    </p>
  );
}
