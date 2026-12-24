import { describe, expect, it } from "vitest";

import { getHeadings, splitIntro } from "./headings";

describe("getHeadings", () => {
  it("returns plain text and the anchor id", () => {
    expect(getHeadings("Intro\n\n## Age\n\n#### On [[Earth]]")).toEqual([
      { id: "age", text: "Age", level: 2 },
      { id: "on-earth", text: "On Earth", level: 4 },
    ]);
  });
});

describe("splitIntro", () => {
  it("splits off the first paragraph", () => {
    expect(splitIntro("One.\n\nTwo.\n\n## Three")).toEqual([
      "One.",
      "Two.\n\n## Three",
    ]);
  });

  it("leaves articles that start with a heading whole", () => {
    expect(splitIntro("## Title\n\nText")).toEqual(["", "## Title\n\nText"]);
  });
});
