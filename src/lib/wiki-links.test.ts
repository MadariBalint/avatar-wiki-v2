import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import { describe, expect, it } from "vitest";

import { buildWikiIndex } from "./content";
import type { WikiEntry } from "./schemas";
import remarkWikiLinks, { type UnresolvedWikiLink } from "./wiki-links";

const entries: WikiEntry[] = [
  {
    articleType: "characters",
    id: "jake-sully",
    hasPage: true,
    name: "Jake Sully",
  },
  {
    articleType: "fauna",
    id: "hammerhead",
    hasPage: true,
    naviName: "Angtsìk",
    humanName: "Hammerhead Titanothere",
    firstSeen: "avatar",
  },
  { articleType: "affiliation", id: "rda", hasPage: false, name: "RDA" },
];
const index = buildWikiIndex(entries);

function run(markdown: string) {
  const unresolved: UnresolvedWikiLink[] = [];
  const file = unified()
    .use(remarkParse)
    .use(remarkWikiLinks, { index, onUnresolved: (l) => unresolved.push(l) })
    .use(remarkStringify)
    .processSync(markdown);
  return {
    out: String(file).trim(),
    unresolved,
    data: file.data.unresolvedWikiLinks,
  };
}

describe("remarkWikiLinks", () => {
  it("links a resolved label to the entry id, case-insensitively", () => {
    expect(run("Meet [[Jake Sully]] today.").out).toBe(
      "Meet [Jake Sully](/jake-sully) today."
    );
    expect(run("[[jake sully]]").out).toBe("[jake sully](/jake-sully)");
  });

  it("resolves by naviName and humanName", () => {
    expect(run("[[Angtsìk]] and [[hammerhead titanothere]]").out).toBe(
      "[Angtsìk](/hammerhead) and [hammerhead titanothere](/hammerhead)"
    );
  });

  it("leaves unresolved labels as plain text and records them", () => {
    const { out, unresolved, data } = run(
      "A [[Unknown Thing]] and the [[RDA]]."
    );
    expect(out).toBe("A Unknown Thing and the RDA.");
    expect(unresolved).toEqual([
      { label: "Unknown Thing", reason: "missing" },
      { label: "RDA", reason: "no-page", id: "rda" },
    ]);
    expect(data).toEqual(unresolved);
  });

  it("pulls trailing letters into the link text", () => {
    expect(run("Herds of [[hammerhead titanothere]]s roam.").out).toBe(
      "Herds of [hammerhead titanotheres](/hammerhead) roam."
    );
    expect(run("Many [[Unknown]]s here.").out).toBe("Many Unknowns here.");
  });

  it("keeps a possessive 's outside the link", () => {
    expect(run("[[Jake Sully]]'s ikran").out).toBe(
      "[Jake Sully](/jake-sully)'s ikran"
    );
  });

  it("supports [[Target|shown text]]", () => {
    expect(run("his [[Jake Sully|father]] said").out).toBe(
      "his [father](/jake-sully) said"
    );
  });

  it("handles several links in one paragraph and inside emphasis", () => {
    expect(run("*[[Jake Sully]]* met [[Jake Sully]].").out).toBe(
      "*[Jake Sully](/jake-sully)* met [Jake Sully](/jake-sully)."
    );
  });

  it("ignores inline code", () => {
    expect(run("`[[Jake Sully]]`").out).toBe("`[[Jake Sully]]`");
  });
});
