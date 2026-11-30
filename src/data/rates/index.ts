import type { TaxRates, TaxYear } from "../../types/tax";
import { RATES_2024_25 } from "./2024-25";
import { RATES_2025_26 } from "./2025-26";
import { RATES_2026_27 } from "./2026-27";

/**
 * Every tax year in `TaxYear` must have a complete rates table here, stored
 * under its own year. The build fails if a year is missing, an unknown year is
 * added, a table is missing a field, or a table is filed under the wrong year.
 *
 * To add a year: add it to `TaxYear` in src/types/tax.ts, copy the latest file
 * in this folder, update every figure against GOV.UK, and register it below.
 */
type RatesRegistry = { [Y in TaxYear]: TaxRates & { taxYear: Y } };

export const TAX_RATES_BY_YEAR: RatesRegistry = {
  "2024-25": RATES_2024_25,
  "2025-26": RATES_2025_26,
  "2026-27": RATES_2026_27,
};

export const TAX_YEARS = Object.keys(TAX_RATES_BY_YEAR) as TaxYear[];
