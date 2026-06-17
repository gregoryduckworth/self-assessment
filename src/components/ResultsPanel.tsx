import { AlertTriangle, Info, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { TaxCalculationResult, TaxBandResult } from "../types/tax";

function fmt(n: number) {
  return n.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function SummaryRow({
  label,
  value,
  indent = false,
  bold = false,
  highlight = false,
}: {
  label: string;
  value: number;
  indent?: boolean;
  bold?: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex justify-between py-1.5 text-sm ${indent ? "pl-4" : ""} ${bold ? "font-semibold" : ""} ${highlight ? "bg-blue-50 -mx-4 px-4 rounded" : ""}`}
    >
      <span className={bold ? "text-gray-900" : "text-gray-600"}>{label}</span>
      <span className={bold ? "text-gray-900" : "text-gray-700"}>
        £{fmt(value)}
      </span>
    </div>
  );
}

function BandTable({
  bands,
  title,
}: {
  bands: TaxBandResult[];
  title: string;
}) {
  if (bands.length === 0) return null;
  return (
    <div className="mb-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
        {title}
      </p>
      {bands.map((b, i) => (
        <div
          key={i}
          className="flex justify-between text-xs py-1 border-b border-gray-100 last:border-0"
        >
          <span className="text-gray-600">
            {b.name} — £{fmt(b.income)}
          </span>
          <span className="text-gray-800 font-medium">£{fmt(b.tax)}</span>
        </div>
      ))}
    </div>
  );
}

export function ResultsPanel({ result }: { result: TaxCalculationResult }) {
  const [showBands, setShowBands] = useState(false);
  const selfAssessmentLiability =
    result.totalIncomeTax +
    result.class4NI +
    result.class2NI +
    result.studentLoanRepayments.total;
  const netDueNow = Math.max(0, result.taxOwedOrRefunded);

  return (
    <div className="space-y-4">
      {/* Top-line summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Total Income"
          value={result.totalGrossIncome}
          color="blue"
        />
        <StatCard
          label="Income Tax"
          value={result.totalIncomeTax}
          color="red"
        />
        <StatCard
          label="National Insurance"
          value={result.class4NI + result.employeeNI}
          color="orange"
        />
        <StatCard
          label="Total Tax Due"
          value={result.totalTaxDue}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4 text-center">
          <p className="text-xs text-gray-500">Effective Rate</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {result.effectiveTaxRate.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 text-center">
          <p className="text-xs text-gray-500">Marginal Rate</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {(result.marginalRate * 100).toFixed(0)}%
          </p>
        </div>
      </div>

      {/* Income breakdown */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
        <h3 className="font-semibold text-gray-800 mb-3">Income Breakdown</h3>
        <div className="divide-y divide-gray-100">
          {result.totalEmploymentIncome > 0 && (
            <SummaryRow
              label="Employment Income"
              value={result.totalEmploymentIncome}
              indent
            />
          )}
          {result.totalSelfEmploymentProfit > 0 && (
            <SummaryRow
              label="Self-Employment Profit"
              value={result.totalSelfEmploymentProfit}
              indent
            />
          )}
          {result.totalPropertyIncome > 0 && (
            <SummaryRow
              label="Property Income"
              value={result.totalPropertyIncome}
              indent
            />
          )}
          {result.totalSavingsIncome > 0 && (
            <SummaryRow
              label="Savings / Interest"
              value={result.totalSavingsIncome}
              indent
            />
          )}
          {result.totalDividendIncome > 0 && (
            <SummaryRow
              label="Dividend Income"
              value={result.totalDividendIncome}
              indent
            />
          )}
          {result.totalOtherIncome > 0 && (
            <SummaryRow
              label="Other Income"
              value={result.totalOtherIncome}
              indent
            />
          )}
          <SummaryRow
            label="Total Gross Income"
            value={result.totalGrossIncome}
            bold
          />
        </div>
      </div>

      {/* Allowances */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
        <h3 className="font-semibold text-gray-800 mb-3">
          Allowances &amp; Reliefs Applied
        </h3>
        <div className="divide-y divide-gray-100">
          <SummaryRow
            label="Personal Allowance"
            value={result.personalAllowance}
            indent
          />
          {result.blindPersonsAllowance > 0 && (
            <SummaryRow
              label="Blind Person's Allowance"
              value={result.blindPersonsAllowance}
              indent
            />
          )}
          {result.propertyAllowanceApplied > 0 && (
            <SummaryRow
              label="Property Allowance"
              value={result.propertyAllowanceApplied}
              indent
            />
          )}
          {result.tradingAllowanceApplied > 0 && (
            <SummaryRow
              label="Trading Allowance"
              value={result.tradingAllowanceApplied}
              indent
            />
          )}
          {result.personalSavingsAllowance > 0 && (
            <SummaryRow
              label="Personal Savings Allowance"
              value={result.personalSavingsAllowance}
              indent
            />
          )}
          {result.savingsStarterRateAllowance > 0 && (
            <SummaryRow
              label="Savings Starter Rate Band"
              value={result.savingsStarterRateAllowance}
              indent
            />
          )}
          {result.dividendAllowance > 0 && (
            <SummaryRow
              label="Dividend Allowance"
              value={result.dividendAllowance}
              indent
            />
          )}
          {result.mortgageInterestRelief > 0 && (
            <SummaryRow
              label="Mortgage Interest Tax Credit (20%)"
              value={result.mortgageInterestRelief}
              indent
            />
          )}
          {result.giftAidHigherRateRelief > 0 && (
            <SummaryRow
              label="Gift Aid Higher Rate Relief"
              value={result.giftAidHigherRateRelief}
              indent
            />
          )}
          {result.marriageAllowanceSaving > 0 && (
            <SummaryRow
              label="Marriage Allowance Tax Saving"
              value={result.marriageAllowanceSaving}
              indent
            />
          )}
          <SummaryRow
            label="Taxable Income"
            value={result.totalTaxableIncome}
            bold
          />
        </div>
      </div>

      {/* Tax calculation */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
        <button
          type="button"
          onClick={() => setShowBands(!showBands)}
          className="w-full flex items-center justify-between"
        >
          <h3 className="font-semibold text-gray-800">
            Income Tax Calculation
          </h3>
          {showBands ? (
            <ChevronDown size={18} className="text-gray-400" />
          ) : (
            <ChevronRight size={18} className="text-gray-400" />
          )}
        </button>

        {showBands && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <BandTable
              bands={result.nonSavingsBands}
              title="Non-Savings Income"
            />
            <BandTable bands={result.savingsBands} title="Savings Income" />
            <BandTable bands={result.dividendBands} title="Dividend Income" />
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-gray-100 divide-y divide-gray-100">
          {result.incomeTaxNonSavings > 0 && (
            <SummaryRow
              label="Tax on Employment/Other"
              value={result.incomeTaxNonSavings}
              indent
            />
          )}
          {result.incomeTaxSavings > 0 && (
            <SummaryRow
              label="Tax on Savings"
              value={result.incomeTaxSavings}
              indent
            />
          )}
          {result.incomeTaxDividends > 0 && (
            <SummaryRow
              label="Tax on Dividends"
              value={result.incomeTaxDividends}
              indent
            />
          )}
          {result.mortgageInterestRelief > 0 && (
            <SummaryRow
              label="Less: Mortgage Interest Tax Credit"
              value={-result.mortgageInterestRelief}
              indent
            />
          )}
          {result.marriageAllowanceSaving > 0 && (
            <SummaryRow
              label="Less: Marriage Allowance Credit"
              value={-result.marriageAllowanceSaving}
              indent
            />
          )}
          {result.taxCodeAdjustment > 0 && (
            <SummaryRow
              label="Plus: Underpaid tax in your code"
              value={result.taxCodeAdjustment}
              indent
            />
          )}
          <SummaryRow
            label="Total Income Tax"
            value={result.totalIncomeTax}
            bold
            highlight
          />
        </div>
      </div>

      {/* NI */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
        <h3 className="font-semibold text-gray-800 mb-3">National Insurance</h3>
        <div className="divide-y divide-gray-100">
          {result.employeeNI > 0 && (
            <SummaryRow
              label="Class 1 Employee NI"
              value={result.employeeNI}
              indent
            />
          )}
          {result.class4NI > 0 && (
            <SummaryRow
              label="Class 4 NI (Self-Employed, 6%/2%)"
              value={result.class4NI}
              indent
            />
          )}
          {result.class2NI > 0 && (
            <SummaryRow label="Class 2 NI" value={result.class2NI} indent />
          )}
          <SummaryRow
            label="Total National Insurance"
            value={result.class4NI + result.class2NI + result.employeeNI}
            bold
            highlight
          />
        </div>
      </div>

      {/* Student loans */}
      {result.studentLoanRepayments.total > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-3">
            Student Loan Repayments
          </h3>
          <div className="divide-y divide-gray-100">
            {result.studentLoanRepayments.plan1 > 0 && (
              <SummaryRow
                label="Plan 1"
                value={result.studentLoanRepayments.plan1}
                indent
              />
            )}
            {result.studentLoanRepayments.plan2 > 0 && (
              <SummaryRow
                label="Plan 2"
                value={result.studentLoanRepayments.plan2}
                indent
              />
            )}
            {result.studentLoanRepayments.plan4 > 0 && (
              <SummaryRow
                label="Plan 4"
                value={result.studentLoanRepayments.plan4}
                indent
              />
            )}
            {result.studentLoanRepayments.plan5 > 0 && (
              <SummaryRow
                label="Plan 5"
                value={result.studentLoanRepayments.plan5}
                indent
              />
            )}
            {result.studentLoanRepayments.postgraduate > 0 && (
              <SummaryRow
                label="Postgraduate"
                value={result.studentLoanRepayments.postgraduate}
                indent
              />
            )}
            <SummaryRow
              label="Total Student Loan"
              value={result.studentLoanRepayments.total}
              bold
            />
          </div>
        </div>
      )}

      {/* Final bill */}
      <div className="rounded-xl border-2 border-blue-500 bg-blue-50 p-5">
        <h3 className="font-semibold text-blue-800 mb-3">
          Total Tax Liability
        </h3>
        <div className="divide-y divide-blue-200">
          <SummaryRow label="Income Tax" value={result.totalIncomeTax} />
          <SummaryRow
            label="National Insurance"
            value={result.class4NI + result.class2NI + result.employeeNI}
          />
          {result.studentLoanRepayments.total > 0 && (
            <SummaryRow
              label="Student Loan Repayments"
              value={result.studentLoanRepayments.total}
            />
          )}
          <div className="flex justify-between pt-3 mt-1">
            <span className="font-bold text-blue-900 text-lg">Total Due</span>
            <span className="font-bold text-blue-900 text-lg">
              £{fmt(result.totalTaxDue)}
            </span>
          </div>
        </div>
      </div>

      {/* PAYE paid & balance */}
      {result.taxPaidAtSource > 0 && (
        <div className={`rounded-xl border-2 p-5 ${result.taxOwedOrRefunded >= 0 ? 'border-orange-400 bg-orange-50' : 'border-green-400 bg-green-50'}`}>
          <h3 className={`font-semibold mb-3 ${result.taxOwedOrRefunded >= 0 ? 'text-orange-800' : 'text-green-800'}`}>
            PAYE vs Self Assessment
          </h3>
          <div className={`space-y-2 text-sm divide-y ${result.taxOwedOrRefunded >= 0 ? 'divide-orange-200' : 'divide-green-200'}`}>
            <div className="flex justify-between pb-2">
              <span className={result.taxOwedOrRefunded >= 0 ? 'text-orange-800' : 'text-green-800'}>Self Assessment liability</span>
              <span className="font-semibold">£{fmt(selfAssessmentLiability)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className={result.taxOwedOrRefunded >= 0 ? 'text-orange-800' : 'text-green-800'}>Tax paid via PAYE</span>
              <span className="font-semibold">−£{fmt(result.taxPaidAtSource)}</span>
            </div>
            <div className="flex justify-between pt-2">
              <span className={`font-bold text-lg ${result.taxOwedOrRefunded >= 0 ? 'text-orange-900' : 'text-green-900'}`}>
                {result.taxOwedOrRefunded >= 0 ? 'Still owed to HMRC' : 'Refund due'}
              </span>
              <span className={`font-bold text-lg ${result.taxOwedOrRefunded >= 0 ? 'text-orange-900' : 'text-green-900'}`}>
                £{fmt(Math.abs(result.taxOwedOrRefunded))}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Payments on account */}
      {result.firstPaymentOnAccount > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h3 className="font-semibold text-amber-800 mb-2">
            Payments on Account
          </h3>
          <p className="text-xs text-amber-700 mb-3">
            Your SA tax bill exceeds £1,000 so HMRC requires advance payments on
            account for the next tax year.
          </p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-amber-800">
                1st payment on account (31 Jan)
              </span>
              <span className="font-semibold text-amber-900">
                £{fmt(result.firstPaymentOnAccount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-800">
                2nd payment on account (31 Jul)
              </span>
              <span className="font-semibold text-amber-900">
                £{fmt(result.secondPaymentOnAccount)}
              </span>
            </div>
            <div className="flex justify-between border-t border-amber-200 pt-1.5 mt-1.5">
              <span className="font-bold text-amber-900">
                Total cash needed by 31 Jan
              </span>
              <span className="font-bold text-amber-900">
                £{fmt(netDueNow + result.firstPaymentOnAccount)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Notes & Warnings */}
      {result.warnings.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-2">
          {result.warnings.map((w, i) => (
            <div key={i} className="flex gap-2 text-sm text-red-700">
              <AlertTriangle
                size={16}
                className="shrink-0 mt-0.5 text-red-500"
              />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}
      {result.notes.length > 0 && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-2">
          {result.notes.map((n, i) => (
            <div key={i} className="flex gap-2 text-sm text-blue-700">
              <Info size={16} className="shrink-0 mt-0.5 text-blue-500" />
              <span>{n}</span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 text-center">
        This calculator provides estimates only. Always verify with HMRC or a
        qualified accountant. Figures are based on published HMRC rates for{" "}
        {result.totalGrossIncome > 0 ? "the selected" : "the current"} tax year.
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 border-blue-200 text-blue-900",
    red: "bg-red-50 border-red-200 text-red-900",
    orange: "bg-orange-50 border-orange-200 text-orange-900",
    purple: "bg-purple-50 border-purple-200 text-purple-900",
  };
  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <p className="text-xs opacity-70 font-medium">{label}</p>
      <p className="text-lg font-bold mt-1">
        £
        {value.toLocaleString("en-GB", {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        })}
      </p>
    </div>
  );
}
