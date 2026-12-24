"use client";

import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";

/** Phones show the key facts and keep the rest one tap away. */
export default function FactsPanel({
  keyFacts,
  children,
}: {
  keyFacts: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl bg-white px-4 py-1 text-sm lg:py-3">
      <div className="divide-y divide-sky-100 lg:hidden">{keyFacts}</div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-12 w-full items-center justify-between border-t border-sky-100 lg:hidden"
      >
        {open ? "Fewer facts" : "All facts"}
        <ChevronDown
          size={18}
          aria-hidden
          className={open ? "rotate-180" : ""}
        />
      </button>
      <div className={open ? "block" : "hidden lg:block"}>{children}</div>
    </div>
  );
}
