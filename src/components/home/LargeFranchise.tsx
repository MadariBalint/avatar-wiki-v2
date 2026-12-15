"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";

import { FRANCHISE_GROUPS } from "./franchise-groups";

type Group = (typeof FRANCHISE_GROUPS)[number]["type"];

/**
 * Desktop: tabs for movies / games / comics / books.
 * `panels` are server-rendered poster lists, one per group.
 */
export default function LargeFranchise({
  panels,
}: {
  panels: Record<Group, ReactNode>;
}) {
  const [active, setActive] = useState<Group>("movies");

  return (
    <>
      <div
        role="tablist"
        aria-label="Franchise"
        className="mx-10 mt-10 flex flex-row justify-start rounded-xl bg-sky-400/20 p-2 shadow-lg"
      >
        {FRANCHISE_GROUPS.map(({ type, label }) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={active === type}
            className={`mx-3 rounded-md px-2 py-1 shadow-xs shadow-sky-900/40 transition-all duration-150 ${active === type ? "bg-sky-600/30" : "hover:scale-105 hover:bg-sky-500/20"}`}
            onClick={() => setActive(type)}
          >
            {label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          role="tabpanel"
          className="flex flex-row flex-wrap justify-center py-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {panels[active]}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
