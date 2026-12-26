import Link from "next/link";

import SectionHeading from "@/components/SectionHeading";

import { FRANCHISE_GROUPS } from "./franchise-groups";
import FranchiseGrid from "./FranchiseGrid";
import FranchiseTabs from "./FranchiseTabs";

export default function Franchise() {
  const panels = Object.fromEntries(
    FRANCHISE_GROUPS.map(({ type, href, all }) => [
      type,
      <div key={type}>
        <FranchiseGrid type={type} />
        <Link
          href={href}
          className="mt-2 flex min-h-11 items-center justify-center text-sm text-sky-800 underline"
        >
          {all}
        </Link>
      </div>,
    ])
  ) as Record<(typeof FRANCHISE_GROUPS)[number]["type"], React.ReactNode>;

  return (
    <section>
      <SectionHeading title="Avatar Franchise" />
      <FranchiseTabs panels={panels} />
    </section>
  );
}
