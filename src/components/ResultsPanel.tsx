import { AlertTriangle, ChevronDown, Info } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type {
  TaxBandResult,
  TaxCalculationResult,
  TaxYear,
} from "../types/tax";
import {
  formatMoney as money,
  formatTaxYear,
  paymentDeadlines,
} from "../utils/format";

interface Props {
  result: TaxCalculationResult;
  taxYear: TaxYear;
}

/** Whether the return leaves money to pay, money to come back, or neither. */
function balanceOutcome(result: TaxCalculationResult) {
  const balance = result.taxOwedOrRefunded;
  if (balance >= 0.005) return { kind: "owe" as const, amount: balance };
  if (balance <= -0.005) return { kind: "refund" as const, amount: -balance };
  return { kind: "none" as const, amount: 0 };
}

const OUTCOME_LABEL = {
  owe: "You owe HMRC",
  refund: "HMRC owes you",
  none: "Nothing more to pay",
} as const;

export function ResultsPanel({ result, taxYear }: Props) {
  const balanceRef = useRef<HTMLElement>(null);
  const balanceInView = useInView(balanceRef);

  return (
    <div className="flex flex-col gap-5">
      <BalancePanel ref={balanceRef} result={result} taxYear={taxYear} />
      <Statement result={result} taxYear={taxYear} />
      <Messages result={result} />
      <p className="text-sm text-muted">
        This is an estimate using HMRC's published rates for{" "}
        {formatTaxYear(taxYear)}. Check it against your HMRC tax calculation or
        with an accountant before you rely on it.
      </p>
      {/* Room for the mobile balance bar so it never covers the last line. */}
      <div aria-hidden="true" className="h-16 lg:hidden" />
      <MobileBalanceBar result={result} hidden={balanceInView} />
    </div>
  );
}

function BalancePanel({
  ref,
  result,
  taxYear,
}: Props & { ref: React.Ref<HTMLElement> }) {
  const outcome = balanceOutcome(result);
  const dates = paymentDeadlines(taxYear);
  const poa = result.firstPaymentOnAccount;
  const paye = result.taxPaidAtSource;
  const shareOfIncome = result.effectiveTaxRate.toFixed(1);
  const pencePerPound = Math.round(result.marginalRate * 100);

  return (
    <section
      ref={ref}
      id="balance"
      aria-labelledby="balance-heading"
      className="scroll-mt-4 rounded-lg bg-tint p-5 sm:p-6"
    >
      <h2 id="balance-heading" className="text-base font-semibold text-muted">
        Your {formatTaxYear(taxYear)} balance
      </h2>
      <p className="mt-3 text-lg font-semibold">{OUTCOME_LABEL[outcome.kind]}</p>
      <p
        className={`figures mt-1 text-5xl font-bold leading-none tracking-tight sm:text-6xl ${
          outcome.kind === "refund" ? "text-accent" : "text-ink"
        }`}
      >
        {money(outcome.amount)}
      </p>
      {paye > 0 && (
        <p className="mt-3 text-sm text-muted">
          After the <span className="figures">{money(paye)}</span> your
          employer already took through PAYE.
        </p>
      )}

      {outcome.kind === "owe" && (
        <ol className="mt-5 border-t border-ink/15">
          <PaymentDate
            date={dates.january}
            amount={outcome.amount + poa}
            parts={
              poa > 0
                ? [
                    [`${formatTaxYear(taxYear)} balance`, outcome.amount],
                    [`1st payment on account for ${dates.nextTaxYear}`, poa],
                  ]
                : [[`${formatTaxYear(taxYear)} balance`, outcome.amount]]
            }
          />
          {poa > 0 && (
            <PaymentDate
              date={dates.july}
              amount={result.secondPaymentOnAccount}
              parts={[
                [
                  `2nd payment on account for ${dates.nextTaxYear}`,
                  result.secondPaymentOnAccount,
                ],
              ]}
            />
          )}
        </ol>
      )}
      {outcome.kind === "owe" && poa > 0 && (
        <p className="mt-3 text-sm text-muted">
          Payments on account are advance payments towards next year's bill,
          each half of this year's. HMRC asks for them because £1,000 or more
          of this year's tax wasn't taken through PAYE.
        </p>
      )}
      {outcome.kind === "refund" && (
        <p className="mt-4 text-sm">
          HMRC usually repays you once it has processed your return. The
          deadline to file online is {dates.january}.
        </p>
      )}
      {outcome.kind === "none" && (
        <p className="mt-4 text-sm">
          {paye > 0
            ? "The tax already taken through PAYE covers your bill."
            : "Your income is covered by your allowances."}
        </p>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink/15 pt-4 text-sm">
        <div>
          <dt className="text-muted">
            {result.studentLoanRepayments.total > 0
              ? "Share of your income paid in tax, NI and student loans"
              : "Share of your income paid in tax and NI"}
          </dt>
          <dd className="figures mt-0.5 text-xl font-bold">{shareOfIncome}%</dd>
        </div>
        <div>
          <dt className="text-muted">Income tax on your next £1</dt>
          <dd className="figures mt-0.5 text-xl font-bold">{pencePerPound}p</dd>
        </div>
      </dl>
    </section>
  );
}

function PaymentDate({
  date,
  amount,
  parts,
}: {
  date: string;
  amount: number;
  parts: [string, number][];
}) {
  return (
    <li className="border-b border-ink/15 py-3">
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-semibold">Pay by {date}</span>
        <span className="figures text-lg font-bold">{money(amount)}</span>
      </div>
      {parts.length > 1 && (
        <ul className="mt-1 space-y-0.5 text-sm text-muted">
          {parts.map(([label, value]) => (
            <li key={label} className="flex justify-between gap-4">
              <span>{label}</span>
              <span className="figures">{money(value)}</span>
            </li>
          ))}
        </ul>
      )}
      {parts.length === 1 && (
        <p className="mt-0.5 text-sm text-muted">{parts[0][0]}</p>
      )}
    </li>
  );
}

/**
 * The working, laid out like HMRC's own tax calculation: income, less
 * allowances, tax by type, then what's already been paid, down to the balance.
 */
function Statement({ result, taxYear }: Props) {
  const outcome = balanceOutcome(result);
  const loans = result.studentLoanRepayments;
  const saNI = result.class4NI + result.class2NI;
  const allNI = saNI + result.employeeNI;

  return (
    <section
      aria-labelledby="statement-heading"
      className="rounded-lg border border-rule bg-sheet p-5 sm:p-6"
    >
      <h2 id="statement-heading" className="text-lg font-bold">
        How it's worked out
      </h2>

      <Group title="Income">
        <Line label="Employment" value={result.totalEmploymentIncome} hideZero />
        <Line label="Self-employment profit" value={result.totalSelfEmploymentProfit} hideZero />
        <Line label="UK property" value={result.totalPropertyIncome} hideZero />
        <Line label="Savings interest" value={result.totalSavingsIncome} hideZero />
        <Line label="Dividends" value={result.totalDividendIncome} hideZero />
        <Line label="Other income" value={result.totalOtherIncome} hideZero />
        <Total label="Total income" value={result.totalGrossIncome} />
      </Group>

      <Group title="Allowances">
        <Line label="Personal Allowance" value={result.personalAllowance} />
        <Line label="Blind Person's Allowance" value={result.blindPersonsAllowance} hideZero />
        <Line label="Property allowance" value={result.propertyAllowanceApplied} hideZero />
        <Line label="Trading allowance" value={result.tradingAllowanceApplied} hideZero />
        <Line label="Trading losses" value={result.tradingLossRelief} hideZero />
        <Line label="Personal Savings Allowance" value={result.personalSavingsAllowance} hideZero />
        <Line label="Starting rate for savings" value={result.savingsStarterRateAllowance} hideZero />
        <Line label="Dividend Allowance" value={result.dividendAllowance} hideZero />
        <Total label="Taxable income" value={result.totalTaxableIncome} />
      </Group>

      <Group title="Income tax">
        <Line label="On pay, profits and other income" value={result.incomeTaxNonSavings} hideZero />
        <Line label="On savings interest" value={result.incomeTaxSavings} hideZero />
        <Line label="On dividends" value={result.incomeTaxDividends} hideZero />
        <Line
          label="Less mortgage interest tax credit"
          value={-result.mortgageInterestRelief}
          hideZero
        />
        <Line
          label="Less Marriage Allowance"
          value={-result.marriageAllowanceSaving}
          hideZero
        />
        <Line
          label="Plus underpaid tax collected through your code"
          value={result.taxCodeAdjustment}
          hideZero
        />
        <BandBreakdown result={result} />
        <Total label="Income tax" value={result.totalIncomeTax} />
        {result.bandExtension > 0 && (
          <p className="mt-2 text-sm text-muted">
            Your Gift Aid and personal pension contributions extended the
            basic and higher rate bands by{" "}
            <span className="figures">{money(result.bandExtension)}</span>,
            which is how relief above the basic rate is given.
          </p>
        )}
      </Group>

      {allNI > 0 && (
        <Group title="National Insurance">
          <Line
            label="Class 1, taken through payroll"
            value={result.employeeNI}
            hideZero
          />
          <Line label="Class 4 on self-employed profits" value={result.class4NI} hideZero />
          <Line label="Class 2" value={result.class2NI} hideZero />
          <Total label="National Insurance" value={allNI} />
          {result.employeeNI > 0 && (
            <p className="mt-2 text-sm text-muted">
              Class 1 is settled through your payslips, so it isn't part of
              your Self Assessment bill below.
            </p>
          )}
        </Group>
      )}

      {loans.total > 0 && (
        <Group title="Student loan repayments">
          <Line label="Plan 1" value={loans.plan1} hideZero />
          <Line label="Plan 2" value={loans.plan2} hideZero />
          <Line label="Plan 4" value={loans.plan4} hideZero />
          <Line label="Plan 5" value={loans.plan5} hideZero />
          <Line label="Postgraduate loan" value={loans.postgraduate} hideZero />
          <Line
            label="Less taken through payroll"
            value={-loans.paidThroughPayroll}
            hideZero
          />
          <Total
            label={
              loans.paidThroughPayroll > 0
                ? "Left to pay through Self Assessment"
                : "Student loan repayments"
            }
            value={loans.dueThroughSelfAssessment}
          />
        </Group>
      )}

      <Group title={`Your ${formatTaxYear(taxYear)} bill`}>
        <Line label="Income tax" value={result.totalIncomeTax} />
        <Line label="Class 2 and 4 National Insurance" value={saNI} hideZero />
        <Line label="Student loan repayments" value={loans.dueThroughSelfAssessment} hideZero />
        <Total label="Self Assessment bill" value={result.selfAssessmentLiability} />
        <Line label="Less tax taken through PAYE" value={-result.taxPaidAtSource} hideZero />
        <div className="mt-1 flex items-baseline justify-between gap-4 border-b-4 border-double border-ink py-2 text-lg font-bold">
          <span>{OUTCOME_LABEL[outcome.kind]}</span>
          <span className={`figures ${outcome.kind === "refund" ? "text-accent" : ""}`}>
            {money(outcome.amount)}
          </span>
        </div>
      </Group>
    </section>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <h3 className="mb-1 font-bold">{title}</h3>
      {children}
    </div>
  );
}

function Line({
  label,
  value,
  hideZero = false,
}: {
  label: string;
  value: number;
  hideZero?: boolean;
}) {
  if (hideZero && Math.abs(value) < 0.005) return null;
  return (
    <div className="flex items-baseline justify-between gap-4 py-1 text-sm">
      <span className="text-muted">{label}</span>
      <span className="figures whitespace-nowrap">{money(value)}</span>
    </div>
  );
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-ink/30 py-1.5 font-semibold">
      <span>{label}</span>
      <span className="figures whitespace-nowrap">{money(value)}</span>
    </div>
  );
}

function BandBreakdown({ result }: { result: TaxCalculationResult }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const groups: [string, TaxBandResult[]][] = [
    ["Pay, profits and other income", result.nonSavingsBands],
    ["Savings interest", result.savingsBands],
    ["Dividends", result.dividendBands],
  ];
  if (groups.every(([, bands]) => bands.length === 0)) return null;

  return (
    <div className="py-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={id}
        className="inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-accent hover:text-accent-strong"
      >
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`transition-transform ${open ? "" : "-rotate-90"}`}
        />
        {open ? "Hide tax by band" : "Show tax by band"}
      </button>
      {open && (
        <div id={id} className="mt-2 space-y-3 rounded-md bg-well p-3">
          {groups.map(([title, bands]) =>
            bands.length === 0 ? null : (
              <div key={title}>
                <p className="text-sm font-semibold">{title}</p>
                {bands.map((b) => (
                  <div
                    key={b.name}
                    className="flex items-baseline justify-between gap-4 py-0.5 text-sm"
                  >
                    <span className="text-muted">
                      {b.name} on <span className="figures">{money(b.income)}</span>
                    </span>
                    <span className="figures whitespace-nowrap">{money(b.tax)}</span>
                  </div>
                ))}
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}

function Messages({ result }: { result: TaxCalculationResult }) {
  if (result.warnings.length === 0 && result.notes.length === 0) return null;
  return (
    <div className="space-y-3">
      {result.warnings.length > 0 && (
        <ul className="space-y-2 rounded-lg bg-caution-soft p-4 text-sm text-caution">
          {result.warnings.map((w) => (
            <li key={w} className="flex gap-2">
              <AlertTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{w}</span>
            </li>
          ))}
        </ul>
      )}
      {result.notes.length > 0 && (
        <ul className="space-y-2 rounded-lg border border-rule bg-sheet p-4 text-sm">
          {result.notes.map((n) => (
            <li key={n} className="flex gap-2">
              <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
              <span>{n}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * On small screens the results sit below the form, so this bar keeps the
 * balance in view while you fill it in. It hides once the full panel is on
 * screen.
 */
function MobileBalanceBar({
  result,
  hidden,
}: {
  result: TaxCalculationResult;
  hidden: boolean;
}) {
  const outcome = balanceOutcome(result);
  if (hidden) return null;
  return (
    <a
      href="#balance"
      className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t border-rule bg-sheet px-4 py-3 shadow-[0_-4px_16px_rgb(0_0_0/0.08)] lg:hidden"
    >
      <span className="font-semibold">{OUTCOME_LABEL[outcome.kind]}</span>
      <span
        className={`figures text-xl font-bold ${outcome.kind === "refund" ? "text-accent" : ""}`}
      >
        {money(outcome.amount)}
      </span>
    </a>
  );
}

/** Whether the element is at least partly on screen. */
function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}
