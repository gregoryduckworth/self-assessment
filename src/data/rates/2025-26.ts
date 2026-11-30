import type { TaxRates } from "../../types/tax";

// Source: GOV.UK Income Tax rates and allowances for current and previous tax years
// https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past
export const RATES_2025_26 = {
  taxYear: "2025-26",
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
  // Class 2 NI remains abolished
  class2NIRate: 0,
  class2NISmallProfitsThreshold: 0,
  class2NIWeeklyRate: 0,
  class4NILowerProfitsLimit: 12570,
  class4NIUpperProfitsLimit: 50270,
  class4NIRate: 0.06,
  class4NIUpperRate: 0.02,
  employeeNILowerEarningsLimit: 6500, // £125/week
  employeeNIPrimaryThreshold: 12570,
  employeeNIUpperEarningsLimit: 50270,
  employeeNIRate: 0.08,
  employeeNIUpperRate: 0.02,
  studentLoanPlan1Threshold: 26065, // Uprated by RPI
  studentLoanPlan2Threshold: 28470, // Uprated
  studentLoanPlan4Threshold: 32745, // Uprated
  studentLoanPlan5Threshold: null, // Plan 5 repayments start in April 2026
  studentLoanPostgradThreshold: 21000, // Frozen
  studentLoanRate: 0.09,
  studentLoanPostgradRate: 0.06,
  marriageAllowance: 1260,
  blindPersonsAllowance: 3130,
  fullNewStatePensionWeekly: 230.25,
  furnishedHolidayLetsRegime: false,
  changes: [
    {
      date: "April 2025",
      description:
        "Income tax bands remain frozen at 2021 levels until at least April 2028 (fiscal drag)",
      impact: "negative",
    },
    {
      date: "April 2025",
      description:
        "Furnished holiday lettings regime abolished: holiday lets are now taxed like other property income, and mortgage interest gets the 20% tax credit instead of being fully deductible",
      impact: "negative",
    },
    {
      date: "April 2025",
      description:
        "Employer NI rate increased from 13.8% to 15% (impacts take-home for some)",
      impact: "negative",
    },
    {
      date: "April 2025",
      description:
        "Employer NI Secondary Threshold reduced from £9,100 to £5,000 per year",
      impact: "negative",
    },
    {
      date: "April 2025",
      description:
        "Employment Allowance for employers increased from £5,000 to £10,500",
      impact: "positive",
    },
    {
      date: "April 2025",
      description:
        "Student loan Plan 1, Plan 2 and Plan 4 repayment thresholds uprated with inflation",
      impact: "positive",
    },
    {
      date: "April 2025",
      description: "Blind Person's Allowance increased to £3,130",
      impact: "positive",
    },
    {
      date: "April 2025",
      description: "ISA annual subscription limit remains at £20,000",
      impact: "neutral",
    },
  ],
} satisfies TaxRates;
