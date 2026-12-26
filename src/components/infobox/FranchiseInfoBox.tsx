import { getEntryImageSrc, getEntryTitle } from "@/lib/content";
import type { EntryOf } from "@/lib/schemas";

import InfoBoxRow from "./InfoBoxRow";
import { InfoBox, InfoSection, InfoSectionHeading } from "./InfoBoxShell";

export default function FranchiseInfoBox({
  data,
}: {
  data: EntryOf<"franchise">;
}) {
  // [label, value] in the order the old box showed them: movies, games, then books and comics.
  const rows: [string, string | string[] | undefined][] = [
    ["Director", data.director],
    ["Producer", data.producer],
    ["Writer", data.writer],
    ["Actors", data.actors],
    ["Composer", data.composer],
    ["Studio", data.studio],
    ["Run time", data["run-time"]],
    ["Developer", data.developer],
    ["Author", data.author],
    ["Country", data.country],
    ["Publisher", data.publisher],
    ["Genre", data.genre],
    ["Issues", data.issues],
    ["Pages", data.pages],
    ["Platform", data.platform],
    ["Language", data.lang],
    ["Release date", data["release-date"]],
    ["Release date", data.release],
  ];

  return (
    <InfoBox
      imageSrc={getEntryImageSrc(data)!}
      imageAlt={getEntryTitle(data)}
      keyFacts={[
        ["Director", data.director],
        ["Developer", data.developer],
        ["Author", data.author],
      ]}
    >
      <InfoSectionHeading first>Information</InfoSectionHeading>
      <InfoSection>
        {rows.map(([label, value]) =>
          value === undefined ? null : Array.isArray(value) ? (
            <InfoBoxRow key={label} label={label} items={value} />
          ) : (
            <InfoBoxRow key={label} label={label}>
              {value}
            </InfoBoxRow>
          )
        )}
      </InfoSection>
    </InfoBox>
  );
}
