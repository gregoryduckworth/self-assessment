import type { SelfAssessmentInputs } from "../types/tax";

export const DEFAULT_INPUTS: SelfAssessmentInputs = {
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
    marriageAllowance: "none",
    blindPersonsAllowance: false,
    tradingLossRelief: 0,
  },
  studentLoan: {
    hasPlan1: false,
    hasPlan2: false,
    hasPlan4: false,
    hasPlan5: false,
    hasPostgraduate: false,
    paidThroughPayroll: 0,
  },
  higherRateThresholdScotland: false,
};

/** Optional sections the user can switch on; employment is always shown. */
export const DEFAULT_SECTIONS = {
  selfEmployment: false,
  property: false,
  savings: false,
  otherIncome: false,
  deductions: false,
  studentLoan: false,
};

export type EnabledSections = typeof DEFAULT_SECTIONS;
