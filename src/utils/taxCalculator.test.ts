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

/** £110,000 salary and £8,000 paid into a SIPP (£10,000 gross). */
function salaryWithSipp(): SelfAssessmentInputs {
  const inputs = salaryWithCode(110000, "1257L");
  inputs.deductions.pensionContributionsRelief = 8000;
  return inputs;
}

/** £20,000 self-employed profit with £5,000 of losses. */
function profitWithLoss(): SelfAssessmentInputs {
  const inputs = makeInputs();
  inputs.selfEmployment.turnover = 20000;
  inputs.deductions.tradingLossRelief = 5000;
  return inputs;
}

/** 2025-26 Plan 1 and Plan 2 on £50,000 of self-employed profit. */
function twoPlans(): SelfAssessmentInputs {
  const inputs = makeInputs();
  inputs.selfEmployment.turnover = 50000;
  inputs.studentLoan.hasPlan1 = true;
  inputs.studentLoan.hasPlan2 = true;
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
    // A code only steers PAYE; the return always gets the statutory allowance.
    it.each(["1257L", "1022L", "1100T", "K500", "BR", "D0", "0T", "", "XYZ"])(
      "charges £5,486 income tax on a £40k salary with code '%s'",
      (code) => {
        const result = calculateTax(salaryWithCode(40000, code));

        // £27,430 taxable at 20%
        expect(result.incomeTaxNonSavings).toBeCloseTo(5486, 2);
      },
    );

    it("doesn't tax employment income under an NT code", () => {
      const result = calculateTax(salaryWithCode(40000, "NT"));

      expect(result.incomeTaxNonSavings).toBe(0);
    });

    it.each(["1257L", "1022L", "K500", "0T"])(
      "tapers the statutory allowance by £1 for every £2 over £100,000 with code '%s'",
      (code) => {
        const result = calculateTax(salaryWithCode(110000, code));

        expect(result.personalAllowance).toBe(7570);
      },
    );

    it("doesn't tax rent twice when HMRC has coded it out of the allowance", () => {
      // PAYE under 1022L already collected 40% on the £2,350 coding
      // adjustment, so only the uncoded £250 of rental profit is still owed.
      const inputs = salaryWithCode(87261.76, "1022L");
      inputs.employment.taxPaidAtSource = 23272.8;
      inputs.property.rentReceived = 3600;
      inputs.property.usesPropertyAllowance = true;
      inputs.savings.bankInterest = 150;

      const result = calculateTax(inputs);

      // £77,291.76 taxable: £37,700 at 20% + £39,591.76 at 40% = £23,376.704
      expect(result.taxOwedOrRefunded).toBeCloseTo(103.904, 2);
    });

    it("takes the transferred Marriage Allowance off the allowance for an N code", () => {
      const result = calculateTax(salaryWithCode(40000, "1131N"));

      // £12,570 - £1,260 = £11,310; £28,690 taxable at 20%
      expect(result.incomeTaxNonSavings).toBeCloseTo(5738, 2);
    });

    it("reduces tax by £252 for the Marriage Allowance received under an M code", () => {
      const result = calculateTax(salaryWithCode(40000, "1383M"));

      // £5,486 on the statutory allowance, less 20% of £1,260
      expect(result.totalIncomeTax).toBeCloseTo(5234, 2);
    });

    it("gives the Marriage Allowance reduction once when an M code and the form both claim it", () => {
      const inputs = salaryWithCode(40000, "1383M");
      inputs.deductions.marriageAllowance = "received";

      const result = calculateTax(inputs);

      expect(result.marriageAllowanceSaving).toBeCloseTo(252, 2);
    });

    it("takes the Marriage Allowance off the allowance when the form says it was transferred", () => {
      const inputs = salaryWithCode(40000, "1257L");
      inputs.deductions.marriageAllowance = "transferred";

      const result = calculateTax(inputs);

      // £11,310 allowance; £28,690 taxable at 20%
      expect(result.incomeTaxNonSavings).toBeCloseTo(5738, 2);
    });

    it("reduces tax by £252 when the form says the Marriage Allowance was received", () => {
      const inputs = salaryWithCode(40000, "1257L");
      inputs.deductions.marriageAllowance = "received";

      const result = calculateTax(inputs);

      expect(result.totalIncomeTax).toBeCloseTo(5234, 2);
    });

    it.each([
      { code: "1383M", claim: "none" },
      { code: "1257L", claim: "received" },
    ] as const)(
      "gives a higher-rate taxpayer no Marriage Allowance reduction (code $code, form '$claim')",
      ({ code, claim }) => {
        const inputs = salaryWithCode(60000, code);
        inputs.deductions.marriageAllowance = claim;

        const result = calculateTax(inputs);

        expect(result.marriageAllowanceSaving).toBe(0);
      },
    );

    it("warns a higher-rate taxpayer that the Marriage Allowance reduction isn't applied", () => {
      const result = calculateTax(salaryWithCode(60000, "1383M"));

      expect(result.warnings).toContain(
        "You can't receive the Marriage Allowance in a year you pay tax above the basic rate, so the £252 tax reduction isn't applied.",
      );
    });

    it("uses the tax code when it disagrees with the form's Marriage Allowance choice", () => {
      const inputs = salaryWithCode(40000, "1131N");
      inputs.deductions.marriageAllowance = "received";

      const result = calculateTax(inputs);

      expect(result.personalAllowance).toBe(11310);
    });

    it("warns when the tax code and the form disagree about the Marriage Allowance", () => {
      const inputs = salaryWithCode(40000, "1131N");
      inputs.deductions.marriageAllowance = "received";

      const result = calculateTax(inputs);

      expect(result.warnings).toContain(
        "Tax code 1131N shows the Marriage Allowance transferred, which doesn't match your choice in Reliefs & Deductions. The tax code is used.",
      );
    });

    it("doesn't suggest a BR code is collecting other tax", () => {
      const result = calculateTax(salaryWithCode(40000, "BR"));

      expect(result.notes).toContain(
        "Tax code BR only changes the tax taken through PAYE. Your return uses the standard £12,570 Personal Allowance.",
      );
    });

    it("explains that a non-standard code only affects PAYE", () => {
      const result = calculateTax(salaryWithCode(40000, "1022L"));

      expect(result.notes).toContain(
        "Tax code 1022L only changes the tax taken through PAYE. Your return uses the standard £12,570 Personal Allowance, because what the code adjusts for (such as rent or company benefits) is taxed where you enter it.",
      );
    });

    it("starts the additional rate at £125,140 of taxable income once the allowance is gone", () => {
      const result = calculateTax(salaryWithCode(150000, "1257L"));

      // £37,700 at 20% + £87,440 at 40% + £24,860 at 45%
      expect(result.incomeTaxNonSavings).toBeCloseTo(53703, 2);
    });

    it.each([
      { salary: 40000, expected: 0.2, why: "basic rate" },
      { salary: 90000, expected: 0.4, why: "higher rate, below the taper" },
      { salary: 110000, expected: 0.6, why: "the allowance taper adds half again" },
      { salary: 150000, expected: 0.45, why: "additional rate, allowance gone" },
    ])("gives a marginal rate of $expected at £$salary ($why)", ({ salary, expected }) => {
      const result = calculateTax(salaryWithCode(salary, "1257L"));

      expect(result.marginalRate).toBeCloseTo(expected, 10);
    });

    it("warns when the code isn't recognised", () => {
      const result = calculateTax(salaryWithCode(40000, "XYZ"));

      expect(result.warnings).toContain(`Tax code "XYZ" wasn't recognised.`);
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
  describe("allowances left over after non-savings income", () => {
    it("lets the Personal Allowance and starting rate cover £15,000 of interest", () => {
      const inputs = makeInputs();
      inputs.savings.bankInterest = 15000;

      const result = calculateTax(inputs);

      // £12,570 allowance, then £2,430 within the £5,000 starting rate
      expect(result.incomeTaxSavings).toBe(0);
    });

    it("sets the unused Personal Allowance against dividends", () => {
      const inputs = makeInputs();
      inputs.savings.ukDividends = 20000;

      const result = calculateTax(inputs);

      // £20,000 - £12,570 allowance - £500 Dividend Allowance = £6,930 at 8.75%
      expect(result.incomeTaxDividends).toBeCloseTo(606.375, 2);
    });
  });

  describe("income taxed at 0% still uses up the bands", () => {
    it("fills the basic rate band with interest covered by the savings allowance", () => {
      const inputs = makeInputs();
      inputs.employment.grossSalary = 49270;
      inputs.savings.bankInterest = 1000;
      inputs.savings.ukDividends = 10000;

      const result = calculateTax(inputs);

      // £36,700 of pay, then £500 PSA at 0% and £500 at 20% use the last
      // £1,000 of the basic band, so taxable dividends are all higher rate.
      expect(result.incomeTaxDividends).toBeCloseTo(9500 * 0.3375, 2);
    });

    it("fills the basic rate band with dividends covered by the Dividend Allowance", () => {
      const inputs = makeInputs();
      inputs.employment.grossSalary = 49570; // £37,000 taxable
      inputs.savings.ukDividends = 1000;

      const result = calculateTax(inputs);

      // £500 allowance uses £37,000–£37,500; then £200 at 8.75%, £300 at 33.75%
      expect(result.incomeTaxDividends).toBeCloseTo(200 * 0.0875 + 300 * 0.3375, 2);
    });
  });

  describe("Personal Allowance taper", () => {
    it("keeps the full allowance when pension contributions bring adjusted net income to £100,000", () => {
      const result = calculateTax(salaryWithSipp());

      expect(result.personalAllowance).toBe(12570);
    });

    it("gives a 40% marginal rate when pension contributions avoid the taper", () => {
      const result = calculateTax(salaryWithSipp());

      expect(result.marginalRate).toBeCloseTo(0.4, 10);
    });

    it("tapers on income after Gift Aid", () => {
      const inputs = salaryWithCode(110000, "1257L");
      inputs.deductions.giftAidDonations = 4000; // £5,000 gross

      const result = calculateTax(inputs);

      // Adjusted net income £105,000: £2,500 of allowance lost
      expect(result.personalAllowance).toBe(10070);
    });
  });

  describe("pension contributions and Gift Aid", () => {
    it("gives no extra relief for workplace pension already taken off P60 pay", () => {
      const inputs = salaryWithCode(60000, "1257L");
      inputs.employment.employeePensionContribution = 5000;

      const result = calculateTax(inputs);

      // £47,430 taxable: £37,700 at 20% + £9,730 at 40%, as with no pension
      expect(result.incomeTaxNonSavings).toBeCloseTo(11432, 2);
    });

    it("extends the bands by personal pension contributions grossed up", () => {
      const inputs = salaryWithCode(60000, "1257L");
      inputs.deductions.pensionContributionsRelief = 4000; // £5,000 gross

      const result = calculateTax(inputs);

      // £42,700 at 20% + £4,730 at 40%
      expect(result.incomeTaxNonSavings).toBeCloseTo(10432, 2);
    });

    it("reports Gift Aid grossed up as the band extension", () => {
      const inputs = salaryWithCode(60000, "1257L");
      inputs.deductions.giftAidDonations = 800;

      const result = calculateTax(inputs);

      expect(result.bandExtension).toBeCloseTo(1000, 2);
    });

    it("raises the additional rate threshold by Gift Aid grossed up", () => {
      const inputs = salaryWithCode(200000, "1257L");
      inputs.deductions.giftAidDonations = 16000; // £20,000 gross

      const result = calculateTax(inputs);

      // £57,700 at 20% + £87,440 at 40% + £54,860 at 45%
      expect(result.incomeTaxNonSavings).toBeCloseTo(71203, 2);
    });
  });

  describe("trading losses", () => {
    it("takes losses off self-employed profit for income tax", () => {
      const result = calculateTax(profitWithLoss());

      // £15,000 - £12,570 = £2,430 at 20%
      expect(result.incomeTaxNonSavings).toBeCloseTo(486, 2);
    });

    it("takes losses off self-employed profit for Class 4 NI", () => {
      const result = calculateTax(profitWithLoss());

      expect(result.class4NI).toBeCloseTo((15000 - 12570) * 0.06, 2);
    });

    it("sets losses beyond the profit against other income", () => {
      const inputs = salaryWithCode(30000, "1257L");
      inputs.deductions.tradingLossRelief = 5000;

      const result = calculateTax(inputs);

      // £30,000 - £5,000 - £12,570 = £12,430 at 20%
      expect(result.incomeTaxNonSavings).toBeCloseTo(2486, 2);
    });

    it("caps losses against other income at 25% of income when that's over £50,000", () => {
      const inputs = salaryWithCode(300000, "1257L");
      inputs.deductions.tradingLossRelief = 100000;

      const result = calculateTax(inputs);

      expect(result.tradingLossRelief).toBe(75000);
    });
  });

  describe("student loans", () => {
    it("charges 9% once, over the lowest threshold, for two undergraduate plans", () => {
      const result = calculateTax(twoPlans());

      expect(result.studentLoanRepayments.total).toBeCloseTo(
        (50000 - 26065) * 0.09,
        2,
      );
    });

    it("puts income above the Plan 2 threshold towards Plan 2", () => {
      const result = calculateTax(twoPlans());

      expect(result.studentLoanRepayments.plan2).toBeCloseTo(
        (50000 - 28470) * 0.09,
        2,
      );
    });

    it("charges postgraduate loan on top of an undergraduate plan", () => {
      const inputs = makeInputs();
      inputs.selfEmployment.turnover = 50000;
      inputs.studentLoan.hasPlan2 = true;
      inputs.studentLoan.hasPostgraduate = true;

      const result = calculateTax(inputs);

      expect(result.studentLoanRepayments.total).toBeCloseTo(
        (50000 - 28470) * 0.09 + (50000 - 21000) * 0.06,
        2,
      );
    });

    it("doesn't collect student loan already taken through payroll", () => {
      const inputs = salaryWithCode(40000, "1257L");
      inputs.employment.taxPaidAtSource = 5486;
      inputs.studentLoan.hasPlan2 = true;
      inputs.studentLoan.paidThroughPayroll = (40000 - 28470) * 0.09;

      const result = calculateTax(inputs);

      expect(result.taxOwedOrRefunded).toBeCloseTo(0, 2);
    });

    it("doesn't refund student loan over-deducted through payroll", () => {
      const inputs = salaryWithCode(40000, "1257L");
      inputs.studentLoan.hasPlan2 = true;
      inputs.studentLoan.paidThroughPayroll = 5000;

      const result = calculateTax(inputs);

      expect(result.studentLoanRepayments.dueThroughSelfAssessment).toBe(0);
    });

    it.each([
      { year: "2024-25", expected: 0 },
      { year: "2025-26", expected: 0 },
      { year: "2026-27", expected: (35000 - 25000) * 0.09 },
    ] as const)("charges $expected of Plan 5 in $year", ({ year, expected }) => {
      const inputs = makeInputs(year);
      inputs.selfEmployment.turnover = 35000;
      inputs.studentLoan.hasPlan5 = true;

      const result = calculateTax(inputs);

      expect(result.studentLoanRepayments.plan5).toBeCloseTo(expected, 2);
    });
  });
});
