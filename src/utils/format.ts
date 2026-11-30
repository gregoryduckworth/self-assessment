/** Formats a decimal rate as a percentage: 0.1075 → "10.75%", 0.4 → "40%". */
export function formatRate(rate: number): string {
  return `${parseFloat((rate * 100).toFixed(2))}%`;
}
