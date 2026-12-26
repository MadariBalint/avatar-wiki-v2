import Link from "next/link";

import EntryCard from "@/components/EntryCard";
import SectionHeading from "@/components/SectionHeading";
import { getEntryImageSrc, getEntryTitle } from "@/lib/content";
import { getNeighbours, getRelatedEntries } from "@/lib/related";

const step =
  "flex min-h-14 flex-col justify-center rounded-2xl bg-white px-4 py-2";

/** Related articles, then the one before and after in the same category. */
export default function ArticleEnd({ id }: { id: string }) {
  const related = getRelatedEntries(id);
  const { previous, next } = getNeighbours(id);

  return (
    <div className="order-7 min-w-0 lg:col-span-3 lg:col-start-1 lg:row-start-4">
      <div className="mx-auto max-w-3xl">
        {related.length > 0 && (
          <section>
            <SectionHeading title="Related" />
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {related.map((entry) => (
                <li key={entry.id}>
                  <EntryCard
                    id={entry.id}
                    label={getEntryTitle(entry)}
                    imageSrc={getEntryImageSrc(entry)}
                    imageFocus={
                      "imageFocus" in entry ? entry.imageFocus : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        <nav
          aria-label="Previous and next article"
          className="mt-4 grid grid-cols-2 gap-3"
        >
          {previous && (
            <Link href={`/${previous.id}`} className={step}>
              <small className="text-sky-900/70">Previous</small>
              {getEntryTitle(previous)}
            </Link>
          )}
          {next && (
            <Link
              href={`/${next.id}`}
              className={`${step} col-start-2 text-right`}
            >
              <small className="text-sky-900/70">Next</small>
              {getEntryTitle(next)}
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
