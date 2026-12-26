import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FRANCHISE_GROUPS } from "@/components/home/franchise-groups";
import FranchiseGrid from "@/components/home/FranchiseGrid";

export const dynamicParams = false;

type Props = { params: Promise<{ type: string }> };

const pageGroups = FRANCHISE_GROUPS.filter((g) =>
  g.href.startsWith("/franchise/")
);

export function generateStaticParams() {
  return pageGroups.map(({ type }) => ({ type }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  const group = pageGroups.find((g) => g.type === type);
  return group ? { title: group.heading } : {};
}

export default async function Page({ params }: Props) {
  const { type } = await params;
  const group = pageGroups.find((g) => g.type === type);
  if (!group) notFound();

  return (
    <main className="page-x mx-auto max-w-5xl pt-5">
      <h1 className="font-papyrus text-3xl md:text-5xl">{group.heading}</h1>
      <FranchiseGrid type={group.type} />
    </main>
  );
}
