import type { TaxRates } from "../../types/tax";

// Source: GOV.UK Income Tax rates and allowances for current and previous tax years
// https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past
export const RATES_2024_25 = {
  taxYear: "2024-25",
  personalAllowance: 12570,
  personalAllowanceTaperThreshold: 100000,
  basicRateLimit: 50270,
  higherRateLimit: 125140,
  basicRate: 0.2,
  higherRate: 0.4,
  additionalRate: 0.45,
  savingsStarterRateLimit: 5000,
  savingsStarterRate: 0.0,
  personalSavingsAllowanceBasic: 1000,
  personalSavingsAllowanceHigher: 500,
  dividendAllowance: 500,
  dividendBasicRate: 0.0875,
  dividendHigherRate: 0.3375,
  dividendAdditionalRate: 0.3935,
  propertyAllowance: 1000,
  tradingAllowance: 1000,
  capitalGainsAnnualExempt: 3000,
  // Class 2 NI was abolished from April 2024 for most self-employed
  class2NIRate: 0,
  class2NISmallProfitsThreshold: 0,
  class2NIWeeklyRate: 0,
  class4NILowerProfitsLimit: 12570,
  class4NIUpperProfitsLimit: 50270,
  class4NIRate: 0.06, // Reduced from 9% to 6% from April 2024
  class4NIUpperRate: 0.02,
  employeeNILowerEarningsLimit: 6396,
  employeeNIPrimaryThreshold: 12570,
  employeeNIUpperEarningsLimit: 50270,
  employeeNIRate: 0.08, // Reduced from 12% to 8% from Jan 2024
  employeeNIUpperRate: 0.02,
  studentLoanPlan1Threshold: 24990,
  studentLoanPlan2Threshold: 27295,
  studentLoanPlan4Threshold: 31395,
  studentLoanPlan5Threshold: null, // Plan 5 repayments start in April 2026
  studentLoanPostgradThreshold: 21000,
  studentLoanRate: 0.09,
  studentLoanPostgradRate: 0.06,
  marriageAllowance: 1260,
  blindPersonsAllowance: 3070,
  fullNewStatePensionWeekly: 221.2,
  furnishedHolidayLetsRegime: true,
  changes: [
    {
      date: "April 2024",
      description:
        "Class 2 National Insurance abolished for self-employed people with profits above the small profits threshold",
      impact: "positive",
    },
    {
      date: "April 2024",
      description:
        "Class 4 NI rate reduced from 9% to 6% on profits between £12,570 and £50,270",
      impact: "positive",
    },
    {
      date: "January 2024",
      description:
        "Employee Class 1 NI reduced from 12% to 10%, then further to 8% from April 2024",
      impact: "positive",
    },
    {
      date: "April 2024",
      description: "Dividend allowance reduced from £1,000 to £500",
      impact: "negative",
    },
    {
      date: "April 2024",
      description:
        "Capital gains tax annual exempt amount reduced from £6,000 to £3,000",
      impact: "negative",
    },
    {
      date: "30 October 2024",
      description:
        "Capital gains tax rates on non-property assets raised from 10%/20% to 18%/24%, matching the rates for residential property",
      impact: "negative",
    },
    {
      date: "April 2024",
      description:
        "Income tax thresholds remain frozen (fiscal drag continues)",
      impact: "negative",
    },
  ],
} satisfies TaxRates;
