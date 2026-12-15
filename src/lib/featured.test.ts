import { describe, expect, it } from "vitest";

import { groupAlphabetically, selectFeaturedEntries } from "./featured";

const entries = Array.from({ length: 20 }, (_, i) => ({
  id: `entry-${i}`,
  hasPage: i % 5 !== 0,
}));

describe("selectFeaturedEntries", () => {
  it("is stable for a seed and only picks entries with pages", () => {
    const a = selectFeaturedEntries(entries, 8, "2026-01-01");
    expect(a).toEqual(selectFeaturedEntries(entries, 8, "2026-01-01"));
    expect(a).toHaveLength(8);
    expect(a.every((e) => e.hasPage)).toBe(true);
  });
  it("changes with the day", () => {
    const ids = (seed: string) =>
      selectFeaturedEntries(entries, 8, seed).map((e) => e.id);
    expect(ids("2026-01-01")).not.toEqual(ids("2026-01-02"));
  });
});

describe("groupAlphabetically", () => {
  it("groups by letter and puts non-letters last", () => {
    const groups = groupAlphabetically([
      { label: "Zed" },
      { label: "alpha" },
      { label: "9th" },
      { label: "Ash" },
    ]);
    expect(groups.map((g) => g.letter)).toEqual(["A", "Z", "#"]);
    expect(groups[0]!.items.map((i) => i.label)).toEqual(["alpha", "Ash"]);
  });
});
