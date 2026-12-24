import SectionHeading from "@/components/SectionHeading";
import { getEntriesByType, getArticleSlugs } from "@/lib/content";
import { getPublicImageSize } from "@/lib/image-size";

import FranchiseElement, {
  posterSrc,
  type FranchiseItem,
} from "./FranchiseElement";
import FranchiseTabs from "./FranchiseTabs";

export default function Franchise() {
  const slugs = new Set(getArticleSlugs());
  const items: FranchiseItem[] = getEntriesByType("franchise").map((entry) => ({
    id: entry.id,
    title: entry.title,
    type: entry.type,
    hasPage: slugs.has(entry.id),
  }));

  const panel = (type: FranchiseItem["type"]) => {
    const group = items.filter((item) => item.type === type);
    // The tallest cover of the tab sets the frame. The limits keep one odd
    // picture from stretching every row.
    const tallest = Math.min(
      ...group.map((item) => {
        const { width, height } = getPublicImageSize(posterSrc(item));
        return width / height;
      })
    );
    const frameRatio = Math.min(1, Math.max(0.65, tallest));
    return (
      <ul className="flex flex-wrap items-start justify-center gap-3 pt-4">
        {group.map((item) => (
          <li key={item.id} className="w-[calc((100%-1.5rem)/3)] md:w-44">
            <FranchiseElement item={item} frameRatio={frameRatio} />
          </li>
        ))}
      </ul>
    );
  };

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
