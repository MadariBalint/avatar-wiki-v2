/**
 * Daily featured entries (port of `selectFeaturedEntries` in the old helpers.js).
 * The same entries are picked all day, then the selection changes.
 */

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  // Final avalanche so a different day seed reshuffles the order
  // (the old plain polynomial hash kept most of the order from day to day).
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/** `YYYY-MM-DD` (UTC), the seed that changes the selection once a day. */
export function getDailySeed(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function selectFeaturedEntries<
  T extends { id: string; articleType?: string; hasPage: boolean },
>(entries: readonly T[], limit = 8, seed: string = getDailySeed()): T[] {
  const pageEntries = entries.filter((entry) => entry.hasPage);
  if (pageEntries.length <= limit) return pageEntries;

  const score = (entry: T) =>
    hashString(`${seed}:${entry.articleType ?? ""}:${entry.id}`);

  return [...pageEntries]
    .sort((a, b) => score(a) - score(b) || a.id.localeCompare(b.id))
    .slice(0, limit);
}

/** Groups items by first letter (A–Z, then "#" for anything else), sorted. */
export function groupAlphabetically<T extends { label: string }>(
  items: readonly T[]
): { letter: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const first = item.label.charAt(0).toUpperCase();
    const letter = /^[A-Z]$/.test(first) ? first : "#";
    groups.set(letter, [...(groups.get(letter) ?? []), item]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) =>
      a === "#" ? 1 : b === "#" ? -1 : a < b ? -1 : a > b ? 1 : 0
    )
    .map(([letter, list]) => ({
      letter,
      items: [...list].sort((a, b) => a.label.localeCompare(b.label)),
    }));
}
