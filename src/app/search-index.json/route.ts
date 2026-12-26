import { getSearchIndex } from "@/lib/category-data";

// Built once with the site; the browser asks for it when someone opens search.
export const dynamic = "force-static";

export function GET() {
  return Response.json(getSearchIndex());
}
