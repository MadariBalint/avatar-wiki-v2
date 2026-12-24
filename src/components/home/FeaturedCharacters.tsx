import EntryCard from "@/components/EntryCard";
import SectionHeading from "@/components/SectionHeading";
import { getEntriesByType, getArticleSlugs } from "@/lib/content";
import { selectFeaturedEntries } from "@/lib/featured";

/** Eight characters with an article, a new selection every day. */
export default function FeaturedCharacters() {
  const slugs = new Set(getArticleSlugs());
  const featured = selectFeaturedEntries(
    getEntriesByType("characters").map((c) => ({
      id: c.id,
      name: c.name,
      imageFocus: c.imageFocus,
      articleType: c.articleType,
      hasPage: slugs.has(c.id),
    }))
  );

  return (
    <section>
      <SectionHeading title="Featured Characters" />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {featured.map((character) => (
          <li key={character.id}>
            <EntryCard
              id={character.id}
              label={character.name}
              imageSrc={`/images/characters/${character.id}-face.webp`}
              imageFocus={character.imageFocus}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
