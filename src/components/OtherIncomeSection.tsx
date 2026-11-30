import { CurrencyInput } from "./CurrencyInput";
import type { OtherIncome, TaxRates } from "../types/tax";
import { formatMoney, formatTaxYear } from "../utils/format";

interface Props {
  value: OtherIncome;
  onChange: (v: OtherIncome) => void;
  rates: TaxRates;
}

export function OtherIncomeSection({ value, onChange, rates }: Props) {
  const weeklyPension = rates.fullNewStatePensionWeekly;
  const set = <K extends keyof OtherIncome>(k: K, v: OtherIncome[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
      <CurrencyInput
        label="State Pension"
        value={value.stateRetirementPension}
        onChange={(v) => set("stateRetirementPension", v)}
        help={`The full new State Pension is ${formatMoney(weeklyPension * 52)} in ${formatTaxYear(rates.taxYear)} (${formatMoney(weeklyPension)} a week).`}
      />
      <CurrencyInput
        label="Other pensions and annuities"
        value={value.otherPensions}
        onChange={(v) => set("otherPensions", v)}
        help="Workplace and private pensions, before tax."
      />
      <CurrencyInput
        label="Overseas rental income"
        value={value.rentalIncomeAbroad}
        onChange={(v) => set("rentalIncomeAbroad", v)}
        help="Profit from property abroad. You may be able to claim relief for foreign tax paid."
      />
      <CurrencyInput
        label="Capital gains"
        value={value.capitalGains}
        onChange={(v) => set("capitalGains", v)}
        help={`For your records only: Capital Gains Tax isn't included in this estimate. Gains above the £${rates.capitalGainsAnnualExempt.toLocaleString()} annual exempt amount are taxed at 18% (basic rate) or 24% (higher rate).`}
      />
      <CurrencyInput
        label="Miscellaneous income"
        value={value.miscellaneousIncome}
        onChange={(v) => set("miscellaneousIncome", v)}
        help="Casual work, royalties, commission, and crypto treated as income."
      />
    </div>
  );
}
