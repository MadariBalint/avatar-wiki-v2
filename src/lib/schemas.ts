/**
 * Zod schemas for every JSON collection in `content/data/`.
 *
 * The schemas follow the real data as it is today. Objects are strict, so an
 * unknown (e.g. misspelled) key fails validation instead of silently vanishing.
 * A few known quirks in the JSON are accepted and normalised here, so the rest
 * of the app sees one clean shape:
 *
 * - fauna: `legnth` → `length`, `skinColors` → `skinColor`, `eyeColor` → `eyeColors`
 * - characters: a bare year in `homeHistory[].period.from/to` (e.g. `2154`) → `{ year: 2154 }`
 * - franchise: `lang` as a single string → a one-item array
 *
 * `npm run check:content` lists the quirks so they can be fixed in the JSON.
 */
import { z } from "zod";

// ---------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------

/** Lowercase, hyphen-separated id. Also the article slug and the URL path. */
export const IdSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "ids must be lowercase-kebab-case");

const StringList = z.array(z.string().min(1));
/** Values that are either an id of another entry or free text (e.g. "rda" or "Kammath Intermodal"). */
const IdOrTextList = z.array(z.string().min(1));

const BaseEntry = {
  id: IdSchema,
  /** True when the entry has its own article in `content/articles/<id>.md`. */
  hasPage: z.boolean(),
};

/** A partial in-universe date, e.g. `{ modifier: "late", month: "May", year: 2154 }`. */
export const PartialDateSchema = z.strictObject({
  modifier: z.string().optional(),
  month: z.string().optional(),
  year: z.number().int().optional(),
});
export type PartialDate = z.infer<typeof PartialDateSchema>;

/** A period boundary: a partial date, or a bare year which is normalised to `{ year }`. */
const PeriodBoundSchema = z.union([
  z
    .number()
    .int()
    .transform((year): PartialDate => ({ year })),
  PartialDateSchema,
]);

/** Values that differ per form of a character, e.g. `born: { human: "2126-08-24", avatar: "2154-05-20" }`. */
export const CharacterForm = z.enum(["human", "avatar", "navi", "actor"]);
// partialRecord keeps the key order of the JSON, which the info boxes render in.
const PerForm = z.partialRecord(CharacterForm, z.string().min(1));

/** A measurement such as `{ approx: "4 meters" }` or `{ average: "8-10 ft", max: "12' 10\"" }`. */
export const MeasureKind = z.enum([
  "exact",
  "approx",
  "average",
  "range",
  "max",
  "across",
  "unknown",
]);
const MeasureSchema = z.partialRecord(MeasureKind, z.string().min(1));
export type Measure = z.infer<typeof MeasureSchema>;

/** A relative of a character. `id` points to a character. */
const RelativeSchema = z.strictObject({
  id: IdSchema,
  relation: z.string().min(1),
  order: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

export const AffiliationSchema = z.strictObject({
  id: IdSchema,
  name: z.string().min(1),
  /** Affiliations have no articles today; the JSON has no `hasPage`. */
  hasPage: z.boolean().default(false),
});

export const Species = z.enum(["human", "avatar", "navi"]);
export const CharacterStatus = z.enum(["Alive", "Deceased"]);

export const CharacterSchema = z.strictObject({
  ...BaseEntry,
  name: z.string().min(1),
  fullName: z.string().optional(),
  /**
   * Which part of the portrait stays in view when a card trims it, as
   * "left% top%". Only needed when the face is off centre.
   */
  imageFocus: z
    .string()
    .regex(/^(100|\d{1,2})% (100|\d{1,2})%$/, 'Use a form like "50% 20%"')
    .optional(),
  aliases: z
    .array(
      z.strictObject({ alias: z.string().min(1), note: z.string().optional() })
    )
    .optional(),
  /** Dates as `YYYY`, `YYYY-MM` or `YYYY-MM-DD`, per form. */
  born: PerForm.optional(),
  died: PerForm.optional(),
  age: z.string().optional(),
  status: CharacterStatus.optional(),
  homeHistory: z
    .array(
      z.strictObject({
        /** → locations */
        locationId: IdSchema,
        period: z
          .strictObject({
            from: PeriodBoundSchema.optional(),
            to: PeriodBoundSchema.optional(),
          })
          .optional(),
        /** A single point in time instead of a period. */
        date: PartialDateSchema.optional(),
      })
    )
    .optional(),
  speciesIds: z.array(Species).optional(),
  gender: z.string().optional(),
  height: PerForm.optional(),
  skinColor: PerForm.optional(),
  hairColor: PerForm.optional(),
  eyeColor: PerForm.optional(),
  /** → characters */
  parentsIds: z.array(RelativeSchema).optional(),
  /** → characters */
  mateId: IdSchema.optional(),
  /** → characters */
  childrenIds: z.array(RelativeSchema).optional(),
  /** → characters */
  siblingIds: z.array(RelativeSchema).optional(),
  /** → characters */
  extendedfamilyIds: z.array(RelativeSchema).optional(),
  occupations: z
    .array(
      z.strictObject({
        occupation: z.string().min(1),
        note: z.string().optional(),
      })
    )
    .optional(),
  affiliations: z
    .array(
      z.strictObject({
        /** → affiliations */
        id: IdSchema,
        status: z.string().optional(),
        /** `id` → affiliations (e.g. sciops, secops) */
        departments: z
          .array(z.strictObject({ id: IdSchema, note: z.string().optional() }))
          .optional(),
        duration: z.string().optional(),
      })
    )
    .optional(),
  /** Free-text names of the creatures the character bonded with. */
  bondedWith: StringList.optional(),
  portrayedBy: z.string().optional(),
  /** → franchise */
  firstSeen: IdSchema.optional(),
  /** → franchise */
  lastSeen: IdSchema.optional(),
});

export const FaunaCategory = z.enum([
  "flying",
  "herbivore",
  "omnivore",
  "carnivore",
]);

export const FaunaSchema = z
  .strictObject({
    ...BaseEntry,
    naviName: z.string().min(1),
    humanName: z.string().min(1).optional(),
    /** Location ids (→ locations) or free text such as "rainforests". */
    habitat: IdOrTextList.optional(),
    length: MeasureSchema.optional(),
    height: MeasureSchema.optional(),
    width: MeasureSchema.optional(),
    weight: MeasureSchema.optional(),
    skinColor: z.string().optional(),
    skinColorVariations: StringList.optional(),
    eyeColors: StringList.optional(),
    hairColors: StringList.optional(),
    /** → franchise */
    firstSeen: IdSchema,
    /** → franchise */
    lastSeen: IdSchema.optional(),
    categories: z.array(FaunaCategory).optional(),

    /** @deprecated typo of `length`; normalised away. */
    legnth: MeasureSchema.optional(),
    /** @deprecated use `skinColor`; normalised away. */
    skinColors: z.string().optional(),
    /** @deprecated use `eyeColors`; normalised away. */
    eyeColor: z.string().optional(),
  })
  .transform(({ legnth, skinColors, eyeColor, ...rest }) => {
    const entry = { ...rest };
    if (!entry.length && legnth) entry.length = legnth;
    if (!entry.skinColor && skinColors) entry.skinColor = skinColors;
    if (!entry.eyeColors && eyeColor) entry.eyeColors = [eyeColor];
    return entry;
  });

/** Keys in fauna JSON that are accepted but should be renamed. */
export const FAUNA_LEGACY_KEYS = {
  legnth: "length",
  skinColors: "skinColor",
  eyeColor: "eyeColors (as a list)",
} as const;

export const FloraCategory = z.enum(["carnivorous-flora", "fruit", "fungi"]);

export const FloraSchema = z.strictObject({
  ...BaseEntry,
  humanName: z.string().min(1),
  naviName: z.string().min(1).optional(),
  /** Location ids (→ locations) or free text such as "swamps". */
  habitat: IdOrTextList,
  /** → franchise */
  firstSeen: IdSchema,
  /** → franchise. Not used yet, but the old info box supports it. */
  lastSeen: IdSchema.optional(),
  categories: z.array(FloraCategory),
});

export const FranchiseType = z.enum(["books", "comics", "games", "movies"]);

export const FranchiseSchema = z.strictObject({
  ...BaseEntry,
  title: z.string().min(1),
  /** Also the image folder: `/images/franchise/<type>/<id>-poster.webp`. */
  type: FranchiseType,
  // books & comics
  author: StringList.optional(),
  country: z.string().optional(),
  publisher: StringList.optional(),
  genre: StringList.optional(),
  release: z.string().optional(),
  pages: z.string().optional(),
  issues: z.string().optional(),
  /** A single language or a list; always a list after parsing. */
  lang: z
    .union([
      z
        .string()
        .min(1)
        .transform((s) => [s]),
      StringList,
    ])
    .optional(),
  // games
  developer: z.string().optional(),
  platform: StringList.optional(),
  // movies (the JSON uses hyphenated keys here)
  "release-date": z.string().optional(),
  director: StringList.optional(),
  producer: StringList.optional(),
  writer: StringList.optional(),
  actors: StringList.optional(),
  composer: StringList.optional(),
  studio: StringList.optional(),
  "run-time": z.string().optional(),
});

export const LocationType = z.enum(["planet", "location"]);

export const LocationSchema = z.strictObject({
  ...BaseEntry,
  name: z.string().min(1),
  type: LocationType,
  // planets
  galaxy: z.string().optional(),
  stars: StringList.optional(),
  moons: StringList.optional(),
  diameter: z.number().optional(),
  mass: z.number().optional(),
  gravity: z.number().optional(),
  /** Species names such as "human", "tiger", "navi". */
  speciesIds: StringList.optional(),
  // places
  /** → locations (the planet the place is on) */
  location: IdSchema.optional(),
  /** Free text or an id, e.g. "navi". */
  affiliation: z.string().optional(),
  /** Ids of affiliations, fauna or characters; "human" means humans in general. */
  residentIds: IdOrTextList.optional(),
  /** Named sizes, e.g. `{ "city-core-dia": 6 }`. */
  area: z.record(z.string(), z.number()).optional(),
  access: StringList.optional(),
  /** → franchise */
  firstSeen: IdSchema.optional(),
  /** → franchise */
  lastSeen: IdSchema.optional(),
});

export const RdaCategory = z.enum([
  "vehicle",
  "armor",
  "weapon",
  "material",
  "life-support",
]);

export const RdaSchema = z.strictObject({
  ...BaseEntry,
  name: z.string().min(1),
  /** Short type code, e.g. "amp", "smg", "gunship". */
  type: z.string().min(1),
  categories: z.array(RdaCategory),
  /** Affiliation ids (→ affiliations) or free text such as "Kammath Intermodal". */
  createdBy: IdOrTextList.optional(),
  /** Affiliation/fauna ids or "human". */
  usedBy: IdOrTextList.optional(),
  model: z.string().optional(),
  usages: StringList.optional(),
  /** RDA ids (→ rda) or free text such as "Harpoon torpedoes". */
  armamentIds: IdOrTextList.optional(),
  size: StringList.optional(),
  manufacturer: z.string().optional(),
  /** → locations */
  builtAt: z.array(IdSchema).optional(),
  weight: z.string().optional(),
  purpose: z.string().optional(),
  speed: z.string().optional(),
  /** → franchise */
  firstSeen: IdSchema,
  /** → franchise */
  lastSeen: IdSchema.optional(),
});

// ---------------------------------------------------------------------------
// Collection registry and the merged entry type
// ---------------------------------------------------------------------------

/**
 * Every collection, keyed by its `articleType`, with its JSON file name.
 * The order is the order the old App.jsx merged them in.
 */
export const COLLECTIONS = {
  franchise: { file: "franchise.json", schema: FranchiseSchema },
  affiliation: { file: "affiliations.json", schema: AffiliationSchema },
  characters: { file: "characters.json", schema: CharacterSchema },
  fauna: { file: "fauna.json", schema: FaunaSchema },
  flora: { file: "flora.json", schema: FloraSchema },
  locations: { file: "locations.json", schema: LocationSchema },
  rda: { file: "rda.json", schema: RdaSchema },
} as const;

export type ArticleType = keyof typeof COLLECTIONS;
export const ARTICLE_TYPES = Object.keys(COLLECTIONS) as ArticleType[];

export type Affiliation = z.output<typeof AffiliationSchema>;
export type Character = z.output<typeof CharacterSchema>;
export type Fauna = z.output<typeof FaunaSchema>;
export type Flora = z.output<typeof FloraSchema>;
export type Franchise = z.output<typeof FranchiseSchema>;
export type Location = z.output<typeof LocationSchema>;
export type Rda = z.output<typeof RdaSchema>;

type Tagged<T extends ArticleType, D> = D & { articleType: T };

/** Any entry from any collection, discriminated by `articleType`. */
export type WikiEntry =
  | Tagged<"franchise", Franchise>
  | Tagged<"affiliation", Affiliation>
  | Tagged<"characters", Character>
  | Tagged<"fauna", Fauna>
  | Tagged<"flora", Flora>
  | Tagged<"locations", Location>
  | Tagged<"rda", Rda>;

/** The entry type for one `articleType`, e.g. `EntryOf<"fauna">`. */
export type EntryOf<T extends ArticleType> = Extract<
  WikiEntry,
  { articleType: T }
>;
