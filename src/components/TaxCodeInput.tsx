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
  const codeHelpId = `${codeId}-help`;
  const guideId = `${codeId}-guide`;
  const parsed = parseTaxCode(value.code);

  // Prefer the longest matching suffix so e.g. "0T" isn't described as "T".
  const upperCode = value.code.toUpperCase().trim();
  const knownSuffix = Object.keys(TAX_CODE_GUIDE)
    .filter((k) => upperCode.endsWith(k))
    .toSorted((a, b) => b.length - a.length)[0];
  const description = knownSuffix ? TAX_CODE_GUIDE[knownSuffix] : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <label htmlFor={codeId} className="text-lg font-bold">
          Tax code
        </label>
        <button
          type="button"
          onClick={() => setShowGuide(!showGuide)}
          className="inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-accent hover:text-accent-strong"
          aria-expanded={showGuide}
          aria-controls={guideId}
        >
          <HelpCircle size={16} aria-hidden="true" />
          {showGuide ? "Hide the tax code guide" : "What do the letters mean?"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <input
          id={codeId}
          type="text"
          value={value.code}
          onChange={(e) =>
            onChange({ ...value, code: e.target.value.toUpperCase() })
          }
          placeholder="1257L"
          aria-describedby={codeHelpId}
          spellCheck={false}
          autoComplete="off"
          className="figures block w-36 rounded-md border border-rule bg-sheet px-3 py-2 text-xl font-bold tracking-wide uppercase placeholder:text-muted/60 focus:outline-none focus-visible:outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
          maxLength={8}
        />
        <div id={codeHelpId} className="min-w-48 flex-1 text-sm" aria-live="polite">
          {description && <p>{description}</p>}
          {value.code.trim() && (
            <p className={parsed.isRecognised ? "text-muted" : "text-caution"}>
              {!parsed.isRecognised ? (
                "We don't recognise this code. Check it against your P60 or payslip."
              ) : parsed.isNoTax ? (
                "Employment income is not taxed."
              ) : parsed.isKCode ? (
                <>
                  PAYE adds{" "}
                  <strong className="figures">£{(-parsed.allowance).toLocaleString()}</strong> to
                  your taxable pay
                </>
              ) : (
                <>
                  Tax-free pay through PAYE:{" "}
                  <strong className="figures">£{parsed.allowance.toLocaleString()}</strong>
                </>
              )}
              {parsed.isScottish && " (Scottish code)"}
              {parsed.isWelsh && " (Welsh code)"}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-rule pt-4 sm:grid-cols-2">
        <CurrencyInput
          label="Underpaid tax from earlier years"
          value={value.additionalAllowance}
          onChange={(v) => onChange({ ...value, additionalAllowance: v })}
          help={`Shown as "Underpaid tax for earlier years" on your tax code notice. Leave blank if there isn't one.`}
        />
      </div>

      {showGuide && (
        <div id={guideId} className="rounded-md bg-well p-4 text-sm">
          <p className="font-semibold mb-2">What the letters at the end mean</p>
          <dl className="grid grid-cols-[3rem_1fr] gap-x-3 gap-y-1 max-h-60 overflow-y-auto">
            {Object.entries(TAX_CODE_GUIDE).map(([code, desc]) => (
              <div key={code} className="contents">
                <dt className="font-bold">{code}</dt>
                <dd className="text-muted">{desc}</dd>
              </div>
            ))}
          </dl>
          <p className="text-muted pt-3 border-t border-rule mt-3">
            Standard code is <strong>1257L</strong> — Personal Allowance of
            £12,570.
          </p>
          <p className="text-muted mt-2">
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
