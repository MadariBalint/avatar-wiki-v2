"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState, type KeyboardEvent } from "react";

import { searchEntries, type SearchRecord } from "@/lib/search";

type Props = {
  index: readonly SearchRecord[];
};

/** Autocomplete search. Arrow keys move, Enter opens, Escape closes. */
export default function SearchBox({ index }: Props) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [dismissed, setDismissed] = useState(false);

  const results = useMemo(() => searchEntries(index, query), [index, query]);
  const open = query.trim().length > 0 && !dismissed;

  function finish() {
    setQuery("");
    setActive(-1);
  }

  function openResult(result: SearchRecord) {
    router.push(`/${result.id}`);
    finish();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && results.length > 0) {
      event.preventDefault();
      setDismissed(false);
      setActive((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length > 0) {
      event.preventDefault();
      setDismissed(false);
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (event.key === "Enter") {
      const target = results[active] ?? results[0];
      if (target && open) {
        event.preventDefault();
        openResult(target);
      }
    } else if (event.key === "Escape") {
      if (open) {
        setDismissed(true);
        setActive(-1);
      } else {
        finish();
      }
    }
  }

  const border = focused ? "border-sky-600" : "border-sky-600/40";

  return (
    <div className="grow md:relative">
      <input
        type="search"
        role="combobox"
        aria-label="Search the wiki"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && active >= 0 ? `${listId}-${active}` : undefined
        }
        autoComplete="off"
        enterKeyHint="search"
        value={query}
        placeholder="Search"
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(-1);
          setDismissed(false);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={onKeyDown}
        /* 16px text: iOS zooms the whole page into anything smaller. */
        className={`h-11 w-full min-w-0 appearance-none rounded-xl border-2 bg-white px-3 text-base outline-none ${border}`}
      />
      {open && (
        <div
          id={listId}
          role="listbox"
          className="absolute inset-x-3 top-full max-h-[55dvh] overflow-y-auto overscroll-contain rounded-b-xl border-2 border-sky-600/40 bg-white px-2 py-1 shadow-lg md:inset-x-0"
        >
          {results.length > 0 ? (
            results.map((result, i) => (
              <Link
                key={result.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                href={`/${result.id}`}
                onClick={finish}
                onMouseEnter={() => setActive(i)}
                className={`flex min-h-11 flex-col justify-center rounded px-2 py-1 ${i === active ? "bg-sky-600/20" : ""}`}
              >
                <span>{result.label}</span>
                <small className="text-sky-900/70">{result.type}</small>
              </Link>
            ))
          ) : (
            <div className="px-2 py-3">No results found</div>
          )}
        </div>
      )}
    </div>
  );
}
