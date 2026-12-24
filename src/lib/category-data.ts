/** Server-only helpers that build category lists and the search index. */
import "server-only";

import type { CategorySlug } from "./categories";
import {
  getAllEntries,
  getArticleSlugs,
  getEntriesByType,
  getEntryImageSrc,
  getEntryTitle,
} from "./content";
import type { SearchRecord } from "./search";
import type { WikiEntry } from "./schemas";

export type CategoryItem = {
  id: string;
  articleType: string;
  hasPage: true;
  label: string;
  imageSrc: string | null;
  imageFocus?: string;
};

function entriesFor(slug: CategorySlug): WikiEntry[] {
  const characters = getEntriesByType("characters");
  switch (slug) {
    case "characters":
      return characters;
    case "navi":
      return characters.filter((e) => e.speciesIds?.includes("navi"));
    case "avatars":
      return characters.filter((e) => e.speciesIds?.includes("avatar"));
    case "humans":
      return characters.filter((e) => e.speciesIds?.includes("human"));
    case "flora":
      return getEntriesByType("flora");
    case "fauna":
      return getEntriesByType("fauna");
    case "games":
      return getEntriesByType("franchise").filter((e) => e.type === "games");
    case "weapons":
      return getEntriesByType("rda").filter((e) =>
        e.categories.includes("weapon")
      );
    case "vehicles":
      return getEntriesByType("rda").filter((e) =>
        e.categories.includes("vehicle")
      );
    case "rda":
      return getAllEntries().filter(
        (e) =>
          e.articleType === "rda" ||
          ("affiliations" in e &&
            e.affiliations?.some((a) => a.id === "rda")) ||
          ("residentIds" in e &&
            e.residentIds?.some((id) => id === "rda" || id === "human"))
      );
  }
}

/** Entries of a category that have an article, ready to render. */
export function getCategoryItems(slug: CategorySlug): CategoryItem[] {
  const slugs = new Set(getArticleSlugs());
  return entriesFor(slug)
    .filter((entry) => slugs.has(entry.id))
    .map((entry) => ({
      id: entry.id,
      articleType: entry.articleType,
      hasPage: true as const,
      label: getEntryTitle(entry),
      imageSrc: getEntryImageSrc(entry),
      imageFocus: "imageFocus" in entry ? entry.imageFocus : undefined,
    }));
}

/** Everything with an article, for the header search box. */
export function getSearchIndex(): SearchRecord[] {
  const slugs = new Set(getArticleSlugs());
  return getAllEntries()
    .filter((entry) => slugs.has(entry.id))
    .map((entry) => {
      const label = getEntryTitle(entry);
      const alt = ["title", "name", "naviName", "humanName"]
        .map((key) => (entry as unknown as Record<string, unknown>)[key])
        .filter((v): v is string => typeof v === "string" && v !== label);
      return { id: entry.id, label, type: entry.articleType, alt };
    });
}
