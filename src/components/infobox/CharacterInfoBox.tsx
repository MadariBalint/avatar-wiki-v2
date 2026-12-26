import { getEntryImageSrc, getEntryTitle } from "@/lib/content";
import type { EntryOf } from "@/lib/schemas";

import InfoBoxRow from "./InfoBoxRow";
import { InfoBox, InfoSection, InfoSectionHeading } from "./InfoBoxShell";
import {
  renderAffiliations,
  renderBorn,
  renderColor,
  renderFamily,
  renderHomeHistory,
  renderAliases,
  renderOccupations,
  renderPerForm,
  renderSeen,
} from "./render";

export default function CharacterInfoBox({
  data,
}: {
  data: EntryOf<"characters">;
}) {
  const statusMark = data.status === "Deceased" ? " †" : "";
  const genderMark =
    data.gender === "Male" ? " ♂" : data.gender === "Female" ? " ♀" : "";

  return (
    <InfoBox
      imageSrc={getEntryImageSrc(data)!}
      imageAlt={getEntryTitle(data)}
      keyFacts={[
        ["Full name", data.fullName],
        ["Status", data.status],
        ["Gender", data.gender],
        ["Portrayed by", data.portrayedBy],
      ]}
    >
      <InfoSectionHeading first>Biographical information</InfoSectionHeading>
      <InfoSection>
        {data.fullName && (
          <InfoBoxRow label="Fullname">{data.fullName}</InfoBoxRow>
        )}
        {data.aliases && (
          <InfoBoxRow label="Aliases" items={renderAliases(data.aliases)} />
        )}
        {data.born && <InfoBoxRow label="Born" items={renderBorn(data.born)} />}
        {data.died && <InfoBoxRow label="Died" items={renderBorn(data.died)} />}
        {data.age && (
          <InfoBoxRow label="Age">
            {data.age === "See list of ages" ? (
              <a
                className="text-sky-950 underline hover:no-underline"
                href="#age"
              >
                {data.age}
              </a>
            ) : (
              data.age
            )}
          </InfoBoxRow>
        )}
        {data.status && (
          <InfoBoxRow label="Status">
            {data.status}
            {statusMark}
          </InfoBoxRow>
        )}
        {data.homeHistory && (
          <InfoBoxRow
            label="Lived in"
            items={renderHomeHistory(data.homeHistory)}
          />
        )}
      </InfoSection>

      <InfoSectionHeading>Physical Description</InfoSectionHeading>
      <InfoSection>
        {data.gender && (
          <InfoBoxRow label="Gender">
            {data.gender}
            {genderMark}
          </InfoBoxRow>
        )}
        {data.height && (
          <InfoBoxRow label="Height" items={renderPerForm(data.height)} />
        )}
        {data.skinColor && (
          <InfoBoxRow label="Skin color" items={renderColor(data.skinColor)} />
        )}
        {data.hairColor && (
          <InfoBoxRow label="Hair color" items={renderColor(data.hairColor)} />
        )}
        {data.eyeColor && (
          <InfoBoxRow label="Eye color" items={renderColor(data.eyeColor)} />
        )}
      </InfoSection>

      <InfoSectionHeading>Family Information</InfoSectionHeading>
      <InfoSection>
        {data.parentsIds && (
          <InfoBoxRow label="Parents" items={renderFamily(data.parentsIds)} />
        )}
        {data.mateId && (
          <InfoBoxRow label="Mate" items={renderFamily(data.mateId)} />
        )}
        {data.childrenIds && (
          <InfoBoxRow label="Children" items={renderFamily(data.childrenIds)} />
        )}
        {data.siblingIds && (
          <InfoBoxRow label="Siblings" items={renderFamily(data.siblingIds)} />
        )}
        {data.extendedfamilyIds && (
          <InfoBoxRow
            label="Extended family"
            items={renderFamily(data.extendedfamilyIds)}
          />
        )}
      </InfoSection>

      <InfoSectionHeading>Chronological Information</InfoSectionHeading>
      <InfoSection>
        {data.occupations && (
          <InfoBoxRow
            label="Occupations"
            items={renderOccupations(data.occupations)}
          />
        )}
        {data.affiliations && (
          <InfoBoxRow
            label="Affiliations"
            items={renderAffiliations(data.affiliations)}
          />
        )}
        {data.bondedWith && (
          <InfoBoxRow label="Bonded with" items={data.bondedWith} />
        )}
      </InfoSection>

      <InfoSectionHeading>Behind The Scenes</InfoSectionHeading>
      <InfoSection>
        {data.portrayedBy && (
          <InfoBoxRow label="Portrayed by">{data.portrayedBy}</InfoBoxRow>
        )}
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
