import { CurrencyInput } from "./CurrencyInput";
import type { EmploymentIncome } from "../types/tax";

interface Props {
  value: EmploymentIncome;
  onChange: (v: EmploymentIncome) => void;
}

export function EmploymentSection({ value, onChange }: Props) {
  const set = <K extends keyof EmploymentIncome>(
    k: K,
    v: EmploymentIncome[K],
  ) => onChange({ ...value, [k]: v });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <CurrencyInput
        label="Taxable Pay From P60"
        value={value.grossSalary}
        onChange={(v) => set("grossSalary", v)}
        help="Use the taxable pay figure shown on your P60 (this is already after salary sacrifice)."
      />
      <CurrencyInput
        label="Tax Paid at Source (PAYE)"
        value={value.taxPaidAtSource}
        onChange={(v) => set("taxPaidAtSource", v)}
        help="Total income tax already deducted by your employer — shown on your P60 or P45"
      />
      <CurrencyInput
        label="Benefits in Kind"
        value={value.benefitsInKind}
        onChange={(v) => set("benefitsInKind", v)}
        help="Company car, private medical insurance, etc. (P11D value)"
      />
      <CurrencyInput
        label="Employee Pension Contribution"
        value={value.employeePensionContribution}
        onChange={(v) => set("employeePensionContribution", v)}
        help="Your personal contributions to occupational/workplace pension (not relief-at-source)"
      />
      <CurrencyInput
        label="Employer Pension Contribution"
        value={value.employerPensionContribution}
        onChange={(v) => set("employerPensionContribution", v)}
        help="Employer contributions (for information only, not included in your taxable income)"
      />
      <CurrencyInput
        label="Allowable Employment Expenses"
        value={value.expenses}
        onChange={(v) => set("expenses", v)}
        help="Expenses wholly, exclusively and necessarily incurred in performing your duties (e.g. professional subscriptions, mileage over 45p/mile rate)"
      />
    </div>
  );
}
