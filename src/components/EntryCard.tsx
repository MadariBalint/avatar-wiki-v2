import Image from "next/image";
import Link from "next/link";

/**
 * Picture and name. Character portraits are photos, so they fill the card (tall
 * ones keep their top, where the face is; `imageFocus` in the data moves
 * that). Everything else, such as cut-out
 * animals, weapons and box art, is shown whole.
 */
export default function EntryCard({
  id,
  label,
  imageSrc,
  imageFocus = "50% 20%",
}: {
  id: string;
  label: string;
  imageSrc: string | null;
  imageFocus?: string;
}) {
  const fills = imageSrc?.startsWith("/images/characters/");

  return (
    <Link
      href={`/${id}`}
      className="flex h-full flex-col overflow-hidden rounded-2xl bg-white text-center"
    >
      <span className="relative block aspect-4/5 w-full">
        {imageSrc && (
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
            className={fills ? "object-cover" : "object-contain"}
            style={{ objectPosition: fills ? imageFocus : undefined }}
          />
        )}
      </span>
      <span className="font-papyrus px-1 py-2">{label}</span>
    </Link>
  );
}
