/* eslint-disable @typescript-eslint/no-unused-vars -- `node` is dropped so it is not spread onto DOM elements */
import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import HeadingLink from "@/components/HeadingLink";
import { getWikiIndex } from "@/lib/content";
import { slugifyHeading } from "@/lib/headings";
import rehypeTableLabels from "@/lib/table-labels";
import remarkWikiLinks from "@/lib/wiki-links";

/** Plain text of a React node tree (used to build heading anchors). */
function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return getNodeText((node.props as { children?: ReactNode }).children);
  }
  return "";
}

function heading(Tag: "h1" | "h2" | "h3" | "h4" | "h5" | "h6") {
  return function Heading({
    children,
    node: _node,
    ...props
  }: ComponentPropsWithoutRef<typeof Tag> & { node?: unknown }) {
    const id = slugifyHeading(getNodeText(children));
    return (
      <Tag id={id} className="scroll-mt-14 lg:scroll-mt-4" {...props}>
        {children}
        <HeadingLink id={id} />
      </Tag>
    );
  };
}

function MarkdownLink({
  href = "",
  children,
  node: _node,
  ...props
}: ComponentPropsWithoutRef<"a"> & { node?: unknown }) {
  const isExternal = /^(https?:)?\/\//.test(href);
  const isSpecial = /^(mailto:|tel:|#)/.test(href);

  if (isExternal) {
    return (
      <a
        className="text-sky-800"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        {...props}
      >
        {children}
      </a>
    );
  }
  if (isSpecial) {
    return (
      <a className="text-sky-800" href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link
      className="text-sky-800 no-underline hover:underline"
      href={href}
      {...props}
    >
      {children}
    </Link>
  );
}

const components: Components = {
  a: MarkdownLink,
  h1: heading("h1"),
  h2: heading("h2"),
  h3: heading("h3"),
  h4: heading("h4"),
  h5: heading("h5"),
  h6: heading("h6"),
  table: ({ node: _node, ...props }) => (
    <div className="article-table w-full">
      <table className="w-full table-auto text-sm" {...props} />
    </div>
  ),
  thead: ({ node: _node, ...props }) => (
    <thead className="bg-sky-300" {...props} />
  ),
  th: ({ node: _node, ...props }) => (
    <th
      className="border border-sky-600 px-2 py-2 text-left md:px-4"
      {...props}
    />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="border-sky-600 px-3 py-2 @min-[40rem]:border" {...props} />
  ),
  tr: ({ node: _node, ...props }) => (
    <tr className="hover:bg-sky-200" {...props} />
  ),
};

/** Renders article Markdown, resolving `[[Wiki Links]]` against the wiki index. */
export default function MarkdownRenderer({ content }: { content: string }) {
  return (
    <article className="prose prose-headings:text-ink text-ink max-w-none">
      <Markdown
        rehypePlugins={[rehypeTableLabels]}
        remarkPlugins={[
          remarkGfm,
          [remarkWikiLinks, { index: getWikiIndex() }],
        ]}
        components={components}
      >
        {content}
      </Markdown>
    </article>
  );
}
