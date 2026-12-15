/**
 * Server-only access to the wiki content in `content/`.
 *
 * - `content/data/*.json`: one file per collection, validated with the schemas in ./schemas
 * - `content/articles/<id>.md`: the article text for entries with `hasPage: true`
 *
 * Everything is read from disk once per process (i.e. once per build worker)
 * and cached. Invalid data throws, naming the file and the entry id.
 */
import "server-only";

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

import {
  ARTICLE_TYPES,
  COLLECTIONS,
  type ArticleType,
  type EntryOf,
  type WikiEntry,
} from "./schemas";

export const CONTENT_DIR = path.join(process.cwd(), "content");
export const DATA_DIR = path.join(CONTENT_DIR, "data");
export const ARTICLES_DIR = path.join(CONTENT_DIR, "articles");

// ---------------------------------------------------------------------------
// Loading and validation
// ---------------------------------------------------------------------------

export class ContentError extends Error {
  override name = "ContentError";
}

function loadCollection<T extends ArticleType>(type: T): EntryOf<T>[] {
  const { file, schema } = COLLECTIONS[type];
  const filePath = path.join(DATA_DIR, file);
  const where = `content/data/${file}`;

  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new ContentError(
      `${where}: could not read or parse JSON (${String(error)})`
    );
  }
  if (!Array.isArray(raw)) {
    throw new ContentError(`${where}: expected a JSON array of entries`);
  }

  const problems: string[] = [];
  const entries: EntryOf<T>[] = [];

  raw.forEach((item: unknown, index) => {
    const result = (schema as z.ZodType).safeParse(item);
    if (result.success) {
      entries.push({
        ...(result.data as object),
        articleType: type,
      } as EntryOf<T>);
      return;
    }
    const id =
      item && typeof item === "object" && "id" in item
        ? String(item.id)
        : `#${index}`;
    problems.push(
      `  entry "${id}" (index ${index}):\n${indent(z.prettifyError(result.error))}`
    );
  });

  if (problems.length > 0) {
    throw new ContentError(
      `${where} has invalid entries:\n${problems.join("\n")}`
    );
  }
  return entries;
}

function indent(text: string) {
  return text
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n");
}

type ContentStore = {
  entries: WikiEntry[];
  byId: Map<string, WikiEntry>;
  byType: { [T in ArticleType]: EntryOf<T>[] };
  wikiIndex: WikiIndex;
};

let store: ContentStore | undefined;

function getStore(): ContentStore {
  if (store) return store;

  const byType = Object.fromEntries(
    ARTICLE_TYPES.map((type) => [type, loadCollection(type)])
  ) as ContentStore["byType"];

  // Same merge order as the old App.jsx.
  const entries: WikiEntry[] = ARTICLE_TYPES.flatMap<WikiEntry>(
    (type) => byType[type]
  );

  const byId = new Map<string, WikiEntry>();
  const duplicates: string[] = [];
  for (const entry of entries) {
    const existing = byId.get(entry.id);
    if (existing) {
      duplicates.push(
        `  "${entry.id}" in ${existing.articleType} and ${entry.articleType}`
      );
      continue;
    }
    byId.set(entry.id, entry);
  }
  if (duplicates.length > 0) {
    throw new ContentError(
      `Duplicate ids across content/data (ids are also URLs, so they must be unique):\n${duplicates.join("\n")}`
    );
  }

  store = { entries, byId, byType, wikiIndex: buildWikiIndex(entries) };
  return store;
}

// ---------------------------------------------------------------------------
// Entries
// ---------------------------------------------------------------------------

/** Every entry of every collection, tagged with `articleType`. */
export function getAllEntries(): WikiEntry[] {
  return getStore().entries;
}

export function getEntry(id: string): WikiEntry | undefined {
  return getStore().byId.get(id);
}

export function getEntriesByType<T extends ArticleType>(type: T): EntryOf<T>[] {
  return getStore().byType[type];
}

/** The display name of an entry: title, name, humanName or naviName (as the old site did). */
export function getEntryTitle(entry: WikiEntry): string {
  if ("title" in entry) return entry.title;
  if ("name" in entry) return entry.name;
  if ("humanName" in entry && entry.humanName) return entry.humanName;
  return entry.naviName ?? entry.id;
}

/**
 * The image shown for an entry in info boxes and category grids
 * (port of `getCategoryBoxImageSrc` in the old src/utils/helpers.js).
 * Affiliations have no image, so they return `null`.
 */
export function getEntryImageSrc(entry: WikiEntry): string | null {
  switch (entry.articleType) {
    case "affiliation":
      return null;
    case "characters":
      return `/images/characters/${entry.id}-face.webp`;
    case "franchise":
      return `/images/franchise/${entry.type}/${entry.id}-poster.webp`;
    default:
      return `/images/${entry.articleType}/${entry.id}.webp`;
  }
}

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

function articlePath(slug: string) {
  return path.join(ARTICLES_DIR, `${slug}.md`);
}

/** Ids of entries that have `hasPage` and an article file. These are the article routes. */
export function getArticleSlugs(): string[] {
  return getAllEntries()
    .filter((entry) => entry.hasPage && existsSync(articlePath(entry.id)))
    .map((entry) => entry.id);
}

const markdownCache = new Map<string, string | null>();

/**
 * The raw Markdown of an article, or `null` when there is no such entry,
 * it has no page, or the file is missing.
 */
export function getArticleMarkdown(slug: string): string | null {
  if (markdownCache.has(slug)) return markdownCache.get(slug)!;

  const entry = getEntry(slug);
  const file = articlePath(slug);
  const markdown =
    entry?.hasPage && existsSync(file) ? readFileSync(file, "utf8") : null;

  markdownCache.set(slug, markdown);
  return markdown;
}

// ---------------------------------------------------------------------------
// Wiki index ([[Wiki Link]] label → entry)
// ---------------------------------------------------------------------------

/** Lowercased label → entry. */
export type WikiIndex = ReadonlyMap<string, WikiEntry>;

/**
 * Maps every title, name, naviName and humanName (trimmed, lowercased) to its entry.
 * Port of the old src/utils/wikiIndex.js: when two entries share a label, the later one wins.
 */
export function buildWikiIndex(entries: readonly WikiEntry[]): WikiIndex {
  const index = new Map<string, WikiEntry>();
  for (const entry of entries) {
    for (const key of ["title", "name", "naviName", "humanName"] as const) {
      const value = (entry as Partial<Record<typeof key, unknown>>)[key];
      if (typeof value === "string" && value.trim()) {
        index.set(value.trim().toLowerCase(), entry);
      }
    }
  }
  return index;
}

export function getWikiIndex(): WikiIndex {
  return getStore().wikiIndex;
}
