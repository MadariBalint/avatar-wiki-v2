/** Lowercase without accents, apostrophes or punctuation: "Awa'atlu" → "awaatlu". */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’‘`´]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** True when `query` (already normalised) starts one of the words of `value`. */
export function startsAWord(value: string, query: string): boolean {
  return ` ${normalizeText(value)}`.includes(` ${query}`);
}
