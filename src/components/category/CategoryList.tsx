"use client";

import { useState } from "react";

import EntryCard from "@/components/EntryCard";
import { groupAlphabetically } from "@/lib/featured";

export type CategoryListItem = {
  id: string;
  label: string;
  imageSrc: string | null;
  imageFocus?: string;
};

const letterId = (letter: string) =>
  `letter-${letter === "#" ? "other" : letter}`;

/** A to Z grid with a filter box and letter shortcuts. */
export default function CategoryList({
  title,
  items,
}: {
  title: string;
  items: CategoryListItem[];
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const groups = groupAlphabetically(
    items.filter((item) => item.label.toLowerCase().includes(needle))
  );

  return (
    <>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={`Filter ${title}`}
        placeholder={`Filter ${title}`}
        enterKeyHint="done"
        className="h-11 w-full appearance-none rounded-xl border-2 border-sky-600/40 bg-white px-3 text-base outline-none focus:border-sky-600 md:max-w-xs"
      />
      <nav aria-label="Jump to letter" className="mt-2 flex flex-wrap gap-1">
        {groups.map(({ letter }) => (
          <a
            key={letter}
            href={`#${letterId(letter)}`}
            className="flex h-11 min-w-11 items-center justify-center rounded-xl bg-white"
          >
            {letter}
          </a>
        ))}
      </nav>
      {groups.length === 0 && <p className="mt-6">No results found</p>}
      {/* One continuous grid; each letter jumps to its first card. */}
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {groups.flatMap(({ letter, items: list }) =>
          list.map((item, i) => (
            <li
              key={item.id}
              id={i === 0 ? letterId(letter) : undefined}
              className="scroll-mt-[calc(var(--header-h)+0.5rem)]"
            >
              <EntryCard {...item} />
            </li>
          ))
        )}
      </ul>
    </>
  );
}
