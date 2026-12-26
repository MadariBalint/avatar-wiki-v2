/** What to offer at the end of an article. */
import "server-only";

import {
  getAllEntries,
  getArticleMarkdown,
  getArticleSlugs,
  getEntry,
  getEntryTitle,
  getWikiIndex,
} from "./content";
import type { WikiEntry } from "./schemas";
import { resolveWikiLabel } from "./wiki-links";

/** Ids of the articles an article links to. */
function linksOf(id: string): Set<string> {
  const markdown = getArticleMarkdown(id) ?? "";
  const ids = new Set<string>();
  for (const [, label] of markdown.matchAll(/\[\[([^[\]\n]+?)\]\]/g)) {
    const result = resolveWikiLabel(label, getWikiIndex());
    if (result.ok && result.id !== id) ids.add(result.id);
  }
  return ids;
}

/** Articles this one mentions, then ones that mention it. */
export function getRelatedEntries(id: string, limit = 4): WikiEntry[] {
  const slugs = new Set(getArticleSlugs());
  const own = linksOf(id);
  const type = getEntry(id)?.articleType;

  return getAllEntries()
    .filter((entry) => entry.id !== id && slugs.has(entry.id))
    .map((entry) => ({
      entry,
      score: (own.has(entry.id) ? 4 : 0) + (linksOf(entry.id).has(id) ? 2 : 0),
    }))
    .filter(({ score }) => score > 0)
    .map(({ entry, score }) => ({
      entry,
      // Between equals, prefer the same kind of article.
      score: score + (entry.articleType === type ? 1 : 0),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        getEntryTitle(a.entry).localeCompare(getEntryTitle(b.entry))
    )
    .slice(0, limit)
    .map(({ entry }) => entry);
}

/**
 * The neighbours of an article among the others of its kind: A to Z, except
 * the franchise, which keeps the order of the data.
 */
export function getNeighbours(id: string): {
  previous?: WikiEntry;
  next?: WikiEntry;
} {
  const entry = getEntry(id);
  if (!entry) return {};
  const slugs = new Set(getArticleSlugs());
  const peers = getAllEntries().filter(
    (other) =>
      slugs.has(other.id) &&
      other.articleType === entry.articleType &&
      (entry.articleType !== "franchise" ||
        (other.articleType === "franchise" && other.type === entry.type))
  );
  if (entry.articleType !== "franchise") {
    peers.sort((a, b) => getEntryTitle(a).localeCompare(getEntryTitle(b)));
  }
  const at = peers.findIndex((other) => other.id === id);
  return { previous: peers[at - 1], next: peers[at + 1] };
}
