import { describe, expect, it } from "vitest";
import { formatRate, formatTaxYear } from "./format";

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
