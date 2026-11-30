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
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-bold">Interest</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
          <CurrencyInput
            label="Bank interest"
            value={value.bankInterest}
            onChange={(v) => set("bankInterest", v)}
            help="From current and savings accounts. Leave out ISA interest, which is tax-free."
          />
          <CurrencyInput
            label="Building society interest"
            value={value.buildingSocietyInterest}
            onChange={(v) => set("buildingSocietyInterest", v)}
          />
          <CurrencyInput
            label="Other savings income"
            value={value.otherSavingsIncome}
            onChange={(v) => set("otherSavingsIncome", v)}
            help="Peer-to-peer lending, NS&I bonds, gilts and similar."
          />
        </div>
        {totalSavings > 0 && (
          <p className="mt-3 text-sm text-muted">
            At your tax rate, the first{" "}
            <span className="figures font-semibold text-ink">
              £{personalSavingsAllowance.toLocaleString()}
            </span>{" "}
            of interest is tax-free (your Personal Savings Allowance).
          </p>
        )}
      </div>

      <div className="border-t border-rule pt-5">
        <h3 className="mb-1 font-bold">Dividends</h3>
        <p className="mb-4 text-sm text-muted">
          The first £{dividendAllowance.toLocaleString()} is tax-free. Above
          that, dividends are taxed at {pct(rates.dividendBasicRate)},{" "}
          {pct(rates.dividendHigherRate)} or {pct(rates.dividendAdditionalRate)}{" "}
          depending on your tax band.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
          <CurrencyInput
            label="UK dividends"
            value={value.ukDividends}
            onChange={(v) => set("ukDividends", v)}
            help="From UK shares, funds and investment trusts. Leave out ISA dividends."
          />
          <CurrencyInput
            label="Foreign dividends"
            value={value.foreignDividends}
            onChange={(v) => set("foreignDividends", v)}
            help="Before any foreign tax was taken off."
          />
        </div>
        {totalDividends > dividendAllowance && (
          <p className="mt-3 text-sm text-muted">
            <span className="figures font-semibold text-ink">
              £{(totalDividends - dividendAllowance).toLocaleString()}
            </span>{" "}
            of your dividends is above the allowance and will be taxed.
          </p>
        )}
      </div>
    </div>
  );
}
