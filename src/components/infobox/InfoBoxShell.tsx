import type { ReactNode } from "react";

/** The outer frame shared by all info boxes: title, image, then sections. */
export function InfoBox({
  title,
  imageSrc,
  imageAlt,
  className = "w-80",
  children,
}: {
  title: string;
  imageSrc: string;
  imageAlt: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <aside className={`flex ${className} flex-col items-center text-sm`}>
      <div className="mt-2 mb-1 flex w-full justify-center rounded-2xl border border-sky-600 bg-sky-800/40 p-2 text-xl">
        <h2>{title}</h2>
      </div>
      <div>
        {/* Plain <img> for now; Phase 5 switches to next/image. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="rounded-2xl" src={imageSrc} alt={imageAlt} />
      </div>
      <div className="mt-1 w-full divide-y-2 divide-solid divide-sky-400 rounded-2xl border-2 border-sky-400 p-2">
        {children}
      </div>
    </aside>
  );
}

/** A heading band. The first one of a box is rounded at the top. */
export function InfoSectionHeading({
  first = false,
  children,
}: {
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex justify-center bg-sky-700/30 text-lg ${first ? "rounded-t-xl" : ""}`}
    >
      {children}
    </div>
  );
}

export function InfoSection({
  spacing = "space-y-2",
  children,
}: {
  spacing?: "space-y-2" | "space-y-3";
  children: ReactNode;
}) {
  return (
    <div className={`${spacing} divide-y-1 divide-sky-400`}>{children}</div>
  );
}
