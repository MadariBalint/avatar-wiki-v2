import Image from "next/image";
import Link from "next/link";

import SectionHeading from "@/components/SectionHeading";
import { CATEGORY_TILES, FILM_TILES } from "@/lib/nav";

export default function Explore() {
  // Characters and places have their own sections below.
  const tiles = [
    ...FILM_TILES,
    ...CATEGORY_TILES.filter(
      (t) =>
        t.href !== "/category/characters" && t.href !== "/category/places"
    ),
  ];

  return (
    <section>
      <SectionHeading title="Browse" />
      <ul className="grid grid-cols-4 gap-x-2 gap-y-4 md:grid-cols-6">
        {tiles.map((tile) => (
          <li key={tile.href}>
            <Link
              href={tile.href}
              className="flex flex-col items-center gap-1 text-center text-xs leading-snug"
            >
              <Image
                src={tile.icon}
                alt=""
                sizes="64px"
                className="h-15 w-15 rounded-full object-cover"
              />
              {tile.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
