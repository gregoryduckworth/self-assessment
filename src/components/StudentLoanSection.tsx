import type { StudentLoan, TaxRates } from "../types/tax";
import { formatRate } from "../utils/format";

interface Props {
  value: StudentLoan;
  onChange: (v: StudentLoan) => void;
  rates: TaxRates;
}

type PlanKey = keyof StudentLoan;

const plans: { key: PlanKey; label: string; detail: string }[] = [
  {
    key: "hasPlan1",
    label: "Plan 1",
    detail:
      "England or Wales courses started before September 2012, or any Northern Ireland loan",
  },
  {
    key: "hasPlan2",
    label: "Plan 2",
    detail:
      "England courses started September 2012 – July 2023, or Wales courses from September 2012",
  },
  {
    key: "hasPlan4",
    label: "Plan 4",
    detail: "Scottish student loans (SAAS)",
  },
  {
    key: "hasPlan5",
    label: "Plan 5",
    detail:
      "England courses started from August 2023 (repayments began April 2026)",
  },
  {
    key: "hasPostgraduate",
    label: "Postgraduate Loan",
    detail: "Master's or Doctoral loans (England or Wales)",
  },
];

export function StudentLoanSection({ value, onChange, rates }: Props) {
  const set = (k: PlanKey, v: boolean) => onChange({ ...value, [k]: v });

  const terms: Record<PlanKey, { threshold: number; rate: number }> = {
    hasPlan1: { threshold: rates.studentLoanPlan1Threshold, rate: rates.studentLoanRate },
    hasPlan2: { threshold: rates.studentLoanPlan2Threshold, rate: rates.studentLoanRate },
    hasPlan4: { threshold: rates.studentLoanPlan4Threshold, rate: rates.studentLoanRate },
    hasPlan5: { threshold: rates.studentLoanPlan5Threshold, rate: rates.studentLoanRate },
    hasPostgraduate: {
      threshold: rates.studentLoanPostgradThreshold,
      rate: rates.studentLoanPostgradRate,
    },
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Student loan repayments are collected through Self Assessment for
        self-employed income. Select all plans that apply to you.
      </p>
      {plans.map((plan) => {
        const { threshold, rate } = terms[plan.key];
        return (
          <div key={plan.key} className="flex items-start gap-3">
            <input
              type="checkbox"
              id={plan.key}
              checked={value[plan.key]}
              onChange={(e) => set(plan.key, e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded-sm border-gray-300 dark:border-gray-700 text-blue-600 dark:text-blue-400"
            />
            <label htmlFor={plan.key} className="cursor-pointer">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                {plan.label}
              </span>
              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                {formatRate(rate)} above £{threshold.toLocaleString()}
              </span>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{plan.detail}</p>
            </label>
          </div>
        );
      })}
    </div>
  );
}
