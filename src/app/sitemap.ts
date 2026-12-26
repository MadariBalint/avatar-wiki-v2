import type { MetadataRoute } from "next";

import { CATEGORY_SLUGS } from "@/lib/categories";
import { getArticleSlugs } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1 },
    ...CATEGORY_SLUGS.map((name) => ({
      url: `${SITE_URL}/category/${name}`,
      priority: 0.8,
    })),
    ...["movies", "comics", "books"].map((type) => ({
      url: `${SITE_URL}/franchise/${type}`,
      priority: 0.8,
    })),
    ...getArticleSlugs().map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      priority: 0.6,
    })),
  ];
}
