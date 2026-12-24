import Image from "next/image";
import Link from "next/link";

import { getPublicImageSize } from "@/lib/image-size";

export type FranchiseItem = {
  id: string;
  title: string;
  type: "movies" | "games" | "comics" | "books";
  hasPage: boolean;
};

/** A franchise poster with its title, linked to its article when it has one. */
export default function FranchiseElement({ item }: { item: FranchiseItem }) {
  const src = `/images/franchise/${item.type}/${item.id}-poster.webp`;
  const { width, height } = getPublicImageSize(src);
  const poster = (
    <>
      <Image
        src={src}
        alt=""
        width={width}
        height={height}
        sizes="(min-width: 768px) 176px, 30vw"
        className="h-auto w-full rounded-lg shadow-md"
      />
      <span className="mt-2 block text-center text-xs leading-snug">
        {item.title}
      </span>
    </>
  );
  return item.hasPage ? (
    <Link href={`/${item.id}`} className="block">
      {poster}
    </Link>
  ) : (
    poster
  );
}
