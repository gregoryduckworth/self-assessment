import type {
  SelfAssessmentInputs,
  TaxCalculationResult,
  TaxBandResult,
  StudentLoanRepayments,
  TaxRates,
} from "../types/tax";
import { TAX_RATES_BY_YEAR } from "../data/rates";
import { parseTaxCode } from "../data/taxCodes";
import { formatRate as pct, formatTaxYear } from "./format";

/** A rate band, ending at `upTo` pounds of taxable income. */
interface RateBand {
  name: string;
  upTo: number;
  rate: number;
}

/**
 * Taxes `amount` of income that sits on top of `start` pounds of taxable
 * income already placed in the bands. Income is stacked in HMRC's order
 * (non-savings, then savings, then dividends), so each kind starts where the
 * one before it ended.
 */
function taxSlice(
  start: number,
  amount: number,
  bands: RateBand[],
): TaxBandResult[] {
  const results: TaxBandResult[] = [];
  let position = start;
  let left = amount;
  for (const band of bands) {
    if (left <= 0) break;
    const inBand = Math.min(left, Math.max(0, band.upTo - position));
    if (inBand > 0) {
      results.push({
        name: band.name,
        income: inBand,
        rate: band.rate,
        tax: inBand * band.rate,
      });
      position += inBand;
      left -= inBand;
    }
  }
  return results;
}

/**
 * Takes a relief or allowance off incomes in order (non-savings, savings,
 * dividends, as HMRC sets them), carrying whatever one can't absorb on to the
 * next. Returns what's left of each income and any relief left unused.
 */
function setAgainst(
  amount: number,
  incomes: [number, number, number],
): { left: [number, number, number]; unused: number } {
  let remaining = amount;
  const left = incomes.map((income) => {
    const used = Math.min(income, remaining);
    remaining -= used;
    return income - used;
  }) as [number, number, number];
  return { left, unused: remaining };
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

  // Employment income: P60 taxable pay is already after net pay pension
  // contributions and salary sacrifice, so those aren't taken off again.
  const totalEmploymentIncome = Math.max(
    0,
    inputs.employment.grossSalary +
      inputs.employment.benefitsInKind -
      inputs.employment.expenses,
  );

  // Self-employment profit, before any trading losses
  const seProfitBeforeLosses = inputs.selfEmployment.usesTradingAllowance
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
    seProfitBeforeLosses +
    totalPropertyIncome +
    totalSavingsIncome +
    totalDividendIncome +
    totalOtherIncome;

  // Relief at source pension contributions and Gift Aid are paid net of basic
  // rate tax. Grossed up, they extend the basic and higher rate bands and are
  // taken off income for the Personal Allowance taper.
  const grossUp = (net: number) => Math.max(0, net) / (1 - rates.basicRate);
  const grossPersonalPension = grossUp(
    inputs.deductions.pensionContributionsRelief,
  );
  const giftAidGrossed = grossUp(inputs.deductions.giftAidDonations);
  const bandExtension = grossPersonalPension + giftAidGrossed;

  // ──────────────────────────────────────────────
  // 2. TRADING LOSSES
  // ──────────────────────────────────────────────

  // Losses are set against self-employment profit first, which also lowers
  // Class 4 NI. Anything left is set against other income, capped at the
  // greater of £50,000 and 25% of adjusted total income.
  const tradingLosses = Math.max(0, inputs.deductions.tradingLossRelief);
  const lossAgainstTrade = Math.min(tradingLosses, seProfitBeforeLosses);
  const seProfit = seProfitBeforeLosses - lossAgainstTrade;
  const lossLeftForOtherIncome = tradingLosses - lossAgainstTrade;
  const sidewaysLossCap = Math.max(
    50000,
    0.25 * (totalGrossIncome - grossPersonalPension),
  );
  const sidewaysLossAllowed = Math.min(lossLeftForOtherIncome, sidewaysLossCap);
  if (lossLeftForOtherIncome > sidewaysLossCap) {
    warnings.push(
      `Only £${Math.round(sidewaysLossCap).toLocaleString()} of trading losses can be set against your other income this year: the greater of £50,000 and 25% of your income. The rest can be carried forward.`,
    );
  }

  // ──────────────────────────────────────────────
  // 3. PERSONAL ALLOWANCE
  // ──────────────────────────────────────────────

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
  const untaxedEmploymentIncome = taxCode.isNoTax ? totalEmploymentIncome : 0;

  // Net income for each kind of income, after trading losses. Losses go
  // against non-savings income first, then savings, then dividends.
  const sideways = setAgainst(sidewaysLossAllowed, [
    totalEmploymentIncome -
      untaxedEmploymentIncome +
      seProfit +
      totalPropertyIncome +
      totalOtherIncome,
    totalSavingsIncome,
    totalDividendIncome,
  ]);
  const sidewaysLossUsed = sidewaysLossAllowed - sideways.unused;
  const tradingLossRelief = lossAgainstTrade + sidewaysLossUsed;
  if (sideways.unused > 0) {
    notes.push(
      `£${Math.round(sideways.unused).toLocaleString()} of trading losses is more than your income and can be carried forward.`,
    );
  }

  // The taper works on adjusted net income: income after losses, less
  // grossed-up personal pension contributions and Gift Aid. It removes £1 of
  // allowance for every £2 over £100,000.
  const adjustedNetIncome = Math.max(
    0,
    totalGrossIncome - tradingLossRelief - bandExtension,
  );
  const taperReduction =
    adjustedNetIncome > rates.personalAllowanceTaperThreshold
      ? Math.min(
          rates.personalAllowance,
          Math.floor(
            (adjustedNetIncome - rates.personalAllowanceTaperThreshold) / 2,
          ),
        )
      : 0;

  const formMarriageAllowance = inputs.deductions.marriageAllowance;
  const marriageAllowanceClaim =
    taxCode.marriageAllowance ?? formMarriageAllowance;
  const marriageAllowanceGiven =
    marriageAllowanceClaim === "transferred" ? rates.marriageAllowance : 0;
  const personalAllowance = Math.max(
    0,
    rates.personalAllowance - marriageAllowanceGiven - taperReduction,
  );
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

  // ──────────────────────────────────────────────
  // 4. TAXABLE INCOME
  // ──────────────────────────────────────────────

  // Allowances go against non-savings income first; any left over covers
  // savings and then dividends.
  const afterAllowances = setAgainst(
    personalAllowance + blindPersonsAllowanceAmount,
    sideways.left,
  );
  const [taxableNonSavings, savingsAfterAllowances, dividendsAfterAllowances] =
    afterAllowances.left;

  // Band edges in taxable income (after allowances). The basic rate band is a
  // fixed width (£37,700), so it must not move when the allowance changes.
  // Grossed-up Gift Aid and personal pension contributions push both the
  // basic and the additional rate thresholds up.
  const basicRateBand =
    rates.basicRateLimit - rates.personalAllowance + bandExtension;
  const higherRateBandTop = rates.higherRateLimit + bandExtension;

  // Everything counts towards the bands, including the parts taxed at 0%
  // (starting rate for savings, Personal Savings Allowance, Dividend
  // Allowance).
  const taxableIncomeForBanding =
    taxableNonSavings + savingsAfterAllowances + dividendsAfterAllowances;
  let marginalRateForSavings: number;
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

  // Savings: the starting rate covers savings within the first £5,000 of
  // taxable income, then the Personal Savings Allowance covers the next slice.
  const savingsStarterAvailable = Math.max(
    0,
    rates.savingsStarterRateLimit - taxableNonSavings,
  );
  const startingRateUsed = Math.min(
    savingsAfterAllowances,
    savingsStarterAvailable,
  );
  const psaUsed = Math.min(
    savingsAfterAllowances - startingRateUsed,
    personalSavingsAllowance,
  );
  const taxableSavings = savingsAfterAllowances - startingRateUsed - psaUsed;

  // Dividends: the Dividend Allowance covers the first slice.
  const dividendAllowanceUsed = Math.min(
    dividendsAfterAllowances,
    rates.dividendAllowance,
  );
  const taxableDividends = dividendsAfterAllowances - dividendAllowanceUsed;

  // ──────────────────────────────────────────────
  // 5. INCOME TAX CALCULATION
  // ──────────────────────────────────────────────

  const bandsFor = (
    prefix: string,
    basic: number,
    higher: number,
    additional: number,
  ): RateBand[] => [
    { name: `${prefix}Basic Rate (${pct(basic)})`, upTo: basicRateBand, rate: basic },
    { name: `${prefix}Higher Rate (${pct(higher)})`, upTo: higherRateBandTop, rate: higher },
    { name: `${prefix}Additional Rate (${pct(additional)})`, upTo: Infinity, rate: additional },
  ];

  const nonSavingsBands = taxSlice(
    0,
    taxableNonSavings,
    bandsFor("", rates.basicRate, rates.higherRate, rates.additionalRate),
  );
  const savingsBands = taxSlice(
    taxableNonSavings + startingRateUsed + psaUsed,
    taxableSavings,
    bandsFor("Savings ", rates.basicRate, rates.higherRate, rates.additionalRate),
  );
  const dividendBands = taxSlice(
    taxableNonSavings + savingsAfterAllowances + dividendAllowanceUsed,
    taxableDividends,
    bandsFor(
      "Dividend ",
      rates.dividendBasicRate,
      rates.dividendHigherRate,
      rates.dividendAdditionalRate,
    ),
  );

  const incomeTaxNonSavings = nonSavingsBands.reduce((s, b) => s + b.tax, 0);
  const incomeTaxSavings = savingsBands.reduce((s, b) => s + b.tax, 0);
  const incomeTaxDividends = dividendBands.reduce((s, b) => s + b.tax, 0);

  // Mortgage interest relief (Section 24) – basic rate tax credit on residential
  // finance costs, limited to the property profits for the year.
  const mortgageInterestRelief = fhlRegimeApplies
    ? 0 // Deducted in full from FHL profits above
    : Math.min(financeCosts, totalPropertyIncome) * rates.basicRate;

  // Basic rate relief on personal pension contributions is claimed by the
  // provider and added to the pot, so it isn't taken off the bill here.
  const pensionTaxRelief = grossPersonalPension * rates.basicRate;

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
  // 6. NATIONAL INSURANCE
  // ──────────────────────────────────────────────

  // Class 4 NI (self-employed), on profits after trading losses
  const class4NIBasic =
    Math.max(
      0,
      Math.min(seProfit, rates.class4NIUpperProfitsLimit) -
        rates.class4NILowerProfitsLimit,
    ) * rates.class4NIRate;
  const class4NIUpper =
    Math.max(0, seProfit - rates.class4NIUpperProfitsLimit) *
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
  // 7. STUDENT LOAN REPAYMENTS
  // ──────────────────────────────────────────────

  const totalIncomeForSL = totalEmploymentIncome + seProfit;

  // Holding more than one undergraduate plan doesn't add charges together:
  // you repay 9% of income over the lowest threshold you have. It's split so
  // each plan gets the income between its threshold and the next plan's.
  const plan5Due = rates.studentLoanPlan5Threshold !== null;
  if (inputs.studentLoan.hasPlan5 && !plan5Due) {
    notes.push(
      `Plan 5 repayments start in the 2026/27 tax year, so none are due for ${formatTaxYear(inputs.taxYear)}.`,
    );
  }
  const undergraduatePlans = (
    [
      ["plan1", inputs.studentLoan.hasPlan1, rates.studentLoanPlan1Threshold],
      ["plan2", inputs.studentLoan.hasPlan2, rates.studentLoanPlan2Threshold],
      ["plan4", inputs.studentLoan.hasPlan4, rates.studentLoanPlan4Threshold],
      ["plan5", inputs.studentLoan.hasPlan5, rates.studentLoanPlan5Threshold],
    ] as const
  )
    .flatMap(([plan, held, threshold]) =>
      held && threshold !== null ? [{ plan, threshold }] : [],
    )
    .toSorted((a, b) => a.threshold - b.threshold);

  const undergraduate = { plan1: 0, plan2: 0, plan4: 0, plan5: 0 };
  undergraduatePlans.forEach(({ plan, threshold }, i) => {
    const nextThreshold = undergraduatePlans[i + 1]?.threshold ?? Infinity;
    undergraduate[plan] =
      Math.max(0, Math.min(totalIncomeForSL, nextThreshold) - threshold) *
      rates.studentLoanRate;
  });
  const slPostgrad = inputs.studentLoan.hasPostgraduate
    ? Math.max(0, totalIncomeForSL - rates.studentLoanPostgradThreshold) *
      rates.studentLoanPostgradRate
    : 0;

  const studentLoanTotal =
    undergraduate.plan1 +
    undergraduate.plan2 +
    undergraduate.plan4 +
    undergraduate.plan5 +
    slPostgrad;
  // What the employer already took through payroll comes off what Self
  // Assessment collects. Any overpayment is refunded by the Student Loans
  // Company, not through the return.
  const studentLoanPaidThroughPayroll = Math.max(
    0,
    inputs.studentLoan.paidThroughPayroll,
  );
  if (studentLoanPaidThroughPayroll > studentLoanTotal) {
    notes.push(
      "More student loan was taken through payroll than is due for the year. The Student Loans Company refunds overpayments; they don't reduce your tax bill.",
    );
  }
  const studentLoanRepayments: StudentLoanRepayments = {
    ...undergraduate,
    postgraduate: slPostgrad,
    total: studentLoanTotal,
    paidThroughPayroll: studentLoanPaidThroughPayroll,
    dueThroughSelfAssessment: Math.max(
      0,
      studentLoanTotal - studentLoanPaidThroughPayroll,
    ),
  };

  // ──────────────────────────────────────────────
  // 8. TOTALS & EFFECTIVE RATES
  // ──────────────────────────────────────────────

  const totalTaxDue =
    totalIncomeTax + class4NI + employeeNI + studentLoanRepayments.total;
  const effectiveTaxRate =
    totalGrossIncome > 0 ? (totalTaxDue / totalGrossIncome) * 100 : 0;

  // Self Assessment balancing is based on SA liabilities, not employee Class 1
  // NI or student loan already collected through payroll.
  const selfAssessmentLiability =
    totalIncomeTax +
    class4NI +
    class2NI +
    studentLoanRepayments.dueThroughSelfAssessment;

  // Tax already paid via PAYE
  const taxPaidAtSource = inputs.employment.taxPaidAtSource;
  // Positive = owe HMRC; negative = refund due
  const taxOwedOrRefunded = selfAssessmentLiability - taxPaidAtSource;

  // Marginal rate
  let marginalRate = 0;
  if (taxableIncomeForBanding > higherRateBandTop) {
    marginalRate = rates.additionalRate;
  } else if (taxableIncomeForBanding > basicRateBand) {
    marginalRate = rates.higherRate;
  } else {
    marginalRate = rates.basicRate;
  }
  // Between £100,000 and the point the Personal Allowance runs out, each extra
  // £1 also removes 50p of allowance, which is then taxed too: 40% becomes 60%.
  if (
    adjustedNetIncome > rates.personalAllowanceTaperThreshold &&
    personalAllowance > 0
  ) {
    marginalRate *= 1.5;
  }

  // ──────────────────────────────────────────────
  // 9. PAYMENTS ON ACCOUNT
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

  // Warnings
  if (adjustedNetIncome > rates.personalAllowanceTaperThreshold) {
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
    seProfitBeforeLosses > 0 &&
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
    totalSelfEmploymentProfit: seProfitBeforeLosses,
    totalPropertyIncome,
    totalSavingsIncome,
    totalDividendIncome,
    totalOtherIncome,
    totalGrossIncome,

    personalAllowance,
    tradingLossRelief,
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

    bandExtension,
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
