import type { WikiEntry } from "@/lib/schemas";

import CharacterInfoBox from "./CharacterInfoBox";
import FaunaInfoBox from "./FaunaInfoBox";
import FloraInfoBox from "./FloraInfoBox";
import FranchiseInfoBox from "./FranchiseInfoBox";
import LocationInfoBox from "./LocationInfoBox";
import RdaInfoBox from "./RdaInfoBox";

/** Picks the info box for an entry by its `articleType`. Affiliations have none. */
export default function InfoBoxForEntry({ entry }: { entry: WikiEntry }) {
  switch (entry.articleType) {
    case "characters":
      return <CharacterInfoBox data={entry} />;
    case "fauna":
      return <FaunaInfoBox data={entry} />;
    case "flora":
      return <FloraInfoBox data={entry} />;
    case "locations":
      return <LocationInfoBox data={entry} />;
    case "rda":
      return <RdaInfoBox data={entry} />;
    case "franchise":
      return <FranchiseInfoBox data={entry} />;
    case "affiliation":
      return null;
  }
}
