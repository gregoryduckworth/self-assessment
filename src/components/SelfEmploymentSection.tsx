import { CurrencyInput } from "./CurrencyInput";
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

  const profit = value.usesTradingAllowance
    ? Math.max(0, value.turnover - tradingAllowance)
    : Math.max(
        0,
        value.turnover - value.allowableExpenses - value.capitalAllowances,
      );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CurrencyInput
          label="Turnover / Gross Income"
          value={value.turnover}
          onChange={(v) => set("turnover", v)}
          help="Total receipts from self-employment before any deductions"
        />
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Use Trading Allowance (£{tradingAllowance.toLocaleString()})?
          </label>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Use the £{tradingAllowance.toLocaleString()} trading allowance
            instead of claiming actual expenses (beneficial if expenses are
            under £{tradingAllowance.toLocaleString()})
          </p>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value.usesTradingAllowance}
              onChange={(e) => set("usesTradingAllowance", e.target.checked)}
              className="w-4 h-4 rounded-sm border-gray-300 dark:border-gray-700 text-blue-600 dark:text-blue-400"
            />
            <span className="text-sm text-gray-700 dark:text-gray-200">
              Apply trading allowance
            </span>
          </label>
        </div>
      </div>

      {!value.usesTradingAllowance && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-950 rounded-lg">
          <CurrencyInput
            label="Allowable Business Expenses"
            value={value.allowableExpenses}
            onChange={(v) => set("allowableExpenses", v)}
            help="Office costs, travel, stock, professional fees, advertising, etc."
          />
          <CurrencyInput
            label="Capital Allowances"
            value={value.capitalAllowances}
            onChange={(v) => set("capitalAllowances", v)}
            help="Annual Investment Allowance on equipment/machinery (up to £1m per year)"
          />
        </div>
      )}

      <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-lg text-sm text-blue-800 dark:text-blue-200">
        <span className="font-semibold">Taxable Profit: </span>£
        {profit.toLocaleString("en-GB", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </div>
    </div>
  );
}
