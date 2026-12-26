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
  imageFocus,
  wide = false,
}: {
  id: string;
  label: string;
  imageSrc: string | null;
  imageFocus?: string;
  /** A landscape card that the picture fills, for places. */
  wide?: boolean;
}) {
  const fills = wide || imageSrc?.startsWith("/images/characters/");
  const focus = imageFocus ?? (wide ? "50% 50%" : "50% 20%");

  return (
    <Link
      href={`/${id}`}
      className="flex h-full flex-col overflow-hidden rounded-2xl bg-white text-center"
    >
      <span
        className={`relative block w-full ${wide ? "aspect-video" : "aspect-4/5"}`}
      >
        {imageSrc && (
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes={
              wide
                ? "(min-width: 1024px) 370px, (min-width: 640px) 45vw, 92vw"
                : "(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
            }
            className={fills ? "object-cover" : "object-contain"}
            style={{ objectPosition: fills ? focus : undefined }}
          />
        )}
      </span>
      <span className="font-papyrus px-1 py-2">{label}</span>
    </Link>
  );
}
