import { Checkbox } from "./Checkbox";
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

  const allowance = `£${propertyAllowance.toLocaleString()}`;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
        <CurrencyInput
          label="Rent received"
          value={value.rentReceived}
          onChange={(v) => set("rentReceived", v)}
          help="Total rent from all your UK properties, before expenses."
        />
      </div>

      <Checkbox
        label={`Use the ${allowance} property allowance`}
        checked={value.usesPropertyAllowance}
        onChange={(v) => set("usesPropertyAllowance", v)}
        hint={`Deducts ${allowance} instead of your actual expenses. Worth it if your expenses were less than ${allowance}.`}
      />

      {!value.usesPropertyAllowance && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
          <CurrencyInput
            label="Allowable expenses"
            value={value.allowableExpenses}
            onChange={(v) => set("allowableExpenses", v)}
            help="Letting agent fees, repairs, insurance, and council tax or bills you paid."
          />
          <CurrencyInput
            label="Mortgage interest"
            value={value.mortgageInterest}
            onChange={(v) => set("mortgageInterest", v)}
            help="On residential lets this gives you a 20% tax credit rather than being deducted."
          />
        </div>
      )}

      {furnishedHolidayLetsRegime && (
        <div className="space-y-3">
          <Checkbox
            label="These are furnished holiday lets"
            checked={value.isFurnishedHolidayLet}
            onChange={(v) => set("isFurnishedHolidayLet", v)}
            hint="Mortgage interest is then deducted in full instead of giving a 20% credit. This regime ends on 6 April 2025."
          />
        </div>
      )}

      <div className="rounded-md bg-well p-4 text-sm">
        <p className="font-semibold">Mortgage interest on buy-to-lets</p>
        <p className="mt-1 text-muted">
          Since April 2020 you can't deduct mortgage interest on residential
          lets from your rent. You get a tax credit of 20% of the interest
          instead, and this estimate works it out for you.
          {!furnishedHolidayLetsRegime &&
            " Holiday lets are included too, since the furnished holiday lettings regime ended on 6 April 2025."}
        </p>
      </div>
    </div>
  );
}
