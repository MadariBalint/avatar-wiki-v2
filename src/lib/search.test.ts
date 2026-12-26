import { describe, expect, it } from "vitest";

import { getSearchIndex } from "./category-data";
import { searchEntries } from "./search";

const index = getSearchIndex();
const first = (query: string) => searchEntries(index, query)[0]?.id;

describe("searchEntries on the real articles", () => {
  it("finds a character by nickname and says which one matched", () => {
    const [result] = searchEntries(index, "toruk makto");
    expect(result.id).toBe("jake-sully");
    expect(result.matched).toBe("Toruk Makto");
  });
  it("ignores apostrophes", () => {
    expect(first("awaatlu")).toBe("awatlu");
    expect(first("Awa'atlu")).toBe("awatlu");
  });
  it("forgives a small typo", () => {
    expect(first("thanater")).toBe("thanator");
    expect(first("nteyam")).toBe("neteyam");
  });
  it("puts an exact name first", () => {
    expect(first("jake sully")).toBe("jake-sully");
  });
  it("returns nothing for an empty or unknown query", () => {
    expect(searchEntries(index, "  ")).toEqual([]);
    expect(searchEntries(index, "zzzzzzzz")).toEqual([]);
  });
});
