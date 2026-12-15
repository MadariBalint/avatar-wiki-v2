"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState, type KeyboardEvent } from "react";

import { searchEntries, type SearchRecord } from "@/lib/search";

type Props = {
  index: readonly SearchRecord[];
  /** Called after a result was opened, or when Escape is pressed with an empty box. */
  onClose?: () => void;
  autoFocus?: boolean;
};

/** Autocomplete search. Arrow keys move, Enter opens, Escape closes. */
export default function SearchBox({ index, onClose, autoFocus }: Props) {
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
    onClose?.();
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

  const border = focused ? "border-sky-600/70" : "border-sky-600/10";

  return (
    <div className="relative grow">
      <input
        type="text"
        role="combobox"
        aria-label="Search the wiki"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && active >= 0 ? `${listId}-${active}` : undefined
        }
        autoComplete="off"
        autoFocus={autoFocus}
        value={query}
        placeholder="Search the wiki..."
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(-1);
          setDismissed(false);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={onKeyDown}
        className={`w-full border-2 bg-white/60 px-3 py-1 outline-none ${border} ${open ? "rounded-t-lg" : "rounded-lg"}`}
      />
      {open && (
        <div
          id={listId}
          role="listbox"
          className={`absolute top-full left-0 w-full rounded-b-lg border-2 border-t-0 bg-sky-100 px-3 py-1 ${border}`}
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
                className={`block rounded px-1 py-0.5 ${i === active ? "bg-sky-600/20" : ""}`}
              >
                <div>{result.label}</div>
                <small className="text-sky-900/70">{result.type}</small>
              </Link>
            ))
          ) : (
            <div>No results found</div>
          )}
        </div>
      )}
    </div>
  );
}
