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
