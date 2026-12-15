import type { NextConfig } from "next";
import { CATEGORY_SLUGS } from "./src/lib/categories";

const nextConfig: NextConfig = {
  // Old v1 URLs: /category:<name> -> /category/<name>
  async redirects() {
    return CATEGORY_SLUGS.map((name) => ({
      source: `/category\\:${name}`,
      destination: `/category/${name}`,
      permanent: true,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
