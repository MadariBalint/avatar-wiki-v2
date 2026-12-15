/**
 * Remark plugin for `[[Wiki Link]]` syntax (port of the old src/utils/resolveWikiLinks.js).
 *
 * - `[[Jake Sully]]` → a link to `/jake-sully`, found via the wiki index (case-insensitive).
 * - `[[Target|shown text]]` → a link to Target's page that shows "shown text".
 * - `[[hammerhead titanothere]]s` → the trailing letters join the link text
 *   ("hammerhead titanotheres"), like on MediaWiki. `'s` stays outside the link.
 * - A label with no entry, or whose entry has no page, becomes plain text and is
 *   recorded in `file.data.unresolvedWikiLinks` (and passed to `onUnresolved`).
 */
import type { Link, PhrasingContent, Root, Text } from "mdast";
import type { Plugin } from "unified";
import { SKIP, visit } from "unist-util-visit";

import type { WikiIndex } from "./content";

export type UnresolvedWikiLink = {
  /** The label as written, e.g. "Jake Sully" or "Target|text". */
  label: string;
  /** `missing`: no entry has this name. `no-page`: the entry exists but has no article. */
  reason: "missing" | "no-page";
  /** For `no-page`, the id of the entry that matched. */
  id?: string;
};

declare module "vfile" {
  interface DataMap {
    unresolvedWikiLinks: UnresolvedWikiLink[];
  }
}

export type WikiLinksOptions = {
  index: WikiIndex;
  onUnresolved?: (link: UnresolvedWikiLink) => void;
};

// [[target]] or [[target|text]], plus trailing letters ("[[tulkun]]s", "[[tsahìk]]s").
const WIKI_LINK = /\[\[([^[\]\n]+?)\]\](\p{L}*)/gu;

type Resolution =
  | { ok: true; id: string; text: string }
  | { ok: false; text: string; unresolved: UnresolvedWikiLink };

/** Resolves the inside of one `[[...]]`. Exported for tests and the content check. */
export function resolveWikiLabel(
  raw: string,
  index: WikiIndex,
  trail = ""
): Resolution {
  const label = raw.trim();
  const pipe = label.indexOf("|");
  const target = (pipe === -1 ? label : label.slice(0, pipe)).trim();
  const shown = (pipe === -1 ? target : label.slice(pipe + 1).trim()) + trail;

  const entry = index.get(target.toLowerCase());
  if (entry?.hasPage) return { ok: true, id: entry.id, text: shown };

  return {
    ok: false,
    text: shown,
    unresolved: entry
      ? { label, reason: "no-page", id: entry.id }
      : { label, reason: "missing" },
  };
}

function splitText(
  node: Text,
  options: WikiLinksOptions,
  found: UnresolvedWikiLink[]
) {
  const parts: PhrasingContent[] = [];
  let last = 0;
  let pendingText = "";

  for (const match of node.value.matchAll(WIKI_LINK)) {
    const [whole, raw, trail] = match;
    pendingText += node.value.slice(last, match.index);
    last = match.index + whole.length;

    const result = resolveWikiLabel(raw, options.index, trail);
    if (result.ok) {
      if (pendingText) parts.push({ type: "text", value: pendingText });
      pendingText = "";
      const link: Link = {
        type: "link",
        url: `/${result.id}`,
        children: [{ type: "text", value: result.text }],
      };
      parts.push(link);
    } else {
      pendingText += result.text;
      found.push(result.unresolved);
      options.onUnresolved?.(result.unresolved);
    }
  }

  if (last === 0 && parts.length === 0 && !pendingText) return null; // no wiki links at all
  pendingText += node.value.slice(last);
  if (pendingText) parts.push({ type: "text", value: pendingText });
  return parts;
}

const remarkWikiLinks: Plugin<[WikiLinksOptions], Root> = (options) => {
  return (tree, file) => {
    const found: UnresolvedWikiLink[] = [];

    visit(tree, "text", (node, index, parent) => {
      if (!parent || index === undefined) return;
      // Don't nest links inside links.
      if (parent.type === "link" || parent.type === "linkReference") return;
      if (!node.value.includes("[[")) return;

      const parts = splitText(node, options, found);
      if (!parts) return;
      (parent.children as PhrasingContent[]).splice(index, 1, ...parts);
      return [SKIP, index + parts.length];
    });

    file.data.unresolvedWikiLinks = found;
  };
};

export default remarkWikiLinks;
