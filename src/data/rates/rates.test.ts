import { describe, expect, it } from "vitest";
import { TAX_RATES_BY_YEAR, TAX_YEARS } from ".";
import type { TaxRates } from "../../types/tax";

// The types guarantee every year has every field. These tests catch values
// that are well-typed but wrong, such as 10.75 instead of 0.1075.
describe.each(TAX_YEARS)("%s rates", (year) => {
  const rates: TaxRates = TAX_RATES_BY_YEAR[year];

  it("stores every rate as a fraction between 0 and 1", () => {
    const outOfRange = Object.entries(rates).filter(
      ([key, value]) =>
        key.endsWith("Rate") &&
        typeof value === "number" &&
        (value < 0 || value >= 1),
    );

    expect(outOfRange).toEqual([]);
  });

  it("orders the income tax thresholds from lowest to highest", () => {
    expect([
      rates.personalAllowance,
      rates.basicRateLimit,
      rates.personalAllowanceTaperThreshold,
      rates.higherRateLimit,
    ]).toEqual(
      [
        rates.personalAllowance,
        rates.basicRateLimit,
        rates.personalAllowanceTaperThreshold,
        rates.higherRateLimit,
      ].toSorted((a, b) => a - b),
    );
  });

  it("orders the income tax rates from lowest to highest", () => {
    expect(rates.basicRate).toBeLessThan(rates.higherRate);
    expect(rates.higherRate).toBeLessThan(rates.additionalRate);
  });

  it("orders the dividend rates from lowest to highest", () => {
    expect(rates.dividendBasicRate).toBeLessThan(rates.dividendHigherRate);
    expect(rates.dividendHigherRate).toBeLessThan(rates.dividendAdditionalRate);
  });

  it("sets each NI lower limit below its upper limit", () => {
    expect(rates.employeeNIPrimaryThreshold).toBeLessThan(
      rates.employeeNIUpperEarningsLimit,
    );
    expect(rates.class4NILowerProfitsLimit).toBeLessThan(
      rates.class4NIUpperProfitsLimit,
    );
  });

  it("lists at least one tax change for the year", () => {
    expect(rates.changes.length).toBeGreaterThan(0);
  });
});
