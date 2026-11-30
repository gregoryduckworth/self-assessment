import type {
  SelfAssessmentInputs,
  TaxCalculationResult,
  TaxBandResult,
  StudentLoanRepayments,
  TaxRates,
} from "../types/tax";
import { TAX_RATES_BY_YEAR } from "../data/rates";
import { parseTaxCode } from "../data/taxCodes";
import { formatRate as pct } from "./format";

function calcTaxOnBands(
  income: number,
  bands: { from: number; to: number; rate: number; name: string }[],
): TaxBandResult[] {
  const results: TaxBandResult[] = [];
  for (const band of bands) {
    if (income <= 0) break;
    const taxableInBand = Math.max(0, Math.min(income, band.to - band.from));
    const tax = taxableInBand * band.rate;
    if (taxableInBand > 0) {
      results.push({
        name: band.name,
        income: taxableInBand,
        rate: band.rate,
        tax,
      });
    }
    income -= taxableInBand;
  }
  return results;
}

export function calculateTax(
  inputs: SelfAssessmentInputs,
): TaxCalculationResult {
  const rates: TaxRates =
    TAX_RATES_BY_YEAR[inputs.taxYear] ?? TAX_RATES_BY_YEAR["2026-27"];
  const notes: string[] = [];
  const warnings: string[] = [];

  // ──────────────────────────────────────────────
  // 1. INCOME CALCULATIONS
  // ──────────────────────────────────────────────

  // Employment income (use P60 taxable pay directly; expenses are deducted)
  const employeePersonalPension = inputs.employment.employeePensionContribution;
  const totalEmploymentIncome = Math.max(
    0,
    inputs.employment.grossSalary +
      inputs.employment.benefitsInKind -
      inputs.employment.expenses,
  );

  // Self-employment profit
  const seProfit = inputs.selfEmployment.usesTradingAllowance
    ? Math.max(0, inputs.selfEmployment.turnover - rates.tradingAllowance)
    : Math.max(
        0,
        inputs.selfEmployment.turnover -
          inputs.selfEmployment.allowableExpenses -
          inputs.selfEmployment.capitalAllowances,
      );
  const tradingAllowanceApplied = inputs.selfEmployment.usesTradingAllowance
    ? Math.min(inputs.selfEmployment.turnover, rates.tradingAllowance)
    : 0;

  // Property income. The property allowance replaces all expenses, including
  // finance costs, so expenses and mortgage interest only count without it.
  // Under the furnished holiday lettings regime (abolished April 2025) finance
  // costs were deducted in full rather than given as a 20% tax credit.
  const fhlRegimeApplies =
    rates.furnishedHolidayLetsRegime && inputs.property.isFurnishedHolidayLet;
  const financeCosts = inputs.property.usesPropertyAllowance
    ? 0
    : inputs.property.mortgageInterest;
  const rawPropertyIncome = inputs.property.rentReceived;
  let propertyAllowanceApplied = 0;
  let totalPropertyIncome = 0;
  if (
    rawPropertyIncome <= rates.propertyAllowance &&
    inputs.property.usesPropertyAllowance
  ) {
    // Exempt – under property allowance
    propertyAllowanceApplied = rawPropertyIncome;
    totalPropertyIncome = 0;
    notes.push(
      "Property income is fully covered by the £1,000 property allowance.",
    );
  } else if (
    inputs.property.usesPropertyAllowance &&
    rawPropertyIncome > rates.propertyAllowance
  ) {
    propertyAllowanceApplied = rates.propertyAllowance;
    totalPropertyIncome = rawPropertyIncome - rates.propertyAllowance;
    notes.push("Property allowance of £1,000 deducted from property income.");
  } else {
    totalPropertyIncome = Math.max(
      0,
      rawPropertyIncome -
        inputs.property.allowableExpenses -
        (fhlRegimeApplies ? financeCosts : 0),
    );
  }

  // Savings income
  const totalSavingsIncome = Math.max(
    0,
    inputs.savings.bankInterest +
      inputs.savings.buildingSocietyInterest +
      inputs.savings.otherSavingsIncome,
  );

  // Dividend income
  const totalDividendIncome = Math.max(
    0,
    inputs.savings.ukDividends + inputs.savings.foreignDividends,
  );

  // Other income
  const totalOtherIncome = Math.max(
    0,
    inputs.other.stateRetirementPension +
      inputs.other.otherPensions +
      inputs.other.rentalIncomeAbroad +
      inputs.other.miscellaneousIncome,
  );

  const totalGrossIncome =
    totalEmploymentIncome +
    seProfit +
    totalPropertyIncome +
    totalSavingsIncome +
    totalDividendIncome +
    totalOtherIncome;

  // ──────────────────────────────────────────────
  // 2. PERSONAL ALLOWANCE
  // ──────────────────────────────────────────────

  // Taper the statutory allowance by £1 for every £2 of income over £100,000
  const taperReduction =
    totalGrossIncome > rates.personalAllowanceTaperThreshold
      ? Math.min(
          rates.personalAllowance,
          Math.floor(
            (totalGrossIncome - rates.personalAllowanceTaperThreshold) / 2,
          ),
        )
      : 0;

  // The return always uses the statutory allowance, tapered above £100,000.
  // A tax code only sets how much PAYE takes during the year: HMRC lowers it
  // (or makes it a K code) to collect tax on things such as rent, company
  // benefits or untaxed interest. Those are taxed here where they're entered,
  // and the PAYE they caused is in the tax paid figure, so using the code's
  // allowance as well would tax them twice. An NT code is the exception: the
  // employment it applies to is not taxed at all.
  //
  // The Marriage Allowance does change the return. Transferring £1,260 to a
  // partner lowers the allowance; receiving it gives a basic-rate tax
  // reduction (below). An M or N code shows which, and wins over the choice
  // in Reliefs & Deductions if the two disagree.
  const taxCode = parseTaxCode(inputs.taxCode.code);
  const upperCode = inputs.taxCode.code.toUpperCase().trim();
  const formMarriageAllowance = inputs.deductions.marriageAllowance;
  const marriageAllowanceClaim =
    taxCode.marriageAllowance ?? formMarriageAllowance;
  const marriageAllowanceGiven =
    marriageAllowanceClaim === "transferred" ? rates.marriageAllowance : 0;
  const personalAllowance = Math.max(
    0,
    rates.personalAllowance - marriageAllowanceGiven - taperReduction,
  );
  const untaxedEmploymentIncome = taxCode.isNoTax ? totalEmploymentIncome : 0;
  const statutoryAllowance = `£${rates.personalAllowance.toLocaleString()}`;

  if (taxCode.isNoTax) {
    notes.push(
      "Tax code NT: your employment income is not taxed. Other income uses the standard Personal Allowance.",
    );
  } else if (taxCode.marriageAllowance === "transferred") {
    notes.push(
      `Tax code ${upperCode}: you've transferred £${rates.marriageAllowance.toLocaleString()} of your Personal Allowance to your partner, so your allowance is £${personalAllowance.toLocaleString()}.`,
    );
  } else if (taxCode.marriageAllowance === "received") {
    notes.push(
      `Tax code ${upperCode}: you receive £${rates.marriageAllowance.toLocaleString()} of your partner's Personal Allowance.`,
    );
  } else if (taxCode.isRecognised && taxCode.allowance !== rates.personalAllowance) {
    // BR, D0, D1 and 0T usually mean a second job or a new starter, not an
    // HMRC adjustment, so don't suggest the code is collecting other tax.
    const isAllowanceFreeCode = taxCode.allowance === 0 && !taxCode.isKCode;
    notes.push(
      isAllowanceFreeCode
        ? `Tax code ${upperCode} only changes the tax taken through PAYE. Your return uses the standard ${statutoryAllowance} Personal Allowance.`
        : `Tax code ${upperCode} only changes the tax taken through PAYE. Your return uses the standard ${statutoryAllowance} Personal Allowance, because what the code adjusts for (such as rent or company benefits) is taxed where you enter it.`,
    );
  } else if (!taxCode.isRecognised && inputs.taxCode.code.trim()) {
    warnings.push(`Tax code "${inputs.taxCode.code}" wasn't recognised.`);
  }

  if (
    taxCode.marriageAllowance &&
    formMarriageAllowance !== "none" &&
    formMarriageAllowance !== taxCode.marriageAllowance
  ) {
    warnings.push(
      `Tax code ${upperCode} shows the Marriage Allowance ${taxCode.marriageAllowance}, which doesn't match your choice in Reliefs & Deductions. The tax code is used.`,
    );
  }

  if (taxCode.isScottish) {
    warnings.push(
      "Scottish income tax rates aren't modelled yet, so rest-of-UK rates are used.",
    );
  }

  if (taperReduction > 0) {
    warnings.push(
      personalAllowance === 0
        ? "Your income over £100,000 has used up all of your Personal Allowance."
        : `Your Personal Allowance is reduced to £${personalAllowance.toLocaleString()} due to income over £100,000.`,
    );
  }

  // Blind person's allowance
  const blindPersonsAllowanceAmount = inputs.deductions.blindPersonsAllowance
    ? rates.blindPersonsAllowance
    : 0;

  // Pension contributions – increase effective personal allowance / basic rate band
  const pensionRelief =
    employeePersonalPension + inputs.deductions.pensionContributionsRelief;
  // Gift aid extends the basic rate band
  const giftAidGrossed = inputs.deductions.giftAidDonations / 0.8;

  // Band edges in taxable income (after allowances). The basic rate band is a
  // fixed width (£37,700), so it must not move when the allowance changes.
  const basicRateBand =
    rates.basicRateLimit -
    rates.personalAllowance +
    pensionRelief +
    giftAidGrossed;
  const higherRateBandTop = rates.higherRateLimit;

  // ──────────────────────────────────────────────
  // 3. NON-SAVINGS TAXABLE INCOME
  // ──────────────────────────────────────────────

  const nonSavingsGross =
    totalEmploymentIncome + seProfit + totalPropertyIncome + totalOtherIncome;
  const taxableNonSavings = Math.max(
    0,
    nonSavingsGross -
      untaxedEmploymentIncome -
      personalAllowance -
      blindPersonsAllowanceAmount,
  );

  // ──────────────────────────────────────────────
  // 4. SAVINGS INCOME – STARTER RATE & PSA
  // ──────────────────────────────────────────────

  // Starter rate band: applies if non-savings income is below PA + £5,000
  const savingsStarterAvailable = Math.max(
    0,
    rates.savingsStarterRateLimit - taxableNonSavings,
  );

  // Determine PSA based on marginal rate
  let marginalRateForSavings: number;
  const taxableIncomeForBanding =
    taxableNonSavings + totalSavingsIncome + totalDividendIncome;
  if (taxableIncomeForBanding > higherRateBandTop) {
    marginalRateForSavings = rates.additionalRate;
  } else if (taxableIncomeForBanding > basicRateBand) {
    marginalRateForSavings = rates.higherRate;
  } else {
    marginalRateForSavings = rates.basicRate;
  }

  const personalSavingsAllowance =
    marginalRateForSavings >= rates.additionalRate
      ? 0
      : marginalRateForSavings >= rates.higherRate
        ? rates.personalSavingsAllowanceHigher
        : rates.personalSavingsAllowanceBasic;

  // Marriage Allowance tax reduction. Only someone not liable above the basic
  // rate can receive it.
  const receivesMarriageAllowance = marriageAllowanceClaim === "received";
  const marriageAllowanceEligible = marginalRateForSavings <= rates.basicRate;
  const marriageAllowanceSaving =
    receivesMarriageAllowance && marriageAllowanceEligible
      ? rates.marriageAllowance * rates.basicRate
      : 0;
  if (receivesMarriageAllowance && !marriageAllowanceEligible) {
    warnings.push(
      `You can't receive the Marriage Allowance in a year you pay tax above the basic rate, so the £${(rates.marriageAllowance * rates.basicRate).toLocaleString()} tax reduction isn't applied.`,
    );
  }

  const savingsTaxFree = savingsStarterAvailable + personalSavingsAllowance;
  const taxableSavings = Math.max(0, totalSavingsIncome - savingsTaxFree);

  // ──────────────────────────────────────────────
  // 5. DIVIDEND INCOME
  // ──────────────────────────────────────────────

  const taxableDividends = Math.max(
    0,
    totalDividendIncome - rates.dividendAllowance,
  );

  // ──────────────────────────────────────────────
  // 6. INCOME TAX CALCULATION
  // ──────────────────────────────────────────────

  // Non-savings tax bands (stacked: non-savings first, then savings, then dividends)
  const nonSavingsBands = calcTaxOnBands(taxableNonSavings, [
    {
      name: `Basic Rate (${pct(rates.basicRate)})`,
      from: 0,
      to: basicRateBand,
      rate: rates.basicRate,
    },
    {
      name: `Higher Rate (${pct(rates.higherRate)})`,
      from: basicRateBand,
      to: higherRateBandTop,
      rate: rates.higherRate,
    },
    {
      name: `Additional Rate (${pct(rates.additionalRate)})`,
      from: higherRateBandTop,
      to: Infinity,
      rate: rates.additionalRate,
    },
  ]);

  // How much of the basic/higher rate band is already used by non-savings income?
  const higherRateBandWidth = Math.max(0, higherRateBandTop - basicRateBand);
  const nonSavingsUsedBasic = Math.min(taxableNonSavings, basicRateBand);
  const nonSavingsUsedHigher = Math.max(
    0,
    Math.min(taxableNonSavings - nonSavingsUsedBasic, higherRateBandWidth),
  );
  const remainingBasic = Math.max(0, basicRateBand - nonSavingsUsedBasic);
  const remainingHigher = Math.max(
    0,
    higherRateBandWidth - nonSavingsUsedHigher,
  );

  // Savings tax bands
  const savingsBands = calcTaxOnBands(taxableSavings, [
    {
      name: `Savings Basic Rate (${pct(rates.basicRate)})`,
      from: 0,
      to: remainingBasic,
      rate: rates.basicRate,
    },
    {
      name: `Savings Higher Rate (${pct(rates.higherRate)})`,
      from: 0,
      to: remainingHigher,
      rate: rates.higherRate,
    },
    {
      name: `Savings Additional Rate (${pct(rates.additionalRate)})`,
      from: 0,
      to: Infinity,
      rate: rates.additionalRate,
    },
  ]);

  const savingsUsedBasic = Math.min(taxableSavings, remainingBasic);
  const savingsUsedHigher = Math.max(
    0,
    Math.min(taxableSavings - savingsUsedBasic, remainingHigher),
  );
  const remainingBasicForDivs = Math.max(0, remainingBasic - savingsUsedBasic);
  const remainingHigherForDivs = Math.max(
    0,
    remainingHigher - savingsUsedHigher,
  );

  // Dividend tax bands
  const dividendBands = calcTaxOnBands(taxableDividends, [
    {
      name: `Dividend Basic Rate (${pct(rates.dividendBasicRate)})`,
      from: 0,
      to: remainingBasicForDivs,
      rate: rates.dividendBasicRate,
    },
    {
      name: `Dividend Higher Rate (${pct(rates.dividendHigherRate)})`,
      from: 0,
      to: remainingHigherForDivs,
      rate: rates.dividendHigherRate,
    },
    {
      name: `Dividend Additional Rate (${pct(rates.dividendAdditionalRate)})`,
      from: 0,
      to: Infinity,
      rate: rates.dividendAdditionalRate,
    },
  ]);

  const incomeTaxNonSavings = nonSavingsBands.reduce((s, b) => s + b.tax, 0);
  const incomeTaxSavings = savingsBands.reduce((s, b) => s + b.tax, 0);
  const incomeTaxDividends = dividendBands.reduce((s, b) => s + b.tax, 0);

  // Mortgage interest relief (Section 24) – basic rate tax credit on residential
  // finance costs, limited to the property profits for the year.
  const mortgageInterestRelief = fhlRegimeApplies
    ? 0 // Deducted in full from FHL profits above
    : Math.min(financeCosts, totalPropertyIncome) * rates.basicRate;

  // Gift Aid higher/additional rate relief
  const giftAidHigherRateRelief =
    giftAidGrossed * Math.max(0, marginalRateForSavings - rates.basicRate);

  // Pension tax relief (20% already applied at source for relief-at-source schemes)
  const pensionTaxRelief = pensionRelief * rates.basicRate;

  let totalIncomeTax =
    incomeTaxNonSavings +
    incomeTaxSavings +
    incomeTaxDividends -
    mortgageInterestRelief -
    marriageAllowanceSaving;

  totalIncomeTax = Math.max(0, totalIncomeTax);

  // Underpaid tax from earlier years included in current tax code (HMRC SA line item).
  const taxCodeAdjustment = Math.max(0, inputs.taxCode.additionalAllowance);
  totalIncomeTax += taxCodeAdjustment;

  // ──────────────────────────────────────────────
  // 7. NATIONAL INSURANCE
  // ──────────────────────────────────────────────

  // Class 4 NI (self-employed)
  const seNIableProfit = seProfit;
  const class4NIBasic =
    Math.max(
      0,
      Math.min(seNIableProfit, rates.class4NIUpperProfitsLimit) -
        rates.class4NILowerProfitsLimit,
    ) * rates.class4NIRate;
  const class4NIUpper =
    Math.max(0, seNIableProfit - rates.class4NIUpperProfitsLimit) *
    rates.class4NIUpperRate;
  const class4NI = class4NIBasic + class4NIUpper;

  // Class 2 NI (abolished April 2024)
  const class2NI = 0;

  if (seProfit > 0) {
    notes.push(
      `Class 2 NI has been abolished from April 2024. Class 4 NI at ${pct(rates.class4NIRate)} applies on self-employed profits.`,
    );
  }

  // Employee NI (Class 1) – only applies to employment income
  const employeeNIPrimary =
    Math.max(
      0,
      Math.min(
        inputs.employment.grossSalary,
        rates.employeeNIUpperEarningsLimit,
      ) - rates.employeeNIPrimaryThreshold,
    ) * rates.employeeNIRate;
  const employeeNIUpper =
    Math.max(
      0,
      inputs.employment.grossSalary - rates.employeeNIUpperEarningsLimit,
    ) * rates.employeeNIUpperRate;
  const employeeNI = employeeNIPrimary + employeeNIUpper;

  // ──────────────────────────────────────────────
  // 8. STUDENT LOAN REPAYMENTS
  // ──────────────────────────────────────────────

  const totalIncomeForSL = totalEmploymentIncome + seProfit;

  const slPlan1 = inputs.studentLoan.hasPlan1
    ? Math.max(0, totalIncomeForSL - rates.studentLoanPlan1Threshold) *
      rates.studentLoanRate
    : 0;
  const slPlan2 = inputs.studentLoan.hasPlan2
    ? Math.max(0, totalIncomeForSL - rates.studentLoanPlan2Threshold) *
      rates.studentLoanRate
    : 0;
  const slPlan4 = inputs.studentLoan.hasPlan4
    ? Math.max(0, totalIncomeForSL - rates.studentLoanPlan4Threshold) *
      rates.studentLoanRate
    : 0;
  const slPlan5 = inputs.studentLoan.hasPlan5
    ? Math.max(0, totalIncomeForSL - rates.studentLoanPlan5Threshold) *
      rates.studentLoanRate
    : 0;
  const slPostgrad = inputs.studentLoan.hasPostgraduate
    ? Math.max(0, totalIncomeForSL - rates.studentLoanPostgradThreshold) *
      rates.studentLoanPostgradRate
    : 0;

  // Only the highest applicable plan (not Plan 5 + Plan 2 stacked unless both active)
  const studentLoanRepayments: StudentLoanRepayments = {
    plan1: slPlan1,
    plan2: slPlan2,
    plan4: slPlan4,
    plan5: slPlan5,
    postgraduate: slPostgrad,
    total: slPlan1 + slPlan2 + slPlan4 + slPlan5 + slPostgrad,
  };

  // ──────────────────────────────────────────────
  // 9. TOTALS & EFFECTIVE RATES
  // ──────────────────────────────────────────────

  const totalTaxDue =
    totalIncomeTax + class4NI + employeeNI + studentLoanRepayments.total;
  const effectiveTaxRate =
    totalGrossIncome > 0 ? (totalTaxDue / totalGrossIncome) * 100 : 0;

  // Self Assessment balancing is based on SA liabilities, not employee Class 1 NI.
  const selfAssessmentLiability =
    totalIncomeTax + class4NI + class2NI + studentLoanRepayments.total;

  // Tax already paid via PAYE
  const taxPaidAtSource = inputs.employment.taxPaidAtSource;
  // Positive = owe HMRC; negative = refund due
  const taxOwedOrRefunded = selfAssessmentLiability - taxPaidAtSource;

  if (taxPaidAtSource > 0 && taxOwedOrRefunded < 0) {
    notes.push(
      `You have overpaid tax by £${Math.abs(taxOwedOrRefunded).toLocaleString("en-GB", { maximumFractionDigits: 2 })}. HMRC will refund this after you submit your return.`,
    );
  }

  // Marginal rate
  let marginalRate = 0;
  const totalTaxableForMarginal =
    taxableNonSavings + taxableSavings + taxableDividends;
  if (totalTaxableForMarginal > higherRateBandTop) {
    marginalRate = rates.additionalRate;
  } else if (totalTaxableForMarginal > basicRateBand) {
    marginalRate = rates.higherRate;
  } else {
    marginalRate = rates.basicRate;
  }

  // ──────────────────────────────────────────────
  // 10. PAYMENTS ON ACCOUNT
  // ──────────────────────────────────────────────

  // Payments on account are based on the SA relevant amount after tax deducted
  // at source. This avoids charging POA when PAYE already covers the SA bill.
  const paymentOnAccountBase = Math.max(
    0,
    totalIncomeTax + class4NI - taxPaidAtSource,
  );
  const firstPaymentOnAccount =
    paymentOnAccountBase >= 1000 ? paymentOnAccountBase / 2 : 0;
  const secondPaymentOnAccount = firstPaymentOnAccount;
  const balancingPayment = paymentOnAccountBase;

  if (paymentOnAccountBase >= 1000) {
    notes.push(
      `Payments on account of £${firstPaymentOnAccount.toLocaleString("en-GB", { maximumFractionDigits: 2 })} are due on 31 Jan and 31 Jul.`,
    );
  }

  // Warnings
  if (totalGrossIncome > 100000) {
    warnings.push(
      "Consider making additional pension contributions to reduce income below £100,000 and restore your Personal Allowance.",
    );
  }
  if (
    inputs.property.rentReceived > 0 &&
    !inputs.property.usesPropertyAllowance &&
    inputs.property.allowableExpenses === 0
  ) {
    warnings.push(
      "You have property income but no expenses entered. Did you mean to use the property allowance?",
    );
  }
  if (
    seProfit > 0 &&
    inputs.selfEmployment.turnover < rates.tradingAllowance &&
    !inputs.selfEmployment.usesTradingAllowance
  ) {
    notes.push(
      "Your self-employment turnover is under £1,000 — you may be exempt using the trading allowance.",
    );
  }

  const totalTaxableIncome =
    taxableNonSavings + taxableSavings + taxableDividends;

  return {
    totalEmploymentIncome,
    totalSelfEmploymentProfit: seProfit,
    totalPropertyIncome,
    totalSavingsIncome,
    totalDividendIncome,
    totalOtherIncome,
    totalGrossIncome,

    personalAllowance,
    savingsStarterRateAllowance: savingsStarterAvailable,
    personalSavingsAllowance,
    dividendAllowance: rates.dividendAllowance,
    propertyAllowanceApplied,
    tradingAllowanceApplied,

    totalTaxableIncome,
    taxableNonSavingsIncome: taxableNonSavings,
    taxableSavingsIncome: taxableSavings,
    taxableDividendIncome: taxableDividends,

    incomeTaxNonSavings,
    incomeTaxSavings,
    incomeTaxDividends,
    taxCodeAdjustment,
    totalIncomeTax,

    nonSavingsBands,
    savingsBands,
    dividendBands,

    class4NI,
    class2NI,
    employeeNI,

    giftAidHigherRateRelief,
    pensionTaxRelief,
    mortgageInterestRelief,
    marriageAllowanceSaving,
    blindPersonsAllowance: blindPersonsAllowanceAmount,

    studentLoanRepayments,

    totalTaxDue,
    selfAssessmentLiability,
    taxPaidAtSource,
    taxOwedOrRefunded,
    effectiveTaxRate,
    marginalRate,

    firstPaymentOnAccount,
    secondPaymentOnAccount,
    balancingPayment,

    notes,
    warnings,
  };
}
