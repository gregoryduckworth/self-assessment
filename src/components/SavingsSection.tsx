import { CurrencyInput } from "./CurrencyInput";
import type { SavingsAndInvestments } from "../types/tax";

interface Props {
  value: SavingsAndInvestments;
  onChange: (v: SavingsAndInvestments) => void;
  dividendAllowance: number;
  personalSavingsAllowance: number;
}

export function SavingsSection({
  value,
  onChange,
  dividendAllowance,
  personalSavingsAllowance,
}: Props) {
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
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Interest Income
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="Bank Interest"
            value={value.bankInterest}
            onChange={(v) => set("bankInterest", v)}
            help="Interest from current accounts, savings accounts, ISAs are tax-free (don't include here)"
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
          <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-700">
            Personal Savings Allowance applicable: £
            {personalSavingsAllowance.toLocaleString()} (varies by marginal
            rate)
          </div>
        )}
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Dividend Income
        </h4>
        <div className="p-3 bg-gray-50 rounded-lg mb-3 text-xs text-gray-600 space-y-1">
          <p>
            Dividend Allowance:{" "}
            <strong>£{dividendAllowance.toLocaleString()}</strong> (reduced from
            £2,000 in 2022/23)
          </p>
          <p>
            Dividends above the allowance are taxed at: 8.75% (basic), 33.75%
            (higher), 39.35% (additional)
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
          <div className="mt-2 p-2 bg-amber-50 rounded text-xs text-amber-700">
            £{(totalDividends - dividendAllowance).toLocaleString()} of
            dividends are above the allowance and will be taxed
          </div>
        )}
      </div>
    </div>
  );
}
