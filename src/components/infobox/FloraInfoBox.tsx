import { getEntryImageSrc, getEntryTitle } from "@/lib/content";
import type { EntryOf } from "@/lib/schemas";

import InfoBoxRow from "./InfoBoxRow";
import { InfoBox, InfoSection, InfoSectionHeading } from "./InfoBoxShell";
import { renderHabitat, renderSeen } from "./render";

export default function FloraInfoBox({ data }: { data: EntryOf<"flora"> }) {
  return (
    <InfoBox
      imageSrc={getEntryImageSrc(data)!}
      imageAlt={getEntryTitle(data)}
      keyFacts={[["Na'vi name", data.naviName]]}
    >
      <InfoSectionHeading first>Flora Information</InfoSectionHeading>
      <InfoSection>
        {data.naviName && (
          <InfoBoxRow label="Na'vi name">{data.naviName}</InfoBoxRow>
        )}
        <InfoBoxRow label="Habitat" items={renderHabitat(data.habitat)} />
      </InfoSection>

      <InfoSectionHeading>Behind the scenes</InfoSectionHeading>
      <InfoSection>
        <InfoBoxRow label="First seen" items={renderSeen(data.firstSeen)} />
        {data.lastSeen && (
          <InfoBoxRow label="Last seen" items={renderSeen(data.lastSeen)} />
        )}
      </InfoSection>
    </InfoBox>
  );
}
