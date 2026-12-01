import type { Metadata } from "next";

export const site = {
  title: "Junming Zhao — Creative Technologist",
  description: "Portfolio of Junming Zhao — exploring AI, code, photography and digital media.",
};

export const instagram = {
  label: "Instagram",
  handle: "@zuijinngmang",
  href: "https://www.instagram.com/zuijinngmang/",
} as const;

function configuredSiteUrl(): URL | undefined {
  const value = process.env.SITE_URL?.trim();
  if (!value) return undefined;
  const message = "SITE_URL must be the real public HTTPS origin, without credentials, path, query or hash. Leave it empty for local development or an unconfigured preview; localhost and private addresses are not SEO origins.";
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(message);
  }
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  const local = !hostname.includes(".") || hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") || hostname === "[::1]" ||
    /^(?:0|10|127)\./.test(hostname) || /^169\.254\./.test(hostname) ||
    /^192\.168\./.test(hostname) || /^172\.(?:1[6-9]|2\d|3[01])\./.test(hostname);
  if (local || url.protocol !== "https:" || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash) {
    throw new Error(message);
  }
  return url;
}

export const siteUrl = configuredSiteUrl();
export const allowIndexing = process.env.NODE_ENV === "production" &&
  Boolean(siteUrl) && process.env.VERCEL_ENV !== "preview";

export function absoluteUrl(path: string): string | undefined {
  return siteUrl ? new URL(path, siteUrl).href : undefined;
}

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = absoluteUrl(path);
  const image = absoluteUrl("/og.png");
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      type: "website",
      siteName: "Junming Zhao",
      title,
      description,
      locale: "en_US",
      url,
      images: image ? [{ url: image, width: 1200, height: 630, alt: "Junming Zhao — Creative Technologist. AI / Code / Image / Sound." }] : [],
    },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : [] },
  };
}
