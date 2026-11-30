/** Formats a decimal rate as a percentage: 0.1075 → "10.75%", 0.4 → "40%". */
export function formatRate(rate: number): string {
  return `${parseFloat((rate * 100).toFixed(2))}%`;
}

/** Formats a tax year for display: "2026-27" → "2026/27". */
export function formatTaxYear(year: string): string {
  return year.replace("-", "/");
}
