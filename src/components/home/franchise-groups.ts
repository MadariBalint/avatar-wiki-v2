/** The four kinds of franchise entry, each with a tab and a full page. */
export const FRANCHISE_GROUPS = [
  {
    type: "movies",
    label: "Movies",
    href: "/franchise/movies",
    all: "All movies",
    heading: "Avatar movies",
  },
  {
    type: "games",
    label: "Games",
    // Games already have a category page.
    href: "/category/games",
    all: "All games",
    heading: "Avatar games",
  },
  {
    type: "comics",
    label: "Comics",
    href: "/franchise/comics",
    all: "All comics",
    heading: "Avatar comics",
  },
  {
    type: "books",
    label: "Books",
    href: "/franchise/books",
    all: "All books",
    heading: "Avatar books",
  },
] as const;
