import { Checkbox } from "./Checkbox";
import { CurrencyInput } from "./CurrencyInput";
import type { Deductions, MarriageAllowanceClaim } from "../types/tax";

const MARRIAGE_ALLOWANCE_OPTIONS: { claim: MarriageAllowanceClaim; label: string }[] = [
  { claim: "none", label: "Not claimed" },
  { claim: "transferred", label: "I transferred it" },
  { claim: "received", label: "I received it" },
];

interface Props {
  value: Deductions;
  onChange: (v: Deductions) => void;
  marriageAllowance: number;
  blindPersonsAllowance: number;
}

export function DeductionsSection({
  value,
  onChange,
  marriageAllowance,
  blindPersonsAllowance,
}: Props) {
  const set = <K extends keyof Deductions>(k: K, v: Deductions[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
        <CurrencyInput
          label="Gift Aid donations"
          value={value.giftAidDonations}
          onChange={(v) => set("giftAidDonations", v)}
          help="What you actually gave. Charities claim 25% on top, and higher-rate taxpayers get extra relief."
        />
        <CurrencyInput
          label="Personal pension contributions"
          value={value.pensionContributionsRelief}
          onChange={(v) => set("pensionContributionsRelief", v)}
          help="What you paid into a personal pension or SIPP (relief at source). Higher-rate taxpayers get extra relief."
        />
        <CurrencyInput
          label="Trading losses"
          value={value.tradingLossRelief}
          onChange={(v) => set("tradingLossRelief", v)}
          help="Self-employment losses to use this year. They come off your self-employed profit first, then your other income."
        />
      </div>

      <fieldset className="border-t border-rule pt-5">
        <legend className="float-left font-bold">
          Marriage Allowance (£{marriageAllowance.toLocaleString()})
        </legend>
        <p className="clear-left pt-1 text-sm text-muted">
          A partner earning less than the Personal Allowance can transfer £
          {marriageAllowance.toLocaleString()} of it to a basic-rate taxpayer,
          cutting their tax by £{(marriageAllowance * 0.2).toFixed(0)}. An M or
          N tax code overrides this choice.
        </p>
        <div className="mt-3 inline-flex flex-wrap rounded-md border border-rule p-0.5">
          {MARRIAGE_ALLOWANCE_OPTIONS.map(({ claim, label }) => {
            const selected = value.marriageAllowance === claim;
            return (
              <label
                key={claim}
                className={`cursor-pointer rounded px-3 py-1.5 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                  selected ? "bg-tint text-accent" : "text-muted hover:text-ink"
                }`}
              >
                <input
                  type="radio"
                  name="marriage-allowance"
                  value={claim}
                  checked={selected}
                  onChange={() => set("marriageAllowance", claim)}
                  className="sr-only"
                />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="border-t border-rule pt-5">
        <Checkbox
          label={`Blind Person's Allowance (£${blindPersonsAllowance.toLocaleString()})`}
          checked={value.blindPersonsAllowance}
          onChange={(v) => set("blindPersonsAllowance", v)}
          hint="If you're registered blind or severely sight impaired. It's added to your Personal Allowance."
        />
      </div>
    </div>
  );
}
