/** Formats a decimal rate as a percentage: 0.1075 → "10.75%", 0.4 → "40%". */
export function formatRate(rate: number): string {
  return `${parseFloat((rate * 100).toFixed(2))}%`;
}

/** Formats a tax year for display: "2026-27" → "2026/27". */
export function formatTaxYear(year: string): string {
  return year.replace("-", "/");
}

/** £1,234.50, or −£1,234.50 (with a true minus sign) for negative amounts. */
export function formatMoney(n: number): string {
  const amount = Math.abs(n).toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${n < 0 ? "−" : ""}£${amount}`;
}

/**
 * Formats an amount for an input field once the user has left it:
 * 55000 → "55,000", 1250.5 → "1,250.50". Pence are only shown when present.
 */
export function formatAmount(n: number): string {
  const hasPence = Math.round(n * 100) % 100 !== 0;
  return n.toLocaleString("en-GB", {
    minimumFractionDigits: hasPence ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

/**
 * Reads an amount typed by the user, ignoring £ signs, commas and spaces.
 * Returns `null` when the text isn't a number, and 0 when it's empty.
 */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[£,\s]/g, "");
  if (cleaned === "") return 0;
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null;
  return parseFloat(cleaned);
}

/**
 * The Self Assessment payment dates for a tax year. For 2025-26 the balance
 * and first payment on account are due on 31 January 2027, and the second
 * payment on account on 31 July 2027; both payments on account count towards
 * the following tax year, 2026/27.
 */
export function paymentDeadlines(taxYear: string): {
  january: string;
  july: string;
  nextTaxYear: string;
} {
  const start = parseInt(taxYear.slice(0, 4), 10);
  return {
    january: `31 January ${start + 2}`,
    july: `31 July ${start + 2}`,
    nextTaxYear: `${start + 1}/${String(start + 2).slice(2)}`,
  };
}
