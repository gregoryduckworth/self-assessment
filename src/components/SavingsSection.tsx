import { CurrencyInput } from "./CurrencyInput";
import type { SavingsAndInvestments, TaxRates } from "../types/tax";
import { formatRate as pct } from "../utils/format";

interface Props {
  value: SavingsAndInvestments;
  onChange: (v: SavingsAndInvestments) => void;
  rates: TaxRates;
  personalSavingsAllowance: number;
}

export function SavingsSection({
  value,
  onChange,
  rates,
  personalSavingsAllowance,
}: Props) {
  const { dividendAllowance } = rates;
  const set = <K extends keyof SavingsAndInvestments>(
    k: K,
    v: SavingsAndInvestments[K],
  ) => onChange({ ...value, [k]: v });

  const totalSavings =
    value.bankInterest +
    value.buildingSocietyInterest +
    value.otherSavingsIncome;
  const totalDividends = value.ukDividends + value.foreignDividends;

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
          Interest Income
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="Bank Interest"
            value={value.bankInterest}
            onChange={(v) => set("bankInterest", v)}
            help="Interest from current and savings accounts. Don't include ISA interest, which is tax-free."
          />
          <CurrencyInput
            label="Building Society Interest"
            value={value.buildingSocietyInterest}
            onChange={(v) => set("buildingSocietyInterest", v)}
          />
          <CurrencyInput
            label="Other Savings Income"
            value={value.otherSavingsIncome}
            onChange={(v) => set("otherSavingsIncome", v)}
            help="Peer-to-peer lending interest, NS&I savings bonds, gilts interest, etc."
          />
        </div>
        {totalSavings > 0 && (
          <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-950/40 rounded-sm text-xs text-blue-700 dark:text-blue-300">
            Personal Savings Allowance applicable: £
            {personalSavingsAllowance.toLocaleString()} (varies by marginal
            rate)
          </div>
        )}
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
          Dividend Income
        </h4>
        <div className="p-3 bg-gray-50 dark:bg-gray-950 rounded-lg mb-3 text-xs text-gray-600 dark:text-gray-300 space-y-1">
          <p>
            Dividend Allowance:{" "}
            <strong>£{dividendAllowance.toLocaleString()}</strong>
          </p>
          <p>
            Dividends above the allowance are taxed at{" "}
            {pct(rates.dividendBasicRate)} (basic),{" "}
            {pct(rates.dividendHigherRate)} (higher) and{" "}
            {pct(rates.dividendAdditionalRate)} (additional).
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="UK Dividends"
            value={value.ukDividends}
            onChange={(v) => set("ukDividends", v)}
            help="Dividends from UK shares, funds, investment trusts (exclude ISA dividends)"
          />
          <CurrencyInput
            label="Foreign Dividends"
            value={value.foreignDividends}
            onChange={(v) => set("foreignDividends", v)}
            help="Dividends from overseas companies (gross amount before foreign withholding tax)"
          />
        </div>
        {totalDividends > dividendAllowance && (
          <div className="mt-2 p-2 bg-amber-50 dark:bg-amber-950/40 rounded-sm text-xs text-amber-700 dark:text-amber-300">
            £{(totalDividends - dividendAllowance).toLocaleString()} of
            dividends are above the allowance and will be taxed
          </div>
        )}
      </div>
    </div>
  );
}
