import type { StudentLoan } from "../types/tax";

interface Props {
  value: StudentLoan;
  onChange: (v: StudentLoan) => void;
  thresholds: {
    plan1: number;
    plan2: number;
    plan4: number;
    plan5: number;
    postgrad: number;
  };
}

const plans = [
  {
    key: "hasPlan1" as const,
    label: "Plan 1",
    detail:
      "Started before Sep 2012 (England/Wales), or any Scottish loan before 2023",
  },
  {
    key: "hasPlan2" as const,
    label: "Plan 2",
    detail: "Started Sep 2012 or after (England/Wales)",
  },
  {
    key: "hasPlan4" as const,
    label: "Plan 4",
    detail: "Scottish student loans from 2023 onwards",
  },
  {
    key: "hasPlan5" as const,
    label: "Plan 5",
    detail: "New students from 2023/24 in England (40-year repayment term)",
  },
  {
    key: "hasPostgraduate" as const,
    label: "Postgraduate Loan",
    detail: "Masters or Doctoral loans (6% above threshold)",
  },
];

export function StudentLoanSection({ value, onChange, thresholds }: Props) {
  const set = <K extends keyof StudentLoan>(k: K, v: StudentLoan[K]) =>
    onChange({ ...value, [k]: v });

  const thresholdMap: Record<string, number> = {
    hasPlan1: thresholds.plan1,
    hasPlan2: thresholds.plan2,
    hasPlan4: thresholds.plan4,
    hasPlan5: thresholds.plan5,
    hasPostgraduate: thresholds.postgrad,
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">
        Student loan repayments are collected through Self Assessment for
        self-employed income. Select all plans that apply to you.
      </p>
      {plans.map((plan) => (
        <div key={plan.key} className="flex items-start gap-3">
          <input
            type="checkbox"
            id={plan.key}
            checked={value[plan.key]}
            onChange={(e) => set(plan.key, e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-gray-300 text-blue-600"
          />
          <label htmlFor={plan.key} className="cursor-pointer">
            <span className="text-sm font-medium text-gray-700">
              {plan.label}
            </span>
            <span className="ml-2 text-xs text-gray-500">
              — Threshold: £{thresholdMap[plan.key].toLocaleString()} (9
              {plan.key === "hasPostgraduate" ? "" : ""}%)
            </span>
            <p className="text-xs text-gray-400 mt-0.5">{plan.detail}</p>
          </label>
        </div>
      ))}
    </div>
  );
}
