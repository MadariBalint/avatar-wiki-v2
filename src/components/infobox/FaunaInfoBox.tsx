import { getEntryImageSrc, getEntryTitle } from "@/lib/content";
import type { EntryOf } from "@/lib/schemas";

import InfoBoxRow from "./InfoBoxRow";
import { InfoBox, InfoSection, InfoSectionHeading } from "./InfoBoxShell";
import {
  renderApprox,
  renderColorList,
  renderHabitat,
  renderSeen,
  renderSkinColorFauna,
  renderWeight,
} from "./render";

export default function FaunaInfoBox({ data }: { data: EntryOf<"fauna"> }) {
  return (
    <InfoBox
      imageSrc={getEntryImageSrc(data)!}
      imageAlt={getEntryTitle(data)}
      keyFacts={[["Na'vi name", data.naviName]]}
    >
      <InfoSectionHeading first>Species Information</InfoSectionHeading>
      <InfoSection spacing="space-y-3">
        <InfoBoxRow label="Na'vi name">{data.naviName}</InfoBoxRow>
        {data.habitat && (
          <InfoBoxRow label="Habitat" items={renderHabitat(data.habitat)} />
        )}
      </InfoSection>

      <InfoSectionHeading>Physical Information</InfoSectionHeading>
      <InfoSection>
        {data.height && (
          <InfoBoxRow label="Height" items={renderApprox(data.height)} />
        )}
        {data.length && (
          <InfoBoxRow label="Length" items={renderApprox(data.length)} />
        )}
        {data.width && (
          <InfoBoxRow label="Width" items={renderApprox(data.width)} />
        )}
        {data.weight && (
          <InfoBoxRow label="Weight" items={renderWeight(data.weight)} />
        )}
        {data.skinColor && (
          <InfoBoxRow
            label="Skin color"
            items={renderSkinColorFauna(data.skinColor)}
          />
        )}
        {data.skinColorVariations && (
          <InfoBoxRow
            label="Skin color variations"
            items={data.skinColorVariations}
          />
        )}
        {data.hairColors && (
          <InfoBoxRow
            label="Hair colors"
            items={renderColorList(data.hairColors)}
          />
        )}
        {data.eyeColors && (
          <InfoBoxRow
            label="Eye colors"
            items={renderColorList(data.eyeColors)}
          />
        )}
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
