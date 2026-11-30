import { CurrencyInput } from "./CurrencyInput";
import type { Deductions } from "../types/tax";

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
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CurrencyInput
          label="Gift Aid Donations (net)"
          value={value.giftAidDonations}
          onChange={(v) => set("giftAidDonations", v)}
          help="Amount you actually paid to charity under Gift Aid. The government tops up by 25%. Higher/additional rate taxpayers can claim extra relief."
        />
        <CurrencyInput
          label="Personal Pension Contributions (relief at source)"
          value={value.pensionContributionsRelief}
          onChange={(v) => set("pensionContributionsRelief", v)}
          help="Net contributions to personal/SIPP pensions (not workplace). HMRC reclaims 20% basic rate relief. Higher rate taxpayers claim additional 20% here."
        />
        <CurrencyInput
          label="Trading Loss Relief"
          value={value.tradingLossRelief}
          onChange={(v) => set("tradingLossRelief", v)}
          help="Self-employment losses carried forward or set against other income"
        />
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Marriage Allowance — transferred to spouse (£
            {marriageAllowance.toLocaleString()})
          </label>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            If you earn less than £12,570, you can transfer £
            {marriageAllowance.toLocaleString()} of your Personal Allowance to a
            basic-rate-taxpaying spouse/civil partner — saving up to £
            {(marriageAllowance * 0.2).toFixed(0)} in tax.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                set(
                  "marriageAllowanceTransferred",
                  value.marriageAllowanceTransferred > 0
                    ? 0
                    : marriageAllowance,
                )
              }
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${
                value.marriageAllowanceTransferred > 0
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {value.marriageAllowanceTransferred > 0
                ? "Applied ✓"
                : "Apply Marriage Allowance"}
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-950 rounded-lg">
        <input
          type="checkbox"
          id="blindPersons"
          checked={value.blindPersonsAllowance}
          onChange={(e) => set("blindPersonsAllowance", e.target.checked)}
          className="w-4 h-4 mt-0.5 rounded-sm border-gray-300 dark:border-gray-700 text-blue-600 dark:text-blue-400"
        />
        <div>
          <label
            htmlFor="blindPersons"
            className="text-sm font-medium text-gray-700 dark:text-gray-200 cursor-pointer"
          >
            Blind Person's Allowance (£{blindPersonsAllowance.toLocaleString()})
          </label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Available if you are registered blind or severely sight-impaired.
            Adds to your personal allowance.
          </p>
        </div>
      </div>
    </div>
  );
}
