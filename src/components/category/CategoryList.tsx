"use client";

import EntryCard from "@/components/EntryCard";
import { groupAlphabetically } from "@/lib/featured";
import { normalizeText, startsAWord } from "@/lib/text";
import { TRAIT_LABELS } from "@/lib/traits";
import { useUrlParam } from "@/lib/useUrlParam";

export type CategoryListItem = {
  id: string;
  label: string;
  imageSrc: string | null;
  imageFocus?: string;
  names: string[];
  aliases: string[];
  traits: string[];
};

const letterId = (letter: string) =>
  `letter-${letter === "#" ? "other" : letter}`;

/** Nicknames only match from the start of a word, so "son" stays useful. */
function matches(item: CategoryListItem, needle: string) {
  return (
    !needle ||
    [item.label, ...item.names].some((v) =>
      normalizeText(v).includes(needle)
    ) ||
    item.aliases.some((alias) => startsAWord(alias, needle))
  );
}

/** A to Z grid with a filter box, trait chips and letter shortcuts. */
export default function CategoryList({
  title,
  items,
  wide = false,
}: {
  title: string;
  items: CategoryListItem[];
  /** Landscape cards, for places. */
  wide?: boolean;
}) {
  const [query, setQuery] = useUrlParam("q");
  const [chosen, setChosen] = useUrlParam("is");
  const selected = chosen ? chosen.split(",") : [];
  const needle = normalizeText(query);

  // A chip is only useful when it narrows the list.
  const chips = Object.keys(TRAIT_LABELS).filter((trait) => {
    const count = items.filter((item) => item.traits.includes(trait)).length;
    return count > 0 && count < items.length;
  });
  const groups = groupAlphabetically(
    items.filter(
      (item) =>
        matches(item, needle) &&
        selected.every((trait) => item.traits.includes(trait))
    )
  );

  function toggle(trait: string) {
    const next = selected.includes(trait)
      ? selected.filter((t) => t !== trait)
      : [...selected, trait];
    setChosen(next.join(","));
  }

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
      {chips.length > 1 && (
        <div
          role="group"
          aria-label="Show only"
          className="mt-2 flex flex-wrap gap-1"
        >
          {chips.map((trait) => (
            <button
              key={trait}
              type="button"
              aria-pressed={selected.includes(trait)}
              onClick={() => toggle(trait)}
              className="h-11 rounded-full border border-sky-600/40 bg-white px-4 text-sm aria-pressed:border-sky-800 aria-pressed:bg-sky-800 aria-pressed:text-white"
            >
              {TRAIT_LABELS[trait]}
            </button>
          ))}
        </div>
      )}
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
      <ul
        className={`mt-3 grid gap-3 ${wide ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"}`}
      >
        {groups.flatMap(({ letter, items: list }) =>
          list.map((item, i) => (
            <li
              key={item.id}
              id={i === 0 ? letterId(letter) : undefined}
              className="scroll-mt-2"
            >
              <EntryCard
                id={item.id}
                label={item.label}
                imageSrc={item.imageSrc}
                imageFocus={item.imageFocus}
                wide={wide}
              />
            </li>
          ))
        )}
      </ul>
    </>
  );
}
