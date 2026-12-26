import Image from "next/image";

/** The small picture next to a search result. */
export default function SearchResultPicture({ src }: { src: string | null }) {
  return (
    <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-sky-50">
      {src && (
        <Image
          src={src}
          alt=""
          fill
          sizes="44px"
          className={
            src.startsWith("/images/characters/")
              ? "object-cover object-top"
              : "object-contain"
          }
        />
      )}
    </span>
  );
}
