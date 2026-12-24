import Image from "next/image";
import Link from "next/link";

import { getPublicImageSize } from "@/lib/image-size";

export type FranchiseItem = {
  id: string;
  title: string;
  type: "movies" | "games" | "comics" | "books";
  hasPage: boolean;
};

export const posterSrc = (item: Pick<FranchiseItem, "id" | "type">) =>
  `/images/franchise/${item.type}/${item.id}-poster.webp`;

/** A franchise poster with its title, linked to its article when it has one. */
export default function FranchiseElement({
  item,
  frameRatio,
}: {
  item: FranchiseItem;
  /** Width / height of the space for the cover, shared by the whole tab. */
  frameRatio: number;
}) {
  const src = posterSrc(item);
  const { width, height } = getPublicImageSize(src);
  const poster = (
    <>
      {/* Equal frames keep the titles of a row on one line. */}
      <span
        className="flex w-full items-center justify-center"
        style={{ aspectRatio: frameRatio }}
      >
        <Image
          src={src}
          alt=""
          width={width}
          height={height}
          sizes="(min-width: 768px) 176px, 30vw"
          /* Fill the frame's width or height, whichever the cover reaches first. */
          className={`rounded-lg shadow-md ${width / height >= frameRatio ? "h-auto w-full" : "h-full w-auto"}`}
        />
      </span>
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
