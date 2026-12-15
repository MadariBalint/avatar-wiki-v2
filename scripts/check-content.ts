/**
 * Content health report: `npm run check:content`
 *
 * Lists problems in content/ that the site would otherwise hide or render oddly:
 * entries without articles, articles without entries, id references that point
 * nowhere, missing images, unresolved [[wiki links]] and legacy JSON keys.
 *
 * Warnings only for now: it always exits with 0, unless the data is invalid
 * (then the content loader's error is printed and the exit code is 1).
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { VFile } from "vfile";

import {
  ARTICLES_DIR,
  DATA_DIR,
  getAllEntries,
  getEntry,
  getEntryImageSrc,
  getWikiIndex,
} from "../src/lib/content";
import {
  FAUNA_LEGACY_KEYS,
  type ArticleType,
  type WikiEntry,
} from "../src/lib/schemas";
import remarkWikiLinks, {
  type UnresolvedWikiLink,
} from "../src/lib/wiki-links";

type Section = { title: string; hint?: string; lines: string[] };
const sections: Section[] = [];
const section = (title: string, hint?: string) => {
  const s: Section = { title, hint, lines: [] };
  sections.push(s);
  return s;
};

// ---------------------------------------------------------------------------
// Load (throws with file + id on invalid data)
// ---------------------------------------------------------------------------

let entries: WikiEntry[];
try {
  entries = getAllEntries();
} catch (error) {
  console.error(String(error instanceof Error ? error.message : error));
  process.exit(1);
}

const label = (e: WikiEntry) => `${e.articleType}/${e.id}`;

// ---------------------------------------------------------------------------
// Articles vs entries
// ---------------------------------------------------------------------------

const articleFiles = new Set(
  readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3))
);

const noArticle = section("Entries with hasPage but no article file");
for (const e of entries) {
  if (e.hasPage && !articleFiles.has(e.id))
    noArticle.lines.push(`${label(e)} (expected content/articles/${e.id}.md)`);
}

const orphanArticles = section(
  "Article files with no entry, or whose entry has hasPage: false",
  "These pages are never built."
);
for (const slug of [...articleFiles].sort()) {
  const e = getEntry(slug);
  if (!e) orphanArticles.lines.push(`${slug}.md: no entry with id "${slug}"`);
  else if (!e.hasPage)
    orphanArticles.lines.push(`${slug}.md: ${label(e)} has hasPage: false`);
}

// ---------------------------------------------------------------------------
// Id references
// ---------------------------------------------------------------------------

type Ref = { field: string; value: string };

/** Fields that must hold an id of the given type. */
function strictRefs(e: WikiEntry): (Ref & { to: ArticleType })[] {
  const refs: (Ref & { to: ArticleType })[] = [];
  const add = (field: string, to: ArticleType, value: string | undefined) => {
    if (value) refs.push({ field, to, value });
  };

  if ("firstSeen" in e) add("firstSeen", "franchise", e.firstSeen);
  if ("lastSeen" in e) add("lastSeen", "franchise", e.lastSeen);

  switch (e.articleType) {
    case "characters":
      add("mateId", "characters", e.mateId);
      for (const key of [
        "parentsIds",
        "childrenIds",
        "siblingIds",
        "extendedfamilyIds",
      ] as const) {
        for (const r of e[key] ?? []) add(key, "characters", r.id);
      }
      for (const h of e.homeHistory ?? [])
        add("homeHistory.locationId", "locations", h.locationId);
      for (const a of e.affiliations ?? []) {
        add("affiliations.id", "affiliation", a.id);
        for (const d of a.departments ?? [])
          add("affiliations.departments.id", "affiliation", d.id);
      }
      break;
    case "locations":
      add("location", "locations", e.location);
      break;
    case "rda":
      for (const id of e.builtAt ?? []) add("builtAt", "locations", id);
      break;
  }
  return refs;
}

/** Fields that hold either an id or free text. `generic` values are allowed as text. */
function looseRefs(
  e: WikiEntry
): (Ref & { to: ArticleType[]; textOnlyIfUnresolved: boolean })[] {
  const refs: (Ref & { to: ArticleType[]; textOnlyIfUnresolved: boolean })[] =
    [];
  const add = (
    field: string,
    to: ArticleType[],
    values: string[] | undefined,
    textOk = false
  ) => {
    for (const value of values ?? []) {
      if (value === "human") continue; // means "humans in general"
      refs.push({ field, to, value, textOnlyIfUnresolved: textOk });
    }
  };

  switch (e.articleType) {
    case "fauna":
    case "flora":
      // Free text such as "rainforests" is normal here.
      add("habitat", ["locations"], e.habitat, true);
      break;
    case "locations":
      add("residentIds", ["affiliation", "fauna", "characters"], e.residentIds);
      break;
    case "rda":
      add("createdBy", ["affiliation"], e.createdBy);
      add("usedBy", ["affiliation", "fauna"], e.usedBy);
      add("armamentIds", ["rda"], e.armamentIds);
      break;
  }
  return refs;
}

const looksLikeId = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

const brokenRefs = section("Id references that point nowhere");
const wrongTypeRefs = section(
  "Id references that point to the wrong kind of entry"
);
const idLikeText = section(
  "Values that look like ids but match no entry",
  "In fields that allow free text. Either add the entry, or write the value as readable text."
);

for (const e of entries) {
  for (const r of strictRefs(e)) {
    const target = getEntry(r.value);
    if (!target)
      brokenRefs.lines.push(
        `${label(e)} ${r.field}: "${r.value}" (expected a ${r.to} id)`
      );
    else if (target.articleType !== r.to)
      wrongTypeRefs.lines.push(
        `${label(e)} ${r.field}: "${r.value}" is ${label(target)}, expected ${r.to}`
      );
  }
  for (const r of looseRefs(e)) {
    const target = getEntry(r.value);
    if (target && !r.to.includes(target.articleType))
      wrongTypeRefs.lines.push(
        `${label(e)} ${r.field}: "${r.value}" is ${label(target)}, expected ${r.to.join(" or ")}`
      );
    else if (!target && !r.textOnlyIfUnresolved && looksLikeId(r.value))
      idLikeText.lines.push(`${label(e)} ${r.field}: "${r.value}"`);
  }
}

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

const missingImages = section("Missing images");
for (const e of entries) {
  const src = getEntryImageSrc(e);
  if (src && !existsSync(path.join(process.cwd(), "public", src)))
    missingImages.lines.push(
      `${label(e)}${e.hasPage ? "" : " (no page)"}: public${src}`
    );
}

// ---------------------------------------------------------------------------
// [[Wiki links]]
// ---------------------------------------------------------------------------

const missingLinks = section(
  "Unresolved [[links]]: no entry has this name",
  "Usually a typo, or an entry that doesn't exist yet. Shown as plain text on the site."
);
const noPageLinks = section(
  "Unresolved [[links]]: the entry exists but has no page",
  "Expected for entries without articles. They become links once the article is added."
);

const index = getWikiIndex();
const processor = unified().use(remarkParse).use(remarkWikiLinks, { index });

for (const slug of [...articleFiles].sort()) {
  const markdown = readFileSync(path.join(ARTICLES_DIR, `${slug}.md`), "utf8");
  const file = new VFile(markdown);
  processor.runSync(processor.parse(file), file);
  const unresolved = file.data.unresolvedWikiLinks ?? [];

  const count = (list: UnresolvedWikiLink[]) => {
    const counts = new Map<string, number>();
    for (const l of list) counts.set(l.label, (counts.get(l.label) ?? 0) + 1);
    return [...counts]
      .map(([l, n]) => (n > 1 ? `[[${l}]] ×${n}` : `[[${l}]]`))
      .join(", ");
  };
  const missing = unresolved.filter((l) => l.reason === "missing");
  const noPage = unresolved.filter((l) => l.reason === "no-page");
  if (missing.length) missingLinks.lines.push(`${slug}: ${count(missing)}`);
  if (noPage.length) noPageLinks.lines.push(`${slug}: ${count(noPage)}`);
}

// ---------------------------------------------------------------------------
// Legacy keys (accepted and normalised by the schemas, but worth renaming)
// ---------------------------------------------------------------------------

const legacy = section(
  "Legacy or misspelled keys in the JSON",
  "The site handles them, but renaming keeps the data tidy."
);
const rawFauna = JSON.parse(
  readFileSync(path.join(DATA_DIR, "fauna.json"), "utf8")
) as Record<string, unknown>[];
for (const item of rawFauna) {
  for (const [key, better] of Object.entries(FAUNA_LEGACY_KEYS)) {
    if (key in item)
      legacy.lines.push(
        `fauna.json ${String(item.id)}: "${key}" → "${better}"`
      );
  }
}
const rawCharacters = JSON.parse(
  readFileSync(path.join(DATA_DIR, "characters.json"), "utf8")
) as {
  id: string;
  homeHistory?: { locationId: string; period?: Record<string, unknown> }[];
}[];
for (const c of rawCharacters) {
  for (const h of c.homeHistory ?? []) {
    for (const [bound, value] of Object.entries(h.period ?? {})) {
      if (typeof value === "number")
        legacy.lines.push(
          `characters.json ${c.id} homeHistory ${h.locationId}: period.${bound} is ${value}, use { "year": ${value} }`
        );
    }
  }
}

// ---------------------------------------------------------------------------
// Print
// ---------------------------------------------------------------------------

const total = sections.reduce((n, s) => n + s.lines.length, 0);
console.log(`# Content check\n`);
console.log(
  `${entries.length} entries, ${articleFiles.size} article files, ${entries.filter((e) => e.hasPage).length} with hasPage.\n`
);
console.log("| Check | Count |\n|---|---|");
for (const s of sections) console.log(`| ${s.title} | ${s.lines.length} |`);
console.log("");

for (const s of sections) {
  if (s.lines.length === 0) continue;
  console.log(`## ${s.title} (${s.lines.length})\n`);
  if (s.hint) console.log(`${s.hint}\n`);
  for (const line of s.lines) console.log(`- ${line}`);
  console.log("");
}

console.log(
  total === 0 ? "All clear." : `${total} warnings (not failing the build yet).`
);
