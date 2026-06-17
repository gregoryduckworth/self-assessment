import { useState } from "react";
import { HelpCircle } from "lucide-react";
import { TAX_CODE_GUIDE, parseTaxCode } from "../data/taxRates";
import type { TaxCodeInfo } from "../types/tax";

interface Props {
  value: TaxCodeInfo;
  onChange: (v: TaxCodeInfo) => void;
}

export function TaxCodeInput({ value, onChange }: Props) {
  const [showGuide, setShowGuide] = useState(false);
  const parsed = parseTaxCode(value.code);

  const knownSuffix = Object.keys(TAX_CODE_GUIDE).find(
    (k) =>
      value.code.toUpperCase().endsWith(k) || value.code.toUpperCase() === k,
  );
  const description = knownSuffix ? TAX_CODE_GUIDE[knownSuffix] : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">Tax Code</label>
        <button
          type="button"
          onClick={() => setShowGuide(!showGuide)}
          className="text-gray-400 hover:text-blue-500 transition"
          title="Tax code guide"
        >
          <HelpCircle size={16} />
        </button>
      </div>

      <div className="flex gap-3">
        <input
          type="text"
          value={value.code}
          onChange={(e) =>
            onChange({ ...value, code: e.target.value.toUpperCase() })
          }
          placeholder="1257L"
          className="block w-32 rounded-md border border-gray-300 px-3 py-2 text-sm font-mono uppercase focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          maxLength={8}
        />
        <div className="flex-1 flex items-center">
          {description ? (
            <p className="text-xs text-blue-700 bg-blue-50 rounded px-2 py-1">
              {description}
            </p>
          ) : value.code ? (
            <p className="text-xs text-gray-500">
              Code-implied allowance (for reference):{" "}
              <strong>£{Math.max(0, parsed.allowance).toLocaleString()}</strong>
              {parsed.isScottish && " (Scottish rates)"}
              {parsed.isWelsh && " (Welsh rates)"}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium text-gray-700">
            Underpaid tax in code (earlier years)
          </label>
          <p className="text-xs text-gray-500 mb-1">
            Enter HMRC amount such as "Underpaid tax for earlier years in your tax code".
          </p>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">£</span>
            </div>
            <input
              type="number"
              min={0}
              step="0.01"
              value={value.additionalAllowance || ""}
              onChange={(e) =>
                onChange({
                  ...value,
                  additionalAllowance: parseFloat(e.target.value) || 0,
                })
              }
              className="block w-full rounded-md border border-gray-300 pl-7 pr-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      {showGuide && (
        <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs space-y-1 max-h-60 overflow-y-auto">
          <p className="font-semibold text-gray-700 mb-2">
            Common Tax Code Suffixes
          </p>
          {Object.entries(TAX_CODE_GUIDE).map(([code, desc]) => (
            <div key={code} className="flex gap-2">
              <span className="font-mono font-bold text-blue-700 w-8 shrink-0">
                {code}
              </span>
              <span className="text-gray-600">{desc}</span>
            </div>
          ))}
          <p className="text-gray-500 pt-2 border-t border-gray-200 mt-2">
            Standard code is <strong>1257L</strong> — Personal Allowance of
            £12,570.
          </p>
          <p className="text-gray-500">
            For Self Assessment, statutory personal allowance rules are used;
            PAYE coding adjustments are normally reflected in your tax paid figure.
          </p>
        </div>
      )}
    </div>
  );
}
