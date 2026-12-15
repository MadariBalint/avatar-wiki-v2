/** Search ranking (client-safe). Port of the matching in the old Header.jsx. */

export type SearchRecord = {
  id: string;
  label: string;
  /** The entry's articleType, shown under the label. */
  type: string;
  /** Other names (title, name, Na'vi name, human name) that also match. */
  alt: string[];
};

export const MAX_RESULTS = 6;

/** Exact matches first, then starts-with, then includes (max 6 results). */
export function searchEntries(
  records: readonly SearchRecord[],
  query: string
): SearchRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const exact: SearchRecord[] = [];
  const startsWith: SearchRecord[] = [];
  const includes: SearchRecord[] = [];

  for (const record of records) {
    const fields = [
      record.label,
      record.id,
      record.type,
      ...record.alt,
    ].flatMap((value) => {
      const lower = value.toLowerCase();
      return [lower, lower.replace(":", "")];
    });

    if (fields.some((field) => field === q)) exact.push(record);
    else if (fields.some((field) => field.startsWith(q)))
      startsWith.push(record);
    else if (fields.some((field) => field.includes(q))) includes.push(record);
  }

  return [...exact, ...startsWith, ...includes].slice(0, MAX_RESULTS);
}
