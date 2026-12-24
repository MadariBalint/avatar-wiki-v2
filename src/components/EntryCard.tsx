import Image from "next/image";
import Link from "next/link";

/** Picture and name. The picture is always shown whole, whatever its shape. */
export default function EntryCard({
  id,
  label,
  imageSrc,
}: {
  id: string;
  label: string;
  imageSrc: string | null;
}) {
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
            className="object-contain"
          />
        )}
      </span>
      <span className="font-papyrus px-1 py-2">{label}</span>
    </Link>
  );
}
