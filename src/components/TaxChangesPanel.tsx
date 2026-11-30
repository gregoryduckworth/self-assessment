import { useRef, useState, type KeyboardEvent } from "react";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import type { TaxYear } from "../types/tax";
import { TAX_RATES_BY_YEAR, TAX_YEARS } from "../data/rates";
import { formatTaxYear } from "../utils/format";

const IMPACT_LABEL = {
  positive: "Positive change",
  negative: "Negative change",
  neutral: "Neutral change",
} as const;

interface Props {
  /** The year to show first: the calculator's selected tax year. */
  initialYear: TaxYear;
}

export function TaxChangesPanel({ initialYear }: Props) {
  const [year, setYear] = useState<TaxYear>(initialYear);
  const tabRefs = useRef<Partial<Record<TaxYear, HTMLButtonElement | null>>>({});
  const rates = TAX_RATES_BY_YEAR[year];

  // Arrow keys, Home and End move between years (ARIA tabs pattern).
  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const index = TAX_YEARS.indexOf(year);
    const last = TAX_YEARS.length - 1;
    const next =
      e.key === "ArrowRight"
        ? (index + 1) % TAX_YEARS.length
        : e.key === "ArrowLeft"
          ? (index - 1 + TAX_YEARS.length) % TAX_YEARS.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    const nextYear = TAX_YEARS[next];
    setYear(nextYear);
    tabRefs.current[nextYear]?.focus();
  };

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-indigo-50 dark:from-indigo-950/50 to-purple-50 dark:to-purple-950/50 border-b border-gray-100 dark:border-gray-800 flex flex-wrap items-center gap-3">
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100">
            Tax Changes for {formatTaxYear(year)}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Key changes that affect your self assessment
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Tax year"
          className="ml-auto inline-flex rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-0.5"
        >
          {TAX_YEARS.map((y) => {
            const selected = y === year;
            return (
              <button
                key={y}
                ref={(el) => {
                  tabRefs.current[y] = el;
                }}
                type="button"
                role="tab"
                id={`tax-changes-tab-${y}`}
                aria-selected={selected}
                aria-controls="tax-changes-list"
                tabIndex={selected ? 0 : -1}
                onClick={() => setYear(y)}
                onKeyDown={onTabKeyDown}
                className={`rounded px-3 py-1 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  selected
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-50"
                }`}
              >
                {formatTaxYear(y)}
              </button>
            );
          })}
        </div>
      </div>
      <div
        id="tax-changes-list"
        role="tabpanel"
        aria-labelledby={`tax-changes-tab-${year}`}
        className="divide-y divide-gray-100 dark:divide-gray-800"
      >
        {rates.changes.map((change, i) => (
          <div key={i} className="px-5 py-3 flex gap-3 items-start">
            <div
              className="mt-0.5 shrink-0"
              role="img"
              aria-label={IMPACT_LABEL[change.impact]}
            >
              {change.impact === "positive" ? (
                <TrendingUp size={16} className="text-green-500 dark:text-green-400" />
              ) : change.impact === "negative" ? (
                <TrendingDown size={16} className="text-red-500 dark:text-red-400" />
              ) : (
                <Minus size={16} className="text-gray-400 dark:text-gray-500" />
              )}
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                {change.date}
              </span>
              <p className="text-sm text-gray-700 dark:text-gray-200 mt-0.5">
                {change.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
