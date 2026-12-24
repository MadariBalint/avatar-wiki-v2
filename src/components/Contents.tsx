"use client";

import { ChevronDown } from "lucide-react";
import { useRef } from "react";

import type { Heading } from "@/lib/headings";

function Links({
  headings,
  onPick,
}: {
  headings: Heading[];
  onPick?: () => void;
}) {
  const top = Math.min(...headings.map((h) => h.level));
  return (
    <ul>
      {headings.map((h, i) => (
        <li key={`${h.id}-${i}`}>
          <a
            href={`#${h.id}`}
            onClick={onPick}
            className="flex min-h-10 items-center py-1 text-sm leading-snug text-sky-800 hover:underline"
            style={{ paddingLeft: `${(h.level - top) * 0.75}rem` }}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A bar that stays under the header on phones, a sidebar on wide screens. */
export default function Contents({ headings }: { headings: Heading[] }) {
  const details = useRef<HTMLDetailsElement>(null);

  return (
    <nav
      aria-label="Contents"
      className="max-lg:sticky max-lg:top-(--header-h) max-lg:z-30 max-lg:order-1 max-lg:-mx-4 max-lg:border-b max-lg:border-sky-200 max-lg:bg-white max-lg:px-4 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:max-h-[calc(100dvh-var(--header-h)-2rem)] lg:self-start lg:overflow-y-auto"
    >
      <details ref={details} className="group lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm [&::-webkit-details-marker]:hidden">
          Contents
          <ChevronDown
            size={18}
            aria-hidden
            className="group-open:rotate-180"
          />
        </summary>
        <div className="max-h-[50dvh] overflow-y-auto overscroll-contain pb-2">
          <Links
            headings={headings}
            onPick={() => details.current?.removeAttribute("open")}
          />
        </div>
      </details>
      <div className="hidden lg:block">
        <p className="mb-1 text-sm font-bold">Contents</p>
        <Links headings={headings} />
      </div>
    </nav>
  );
}
