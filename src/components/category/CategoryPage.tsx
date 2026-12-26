import { CATEGORIES, type CategorySlug } from "@/lib/categories";
import { getCategoryItems } from "@/lib/category-data";

import CategoryList from "./CategoryList";

/** One layout for all 11 categories. */
export default function CategoryPage({ slug }: { slug: CategorySlug }) {
  const items = getCategoryItems(slug).map(
    ({ id, label, imageSrc, imageFocus, names, aliases, traits }) => ({
      id,
      label,
      imageSrc,
      imageFocus,
      names,
      aliases,
      traits,
    })
  );

  return (
    <main className="page-x mx-auto max-w-6xl pt-5">
      <h1 className="font-papyrus mb-4 text-3xl md:text-5xl">
        {CATEGORIES[slug].heading}
      </h1>
      <CategoryList
        title={CATEGORIES[slug].title}
        items={items}
        wide={slug === "places"}
      />
    </main>
  );
}
