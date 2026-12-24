import SectionHeading from "@/components/SectionHeading";
import { getEntriesByType, getArticleSlugs } from "@/lib/content";

import FranchiseElement, { type FranchiseItem } from "./FranchiseElement";
import FranchiseTabs from "./FranchiseTabs";

export default function Franchise() {
  const slugs = new Set(getArticleSlugs());
  const items: FranchiseItem[] = getEntriesByType("franchise").map((entry) => ({
    id: entry.id,
    title: entry.title,
    type: entry.type,
    hasPage: slugs.has(entry.id),
  }));

  const panel = (type: FranchiseItem["type"]) => (
    <ul className="flex flex-wrap items-start justify-center gap-3 pt-4">
      {items
        .filter((item) => item.type === type)
        .map((item) => (
          <li key={item.id} className="w-[calc((100%-1.5rem)/3)] md:w-44">
            <FranchiseElement item={item} />
          </li>
        ))}
    </ul>
  );

  return (
    <section>
      <SectionHeading title="Avatar Franchise" />
      <FranchiseTabs
        panels={{
          movies: panel("movies"),
          games: panel("games"),
          comics: panel("comics"),
          books: panel("books"),
        }}
      />
    </section>
  );
}
