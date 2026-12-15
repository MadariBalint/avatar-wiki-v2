import Image from "next/image";
import Link from "next/link";

export { FRANCHISE_GROUPS } from "./franchise-groups";

export type FranchiseItem = {
  id: string;
  title: string;
  type: "movies" | "games" | "comics" | "books";
  hasPage: boolean;
};

function Poster({
  item,
  className = "",
}: {
  item: FranchiseItem;
  className?: string;
}) {
  return (
    <div className={`my-1 flex h-full flex-col items-center ${className}`}>
      <div className="m-3 flex h-48 w-32 flex-col lg:h-80 lg:w-56">
        <div className="relative h-full w-full">
          <Image
            className="rounded-md object-cover shadow-md/60 shadow-black"
            src={`/images/franchise/${item.type}/${item.id}-poster.webp`}
            alt={`${item.title} poster`}
            fill
            sizes="(min-width: 1024px) 224px, 128px"
          />
        </div>
      </div>
      <div className="mx-10 flex max-w-32 flex-row justify-center rounded-xl bg-sky-400/20 px-2 py-1 shadow-xs/30 shadow-black lg:max-w-56">
        <span className="text-center">{item.title}</span>
      </div>
    </div>
  );
}

/** A franchise poster with its title, linked to its article when it has one. */
export default function FranchiseElement({
  item,
  className = "",
  linkClassName = "block transition-all duration-150 hover:scale-105",
}: {
  item: FranchiseItem;
  className?: string;
  linkClassName?: string;
}) {
  const poster = <Poster item={item} />;
  return item.hasPage ? (
    <Link href={`/${item.id}`} className={`${linkClassName} ${className}`}>
      {poster}
    </Link>
  ) : (
    <div className={className}>{poster}</div>
  );
}
