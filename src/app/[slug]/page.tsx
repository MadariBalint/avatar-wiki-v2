import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleEnd from "@/components/ArticleEnd";
import Contents from "@/components/Contents";
import InfoBoxForEntry from "@/components/infobox/InfoBoxForEntry";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import {
  getArticleMarkdown,
  getArticleSlugs,
  getEntry,
  getEntryTitle,
} from "@/lib/content";
import { CATEGORIES, type CategorySlug } from "@/lib/categories";
import { getHeadings, splitIntro } from "@/lib/headings";
import type { WikiEntry } from "@/lib/schemas";

/** The category page an article is listed on, for the link above its title. */
const CATEGORY_OF_TYPE: Partial<
  Record<WikiEntry["articleType"], CategorySlug>
> = {
  characters: "characters",
  fauna: "fauna",
  flora: "flora",
  rda: "rda",
  locations: "places",
};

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

  const headings = getHeadings(markdown);
  const [intro, rest] = splitIntro(markdown);
  const category = CATEGORY_OF_TYPE[entry.articleType];

  return (
    /* One column on phones and tablets; contents, text and facts on wide screens. */
    <main className="page-x mx-auto flex max-w-2xl flex-col gap-3 lg:grid lg:max-w-7xl lg:grid-cols-[13rem_minmax(0,1fr)_20rem] lg:grid-rows-[auto_auto_1fr_auto] lg:gap-x-8 lg:pt-4">
      {headings.length > 0 && <Contents headings={headings} />}
      <div className="order-2 pt-3 lg:col-start-2 lg:row-start-1 lg:pt-0">
        {category && (
          <Link
            href={`/category/${category}`}
            className="text-xs text-sky-800 underline"
          >
            {CATEGORIES[category].title}
          </Link>
        )}
        <h1 className="font-papyrus text-3xl md:text-4xl">
          {getEntryTitle(entry)}
        </h1>
      </div>
      <InfoBoxForEntry entry={entry} />
      {intro && (
        <div className="order-4 min-w-0 lg:col-start-2 lg:row-start-2">
          <MarkdownRenderer content={intro} />
        </div>
      )}
      <div className="order-6 min-w-0 lg:col-start-2 lg:row-start-3">
        <MarkdownRenderer content={rest} />
      </div>
      <ArticleEnd id={entry.id} />
    </main>
  );
}
