"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import SearchBox from "@/components/layout/SearchBox";
import SearchResultPicture from "@/components/SearchResultPicture";
import { suggestForPath } from "@/lib/search";
import { useSearchIndex } from "@/lib/useSearchIndex";

const subscribe = () => () => {};

/** Closest matches for the address, a search box and the way home. */
export default function NotFoundHelp() {
  const pathname = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => ""
  );
  const { index } = useSearchIndex(true);
  const suggestions = index ? suggestForPath(index, pathname) : [];

  return (
    <div className="mt-6 flex flex-col gap-4">
      {suggestions.length > 0 && (
        <section>
          <h2 className="font-papyrus text-xl">Did you mean</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {suggestions.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/${s.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-white p-2"
                >
                  <SearchResultPicture src={s.image} />
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <SearchBox inPage />
      <Link
        href="/"
        className="flex min-h-11 items-center justify-center rounded-xl bg-sky-800 px-4 text-white"
      >
        Go to the home page
      </Link>
    </div>
  );
}
