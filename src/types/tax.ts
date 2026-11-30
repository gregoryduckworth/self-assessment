// UK Tax Types for Self Assessment

export interface EmploymentIncome {
  grossSalary: number;
  taxPaidAtSource: number;
  employerPensionContribution: number;
  employeePensionContribution: number;
  benefitsInKind: number;
  expenses: number;
}

export interface SelfEmploymentIncome {
  turnover: number;
  allowableExpenses: number;
  capitalAllowances: number;
  usesTradingAllowance: boolean;
}

export interface PropertyIncome {
  rentReceived: number;
  allowableExpenses: number;
  mortgageInterest: number;
  usesPropertyAllowance: boolean;
  isFurnishedHolidayLet: boolean;
}

export interface SavingsAndInvestments {
  bankInterest: number;
  buildingSocietyInterest: number;
  ukDividends: number;
  foreignDividends: number;
  otherSavingsIncome: number;
}

export interface OtherIncome {
  stateRetirementPension: number;
  otherPensions: number;
  rentalIncomeAbroad: number;
  capitalGains: number;
  miscellaneousIncome: number;
}

/** Whether the Marriage Allowance was given to, or received from, a partner. */
export type MarriageAllowanceClaim = "none" | "transferred" | "received";

export const MARRIAGE_ALLOWANCE_CLAIMS: readonly MarriageAllowanceClaim[] = [
  "none",
  "transferred",
  "received",
];

export interface Deductions {
  giftAidDonations: number;
  pensionContributionsRelief: number;
  marriageAllowance: MarriageAllowanceClaim;
  blindPersonsAllowance: boolean;
  tradingLossRelief: number;
}

export interface StudentLoan {
  hasPlan1: boolean;
  hasPlan2: boolean;
  hasPlan4: boolean;
  hasPlan5: boolean;
  hasPostgraduate: boolean;
  /** Student loan your employer already took through payroll (from your P60). */
  paidThroughPayroll: number;
}

export interface TaxCodeInfo {
  code: string;
  additionalAllowance: number;
}

export type StudentLoanPlan =
  | "plan1"
  | "plan2"
  | "plan4"
  | "plan5"
  | "postgraduate";

// Supported tax years. Each needs a rates file in src/data/rates/ registered in
// src/data/rates/index.ts; the build fails until it has one.
export type TaxYear = "2024-25" | "2025-26" | "2026-27";

export interface SelfAssessmentInputs {
  taxYear: TaxYear;
  taxCode: TaxCodeInfo;
  employment: EmploymentIncome;
  selfEmployment: SelfEmploymentIncome;
  property: PropertyIncome;
  savings: SavingsAndInvestments;
  other: OtherIncome;
  deductions: Deductions;
  studentLoan: StudentLoan;
  higherRateThresholdScotland: boolean;
}

export interface TaxBand {
  name: string;
  from: number;
  to: number;
  rate: number;
}

export interface TaxCalculationResult {
  // Income breakdown
  totalEmploymentIncome: number;
  totalSelfEmploymentProfit: number;
  totalPropertyIncome: number;
  totalSavingsIncome: number;
  totalDividendIncome: number;
  totalOtherIncome: number;
  totalGrossIncome: number;

  // Allowances and reliefs applied
  personalAllowance: number;
  /** Trading losses set against this year's income. */
  tradingLossRelief: number;
  savingsStarterRateAllowance: number;
  personalSavingsAllowance: number;
  dividendAllowance: number;
  propertyAllowanceApplied: number;
  tradingAllowanceApplied: number;

  // Taxable income
  totalTaxableIncome: number;
  taxableNonSavingsIncome: number;
  taxableSavingsIncome: number;
  taxableDividendIncome: number;

  // Tax calculations
  incomeTaxNonSavings: number;
  incomeTaxSavings: number;
  incomeTaxDividends: number;
  taxCodeAdjustment: number;
  totalIncomeTax: number;

  // Tax bands breakdown
  nonSavingsBands: TaxBandResult[];
  savingsBands: TaxBandResult[];
  dividendBands: TaxBandResult[];

  // NI
  class4NI: number;
  class2NI: number;
  employeeNI: number;

  // Reliefs
  /**
   * How far the basic and higher rate bands were extended by grossed-up Gift
   * Aid and personal pension contributions. This is how higher and additional
   * rate taxpayers get the rest of their relief.
   */
  bandExtension: number;
  /** Basic rate relief the pension provider claimed and added to the pot. */
  pensionTaxRelief: number;
  mortgageInterestRelief: number;
  marriageAllowanceSaving: number;
  blindPersonsAllowance: number;

  // Student loans
  studentLoanRepayments: StudentLoanRepayments;

  // Final figures
  totalTaxDue: number;
  selfAssessmentLiability: number;
  taxPaidAtSource: number;
  taxOwedOrRefunded: number;
  effectiveTaxRate: number;
  marginalRate: number;

  // Payment on account
  firstPaymentOnAccount: number;
  secondPaymentOnAccount: number;
  balancingPayment: number;

  // Notes & warnings
  notes: string[];
  warnings: string[];
}

export interface TaxBandResult {
  name: string;
  income: number;
  rate: number;
  tax: number;
}

export interface StudentLoanRepayments {
  plan1: number;
  plan2: number;
  plan4: number;
  plan5: number;
  postgraduate: number;
  /** Repayments due for the whole year, on all income. */
  total: number;
  /** Already taken through payroll. */
  paidThroughPayroll: number;
  /** Left to pay through Self Assessment. */
  dueThroughSelfAssessment: number;
}

export interface TaxRates {
  taxYear: TaxYear;
  personalAllowance: number;
  personalAllowanceTaperThreshold: number;
  basicRateLimit: number;
  higherRateLimit: number;
  basicRate: number;
  higherRate: number;
  additionalRate: number;
  savingsStarterRateLimit: number;
  savingsStarterRate: number;
  personalSavingsAllowanceBasic: number;
  personalSavingsAllowanceHigher: number;
  dividendAllowance: number;
  dividendBasicRate: number;
  dividendHigherRate: number;
  dividendAdditionalRate: number;
  propertyAllowance: number;
  tradingAllowance: number;
  capitalGainsAnnualExempt: number;
  class2NIRate: number;
  class2NISmallProfitsThreshold: number;
  class2NIWeeklyRate: number;
  class4NILowerProfitsLimit: number;
  class4NIUpperProfitsLimit: number;
  class4NIRate: number;
  class4NIUpperRate: number;
  employeeNILowerEarningsLimit: number;
  employeeNIPrimaryThreshold: number;
  employeeNIUpperEarningsLimit: number;
  employeeNIRate: number;
  employeeNIUpperRate: number;
  studentLoanPlan1Threshold: number;
  studentLoanPlan2Threshold: number;
  studentLoanPlan4Threshold: number;
  /** null in years before Plan 5 repayments began (April 2026). */
  studentLoanPlan5Threshold: number | null;
  studentLoanPostgradThreshold: number;
  studentLoanRate: number;
  studentLoanPostgradRate: number;
  marriageAllowance: number;
  blindPersonsAllowance: number;
  fullNewStatePensionWeekly: number;
  // Furnished holiday lettings regime (abolished from 6 April 2025)
  furnishedHolidayLetsRegime: boolean;
  changes: TaxChange[];
}

export interface TaxChange {
  date: string;
  description: string;
  impact: "positive" | "negative" | "neutral";
}
