import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

interface Props {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  badge?: string;
}

export function Section({
  title,
  subtitle,
  children,
  defaultOpen = false,
  badge,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/60 transition"
      >
        <div className="flex items-center gap-3">
          <span className="font-semibold text-gray-800 dark:text-gray-100">{title}</span>
          {badge && (
            <span className="text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium">
              {badge}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {subtitle && (
            <span className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</span>
          )}
          {open ? (
            <ChevronDown size={18} className="text-gray-400 dark:text-gray-500" />
          ) : (
            <ChevronRight size={18} className="text-gray-400 dark:text-gray-500" />
          )}
        </div>
      </button>
      {open && (
        <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-800">
          <div className="pt-4">{children}</div>
        </div>
      )}
    </div>
  );
}
