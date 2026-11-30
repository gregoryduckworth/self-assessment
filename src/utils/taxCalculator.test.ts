import { describe, expect, it } from "vitest";
import { calculateTax } from "./taxCalculator";
import type { SelfAssessmentInputs, TaxYear } from "../types/tax";

/** A fresh, all-zero set of inputs for the given tax year. */
function makeInputs(taxYear: TaxYear = "2025-26"): SelfAssessmentInputs {
  return {
    taxYear,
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
}

/** £60,000 salary, £2,000 bank interest and £5,000 UK dividends. */
function higherRateSaver(taxYear: TaxYear): SelfAssessmentInputs {
  const inputs = makeInputs(taxYear);
  inputs.employment.grossSalary = 60000;
  inputs.savings.bankInterest = 2000;
  inputs.savings.ukDividends = 5000;
  return inputs;
}

/** A 2025-26 salary with the given PAYE tax code. */
function salaryWithCode(grossSalary: number, code: string): SelfAssessmentInputs {
  const inputs = makeInputs();
  inputs.employment.grossSalary = grossSalary;
  inputs.taxCode.code = code;
  return inputs;
}

describe("calculateTax", () => {
  describe("income tax on a £60k salary with savings and dividends", () => {
    it.each(["2024-25", "2025-26", "2026-27"] as const)(
      "charges 20% then 40% on employment income in %s",
      (year) => {
        const result = calculateTax(higherRateSaver(year));
        // £47,430 taxable: £37,700 at 20% + £9,730 at 40%
        expect(result.incomeTaxNonSavings).toBeCloseTo(11432, 2);
      },
    );

    it.each(["2024-25", "2025-26", "2026-27"] as const)(
      "charges 40% on interest above the £500 higher-rate savings allowance in %s",
      (year) => {
        const result = calculateTax(higherRateSaver(year));
        expect(result.incomeTaxSavings).toBeCloseTo(1500 * 0.4, 2);
      },
    );

    it.each([
      { year: "2024-25", rate: 0.3375 },
      { year: "2025-26", rate: 0.3375 },
      { year: "2026-27", rate: 0.3575 },
    ] as const)(
      "charges the $year dividend upper rate on dividends above the allowance",
      ({ year, rate }) => {
        const result = calculateTax(higherRateSaver(year));
        expect(result.incomeTaxDividends).toBeCloseTo(4500 * rate, 2);
      },
    );
  });

  it("charges the 10.75% dividend ordinary rate within the basic rate band in 2026-27", () => {
    const inputs = makeInputs("2026-27");
    inputs.employment.grossSalary = 20000;
    inputs.savings.ukDividends = 20000;

    const result = calculateTax(inputs);

    expect(result.incomeTaxDividends).toBeCloseTo(19500 * 0.1075, 2);
  });

  it("labels tax bands with the selected year's rates", () => {
    const result = calculateTax(higherRateSaver("2026-27"));

    expect(result.dividendBands.map((band) => band.name)).toEqual([
      "Dividend Higher Rate (35.75%)",
    ]);
  });

  describe("tax code", () => {
    it.each([
      // £27,430 taxable at 20%
      { code: "1257L", tax: 5486 },
      // £29,000 taxable at 20%
      { code: "1100L", tax: 5800 },
      // £45,000 taxable: £37,700 at 20% + £7,300 at 40%
      { code: "K500", tax: 10460 },
      // £40,000 taxable: £37,700 at 20% + £2,300 at 40%
      { code: "BR", tax: 8460 },
      { code: "0T", tax: 8460 },
      // Blank or unrecognised codes fall back to the standard £12,570
      { code: "", tax: 5486 },
      { code: "XYZ", tax: 5486 },
      // NT: the employment income is not taxed
      { code: "NT", tax: 0 },
    ])(
      "charges £$tax income tax on a £40k salary with code '$code'",
      ({ code, tax }) => {
        const result = calculateTax(salaryWithCode(40000, code));

        expect(result.incomeTaxNonSavings).toBeCloseTo(tax, 2);
      },
    );

    it("keeps the basic rate band at £37,700 when the code's allowance differs", () => {
      const result = calculateTax(salaryWithCode(60000, "1100L"));

      // £49,000 taxable: £37,700 at 20% + £11,300 at 40%
      expect(result.incomeTaxNonSavings).toBeCloseTo(12060, 2);
    });

    it.each([
      { code: "1257L", allowance: 7570 },
      { code: "1100L", allowance: 6000 },
    ])(
      "tapers the $code allowance by £1 for every £2 over £100,000",
      ({ code, allowance }) => {
        const result = calculateTax(salaryWithCode(110000, code));

        expect(result.personalAllowance).toBe(allowance);
      },
    );

    it("starts the additional rate at £125,140 of taxable income once the allowance is gone", () => {
      const result = calculateTax(salaryWithCode(150000, "1257L"));

      // £37,700 at 20% + £87,440 at 40% + £24,860 at 45%
      expect(result.incomeTaxNonSavings).toBeCloseTo(53703, 2);
    });

    it.each([
      // Taper only takes the allowance to nil: £130,000 taxable
      { code: "0T", tax: 44703 },
      { code: "BR", tax: 44703 },
      { code: "1100L", tax: 44703 },
      // Only the K amount is added: £135,000 taxable
      { code: "K500", tax: 46953 },
    ])(
      "doesn't turn the taper into extra income for '$code' on £130k",
      ({ code, tax }) => {
        const result = calculateTax(salaryWithCode(130000, code));

        expect(result.incomeTaxNonSavings).toBeCloseTo(tax, 2);
      },
    );

    it("warns when the code isn't recognised", () => {
      const result = calculateTax(salaryWithCode(40000, "XYZ"));

      expect(result.warnings).toContain(
        `Tax code "XYZ" wasn't recognised, so the standard £12,570 Personal Allowance is used.`,
      );
    });

    it("warns that Scottish rates aren't modelled for an S code", () => {
      const result = calculateTax(salaryWithCode(40000, "S1257L"));

      expect(result.warnings).toContain(
        "Scottish income tax rates aren't modelled yet, so rest-of-UK rates are used.",
      );
    });
  });

  describe("UK property income", () => {
    it("ignores mortgage interest when the property allowance is used", () => {
      const inputs = makeInputs();
      inputs.employment.grossSalary = 30000;
      inputs.property.rentReceived = 5000;
      inputs.property.mortgageInterest = 3000;
      inputs.property.usesPropertyAllowance = true;

      const result = calculateTax(inputs);

      expect(result.mortgageInterestRelief).toBe(0);
    });

    it("taxes rent minus the £1,000 allowance when the property allowance is used", () => {
      const inputs = makeInputs();
      inputs.employment.grossSalary = 30000;
      inputs.property.rentReceived = 5000;
      inputs.property.usesPropertyAllowance = true;

      const result = calculateTax(inputs);

      expect(result.totalPropertyIncome).toBe(4000);
    });

    it("limits the mortgage interest tax credit to 20% of property profits", () => {
      const inputs = makeInputs();
      inputs.employment.grossSalary = 30000;
      inputs.property.rentReceived = 5000;
      inputs.property.allowableExpenses = 3000;
      inputs.property.mortgageInterest = 4000;

      const result = calculateTax(inputs);

      expect(result.mortgageInterestRelief).toBeCloseTo(2000 * 0.2, 2);
    });

    it.each([
      { year: "2024-25", profit: 4000, credit: 0 }, // FHL: interest deducted in full
      { year: "2025-26", profit: 7000, credit: 600 }, // regime abolished: 20% credit
    ] as const)(
      "treats furnished holiday let finance costs under the $year rules",
      ({ year, profit, credit }) => {
        const inputs = makeInputs(year);
        inputs.employment.grossSalary = 30000;
        inputs.property.rentReceived = 10000;
        inputs.property.allowableExpenses = 3000;
        inputs.property.mortgageInterest = 3000;
        inputs.property.isFurnishedHolidayLet = true;

        const result = calculateTax(inputs);

        expect({
          profit: result.totalPropertyIncome,
          credit: result.mortgageInterestRelief,
        }).toEqual({ profit, credit });
      },
    );
  });

  describe("self-employment in 2026-27", () => {
    it("charges Class 4 NI at 6% on profits above £12,570", () => {
      const inputs = makeInputs("2026-27");
      inputs.selfEmployment.turnover = 40000;

      const result = calculateTax(inputs);

      expect(result.class4NI).toBeCloseTo((40000 - 12570) * 0.06, 2);
    });

    it("collects Plan 2 student loan at 9% above the £29,385 threshold", () => {
      const inputs = makeInputs("2026-27");
      inputs.selfEmployment.turnover = 40000;
      inputs.studentLoan.hasPlan2 = true;

      const result = calculateTax(inputs);

      expect(result.studentLoanRepayments.plan2).toBeCloseTo(
        (40000 - 29385) * 0.09,
        2,
      );
    });
  });
});
