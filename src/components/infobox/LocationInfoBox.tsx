import { getEntryImageSrc, getEntryTitle } from "@/lib/content";
import type { EntryOf } from "@/lib/schemas";

import InfoBoxRow from "./InfoBoxRow";
import { InfoBox, InfoSection, InfoSectionHeading } from "./InfoBoxShell";
import { renderLocation, renderResidents, renderSeen } from "./render";

export default function LocationInfoBox({
  data,
}: {
  data: EntryOf<"locations">;
}) {
  return (
    <InfoBox
      imageSrc={getEntryImageSrc(data)!}
      imageAlt={getEntryTitle(data)}
      keyFacts={[]}
    >
      <InfoSectionHeading first>Location Information</InfoSectionHeading>
      <InfoSection>
        {data.location && (
          <InfoBoxRow label="Location" items={renderLocation(data.location)} />
        )}
        {data.residentIds && (
          <InfoBoxRow
            label="Residents"
            items={renderResidents(data.residentIds)}
          />
        )}
      </InfoSection>

      <InfoSectionHeading>Behind The Scenes</InfoSectionHeading>
      <InfoSection>
        {data.firstSeen && (
          <InfoBoxRow label="First seen" items={renderSeen(data.firstSeen)} />
        )}
        {data.lastSeen && (
          <InfoBoxRow label="Last seen" items={renderSeen(data.lastSeen)} />
        )}
      </InfoSection>
    </InfoBox>
  );
}
