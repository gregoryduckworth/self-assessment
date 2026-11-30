import { useId, useState } from "react";
import { HelpCircle } from "lucide-react";
import { TAX_CODE_GUIDE, parseTaxCode } from "../data/taxCodes";
import { CurrencyInput } from "./CurrencyInput";
import type { TaxCodeInfo } from "../types/tax";

interface Props {
  value: TaxCodeInfo;
  onChange: (v: TaxCodeInfo) => void;
}

export function TaxCodeInput({ value, onChange }: Props) {
  const [showGuide, setShowGuide] = useState(false);
  const codeId = useId();
  const parsed = parseTaxCode(value.code);

  // Prefer the longest matching suffix so e.g. "0T" isn't described as "T".
  const upperCode = value.code.toUpperCase().trim();
  const knownSuffix = Object.keys(TAX_CODE_GUIDE)
    .filter((k) => upperCode.endsWith(k))
    .toSorted((a, b) => b.length - a.length)[0];
  const description = knownSuffix ? TAX_CODE_GUIDE[knownSuffix] : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <label htmlFor={codeId} className="text-sm font-medium text-gray-700 dark:text-gray-200">
          Tax Code
        </label>
        <button
          type="button"
          onClick={() => setShowGuide(!showGuide)}
          className="text-gray-400 dark:text-gray-500 hover:text-blue-500 dark:hover:text-blue-400 transition"
          title="Tax code guide"
          aria-label="Tax code guide"
          aria-expanded={showGuide}
        >
          <HelpCircle size={16} />
        </button>
      </div>

      <div className="flex gap-3">
        <input
          id={codeId}
          type="text"
          value={value.code}
          onChange={(e) =>
            onChange({ ...value, code: e.target.value.toUpperCase() })
          }
          placeholder="1257L"
          className="block w-32 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-600 px-3 py-2 text-sm font-mono uppercase focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-hidden"
          maxLength={8}
        />
        <div className="flex-1 flex flex-col justify-center gap-1">
          {description && (
            <p className="text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 rounded-sm px-2 py-1">
              {description}
            </p>
          )}
          {value.code.trim() && (
            <p
              className="text-xs text-gray-500 dark:text-gray-400"
              aria-live="polite"
            >
              {!parsed.isRecognised ? (
                "Code not recognised."
              ) : parsed.isNoTax ? (
                "Employment income is not taxed."
              ) : parsed.isKCode ? (
                <>
                  PAYE adds{" "}
                  <strong>£{(-parsed.allowance).toLocaleString()}</strong> to
                  your taxable pay
                </>
              ) : (
                <>
                  PAYE allowance:{" "}
                  <strong>£{parsed.allowance.toLocaleString()}</strong>
                </>
              )}
              {parsed.isScottish && " (Scottish code)"}
              {parsed.isWelsh && " (Welsh code)"}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <CurrencyInput
          label="Underpaid tax in code (earlier years)"
          value={value.additionalAllowance}
          onChange={(v) => onChange({ ...value, additionalAllowance: v })}
          help={`The amount HMRC shows as "Underpaid tax for earlier years" in your tax code notice.`}
        />
      </div>

      {showGuide && (
        <div className="mt-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 p-3 text-xs space-y-1 max-h-60 overflow-y-auto">
          <p className="font-semibold text-gray-700 dark:text-gray-200 mb-2">
            Common Tax Code Suffixes
          </p>
          {Object.entries(TAX_CODE_GUIDE).map(([code, desc]) => (
            <div key={code} className="flex gap-2">
              <span className="font-mono font-bold text-blue-700 dark:text-blue-300 w-8 shrink-0">
                {code}
              </span>
              <span className="text-gray-600 dark:text-gray-300">{desc}</span>
            </div>
          ))}
          <p className="text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-gray-800 mt-2">
            Standard code is <strong>1257L</strong> — Personal Allowance of
            £12,570.
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            Your code only sets how much tax PAYE takes during the year. HMRC
            lowers it to collect tax on things like rent or company benefits,
            which are taxed here where you enter them, so your return uses the
            standard Personal Allowance (reduced if your income is over
            £100,000). The exception is Marriage Allowance: an N code lowers
            your allowance, and an M code reduces your tax.
          </p>
        </div>
      )}
    </div>
  );
}
