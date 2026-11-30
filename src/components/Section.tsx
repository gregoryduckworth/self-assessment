import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

interface Props {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

/** A collapsible group of form fields. */
export function Section({ title, children, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();

  return (
    <section className="rounded-lg border border-rule bg-sheet">
      <h2>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left text-lg font-bold rounded-lg hover:bg-well transition-colors"
        >
          {title}
          <ChevronDown
            size={20}
            aria-hidden="true"
            className={`shrink-0 text-muted transition-transform ${open ? "" : "-rotate-90"}`}
          />
        </button>
      </h2>
      {open && (
        <div id={bodyId} className="px-5 pb-5 pt-1">
          {children}
        </div>
      )}
    </section>
  );
}
