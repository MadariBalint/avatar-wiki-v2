"use client";

import { useCallback, useSyncExternalStore } from "react";

const CHANGE = "urlparamchange";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

/**
 * A piece of page state kept in the address (`?name=value`), so the Back button
 * brings it back and the link can be shared. Changing it adds no history entry.
 */
export function useUrlParam(name: string): [string, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name) ?? "",
    () => ""
  );
  const setValue = useCallback(
    (next: string) => {
      const url = new URL(window.location.href);
      if (next) url.searchParams.set(name, next);
      else url.searchParams.delete(name);
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new Event(CHANGE));
    },
    [name]
  );
  return [value, setValue];
}
