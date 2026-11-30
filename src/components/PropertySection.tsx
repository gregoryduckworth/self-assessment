import { CurrencyInput } from "./CurrencyInput";
import type { PropertyIncome } from "../types/tax";

interface Props {
  value: PropertyIncome;
  onChange: (v: PropertyIncome) => void;
  propertyAllowance: number;
  furnishedHolidayLetsRegime: boolean;
}

export function PropertySection({
  value,
  onChange,
  propertyAllowance,
  furnishedHolidayLetsRegime,
}: Props) {
  const set = <K extends keyof PropertyIncome>(k: K, v: PropertyIncome[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CurrencyInput
          label="Total Rent Received"
          value={value.rentReceived}
          onChange={(v) => set("rentReceived", v)}
          help="Gross rental income from all UK residential and commercial properties"
        />
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Use Property Allowance (£{propertyAllowance.toLocaleString()})?
          </label>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            If your expenses are under £{propertyAllowance.toLocaleString()},
            you can use the flat property allowance instead
          </p>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value.usesPropertyAllowance}
              onChange={(e) => set("usesPropertyAllowance", e.target.checked)}
              className="w-4 h-4 rounded-sm border-gray-300 dark:border-gray-700 text-blue-600 dark:text-blue-400"
            />
            <span className="text-sm text-gray-700 dark:text-gray-200">
              Apply property allowance
            </span>
          </label>
        </div>
      </div>

      {!value.usesPropertyAllowance && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-950 rounded-lg">
          <CurrencyInput
            label="Allowable Property Expenses"
            value={value.allowableExpenses}
            onChange={(v) => set("allowableExpenses", v)}
            help="Letting agent fees, maintenance, insurance, council tax, utilities, accountancy fees"
          />
          <CurrencyInput
            label="Mortgage Interest (Residential BTL)"
            value={value.mortgageInterest}
            onChange={(v) => set("mortgageInterest", v)}
            help="Finance costs — you receive a 20% tax credit (Section 24 restriction applies to residential BTL)"
          />
        </div>
      )}

      {furnishedHolidayLetsRegime && (
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value.isFurnishedHolidayLet}
              onChange={(e) => set("isFurnishedHolidayLet", e.target.checked)}
              className="w-4 h-4 rounded-sm border-gray-300 dark:border-gray-700 text-blue-600 dark:text-blue-400"
            />
            <span className="text-sm text-gray-700 dark:text-gray-200">
              Furnished Holiday Let (FHL)
            </span>
          </label>
          {value.isFurnishedHolidayLet && (
            <p className="ml-6 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-lg text-xs text-amber-800 dark:text-amber-200">
              Under the FHL rules mortgage interest is deducted in full from
              your profits instead of the 20% tax credit. The FHL regime was
              abolished from 6 April 2025.
            </p>
          )}
        </div>
      )}

      <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60 rounded-lg text-xs text-amber-900 dark:text-amber-100">
        <p className="font-semibold mb-1">
          Section 24 — Mortgage Interest Restriction
        </p>
        <p>
          Since April 2020, residential buy-to-let landlords cannot deduct
          mortgage interest from rental income. Instead, you receive a 20% tax
          credit. This is automatically calculated.
        </p>
        {!furnishedHolidayLetsRegime && (
          <p className="mt-1">
            Holiday lets are included here too: the furnished holiday lettings
            regime was abolished from 6 April 2025.
          </p>
        )}
      </div>
    </div>
  );
}
