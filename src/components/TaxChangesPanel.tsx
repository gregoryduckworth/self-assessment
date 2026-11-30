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
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800">
          Tax Changes for {formatTaxYear(rates.taxYear)}
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Key changes that affect your self assessment
        </p>
      </div>
      <div className="divide-y divide-gray-100">
        {rates.changes.map((change, i) => (
          <div key={i} className="px-5 py-3 flex gap-3 items-start">
            <div
              className="mt-0.5 shrink-0"
              role="img"
              aria-label={IMPACT_LABEL[change.impact]}
            >
              {change.impact === "positive" ? (
                <TrendingUp size={16} className="text-green-500" />
              ) : change.impact === "negative" ? (
                <TrendingDown size={16} className="text-red-500" />
              ) : (
                <Minus size={16} className="text-gray-400" />
              )}
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500">
                {change.date}
              </span>
              <p className="text-sm text-gray-700 mt-0.5">
                {change.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
