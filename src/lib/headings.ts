/** Headings of an article, for the contents list and the heading anchors. */

/** "Age (Navi)" → "age-navi", so links like `#age` keep working. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

export type Heading = { id: string; text: string; level: number };

export function getHeadings(markdown: string): Heading[] {
  return [...markdown.matchAll(/^(#{1,6})\s+(.+?)\s*#*\s*$/gm)].map((match) => {
    const text = match[2]
      .replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/(\*\*|__|[*_`])/g, "");
    return { id: slugifyHeading(text), text, level: match[1].length };
  });
}

/** Splits off the opening paragraph, so phones can show it above the facts. */
export function splitIntro(markdown: string): [string, string] {
  const [first = "", ...rest] = markdown.trim().split(/\r?\n\s*\r?\n/);
  if (/^(#|\||[-*>]\s|<)/.test(first)) return ["", markdown];
  return [first, rest.join("\n\n")];
}
