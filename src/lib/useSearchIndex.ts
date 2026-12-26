"use client";

import { useEffect, useState } from "react";

import type { SearchRecord } from "./search";

let request: Promise<SearchRecord[]> | undefined;

function load() {
  request ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Search index: ${response.status}`);
      return response.json() as Promise<SearchRecord[]>;
    })
    .catch((error) => {
      request = undefined; // Try again next time.
      throw error;
    });
  return request;
}

/** The search index, fetched the first time `wanted` is true. */
export function useSearchIndex(wanted: boolean) {
  const [index, setIndex] = useState<SearchRecord[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!wanted || index) return;
    let active = true;
    load().then(
      (records) => {
        if (active) {
          setIndex(records);
          setFailed(false);
        }
      },
      () => active && setFailed(true)
    );
    return () => {
      active = false;
    };
  }, [wanted, index]);

  return { index, failed };
}
