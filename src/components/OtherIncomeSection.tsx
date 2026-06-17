import { CurrencyInput } from "./CurrencyInput";
import type { OtherIncome } from "../types/tax";

interface Props {
  value: OtherIncome;
  onChange: (v: OtherIncome) => void;
}

export function OtherIncomeSection({ value, onChange }: Props) {
  const set = <K extends keyof OtherIncome>(k: K, v: OtherIncome[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <CurrencyInput
        label="State Retirement Pension"
        value={value.stateRetirementPension}
        onChange={(v) => set("stateRetirementPension", v)}
        help="Full new State Pension is £11,502.40 in 2025/26 (£221.20/week)"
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
        help={`Gains above the £3,000 annual exempt amount. CGT rates: 18%/24% (property), 10%/20% (other assets)`}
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
