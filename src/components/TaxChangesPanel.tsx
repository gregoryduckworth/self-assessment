import type { TaxChange, TaxYear } from "../types/tax";
import { TAX_RATES_BY_YEAR } from "../data/rates";
import { formatTaxYear } from "../utils/format";

const IMPACT = {
  positive: { label: "In your favour", className: "bg-tint text-accent" },
  negative: { label: "Costs more", className: "bg-caution-soft text-caution" },
  neutral: { label: "Neutral", className: "bg-well text-muted" },
} as const;

interface Props {
  /** The tax year chosen at the top of the page. */
  year: TaxYear;
}

/** Groups changes by when they take effect, keeping the data's order. */
function byDate(changes: TaxChange[]): [string, TaxChange[]][] {
  const groups = new Map<string, TaxChange[]>();
  for (const change of changes) {
    groups.set(change.date, [...(groups.get(change.date) ?? []), change]);
  }
  return [...groups];
}

export function TaxChangesPanel({ year }: Props) {
  const { changes } = TAX_RATES_BY_YEAR[year];

  return (
    <section
      aria-labelledby="changes-heading"
      className="max-w-3xl rounded-lg border border-rule bg-sheet p-5 sm:p-6"
    >
      <h2 id="changes-heading" className="text-xl font-bold">
        What changed for {formatTaxYear(year)}
      </h2>
      <p className="mt-1 text-muted">
        Changes that affect Self Assessment. Choose another year at the top of
        the page to compare.
      </p>

      {byDate(changes).map(([date, items]) => (
        <div key={date} className="mt-6">
          <h3 className="font-bold">{date}</h3>
          <ul className="mt-2 divide-y divide-rule border-y border-rule">
            {items.map((change) => (
              <li
                key={change.description}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span
                  className={`w-fit shrink-0 rounded px-2 py-0.5 text-sm font-semibold sm:w-32 sm:text-center ${IMPACT[change.impact].className}`}
                >
                  {IMPACT[change.impact].label}
                </span>
                <span>{change.description}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
