import type { Metadata } from "next";
import { notFound } from "next/navigation";

import InfoBoxForEntry from "@/components/infobox/InfoBoxForEntry";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import {
  getArticleMarkdown,
  getArticleSlugs,
  getEntry,
  getEntryTitle,
} from "@/lib/content";

// Only known article slugs exist; anything else is a real 404.
export const dynamicParams = false;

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
    <main className="flex min-h-screen flex-col md:mx-auto md:block md:max-w-3xl md:px-3 lg:max-w-5xl">
      <h1 className="font-papyrus mt-3 mb-8 hidden text-4xl md:mt-5 md:flex">
        {getEntryTitle(entry)}
      </h1>
      <div className="lg:md-10 mb-10 flex justify-center font-[verdana] md:float-right md:ml-5">
        <InfoBoxForEntry entry={entry} />
      </div>
      <div className="px-10 md:px-0 md:pt-1">
        <MarkdownRenderer content={markdown} />
      </div>
    </main>
  );
}
