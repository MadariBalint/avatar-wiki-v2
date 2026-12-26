import Image from "next/image";
import type { ReactNode } from "react";

import PictureViewer from "@/components/PictureViewer";
import { getPublicImageSize } from "@/lib/image-size";

import FactsPanel from "./FactsPanel";
import InfoBoxRow from "./InfoBoxRow";

export type KeyFact = [label: string, value: string | string[] | undefined];

/**
 * The picture and facts of an article. On phones the two sit either side of the
 * opening paragraph (`order-*`); on wide screens they form the right column.
 */
export function InfoBox({
  imageSrc,
  imageAlt,
  keyFacts,
  children,
}: {
  imageSrc: string;
  imageAlt: string;
  keyFacts: KeyFact[];
  children: ReactNode;
}) {
  const { width, height } = getPublicImageSize(imageSrc);
  return (
    <div className="contents lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:flex lg:flex-col lg:gap-3 lg:self-start">
      {/* Never cropped: wide pictures fill the width, tall ones stop at 360px. */}
      <PictureViewer
        src={imageSrc}
        alt={imageAlt}
        className="order-3 mx-auto block max-w-full lg:w-full"
      >
        <Image
          className="mx-auto h-auto max-h-90 w-auto max-w-full rounded-2xl lg:max-h-none lg:w-full"
          src={imageSrc}
          alt={imageAlt}
          width={width}
          height={height}
          sizes="(min-width: 1024px) 320px, 100vw"
          priority
        />
      </PictureViewer>
      <aside aria-label="Facts" className="order-5">
        <FactsPanel
          keyFacts={keyFacts
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <InfoBoxRow key={label} label={label}>
                {Array.isArray(value) ? value.join(", ") : value}
              </InfoBoxRow>
            ))}
        >
          {children}
        </FactsPanel>
      </aside>
    </div>
  );
}

export function InfoSectionHeading({
  first = false,
  children,
}: {
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <h2 className={`font-papyrus text-lg ${first ? "" : "mt-3"}`}>
      {children}
    </h2>
  );
}

export function InfoSection({
  spacing = "space-y-2",
  children,
}: {
  spacing?: "space-y-2" | "space-y-3";
  children: ReactNode;
}) {
  return <div className={`${spacing} divide-y divide-sky-100`}>{children}</div>;
}
