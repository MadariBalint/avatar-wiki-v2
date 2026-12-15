import Link from "next/link";

import { CATEGORIES, type CategorySlug } from "@/lib/categories";
import { getCategoryItems } from "@/lib/category-data";
import { groupAlphabetically, selectFeaturedEntries } from "@/lib/featured";

import { FeaturedGrid } from "./CategoryView";

/** One layout for all 10 categories: daily featured grid, then the A–Z list. */
export default function CategoryPage({ slug }: { slug: CategorySlug }) {
  const items = getCategoryItems(slug);
  const featured = selectFeaturedEntries(items);
  const groups = groupAlphabetically(items);

  return (
    <div>
      <div className="flex flex-col items-center gap-10">
        <h1 className="font-papyrus text-center text-3xl md:text-4xl lg:text-5xl">
          {CATEGORIES[slug].heading}
        </h1>
        <FeaturedGrid items={featured} />
      </div>
      <div className="mx-auto mt-10 max-w-sm columns-2 rounded-xl bg-sky-900/20 px-7 py-10 md:max-w-md md:px-15 lg:max-w-xl xl:max-w-3xl">
        {groups.map(({ letter, items: list }) => (
          <section className="mb-5 break-inside-avoid" key={letter}>
            <h2 className="font-papyrus text-3xl">{letter}</h2>
            <ul className="ml-5 flex flex-col gap-1 md:ml-10">
              {list.map((item) => (
                <li className="grid grid-cols-4 items-center" key={item.id}>
                  <div>
                    {item.imageSrc && (
                      <Link href={`/${item.id}`} tabIndex={-1} aria-hidden>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className="col-start-1 h-12 w-12 object-contain transition-all duration-250 hover:scale-105"
                          src={item.imageSrc}
                          alt=""
                          loading="lazy"
                        />
                      </Link>
                    )}
                  </div>
                  <div className="col-span-full col-start-2 ml-2">
                    <Link className="hover:underline" href={`/${item.id}`}>
                      {item.label}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
