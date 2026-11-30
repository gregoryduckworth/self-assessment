import { describe, expect, it } from "vitest";
import {
  formatAmount,
  formatMoney,
  formatRate,
  formatTaxYear,
  parseAmount,
  paymentDeadlines,
} from "./format";

describe("formatRate", () => {
  it.each([
    { rate: 0.4, expected: "40%" },
    { rate: 0.1075, expected: "10.75%" },
    { rate: 0.3935, expected: "39.35%" },
    { rate: 0, expected: "0%" },
  ])("formats $rate as $expected", ({ rate, expected }) => {
    expect(formatRate(rate)).toBe(expected);
  });
});

describe("formatTaxYear", () => {
  it("shows a tax year with a slash", () => {
    expect(formatTaxYear("2026-27")).toBe("2026/27");
  });
});

describe("formatMoney", () => {
  it.each([
    { n: 1234.5, expected: "£1,234.50" },
    { n: 0, expected: "£0.00" },
    { n: -9432, expected: "−£9,432.00" },
  ])("formats $n as $expected", ({ n, expected }) => {
    expect(formatMoney(n)).toBe(expected);
  });
});

describe("formatAmount", () => {
  it.each([
    { n: 55000, expected: "55,000" },
    { n: 1250.5, expected: "1,250.50" },
    { n: 0.99, expected: "0.99" },
  ])("formats $n as $expected", ({ n, expected }) => {
    expect(formatAmount(n)).toBe(expected);
  });
});

describe("parseAmount", () => {
  it.each([
    { text: "55,000", expected: 55000 },
    { text: "£1,250.50", expected: 1250.5 },
    { text: " 12 570 ", expected: 12570 },
    { text: ".5", expected: 0.5 },
    { text: "", expected: 0 },
  ])("reads $text as $expected", ({ text, expected }) => {
    expect(parseAmount(text)).toBe(expected);
  });

  it.each(["abc", "12a", "1.2.3", "-"])(
    "returns null for %s, which isn't a number",
    (text) => {
      expect(parseAmount(text)).toBeNull();
    },
  );
});

describe("paymentDeadlines", () => {
  it("puts 2025-26 payments in January and July 2027, towards 2026/27", () => {
    expect(paymentDeadlines("2025-26")).toEqual({
      january: "31 January 2027",
      july: "31 July 2027",
      nextTaxYear: "2026/27",
    });
  });

  it("handles a year that crosses a decade", () => {
    expect(paymentDeadlines("2029-30").nextTaxYear).toBe("2030/31");
  });
});
