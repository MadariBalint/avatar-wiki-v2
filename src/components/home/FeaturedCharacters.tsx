import Link from "next/link";

import { getEntriesByType, getArticleSlugs } from "@/lib/content";
import { selectFeaturedEntries } from "@/lib/featured";

import Section from "./Section";
import SectionHeading from "./SectionHeading";

/** Eight characters with an article, a new selection every day. */
export default function FeaturedCharacters() {
  const slugs = new Set(getArticleSlugs());
  const featured = selectFeaturedEntries(
    getEntriesByType("characters").map((c) => ({
      id: c.id,
      name: c.name,
      articleType: c.articleType,
      hasPage: slugs.has(c.id),
    }))
  );

  return (
    <Section>
      <SectionHeading title="Featured Characters" />
      <ul className="my-10 flex flex-col items-center md:grid md:grid-cols-6 md:justify-center md:justify-items-center lg:grid-cols-[repeat(16,max-content)]">
        {featured.map((character) => (
          <li key={character.id} className="md:col-span-2 lg:col-span-4">
            <Link
              href={`/${character.id}`}
              className="block transition-all duration-150 hover:scale-105"
            >
              <div className="relative m-3 h-40 w-32 shadow-lg shadow-black lg:h-60 lg:w-56">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="h-full w-full object-cover"
                  src={`/images/characters/${character.id}-face.webp`}
                  alt={character.name}
                  loading="lazy"
                />
                <div className="absolute bottom-0 flex w-full items-center justify-center bg-black/50 text-white">
                  <span className="font-papyrus">{character.name}</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
