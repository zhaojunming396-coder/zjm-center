import type { MetadataRoute } from "next";
import { absoluteUrl, allowIndexing } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: allowIndexing ? { userAgent: "*", allow: "/", disallow: "/preview/" } : { userAgent: "*", disallow: "/" },
    sitemap: allowIndexing ? absoluteUrl("/sitemap.xml") : undefined,
  };
}
