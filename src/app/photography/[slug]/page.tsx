import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { notFound } from "next/navigation";
import { getPhotographySeries } from "@/data/photography";
import { PhotographyShell } from "@/components/photography/photography-shell";
import { SeriesGallery } from "@/components/photography/series-gallery";
import { ArchiveReturnLink } from "@/components/photography/archive-navigation";
import styles from "@/components/photography/photography.module.css";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getPhotographySeries()).map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const series = (await getPhotographySeries()).find((item) => item.slug === slug);
  if (!series) notFound();
  return pageMetadata(`/photography/${series.slug}`, `${series.title} — Photography — Junming Zhao`, series.description || `${series.title}. A photographic series by Junming Zhao.`);
}
export default async function SeriesDetail({ params }: Props) {
  const { slug } = await params;
  const series = (await getPhotographySeries()).find((item) => item.slug === slug);
  if (!series) notFound();
  return <PhotographyShell>
    <div className={`grid-system ${styles.pageHeader} ${styles.detailHeader}`}>
      <ArchiveReturnLink className={`meta text-link ${styles.eyebrow}`}>← ARCHIVE</ArchiveReturnLink>
      <h1 className={styles.title}>{series.title}</h1>
      <p className={`meta muted ${styles.pageNote}`}>
        {series.year === "UNDATED" ? "—" : series.year}{series.location && <> / {series.location}</>}
      </p>
      {series.description && <p className={styles.description}>{series.description}</p>}
    </div>
    <SeriesGallery series={series} />
    <div className={styles.back}><ArchiveReturnLink className="text-link meta">← BACK TO ARCHIVE</ArchiveReturnLink></div>
  </PhotographyShell>;
}
