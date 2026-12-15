import type { ReactNode } from "react";

import { getEntry, getEntryTitle } from "@/lib/content";
import type { Measure, PartialDate } from "@/lib/schemas";

import InfoBrackets from "./InfoBrackets";
import InternalLink from "./InternalLink";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2154-05-20" → "May 20, 2154", "2154-05" → "May 2154", "2154" → "2154". */
export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-");
  if (!month) return year;
  const monthName = MONTHS[Number(month) - 1];
  if (!day) return `${monthName} ${year}`;
  return `${monthName} ${Number(day)}, ${year}`;
}

/** "late May, 2154" style text for one partial date. */
export function formatPartialDate(date: PartialDate): string {
  const month = date.month ?? "";
  const year = date.year ?? "";
  return `${date.modifier ? `${date.modifier} ` : ""}${month}${month && year ? ", " : ""}${year}`;
}

/** "2154 - 2160", "2154-" or "-2160". */
export function formatPeriod(period: {
  from?: PartialDate;
  to?: PartialDate;
}): string {
  const from = period.from ? formatPartialDate(period.from) : "";
  const to = period.to ? formatPartialDate(period.to) : "";
  if (from && to) return `${from} - ${to}`;
  if (from) return `${from}-`;
  if (to) return `-${to}`;
  return "";
}

/** "avatar-logo" → "Avatar Logo". */
function capitalizeWords(text: string, separator = "-"): string {
  return text
    .split(separator)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" - ");
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** A link to an entry's article when it has one, plain text otherwise. */
export function EntryLink({
  id,
  children,
}: {
  id: string;
  children?: ReactNode;
}) {
  const entry = getEntry(id);
  const label = children ?? (entry ? getEntryTitle(entry) : id);
  return entry?.hasPage ? (
    <InternalLink href={id}>{label}</InternalLink>
  ) : (
    <>{label}</>
  );
}

/** Values keyed by form (human/avatar/navi): a form label shows only when there are several. */
export function renderPerForm(
  values: Record<string, string>,
  format: (value: string) => string = (v) => v
): ReactNode[] {
  const entries = Object.entries(values);
  return entries.map(([form, value]) => (
    <>
      {format(value)}
      {entries.length > 1 && <InfoBrackets>{form}</InfoBrackets>}
    </>
  ));
}

export const renderBorn = (dates: Record<string, string>) =>
  renderPerForm(dates, formatDate);
export const renderColor = (colors: Record<string, string>) =>
  renderPerForm(colors, capitalize);

export function renderAliases(
  aliases: { alias: string; note?: string }[]
): ReactNode[] {
  return aliases.map(({ alias, note }) => (
    <>
      {alias}
      {note && <InfoBrackets>{note}</InfoBrackets>}
    </>
  ));
}

export function renderHomeHistory(
  history: {
    locationId: string;
    period?: { from?: PartialDate; to?: PartialDate };
    date?: PartialDate;
  }[]
): ReactNode[] {
  return history.map(({ locationId, period, date }) => {
    const when = period
      ? formatPeriod(period)
      : date && formatPartialDate(date);
    return (
      <>
        <EntryLink id={locationId} />
        {when && <InfoBrackets>{when}</InfoBrackets>}
      </>
    );
  });
}

/** Relatives (parents, children, ...) or a single mate id. A dagger marks deceased characters. */
export function renderFamily(
  members: string | { id: string; relation: string; order?: string }[]
): ReactNode[] {
  const person = (id: string) => {
    const entry = getEntry(id);
    const dead =
      entry?.articleType === "characters" && entry.status === "Deceased";
    return (
      <EntryLink id={id}>
        {entry ? getEntryTitle(entry) : id}
        {dead ? " †" : ""}
      </EntryLink>
    );
  };

  if (typeof members === "string") return [person(members)];
  return members.map((member) => {
    const relation = `${member.order ? `${member.order} ` : ""}${member.relation}`;
    return (
      <>
        {person(member.id)}
        <InfoBrackets>{relation}</InfoBrackets>
      </>
    );
  });
}

export function renderOccupations(
  occupations: { occupation: string; note?: string }[]
): ReactNode[] {
  return occupations.map(({ occupation, note }) => (
    <>
      {occupation}
      {note && <InfoBrackets>{note}</InfoBrackets>}
    </>
  ));
}

export function renderAffiliations(
  affiliations: {
    id: string;
    status?: string;
    duration?: string;
    departments?: { id: string; note?: string }[];
  }[]
): ReactNode[] {
  const name = (id: string) => {
    const entry = getEntry(id);
    return entry ? getEntryTitle(entry) : id;
  };
  return affiliations.map((affiliation) => (
    <>
      <EntryLink id={affiliation.id} />
      {affiliation.status && <InfoBrackets>{affiliation.status}</InfoBrackets>}
      {affiliation.duration && (
        <InfoBrackets>{affiliation.duration}</InfoBrackets>
      )}
      {affiliation.departments?.map((department) => (
        <div className="ml-2" key={department.id}>
          {name(department.id)}
          {department.note && <InfoBrackets>{department.note}</InfoBrackets>}
        </div>
      ))}
    </>
  ));
}

/** First/last seen: a franchise id. */
export function renderSeen(id: string): ReactNode[] {
  if (id === "pandorapedia") {
    return [
      <a
        key={id}
        className="text-sky-950 underline hover:no-underline"
        href="https://www.avatar.com/pandorapedia"
      >
        Pandorapedia
      </a>,
    ];
  }
  return [<EntryLink key={id} id={id} />];
}

/** Habitats are location ids or free text; they show as plain names (as on the old site). */
export function renderHabitat(habitat: string[]): ReactNode[] {
  return habitat.map((value) => {
    const entry = getEntry(value);
    return entry ? getEntryTitle(entry) : value;
  });
}

export function renderApprox(measure: Measure): ReactNode[] {
  return Object.entries(measure).map(([kind, value]) => (
    <>
      {kind === "approx" && "~"}
      {value}
    </>
  ));
}

export function renderWeight(measure: Measure): ReactNode[] {
  return Object.entries(measure).map(([kind, value]) => (
    <>
      {kind === "average" && "Average adult: "}
      {kind === "max" && "Max observed: "}
      {value}
    </>
  ));
}

/** "blue-green" → "Blue - Green" */
export const renderSkinColorFauna = (color: string): ReactNode[] => [
  capitalizeWords(color),
];

/** ["blue", "green"] → "Blue - Green" */
export const renderColorList = (colors: string[]): ReactNode[] => [
  colors.map(capitalize).join(" - "),
];

export function renderLocation(id: string): ReactNode[] {
  return [<EntryLink key={id} id={id} />];
}

/** Residents: "human" means humans in general; otherwise an entry id. */
export function renderResidents(ids: string[]): ReactNode[] {
  return ids.map((id) =>
    id === "human" ? "Humans" : <EntryLink key={id} id={id} />
  );
}

/** Creators/users/build sites: an entry id when one exists, else free text. */
export function renderOrigin(values: string[]): ReactNode[] {
  return values.map((value) =>
    getEntry(value) ? <EntryLink key={value} id={value} /> : value
  );
}

export function renderArmament(values: string[]): ReactNode[] {
  return renderOrigin(values);
}

const RDA_TYPES: Record<string, string> = {
  amp: "AMP",
  apc: "APC",
  smg: "Submachine Gun",
  gl: "Grenade Launcher",
};

export function renderType(type: string): ReactNode[] {
  return [RDA_TYPES[type] ?? capitalize(type)];
}
