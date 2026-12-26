import { getArticleSlugs, getEntriesByType } from "@/lib/content";
import { getPublicImageSize } from "@/lib/image-size";

import FranchiseElement, {
  posterSrc,
  type FranchiseItem,
} from "./FranchiseElement";

/** The covers of one kind: all the movies, books, comics or games. */
export default function FranchiseGrid({
  type,
}: {
  type: FranchiseItem["type"];
}) {
  const slugs = new Set(getArticleSlugs());
  const group: FranchiseItem[] = getEntriesByType("franchise")
    .filter((entry) => entry.type === type)
    .map((entry) => ({
      id: entry.id,
      title: entry.title,
      type: entry.type,
      hasPage: slugs.has(entry.id),
    }));
  // The tallest cover sets the frame. The limits keep one odd picture from
  // stretching every row.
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
}
