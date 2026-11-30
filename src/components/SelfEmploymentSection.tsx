import { Checkbox } from "./Checkbox";
import { CurrencyInput } from "./CurrencyInput";
import { SectionTotal } from "./SectionTotal";
import type { SelfEmploymentIncome } from "../types/tax";

interface Props {
  value: SelfEmploymentIncome;
  onChange: (v: SelfEmploymentIncome) => void;
  tradingAllowance: number;
}

export function SelfEmploymentSection({
  value,
  onChange,
  tradingAllowance,
}: Props) {
  const set = <K extends keyof SelfEmploymentIncome>(
    k: K,
    v: SelfEmploymentIncome[K],
  ) => onChange({ ...value, [k]: v });

  const allowance = `£${tradingAllowance.toLocaleString()}`;
  const profit = value.usesTradingAllowance
    ? Math.max(0, value.turnover - tradingAllowance)
    : Math.max(
        0,
        value.turnover - value.allowableExpenses - value.capitalAllowances,
      );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
        <CurrencyInput
          label="Turnover"
          value={value.turnover}
          onChange={(v) => set("turnover", v)}
          help="Everything your business took in, before expenses."
        />
      </div>

      <Checkbox
        label={`Use the ${allowance} trading allowance`}
        checked={value.usesTradingAllowance}
        onChange={(v) => set("usesTradingAllowance", v)}
        hint={`Deducts ${allowance} instead of your actual expenses. Worth it if your expenses were less than ${allowance}.`}
      />

      {!value.usesTradingAllowance && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
          <CurrencyInput
            label="Allowable expenses"
            value={value.allowableExpenses}
            onChange={(v) => set("allowableExpenses", v)}
            help="Such as office costs, travel, stock, professional fees and advertising."
          />
          <CurrencyInput
            label="Capital allowances"
            value={value.capitalAllowances}
            onChange={(v) => set("capitalAllowances", v)}
            help="For equipment and machinery, including the Annual Investment Allowance."
          />
        </div>
      )}

      <SectionTotal label="Taxable profit" value={profit} />
    </div>
  );
}
