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

export interface ParsedTaxCode {
  /** Allowance implied by the code; negative for K codes. */
  allowance: number;
  /** False when the code is empty or not in a format we understand. */
  isRecognised: boolean;
  isNonCumulative: boolean;
  isScottish: boolean;
  isWelsh: boolean;
  isKCode: boolean;
  /** NT: no tax is taken from the income this code applies to. */
  isNoTax: boolean;
  /** M: received a partner's Marriage Allowance. N: transferred it to them. */
  marriageAllowance: "received" | "transferred" | null;
}

export function parseTaxCode(code: string): ParsedTaxCode {
  const upper = code.toUpperCase().replace(/\s+/g, "");
  const isScottish = upper.startsWith("S");
  const isWelsh = upper.startsWith("C");
  const isNonCumulative =
    upper.endsWith("W1") || upper.endsWith("M1") || upper.endsWith("X");

  const stripped = upper.replace(/^[SC]/, "").replace(/(W1|M1|X)$/, "");
  const base = {
    isNonCumulative,
    isScottish,
    isWelsh,
    marriageAllowance: null,
  };

  // K codes: K followed by a number – income to add rather than an allowance
  const kMatch = stripped.match(/^K(\d+)$/);
  if (kMatch) {
    return {
      ...base,
      allowance: -(parseInt(kMatch[1], 10) * 10),
      isRecognised: true,
      isKCode: true,
      isNoTax: false,
    };
  }

  // BR / D0 / D1 / NT / 0T codes carry no allowance
  if (["BR", "D0", "D1", "NT", "0T"].includes(stripped)) {
    return {
      ...base,
      allowance: 0,
      isRecognised: true,
      isKCode: false,
      isNoTax: stripped === "NT",
    };
  }

  // Standard codes like 1257L, 1000T, etc.
  const numMatch = stripped.match(/^(\d+)([LMNT])$/);
  if (numMatch) {
    return {
      ...base,
      marriageAllowance:
        numMatch[2] === "M"
          ? "received"
          : numMatch[2] === "N"
            ? "transferred"
            : null,
      allowance: parseInt(numMatch[1], 10) * 10,
      isRecognised: true,
      isKCode: false,
      isNoTax: false,
    };
  }

  return {
    ...base,
    allowance: 0,
    isRecognised: false,
    isKCode: false,
    isNoTax: false,
  };
}
