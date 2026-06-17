import { useState, useMemo } from "react";
import { Calculator } from "lucide-react";
import type { SelfAssessmentInputs } from "./types/tax";
import { calculateTax } from "./utils/taxCalculator";
import { TAX_RATES_BY_YEAR } from "./data/taxRates";

import { Section } from "./components/Section";
import { TaxCodeInput } from "./components/TaxCodeInput";
import { EmploymentSection } from "./components/EmploymentSection";
import { SelfEmploymentSection } from "./components/SelfEmploymentSection";
import { PropertySection } from "./components/PropertySection";
import { SavingsSection } from "./components/SavingsSection";
import { OtherIncomeSection } from "./components/OtherIncomeSection";
import { DeductionsSection } from "./components/DeductionsSection";
import { StudentLoanSection } from "./components/StudentLoanSection";
import { ResultsPanel } from "./components/ResultsPanel";
import { TaxChangesPanel } from "./components/TaxChangesPanel";

const DEFAULT_INPUTS: SelfAssessmentInputs = {
  taxYear: "2025-26",
  taxCode: { code: "1257L", additionalAllowance: 0 },
  employment: {
    grossSalary: 0,
    taxPaidAtSource: 0,
    employerPensionContribution: 0,
    employeePensionContribution: 0,
    benefitsInKind: 0,
    expenses: 0,
  },
  selfEmployment: {
    turnover: 0,
    allowableExpenses: 0,
    capitalAllowances: 0,
    usesTradingAllowance: false,
  },
  property: {
    rentReceived: 0,
    allowableExpenses: 0,
    mortgageInterest: 0,
    usesPropertyAllowance: false,
    isFurnishedHolidayLet: false,
  },
  savings: {
    bankInterest: 0,
    buildingSocietyInterest: 0,
    ukDividends: 0,
    foreignDividends: 0,
    otherSavingsIncome: 0,
  },
  other: {
    stateRetirementPension: 0,
    otherPensions: 0,
    rentalIncomeAbroad: 0,
    capitalGains: 0,
    miscellaneousIncome: 0,
  },
  deductions: {
    giftAidDonations: 0,
    pensionContributionsRelief: 0,
    marriageAllowanceTransferred: 0,
    blindPersonsAllowance: false,
    tradingLossRelief: 0,
  },
  studentLoan: {
    hasPlan1: false,
    hasPlan2: false,
    hasPlan4: false,
    hasPlan5: false,
    hasPostgraduate: false,
  },
  higherRateThresholdScotland: false,
};

export default function App() {
  const [inputs, setInputs] = useState<SelfAssessmentInputs>(DEFAULT_INPUTS);
  const [activeTab, setActiveTab] = useState<"calculator" | "changes">(
    "calculator",
  );
  const [enabled, setEnabled] = useState({
    selfEmployment: false,
    property: false,
    savings: false,
    otherIncome: false,
    deductions: false,
    studentLoan: false,
  });

  const toggleSection = (key: keyof typeof enabled) =>
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));

  const rates = TAX_RATES_BY_YEAR[inputs.taxYear];
  const result = useMemo(() => calculateTax(inputs), [inputs]);

  const set = <K extends keyof SelfAssessmentInputs>(
    k: K,
    v: SelfAssessmentInputs[K],
  ) => setInputs((prev) => ({ ...prev, [k]: v }));

  const hasAnyIncome = result.totalGrossIncome > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="bg-blue-600 rounded-lg p-2">
            <Calculator size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              UK Self Assessment Calculator
            </h1>
            <p className="text-sm text-gray-500">
              Based on HMRC rates — accurate estimates for your SA return
            </p>
          </div>
          <div className="ml-auto">
            <select
              value={inputs.taxYear}
              onChange={(e) =>
                set(
                  "taxYear",
                  e.target.value as SelfAssessmentInputs["taxYear"],
                )
              }
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="2024-25">Tax Year 2024/25</option>
              <option value="2025-26">Tax Year 2025/26</option>
            </select>
          </div>
        </div>

        {/* Tab nav */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-4 border-t border-gray-100">
          {(["calculator", "changes"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-1 py-2.5 text-sm font-medium border-b-2 transition capitalize ${
                activeTab === tab
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab === "calculator"
                ? "Calculator"
                : `Tax Changes ${inputs.taxYear}`}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === "changes" ? (
          <TaxChangesPanel rates={rates} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Inputs column */}
            <div className="space-y-4">
              {/* Tax code */}
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
                <TaxCodeInput
                  value={inputs.taxCode}
                  onChange={(v) => set("taxCode", v)}
                />
              </div>

              {/* Always-on: employment */}
              <Section title="Employment Income" defaultOpen={true}>
                <EmploymentSection
                  value={inputs.employment}
                  onChange={(v) => set("employment", v)}
                />
              </Section>

              {/* Section picker */}
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
                <p className="text-sm font-semibold text-gray-700 mb-3">
                  What else applies to you?
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { key: "selfEmployment", label: "Self-Employment" },
                      { key: "property", label: "Property Income" },
                      { key: "savings", label: "Savings & Investments" },
                      { key: "otherIncome", label: "Other Income" },
                      { key: "deductions", label: "Reliefs & Deductions" },
                      { key: "studentLoan", label: "Student Loan" },
                    ] as { key: keyof typeof enabled; label: string }[]
                  ).map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleSection(key)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition ${
                        enabled[key]
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-white border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          enabled[key]
                            ? "bg-white border-white"
                            : "border-gray-400"
                        }`}
                      >
                        {enabled[key] && (
                          <svg
                            viewBox="0 0 12 12"
                            className="w-3 h-3 text-blue-600"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <polyline points="1,6 4,9 11,2" />
                          </svg>
                        )}
                      </span>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {enabled.selfEmployment && (
                <Section title="Self-Employment Income" defaultOpen>
                  <SelfEmploymentSection
                    value={inputs.selfEmployment}
                    onChange={(v) => set("selfEmployment", v)}
                    tradingAllowance={rates.tradingAllowance}
                  />
                </Section>
              )}

              {enabled.property && (
                <Section title="UK Property Income" defaultOpen>
                  <PropertySection
                    value={inputs.property}
                    onChange={(v) => set("property", v)}
                    propertyAllowance={rates.propertyAllowance}
                  />
                </Section>
              )}

              {enabled.savings && (
                <Section title="Savings &amp; Investments" defaultOpen>
                  <SavingsSection
                    value={inputs.savings}
                    onChange={(v) => set("savings", v)}
                    dividendAllowance={rates.dividendAllowance}
                    personalSavingsAllowance={result.personalSavingsAllowance}
                  />
                </Section>
              )}

              {enabled.otherIncome && (
                <Section title="Other Income" defaultOpen>
                  <OtherIncomeSection
                    value={inputs.other}
                    onChange={(v) => set("other", v)}
                  />
                </Section>
              )}

              {enabled.deductions && (
                <Section title="Reliefs &amp; Deductions" defaultOpen>
                  <DeductionsSection
                    value={inputs.deductions}
                    onChange={(v) => set("deductions", v)}
                    marriageAllowance={rates.marriageAllowance}
                    blindPersonsAllowance={rates.blindPersonsAllowance}
                  />
                </Section>
              )}

              {enabled.studentLoan && (
                <Section title="Student Loans" defaultOpen>
                  <StudentLoanSection
                    value={inputs.studentLoan}
                    onChange={(v) => set("studentLoan", v)}
                    thresholds={{
                      plan1: rates.studentLoanPlan1Threshold,
                      plan2: rates.studentLoanPlan2Threshold,
                      plan4: rates.studentLoanPlan4Threshold,
                      plan5: rates.studentLoanPlan5Threshold,
                      postgrad: rates.studentLoanPostgradThreshold,
                    }}
                  />
                </Section>
              )}
            </div>

            {/* Results column */}
            <div>
              <div className="lg:sticky lg:top-6">
                {hasAnyIncome ? (
                  <ResultsPanel result={result} />
                ) : (
                  <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
                    <Calculator
                      size={40}
                      className="text-gray-300 mx-auto mb-3"
                    />
                    <p className="text-gray-500 font-medium">
                      Enter your income details
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      Results will appear here as you fill in the form
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
