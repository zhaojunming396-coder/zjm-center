import type { MetadataRoute } from "next";
import { getPhotographySeries } from "@/data/photography";
import { absoluteUrl, allowIndexing } from "@/lib/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!allowIndexing) return [];
  const series = await getPhotographySeries();
  return ["/", "/work/fitness-ai", "/photography", ...series.map(item => `/photography/${item.slug}`)]
    .map(path => ({ url: absoluteUrl(path)! }));
}
