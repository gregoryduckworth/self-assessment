import { useCallback, useState, useMemo } from "react";
import type { SelfAssessmentInputs, TaxYear } from "./types/tax";
import { DEFAULT_INPUTS, DEFAULT_SECTIONS } from "./data/defaults";
import {
  browserStorage,
  loadState,
  type SavedState,
} from "./utils/savedState";
import { calculateTax } from "./utils/taxCalculator";
import { TAX_RATES_BY_YEAR, TAX_YEARS } from "./data/rates";
import { formatTaxYear } from "./utils/format";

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
import { ThemeToggle } from "./components/ThemeToggle";
import { SaveControls } from "./components/SaveControls";
import { useAutosave } from "./hooks/useAutosave";

export default function App() {
  // Read once: anything saved in this browser replaces the defaults.
  const [initialSaved] = useState(() => loadState(browserStorage()));
  const [inputs, setInputs] = useState<SelfAssessmentInputs>(
    initialSaved?.inputs ?? DEFAULT_INPUTS,
  );
  const [activeTab, setActiveTab] = useState<"calculator" | "changes">(
    "calculator",
  );
  const [enabled, setEnabled] = useState(
    initialSaved?.enabled ?? DEFAULT_SECTIONS,
  );

  // Every change is saved in this browser so it survives a reload.
  const savedState = useMemo(() => ({ inputs, enabled }), [inputs, enabled]);
  const replaceForm = useCallback((next: SavedState) => {
    setInputs(next.inputs);
    setEnabled(next.enabled);
  }, []);
  const autosave = useAutosave({
    state: savedState,
    initialSaved,
    onReplace: replaceForm,
  });

  const clearSaved = () => {
    if (window.confirm("Clear your saved details and start again?")) {
      autosave.clear();
    }
  };

  const toggleSection = (key: keyof typeof enabled) =>
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));

  const rates = TAX_RATES_BY_YEAR[inputs.taxYear];

  // Sections the user has switched off are left out of the calculation, but
  // their values are kept so they come back if the section is re-enabled.
  const result = useMemo(
    () =>
      calculateTax({
        ...inputs,
        selfEmployment: enabled.selfEmployment
          ? inputs.selfEmployment
          : DEFAULT_INPUTS.selfEmployment,
        property: enabled.property ? inputs.property : DEFAULT_INPUTS.property,
        savings: enabled.savings ? inputs.savings : DEFAULT_INPUTS.savings,
        other: enabled.otherIncome ? inputs.other : DEFAULT_INPUTS.other,
        deductions: enabled.deductions
          ? inputs.deductions
          : DEFAULT_INPUTS.deductions,
        studentLoan: enabled.studentLoan
          ? inputs.studentLoan
          : DEFAULT_INPUTS.studentLoan,
      }),
    [inputs, enabled],
  );

  const set = <K extends keyof SelfAssessmentInputs>(
    k: K,
    v: SelfAssessmentInputs[K],
  ) => setInputs((prev) => ({ ...prev, [k]: v }));

  const hasAnyIncome = result.totalGrossIncome > 0;

  return (
    <div className="min-h-screen">
      <header className="border-b border-rule bg-sheet">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 pt-5 pb-3 sm:px-6">
          <div className="mr-auto">
            <h1 className="text-xl font-bold sm:text-2xl">
              Self Assessment calculator
            </h1>
            <p className="text-sm text-muted">
              Estimate your UK tax bill and when it's due
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="tax-year" className="sr-only">
              Tax year
            </label>
            <select
              id="tax-year"
              value={inputs.taxYear}
              onChange={(e) => set("taxYear", e.target.value as TaxYear)}
              className="figures rounded-md border border-rule bg-sheet px-3 py-2 text-base font-semibold"
            >
              {TAX_YEARS.map((year) => (
                <option key={year} value={year}>
                  {formatTaxYear(year)} tax year
                </option>
              ))}
            </select>
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-6 px-4 sm:px-6">
          <nav aria-label="Sections" className="flex gap-6">
            {(
              [
                ["calculator", "Calculator"],
                ["changes", "Tax changes"],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                aria-current={activeTab === tab ? "page" : undefined}
                className={`-mb-px border-b-[3px] py-2.5 text-base font-semibold transition-colors ${
                  activeTab === tab
                    ? "border-accent text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="py-2">
            <SaveControls
              status={autosave.status}
              canClear={autosave.hasSavedCopy}
              onClear={clearSaved}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === "changes" ? (
          <TaxChangesPanel year={inputs.taxYear} />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <section
                aria-label="Tax code"
                className="rounded-lg border border-rule bg-sheet p-5"
              >
                <TaxCodeInput
                  value={inputs.taxCode}
                  onChange={(v) => set("taxCode", v)}
                />
              </section>

              <Section title="Employment" defaultOpen>
                <EmploymentSection
                  value={inputs.employment}
                  onChange={(v) => set("employment", v)}
                />
              </Section>

              <fieldset className="rounded-lg border border-rule bg-sheet p-5">
                <legend className="float-left mb-1 text-lg font-bold">
                  What else applies to you?
                </legend>
                <p className="clear-left mb-4 text-sm text-muted">
                  Each one you choose adds its own section below.
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {OPTIONAL_SECTIONS.map(({ key, label }) => (
                    <label
                      key={key}
                      className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 text-base font-semibold transition-colors ${
                        enabled[key]
                          ? "border-accent bg-tint"
                          : "border-rule hover:border-accent"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={enabled[key]}
                        onChange={() => toggleSection(key)}
                        className="size-5 shrink-0 cursor-pointer"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {enabled.selfEmployment && (
                <Section title="Self-employment" defaultOpen>
                  <SelfEmploymentSection
                    value={inputs.selfEmployment}
                    onChange={(v) => set("selfEmployment", v)}
                    tradingAllowance={rates.tradingAllowance}
                  />
                </Section>
              )}

              {enabled.property && (
                <Section title="UK property" defaultOpen>
                  <PropertySection
                    value={inputs.property}
                    onChange={(v) => set("property", v)}
                    propertyAllowance={rates.propertyAllowance}
                    furnishedHolidayLetsRegime={rates.furnishedHolidayLetsRegime}
                  />
                </Section>
              )}

              {enabled.savings && (
                <Section title="Savings and investments" defaultOpen>
                  <SavingsSection
                    value={inputs.savings}
                    onChange={(v) => set("savings", v)}
                    rates={rates}
                    personalSavingsAllowance={result.personalSavingsAllowance}
                  />
                </Section>
              )}

              {enabled.otherIncome && (
                <Section title="Other income" defaultOpen>
                  <OtherIncomeSection
                    value={inputs.other}
                    onChange={(v) => set("other", v)}
                    rates={rates}
                  />
                </Section>
              )}

              {enabled.deductions && (
                <Section title="Reliefs and deductions" defaultOpen>
                  <DeductionsSection
                    value={inputs.deductions}
                    onChange={(v) => set("deductions", v)}
                    marriageAllowance={rates.marriageAllowance}
                    blindPersonsAllowance={rates.blindPersonsAllowance}
                  />
                </Section>
              )}

              {enabled.studentLoan && (
                <Section title="Student loans" defaultOpen>
                  <StudentLoanSection
                    value={inputs.studentLoan}
                    onChange={(v) => set("studentLoan", v)}
                    rates={rates}
                  />
                </Section>
              )}
            </div>

            {/*
              On wide screens the results stay in view while you scroll the
              form, and scroll on their own when they're taller than the
              window, so the whole statement can always be reached.
            */}
            <aside
              aria-label="Results"
              className="lg:col-span-5 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:-mr-2 lg:pr-2"
            >
              {hasAnyIncome ? (
                <ResultsPanel result={result} taxYear={inputs.taxYear} />
              ) : (
                <div className="rounded-lg border-2 border-dashed border-rule p-8">
                  <h2 className="text-lg font-bold">Your balance shows here</h2>
                  <p className="mt-1 text-muted">
                    Enter your taxable pay from your P60, or choose the other
                    income you had, and you'll see what you owe or are owed as
                    you type.
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

const OPTIONAL_SECTIONS: { key: keyof typeof DEFAULT_SECTIONS; label: string }[] = [
  { key: "selfEmployment", label: "Self-employment" },
  { key: "property", label: "UK property" },
  { key: "savings", label: "Savings and investments" },
  { key: "otherIncome", label: "Other income" },
  { key: "deductions", label: "Reliefs and deductions" },
  { key: "studentLoan", label: "Student loans" },
];
