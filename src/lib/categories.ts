/** The 11 category pages under `/category/<slug>` (client-safe: no server-only imports). */
export const CATEGORY_SLUGS = [
  "characters",
  "navi",
  "rda",
  "flora",
  "fauna",
  "games",
  "avatars",
  "humans",
  "weapons",
  "vehicles",
  "places",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export function isCategorySlug(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as readonly string[]).includes(value);
}

export const CATEGORIES: Record<
  CategorySlug,
  { title: string; heading: string }
> = {
  characters: {
    title: "Characters",
    heading: "Characters of the Avatar universe",
  },
  navi: { title: "Na'vi", heading: 'The "People" a.k.a the Na\'vi' },
  rda: { title: "RDA", heading: "Everything about the RDA" },
  flora: { title: "Flora", heading: "Flora of Pandora" },
  fauna: { title: "Fauna", heading: "Fauna of Pandora" },
  games: { title: "Games", heading: "Games related to the Avatar franchise" },
  avatars: { title: "Avatars", heading: "Avatar drivers" },
  humans: { title: "Humans", heading: "Important human characters" },
  weapons: { title: "Weapons", heading: "Different weapons used by the RDA" },
  vehicles: {
    title: "Vehicles",
    heading: "Different vehicles used by the RDA",
  },
  places: { title: "Places", heading: "Places of the Avatar universe" },
};

/** Links shown in the header on wide screens; the menu has every category. */
export const MENU_LINKS: { label: string; href: string }[] = [
  { label: "Characters", href: "/category/characters" },
  { label: "Na'vi", href: "/category/navi" },
  { label: "RDA", href: "/category/rda" },
  { label: "Flora", href: "/category/flora" },
  { label: "Fauna", href: "/category/fauna" },
  { label: "Places", href: "/category/places" },
];
