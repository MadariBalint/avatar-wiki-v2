import { getEntryImageSrc, getEntryTitle } from "@/lib/content";
import type { EntryOf } from "@/lib/schemas";

import InfoBoxRow from "./InfoBoxRow";
import { InfoBox, InfoSection, InfoSectionHeading } from "./InfoBoxShell";
import { renderArmament, renderOrigin, renderSeen, renderType } from "./render";

function sectionTitle(categories: EntryOf<"rda">["categories"]): string {
  if (categories.includes("vehicle") || categories.includes("life-support")) {
    return "Machine information";
  }
  if (categories.includes("weapon")) return "Weapon information";
  if (categories.includes("material")) return "Item information";
  return "Information";
}

export default function RdaInfoBox({ data }: { data: EntryOf<"rda"> }) {
  return (
    <InfoBox
      imageSrc={getEntryImageSrc(data)!}
      imageAlt={getEntryTitle(data)}
      keyFacts={[
        ["Manufacturer", data.manufacturer],
        ["Model", data.model],
      ]}
    >
      <InfoSectionHeading first>
        {sectionTitle(data.categories)}
      </InfoSectionHeading>
      <InfoSection>
        {data.createdBy && (
          <InfoBoxRow label="Created by" items={renderOrigin(data.createdBy)} />
        )}
        {data.manufacturer && (
          <InfoBoxRow label="Manufacturer">{data.manufacturer}</InfoBoxRow>
        )}
        {data.builtAt && (
          <InfoBoxRow label="Built at" items={renderOrigin(data.builtAt)} />
        )}
        {data.usedBy && (
          <InfoBoxRow label="Used by" items={renderOrigin(data.usedBy)} />
        )}
        {data.model && <InfoBoxRow label="Model">{data.model}</InfoBoxRow>}
        <InfoBoxRow label="Type" items={renderType(data.type)} />
        {data.usages && <InfoBoxRow label="Usage" items={data.usages} />}
        {data.armamentIds && (
          <InfoBoxRow
            label="Armament"
            items={renderArmament(data.armamentIds)}
          />
        )}
        {data.size && <InfoBoxRow label="Size" items={data.size} />}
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
