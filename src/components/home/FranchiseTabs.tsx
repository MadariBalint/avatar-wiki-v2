"use client";

import type { ReactNode } from "react";

import { useUrlParam } from "@/lib/useUrlParam";

import { FRANCHISE_GROUPS } from "./franchise-groups";

type Group = (typeof FRANCHISE_GROUPS)[number]["type"];

/**
 * Tabs for movies / games / comics / books. `panels` are server-rendered poster
 * lists; all stay in the page so their links can be found.
 */
export default function FranchiseTabs({
  panels,
}: {
  panels: Record<Group, ReactNode>;
}) {
  // The chosen tab lives in the address, so it is remembered and can be shared.
  const [tab, setTab] = useUrlParam("tab");
  const active: Group =
    FRANCHISE_GROUPS.find((group) => group.type === tab)?.type ?? "movies";

  return (
    <>
      <div
        role="tablist"
        aria-label="Franchise"
        className="grid grid-cols-4 gap-1 rounded-2xl bg-sky-200 p-1"
      >
        {FRANCHISE_GROUPS.map(({ type, label }) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={active === type}
            className="h-11 rounded-xl text-sm aria-selected:bg-white aria-selected:font-bold"
            onClick={() => setTab(type === "movies" ? "" : type)}
          >
            {label}
          </button>
        ))}
      </div>
      {FRANCHISE_GROUPS.map(({ type }) => (
        <div key={type} role="tabpanel" hidden={active !== type}>
          {panels[type]}
        </div>
      ))}
    </>
  );
}
