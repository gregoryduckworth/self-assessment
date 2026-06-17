import type { TaxRates } from "../types/tax";

export const TAX_RATES_2024_25: TaxRates = {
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
  studentLoanPlan5Threshold: 25000,
  studentLoanPostgradThreshold: 21000,
  studentLoanRate: 0.09,
  studentLoanPostgradRate: 0.06,
  marriageAllowance: 1260,
  blindPersonsAllowance: 3070,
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
      date: "April 2024",
      description:
        "Income tax thresholds remain frozen (fiscal drag continues)",
      impact: "negative",
    },
  ],
};

export const TAX_RATES_2025_26: TaxRates = {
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
  employeeNILowerEarningsLimit: 6396,
  employeeNIPrimaryThreshold: 12570,
  employeeNIUpperEarningsLimit: 50270,
  employeeNIRate: 0.08,
  employeeNIUpperRate: 0.02,
  studentLoanPlan1Threshold: 26065, // Uprated by RPI
  studentLoanPlan2Threshold: 28470, // Uprated
  studentLoanPlan4Threshold: 32745, // Uprated
  studentLoanPlan5Threshold: 25000, // Frozen
  studentLoanPostgradThreshold: 21000, // Frozen
  studentLoanRate: 0.09,
  studentLoanPostgradRate: 0.06,
  marriageAllowance: 1260,
  blindPersonsAllowance: 3130,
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
        "Student loan Plan 1 and Plan 2 repayment thresholds uprated with inflation",
      impact: "positive",
    },
    {
      date: "April 2025",
      description: "Blind Person's Allowance increased to £3,130",
      impact: "positive",
    },
    {
      date: "2025-26 onwards",
      description:
        "Inherited pension pots will be subject to inheritance tax from April 2027",
      impact: "negative",
    },
    {
      date: "April 2025",
      description: "ISA annual subscription limit remains at £20,000",
      impact: "neutral",
    },
    {
      date: "April 2026",
      description:
        "Two-year rule for agricultural property relief and business property relief from IHT will be reduced for assets over £1m",
      impact: "negative",
    },
  ],
};

export const TAX_RATES_BY_YEAR: Record<string, TaxRates> = {
  "2024-25": TAX_RATES_2024_25,
  "2025-26": TAX_RATES_2025_26,
};

// Common tax code explanations
export const TAX_CODE_GUIDE: Record<string, string> = {
  L: "You are entitled to the standard tax-free Personal Allowance",
  M: "Marriage Allowance – you have received 10% of your partner's Personal Allowance",
  N: "Marriage Allowance – you have transferred 10% of your Personal Allowance to your partner",
  T: "Other calculations are included in working out your Personal Allowance",
  BR: "All income from this source is taxed at the basic rate (20%)",
  D0: "All income from this source is taxed at the higher rate (40%)",
  D1: "All income from this source is taxed at the additional rate (45%)",
  NT: "You are not paying any tax on this income",
  S: "Your income or pension is taxed using the rates in Scotland",
  C: "Your income or pension is taxed using the rates in Wales",
  K: "You have income that is not being taxed another way and it's worth more than your tax-free allowance",
  "0T": "Your Personal Allowance has been used up, or you've started a new job and your employer doesn't have your details",
  W1: "You are on an emergency tax code (Week 1 basis)",
  M1: "You are on an emergency tax code (Month 1 basis)",
};

export function parseTaxCode(code: string): {
  allowance: number;
  isNonCumulative: boolean;
  isScottish: boolean;
  isWelsh: boolean;
  isKCode: boolean;
} {
  const upper = code.toUpperCase().trim();
  const isScottish = upper.startsWith("S");
  const isWelsh = upper.startsWith("C");
  const isNonCumulative =
    upper.endsWith("W1") || upper.endsWith("M1") || upper.endsWith("X");

  const stripped = upper.replace(/^[SC]/, "").replace(/(W1|M1|X)$/, "");

  // K codes: K followed by number – reduces personal allowance
  if (stripped.startsWith("K")) {
    const num = parseInt(stripped.slice(1), 10);
    if (!isNaN(num)) {
      return {
        allowance: -(num * 10),
        isNonCumulative,
        isScottish,
        isWelsh,
        isKCode: true,
      };
    }
    return {
      allowance: 0,
      isNonCumulative,
      isScottish,
      isWelsh,
      isKCode: true,
    };
  }

  // BR / D0 / D1 / NT / 0T codes
  if (
    stripped === "BR" ||
    stripped === "D0" ||
    stripped === "D1" ||
    stripped === "NT" ||
    stripped === "0T"
  ) {
    return {
      allowance: 0,
      isNonCumulative,
      isScottish,
      isWelsh,
      isKCode: false,
    };
  }

  // Standard codes like 1257L, 1000T, etc.
  const numMatch = stripped.match(/^(\d+)[A-Z]?$/);
  if (numMatch) {
    return {
      allowance: parseInt(numMatch[1], 10) * 10,
      isNonCumulative,
      isScottish,
      isWelsh,
      isKCode: false,
    };
  }

  return {
    allowance: 12570,
    isNonCumulative,
    isScottish,
    isWelsh,
    isKCode: false,
  };
}
