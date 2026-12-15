import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  getArticleMarkdown,
  getArticleSlugs,
  getEntry,
  getEntryTitle,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

/** First plain paragraph of the article, shortened for meta descriptions. */
function firstParagraph(markdown: string): string | undefined {
  const paragraph = markdown
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => block && !/^(#|\||[-*>]|!\[|<)/.test(block));
  if (!paragraph) return undefined;
  const text = paragraph
    .replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ");
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  const markdown = getArticleMarkdown(slug);
  if (!entry || markdown === null) return {};
  return {
    title: getEntryTitle(entry),
    description: firstParagraph(markdown),
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const entry = getEntry(slug);
  const markdown = getArticleMarkdown(slug);
  if (!entry || markdown === null) notFound();

  return (
    <div className="flex min-h-screen flex-col md:mx-auto md:block md:max-w-3xl md:px-3 lg:max-w-5xl">
      <h1 className="mt-3 mb-8 hidden font-papyrus text-4xl md:mt-5 md:flex">
        {getEntryTitle(entry)}
      </h1>
      <pre className="px-10 whitespace-pre-wrap md:px-0">{markdown}</pre>
    </div>
  );
}
