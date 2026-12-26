/** Search matching and ranking (client-safe). */
import { normalizeText } from "./text";

export type SearchRecord = {
  id: string;
  label: string;
  /** The entry's articleType, shown under the label. */
  type: string;
  /** Other names (title, name, Na'vi name, human name, full name). */
  names: string[];
  /** Nicknames. */
  aliases: string[];
  image: string | null;
};

export type SearchResult = SearchRecord & {
  /** The other name that matched, when the label didn't. */
  matched?: string;
};

export const MAX_RESULTS = 6;

/** Letters to add, drop, change or swap to turn one string into the other. */
function distance(a: string, b: string): number {
  const rows = [Array.from({ length: b.length + 1 }, (_, i) => i)];
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        rows[i - 1][j] + 1,
        row[j - 1] + 1,
        rows[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, rows[i - 2][j - 2] + 1);
      }
      row.push(best);
    }
    rows.push(row);
  }
  return rows[a.length][b.length];
}

const squash = (value: string) => value.replaceAll(" ", "");

/** Lower is better; `null` when the query doesn't match this text. */
function scoreText(
  text: string,
  q: string,
  kind: "label" | "name" | "alias"
): number | null {
  const value = normalizeText(text);
  const tight = squash(value);
  const tightQ = squash(q);
  const offset = { label: 0, name: 1, alias: 2 }[kind];
  if (value === q || tight === tightQ) return offset;
  if (value.startsWith(q) || tight.startsWith(tightQ)) return 10 + offset;
  if (` ${value}`.includes(` ${q}`)) return 20 + offset;
  // Nicknames only match from the start of a word.
  if (kind !== "alias" && q.length >= 3 && tight.includes(tightQ)) {
    return 30 + offset;
  }
  return null;
}

/** How many typos the closest part of `text` is away, or `null` if too many. */
function typos(text: string, q: string): number | null {
  const allowed = q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0;
  if (!allowed) return null;
  const value = normalizeText(text);
  const best = Math.min(
    ...[value, squash(value), ...value.split(" ")].flatMap((part) => [
      distance(q, part),
      // A half-typed name with a typo in it.
      distance(q, part.slice(0, q.length)),
    ])
  );
  return best <= allowed ? best : null;
}

/**
 * Names beat nicknames, and whole matches beat partial ones. Typos are only
 * forgiven when nothing matches as typed.
 */
export function searchEntries(
  records: readonly SearchRecord[],
  query: string,
  limit = MAX_RESULTS
): SearchResult[] {
  const q = normalizeText(query);
  if (!q) return [];

  const fields = (record: SearchRecord) => [
    { text: record.label, kind: "label" as const },
    ...record.names.map((text) => ({ text, kind: "name" as const })),
    ...record.aliases.map((text) => ({ text, kind: "alias" as const })),
  ];
  const rank = (
    score: (text: string, kind: "label" | "name" | "alias") => number | null
  ) =>
    records
      .flatMap((record) => {
        let best: { score: number; matched?: string } | undefined;
        for (const { text, kind } of fields(record)) {
          const value = score(text, kind);
          if (value !== null && (!best || value < best.score)) {
            best = {
              score: value,
              matched: kind === "label" ? undefined : text,
            };
          }
        }
        // Typing a type, such as "fauna", lists it.
        if (!best && score(record.type, "label") === 0) best = { score: 40 };
        return best ? [{ record, ...best }] : [];
      })
      .sort(
        (a, b) =>
          a.score - b.score || a.record.label.localeCompare(b.record.label)
      );

  let found = rank((text, kind) => scoreText(text, q, kind));
  if (found.length === 0) {
    found = rank((text, kind) => (kind === "alias" ? null : typos(text, q)));
  }
  return found
    .slice(0, limit)
    .map(({ record, matched }) => ({ ...record, matched }));
}

/** Pages that resemble a mistyped address such as `/thanater` or `/jake-suly`. */
export function suggestForPath(
  records: readonly SearchRecord[],
  pathname: string
): SearchResult[] {
  let last = pathname.split("/").filter(Boolean).pop() ?? "";
  try {
    last = decodeURIComponent(last);
  } catch {
    // A broken escape: search for it as written.
  }
  const words = normalizeText(last).split(" ");
  // The whole name first, then each longer word of it.
  const queries = [words.join(" "), ...words.filter((w) => w.length >= 3)];
  const found = new Map<string, SearchResult>();
  for (const query of queries) {
    for (const result of searchEntries(records, query)) {
      if (!found.has(result.id)) found.set(result.id, result);
    }
  }
  return [...found.values()].slice(0, 5);
}
