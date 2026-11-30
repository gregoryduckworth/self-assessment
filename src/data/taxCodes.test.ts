import { describe, expect, it } from "vitest";
import { parseTaxCode } from "./taxCodes";

describe("parseTaxCode", () => {
  it.each([
    { code: "1257L", allowance: 12570 },
    { code: "1100T", allowance: 11000 },
    { code: "K475", allowance: -4750 },
    { code: "BR", allowance: 0 },
    { code: "0T", allowance: 0 },
  ])("reads $code as an allowance of $allowance", ({ code, allowance }) => {
    expect(parseTaxCode(code).allowance).toBe(allowance);
  });

  it.each(["", "XYZ", "12A"])("does not recognise '%s' as a tax code", (code) => {
    expect(parseTaxCode(code).isRecognised).toBe(false);
  });

  it("marks NT as a no-tax code", () => {
    expect(parseTaxCode("NT").isNoTax).toBe(true);
  });

  it.each([
    { code: "1383M", marriageAllowance: "received" },
    { code: "1131N", marriageAllowance: "transferred" },
    { code: "1257L", marriageAllowance: null },
  ])(
    "reads the Marriage Allowance in $code as $marriageAllowance",
    ({ code, marriageAllowance }) => {
      expect(parseTaxCode(code).marriageAllowance).toBe(marriageAllowance);
    },
  );

  it("recognises a Scottish code", () => {
    expect(parseTaxCode("S1257L").isScottish).toBe(true);
  });

  it("recognises a Welsh code", () => {
    expect(parseTaxCode("C1257L").isWelsh).toBe(true);
  });

  it.each(["1257L W1", "1257LM1", "1257LX"])(
    "treats %s as an emergency (non-cumulative) code",
    (code) => {
      expect(parseTaxCode(code).isNonCumulative).toBe(true);
    },
  );
});
