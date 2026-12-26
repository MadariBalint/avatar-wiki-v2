"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { Heading } from "@/lib/headings";

/** The id of the section being read: the last heading above the upper screen. */
function useCurrentSection(headings: Heading[]) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const { scrollHeight } = document.documentElement;
      const atEnd = window.innerHeight + window.scrollY >= scrollHeight - 2;
      let found: string | undefined;
      for (const { id } of headings) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        // At the very end, the last visible heading counts.
        const line = atEnd ? window.innerHeight : 160;
        if (top !== undefined && top <= line) found = id;
      }
      setCurrent(found);
    };
    const schedule = () => {
      frame ||= window.requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  return current;
}

function Links({
  headings,
  current,
  onPick,
}: {
  headings: Heading[];
  current?: string;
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
            aria-current={h.id === current ? "location" : undefined}
            className="flex min-h-10 items-center rounded-lg py-1 text-sm leading-snug text-sky-800 hover:underline aria-[current=location]:bg-sky-200 aria-[current=location]:font-bold"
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
  const current = useCurrentSection(headings);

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
            current={current}
            onPick={() => details.current?.removeAttribute("open")}
          />
        </div>
      </details>
      <div className="hidden lg:block">
        <p className="mb-1 text-sm font-bold">Contents</p>
        <Links headings={headings} current={current} />
      </div>
    </nav>
  );
}
