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
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
      <CurrencyInput
        label="Taxable pay from your P60"
        value={value.grossSalary}
        onChange={(v) => set("grossSalary", v)}
        help="This is already after any salary sacrifice."
      />
      <CurrencyInput
        label="Tax taken through PAYE"
        value={value.taxPaidAtSource}
        onChange={(v) => set("taxPaidAtSource", v)}
        help="Income tax your employer deducted, from your P60 or P45."
      />
      <CurrencyInput
        label="Benefits in kind"
        value={value.benefitsInKind}
        onChange={(v) => set("benefitsInKind", v)}
        help="Such as a company car or medical insurance, from your P11D."
      />
      <CurrencyInput
        label="Your workplace pension contributions"
        value={value.employeePensionContribution}
        onChange={(v) => set("employeePensionContribution", v)}
        help="For your records: your P60 pay is already after these. Add relief at source schemes under reliefs instead."
      />
      <CurrencyInput
        label="Employer pension contributions"
        value={value.employerPensionContribution}
        onChange={(v) => set("employerPensionContribution", v)}
        help="For your records. These aren't taxed as your income."
      />
      <CurrencyInput
        label="Employment expenses"
        value={value.expenses}
        onChange={(v) => set("expenses", v)}
        help="Costs you had to pay to do your job, such as professional subscriptions or business mileage."
      />
    </div>
  );
}
