import { Checkbox } from "./Checkbox";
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
      "England or Wales courses started before September 2012, or any Northern Ireland loan.",
  },
  {
    key: "hasPlan2",
    label: "Plan 2",
    detail:
      "England courses started September 2012 to July 2023, or Wales courses from September 2012.",
  },
  {
    key: "hasPlan4",
    label: "Plan 4",
    detail: "Scottish student loans (SAAS).",
  },
  {
    key: "hasPlan5",
    label: "Plan 5",
    detail:
      "England courses started from August 2023. Repayments began in April 2026.",
  },
  {
    key: "hasPostgraduate",
    label: "Postgraduate loan",
    detail: "Master's or doctoral loans (England or Wales).",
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
    <fieldset className="space-y-4">
      <legend className="text-sm text-muted">
        Self Assessment collects student loan repayments on self-employed
        income. Choose every plan you have.
      </legend>
      {plans.map((plan) => {
        const { threshold, rate } = terms[plan.key];
        return (
          <Checkbox
            key={plan.key}
            label={
              <>
                {plan.label}
                <span className="figures ml-2 font-normal text-muted">
                  {formatRate(rate)} of income over £{threshold.toLocaleString()}
                </span>
              </>
            }
            checked={value[plan.key]}
            onChange={(v) => set(plan.key, v)}
            hint={plan.detail}
          />
        );
      })}
    </fieldset>
  );
}
