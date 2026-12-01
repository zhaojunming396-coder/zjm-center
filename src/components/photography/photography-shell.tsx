import type { ReactNode } from "react";
import { SiteChrome } from "@/components/site-chrome";
import { getCover, getPhotographySeries } from "@/data/photography";
import type { DirectoryItem } from "@/components/series-directory";

export async function PhotographyShell({
  children,
  activeSlug,
}: {
  children: ReactNode;
  activeSlug?: string;
}) {
  const series = await getPhotographySeries();
  const directory: DirectoryItem[] = series.map((item) => ({
    slug: item.slug,
    title: item.title,
    count: item.images.filter((image) => image.type === "photo").length,
    cover: getCover(item),
  }));

  return (
    <SiteChrome
      current="photography"
      directory={directory}
      activeSlug={activeSlug}
      mainId="photography-main"
      skipLabel="Skip to photography"
    >
      {children}
    </SiteChrome>
  );
}
