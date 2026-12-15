import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CategoryPage from "@/components/category/CategoryPage";
import { CATEGORIES, CATEGORY_SLUGS, isCategorySlug } from "@/lib/categories";

export const dynamicParams = false;

// Rebuild once a day so the featured entries change.
export const revalidate = 86400;

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return CATEGORY_SLUGS.map((name) => ({ name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  if (!isCategorySlug(name)) return {};
  return {
    title: CATEGORIES[name].title,
    description: CATEGORIES[name].heading,
  };
}

export default async function Page({ params }: Props) {
  const { name } = await params;
  if (!isCategorySlug(name)) notFound();
  return <CategoryPage slug={name} />;
}
