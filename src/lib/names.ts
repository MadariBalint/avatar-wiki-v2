import type { WikiEntry } from "./schemas";

/** The other names an entry goes by, apart from the one it is listed under. */
export function getOtherNames(
  entry: WikiEntry,
  label: string
): { names: string[]; aliases: string[] } {
  const record = entry as unknown as Record<string, unknown>;
  const names = ["title", "name", "naviName", "humanName", "fullName"]
    .map((key) => record[key])
    .filter((v): v is string => typeof v === "string" && v !== label);
  const aliases =
    "aliases" in entry ? (entry.aliases ?? []).map((a) => a.alias.trim()) : [];
  return { names: [...new Set(names)], aliases };
}
