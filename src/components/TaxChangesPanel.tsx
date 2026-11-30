import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import type { TaxRates } from "../types/tax";
import { formatTaxYear } from "../data/taxRates";

const IMPACT_LABEL = {
  positive: "Positive change",
  negative: "Negative change",
  neutral: "Neutral change",
} as const;

interface Props {
  rates: TaxRates;
}

export function TaxChangesPanel({ rates }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-indigo-50 dark:from-indigo-950/50 to-purple-50 dark:to-purple-950/50 border-b border-gray-100 dark:border-gray-800">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">
          Tax Changes for {formatTaxYear(rates.taxYear)}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Key changes that affect your self assessment
        </p>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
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
