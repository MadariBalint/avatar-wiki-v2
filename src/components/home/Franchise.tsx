import { getEntriesByType, getArticleSlugs } from "@/lib/content";

import FranchiseElement, { type FranchiseItem } from "./FranchiseElement";
import LargeFranchise from "./LargeFranchise";
import MediumFranchise from "./MediumFranchise";
import MobileOnlyFranchise from "./MobileOnlyFranchise";
import Section from "./Section";
import SectionHeading from "./SectionHeading";

export default function Franchise() {
  const slugs = new Set(getArticleSlugs());
  const items: FranchiseItem[] = getEntriesByType("franchise").map((entry) => ({
    id: entry.id,
    title: entry.title,
    type: entry.type,
    hasPage: slugs.has(entry.id),
  }));

  const panel = (type: FranchiseItem["type"]) =>
    items
      .filter((item) => item.type === type)
      .map((item) => <FranchiseElement key={item.id} item={item} />);
  const panels = {
    movies: panel("movies"),
    games: panel("games"),
    comics: panel("comics"),
    books: panel("books"),
  };

  return (
    <Section>
      <SectionHeading title="Avatar Franchise" />
      <div className="md:hidden">
        <MobileOnlyFranchise items={items} />
      </div>
      <div className="hidden md:block lg:hidden">
        <MediumFranchise items={items} />
      </div>
      <div className="hidden lg:block">
        <LargeFranchise panels={panels} />
      </div>
    </Section>
  );
}
