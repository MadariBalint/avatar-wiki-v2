import { describe, expect, it } from "vitest";

import {
  buildWikiIndex,
  getAllEntries,
  getArticleMarkdown,
  getArticleSlugs,
  getEntriesByType,
  getEntry,
  getEntryImageSrc,
  getEntryTitle,
  getWikiIndex,
} from "./content";

describe("content loader", () => {
  it("loads and validates every collection", () => {
    const entries = getAllEntries();
    expect(entries.length).toBeGreaterThan(100);
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length);
  });

  it("getEntry returns a tagged entry", () => {
    const jake = getEntry("jake-sully");
    expect(jake?.articleType).toBe("characters");
    if (jake?.articleType !== "characters") throw new Error("unreachable");
    expect(jake.name).toBe("Jake Sully");
    expect(jake.mateId).toBe("neytiri");
    // JSON key order is kept, the info box renders in this order.
    expect(Object.keys(jake.height ?? {})).toEqual(["actor", "avatar"]);
  });

  it("getEntry returns undefined for unknown ids", () => {
    expect(getEntry("does-not-exist")).toBeUndefined();
  });

  it("normalises known quirks in the JSON", () => {
    const toruk = getEntry("toruk");
    if (toruk?.articleType !== "fauna") throw new Error("expected fauna");
    expect(toruk.length).toEqual({ approx: "19 meters" });
    expect(toruk.eyeColors).toEqual(["yellow"]);
    expect(toruk).not.toHaveProperty("legnth");

    const moat = getEntry("moat");
    if (moat?.articleType !== "characters")
      throw new Error("expected character");
    expect(moat.homeHistory?.[0].period?.to).toEqual({ year: 2154 });
  });

  it("getEntriesByType returns only that type", () => {
    const fauna = getEntriesByType("fauna");
    expect(fauna.length).toBeGreaterThan(0);
    expect(fauna.every((e) => e.articleType === "fauna")).toBe(true);
  });

  it("article slugs have markdown", () => {
    const slugs = getArticleSlugs();
    expect(slugs).toContain("jake-sully");
    for (const slug of slugs)
      expect(getArticleMarkdown(slug)).toBeTypeOf("string");
    expect(getArticleMarkdown("does-not-exist")).toBeNull();
  });

  it("titles and image paths match the old site", () => {
    const avatar = getEntry("avatar")!;
    expect(getEntryTitle(avatar)).toBe("Avatar (2009)");
    expect(getEntryImageSrc(avatar)).toBe(
      "/images/franchise/movies/avatar-poster.webp"
    );
    expect(getEntryImageSrc(getEntry("jake-sully")!)).toBe(
      "/images/characters/jake-sully-face.webp"
    );
    expect(getEntryImageSrc(getEntry("toruk")!)).toBe(
      "/images/fauna/toruk.webp"
    );
    expect(getEntryImageSrc(getEntry("rda")!)).toBeNull();
  });
});

describe("wiki index", () => {
  it("indexes title, name, naviName and humanName, case-insensitively", () => {
    const index = getWikiIndex();
    expect(index.get("jake sully")?.id).toBe("jake-sully");
    expect(index.get("toruk")?.id).toBe("toruk");
    expect(index.get("great leonopteryx")?.id).toBe("toruk");
    expect(index.get("avatar: fire and ash")?.id).toBe("avatar-faa");
    expect(index.get("Jake Sully")).toBeUndefined();
  });

  it("trims labels and lets the later entry win on clashes", () => {
    const index = buildWikiIndex([
      { articleType: "affiliation", id: "a", name: " Same ", hasPage: false },
      { articleType: "affiliation", id: "b", name: "same", hasPage: false },
    ]);
    expect(index.get("same")?.id).toBe("b");
  });
});
