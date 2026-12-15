import { describe, expect, it } from "vitest";

import { searchEntries, type SearchRecord } from "./search";

const rec = (id: string, label: string, alt: string[] = []): SearchRecord => ({
  id,
  label,
  type: "characters",
  alt,
});

const records = [
  rec("jake-sully", "Jake Sully"),
  rec("sully-estate", "Sully estate"),
  rec("jake", "Jake"),
  rec("toruk", "Toruk", ["Great Leonopteryx"]),
];

describe("searchEntries", () => {
  it("ranks exact, then starts-with, then includes", () => {
    const labels = searchEntries(records, "jake").map((r) => r.label);
    expect(labels).toEqual(["Jake", "Jake Sully"]);
  });
  it("matches alternative names", () => {
    expect(searchEntries(records, "leonopteryx")[0]?.id).toBe("toruk");
  });
  it("returns nothing for an empty query", () => {
    expect(searchEntries(records, "  ")).toEqual([]);
  });
});
