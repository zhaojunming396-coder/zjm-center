import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCover, getPhotographySeries } from "@/data/photography";
import { seriesNotes } from "@/data/series-notes";
import { PhotographyShell } from "@/components/photography/photography-shell";
import { SeriesGallery } from "@/components/photography/series-gallery";
import { PhotoImage } from "@/components/photography/photo-image";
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
  const all = await getPhotographySeries();
  const index = all.findIndex((item) => item.slug === slug);
  const series = all[index];
  if (!series) notFound();
  const next = all[(index + 1) % all.length];
  const notes = seriesNotes[series.slug];
  const count = series.images.filter((image) => image.type === "photo").length;
  const meta = [
    `${count} photographs`,
    series.year && series.year !== "UNDATED" ? series.year : null,
    series.location ?? null,
  ].filter(Boolean).join(" / ");

  return (
    <PhotographyShell activeSlug={series.slug}>
      <section className={styles.seriesIntro}>
        <Link className={styles.back} href={`/photography#${series.slug}`} prefetch={false}>← All photography</Link>
        <div className={styles.seriesHeading}>
          <div>
            <p className={styles.kicker}>Photography / {String(index + 1).padStart(2, "0")}</p>
            <h1>{series.title}</h1>
          </div>
          <div className={styles.seriesDescription}>
            {series.description ? <p>{series.description}</p> : null}
            {notes ? <a className={styles.noteLink} href="#series-note">About this series ↓</a> : null}
            <p className={styles.collectionNote}>{meta}</p>
          </div>
        </div>
      </section>
      <SeriesGallery series={series} />
      {notes ? (
        <section className={styles.seriesNote} id="series-note" aria-labelledby="note-heading">
          <h2 id="note-heading">About this series</h2>
          <div>
            {notes.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </section>
      ) : null}
      <nav className={styles.seriesEnd} aria-label="Continue viewing">
        <Link className={styles.back} href={`/photography#${series.slug}`} prefetch={false}>← Back to photography</Link>
        <Link className={styles.nextSeries} href={`/photography/${next.slug}`} prefetch={false}>
          <PhotoImage
            photo={getCover(next)}
            sizes="(max-width:700px) 44vw, 240px"
          />
          <span>Next series</span>
          <strong>{next.title}</strong>
        </Link>
      </nav>
    </PhotographyShell>
  );
}
