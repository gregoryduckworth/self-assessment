import { CurrencyInput } from "./CurrencyInput";
import type { OtherIncome, TaxRates } from "../types/tax";
import { formatTaxYear } from "../data/taxRates";

interface Props {
  value: OtherIncome;
  onChange: (v: OtherIncome) => void;
  rates: TaxRates;
}

const gbp = (n: number) =>
  n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function OtherIncomeSection({ value, onChange, rates }: Props) {
  const weeklyPension = rates.fullNewStatePensionWeekly;
  const set = <K extends keyof OtherIncome>(k: K, v: OtherIncome[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <CurrencyInput
        label="State Retirement Pension"
        value={value.stateRetirementPension}
        onChange={(v) => set("stateRetirementPension", v)}
        help={`Full new State Pension is £${gbp(weeklyPension * 52)} in ${formatTaxYear(rates.taxYear)} (£${gbp(weeklyPension)}/week)`}
      />
      <CurrencyInput
        label="Other Pensions / Annuities"
        value={value.otherPensions}
        onChange={(v) => set("otherPensions", v)}
        help="Occupational pensions, private annuities (gross before tax)"
      />
      <CurrencyInput
        label="Overseas Rental Income"
        value={value.rentalIncomeAbroad}
        onChange={(v) => set("rentalIncomeAbroad", v)}
        help="Net rental income from foreign property (you may have a foreign tax credit)"
      />
      <CurrencyInput
        label="Capital Gains (Taxable)"
        value={value.capitalGains}
        onChange={(v) => set("capitalGains", v)}
        help={`For your records only: Capital Gains Tax isn't included in this estimate. Gains above the £${rates.capitalGainsAnnualExempt.toLocaleString()} annual exempt amount are taxed at 18% (basic rate) or 24% (higher rate).`}
      />
      <CurrencyInput
        label="Miscellaneous Income"
        value={value.miscellaneousIncome}
        onChange={(v) => set("miscellaneousIncome", v)}
        help="Casual income, crypto gains treated as income, royalties, commission, etc."
      />
    </div>
  );
}
