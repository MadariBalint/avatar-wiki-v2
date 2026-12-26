import Link from "next/link";

import EntryCard from "@/components/EntryCard";
import SectionHeading from "@/components/SectionHeading";
import { getCategoryItems } from "@/lib/category-data";
import { selectFeaturedEntries } from "@/lib/featured";

/** Three places, a new selection every day, and the way to the rest. */
export default function Places() {
  const places = selectFeaturedEntries(getCategoryItems("places"), 3);

  return (
    <section>
      <SectionHeading title="Places" />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {places.map((place) => (
          <li key={place.id}>
            <EntryCard
              id={place.id}
              label={place.label}
              imageSrc={place.imageSrc}
              wide
            />
          </li>
        ))}
      </ul>
      <Link
        href="/category/places"
        className="mt-2 flex min-h-11 items-center justify-center text-sm text-sky-800 underline"
      >
        All places
      </Link>
    </section>
  );
}
