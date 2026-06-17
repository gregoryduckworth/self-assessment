import { CurrencyInput } from "./CurrencyInput";
import type { PropertyIncome } from "../types/tax";

interface Props {
  value: PropertyIncome;
  onChange: (v: PropertyIncome) => void;
  propertyAllowance: number;
}

export function PropertySection({ value, onChange, propertyAllowance }: Props) {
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
          <label className="text-sm font-medium text-gray-700">
            Use Property Allowance (£{propertyAllowance.toLocaleString()})?
          </label>
          <p className="text-xs text-gray-500">
            If your expenses are under £{propertyAllowance.toLocaleString()},
            you can use the flat property allowance instead
          </p>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value.usesPropertyAllowance}
              onChange={(e) => set("usesPropertyAllowance", e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-blue-600"
            />
            <span className="text-sm text-gray-700">
              Apply property allowance
            </span>
          </label>
        </div>
      </div>

      {!value.usesPropertyAllowance && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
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

      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={value.isFurnishedHolidayLet}
            onChange={(e) => set("isFurnishedHolidayLet", e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-blue-600"
          />
          <span className="text-sm text-gray-700">
            Furnished Holiday Let (FHL)
          </span>
        </label>
        {value.isFurnishedHolidayLet && (
          <div className="ml-6 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 space-y-1">
            <p className="font-semibold">
              FHL Rules (from April 2025 — FHL regime abolished)
            </p>
            <p>
              From 6 April 2025, FHLs are treated the same as standard UK
              property income. Finance costs are subject to the same Section 24
              restriction as other residential lets.
            </p>
            <p>
              Capital gains tax reliefs (Business Asset Disposal Relief,
              rollover, holdover) are no longer available.
            </p>
          </div>
        )}
      </div>

      <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-xs text-amber-900">
        <p className="font-semibold mb-1">
          Section 24 — Mortgage Interest Restriction
        </p>
        <p>
          Since April 2020, residential buy-to-let landlords cannot deduct
          mortgage interest from rental income. Instead, you receive a 20% tax
          credit. This is automatically calculated.
        </p>
      </div>
    </div>
  );
}
