import type { TaxRates } from "../../types/tax";

// Source: Budget 2026 (28 October 2026), Overview of Tax Legislation and Rates,
// Annex A: rates and allowances
// https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances
export const RATES_2026_27 = {
  taxYear: "2026-27",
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
  dividendBasicRate: 0.1075, // Up from 8.75% from 6 April 2026
  dividendHigherRate: 0.3575, // Up from 33.75% from 6 April 2026
  dividendAdditionalRate: 0.3935,
  propertyAllowance: 1000,
  tradingAllowance: 1000,
  capitalGainsAnnualExempt: 3000,
  class2NIRate: 0,
  class2NISmallProfitsThreshold: 0,
  class2NIWeeklyRate: 0,
  class4NILowerProfitsLimit: 12570,
  class4NIUpperProfitsLimit: 50270,
  class4NIRate: 0.06,
  class4NIUpperRate: 0.02,
  employeeNILowerEarningsLimit: 6708, // £129/week
  employeeNIPrimaryThreshold: 12570,
  employeeNIUpperEarningsLimit: 50270,
  employeeNIRate: 0.08,
  employeeNIUpperRate: 0.02,
  studentLoanPlan1Threshold: 26900,
  studentLoanPlan2Threshold: 29385,
  studentLoanPlan4Threshold: 33795,
  studentLoanPlan5Threshold: 25000, // First year of Plan 5 repayments
  studentLoanPostgradThreshold: 21000,
  studentLoanRate: 0.09,
  studentLoanPostgradRate: 0.06,
  marriageAllowance: 1260,
  blindPersonsAllowance: 3250,
  fullNewStatePensionWeekly: 241.3,
  furnishedHolidayLetsRegime: false,
  changes: [
    {
      date: "April 2026",
      description:
        "Dividend tax rates up by 2 percentage points: ordinary rate 10.75% (was 8.75%) and upper rate 35.75% (was 33.75%). The additional rate stays at 39.35%",
      impact: "negative",
    },
    {
      date: "April 2026",
      description:
        "Personal Allowance (£12,570) and income tax and NI thresholds stay frozen, now until April 2031",
      impact: "negative",
    },
    {
      date: "April 2026",
      description:
        "Making Tax Digital for Income Tax starts for sole traders and landlords with qualifying income over £50,000, who must keep digital records and send quarterly updates",
      impact: "neutral",
    },
    {
      date: "April 2026",
      description:
        "Plan 5 student loan repayments begin, at 9% of income above £25,000",
      impact: "neutral",
    },
    {
      date: "April 2026",
      description:
        "Student loan thresholds uprated: Plan 1 £26,900, Plan 2 £29,385, Plan 4 £33,795",
      impact: "positive",
    },
    {
      date: "April 2026",
      description: "Blind Person's Allowance increased to £3,250",
      impact: "positive",
    },
    {
      date: "April 2026",
      description:
        "Full new State Pension rises 4.8% to £241.30 a week (£12,547.60 a year) under the triple lock",
      impact: "positive",
    },
    {
      date: "April 2027 (announced)",
      description:
        "Savings income tax rates rise to 24% basic, 44% higher and 49% additional (Budget 2025 plus a further 2 points at Budget 2026). The £1,000/£500 Personal Savings Allowance and £5,000 starting rate are unchanged",
      impact: "negative",
    },
    {
      date: "April 2027 (announced)",
      description:
        "New separate property income tax rates of 24% basic, 44% higher and 49% additional in England, Wales and Northern Ireland",
      impact: "negative",
    },
    {
      date: "April 2027 (announced)",
      description:
        "Plan 2 student loan repayment threshold frozen at £29,385 for 2027-28",
      impact: "negative",
    },
  ],
} satisfies TaxRates;
