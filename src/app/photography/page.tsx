import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { getPhotographySeries, getCover } from "@/data/photography";
import { PhotographyShell } from "@/components/photography/photography-shell";
import { PhotoImage } from "@/components/photography/photo-image";
import styles from "@/components/photography/photography.module.css";

export const metadata = pageMetadata("/photography", "Photography — Junming Zhao", "A selected visual archive by Junming Zhao.");

export default async function PhotographyArchive() {
  const series = await getPhotographySeries();
  return <PhotographyShell>
    <div className={`grid-system ${styles.pageHeader}`}>
      <p className={`meta muted ${styles.eyebrow}`}>VISUAL ARCHIVE</p>
      <h1 className={styles.title}>PHOTOGRAPHY</h1>
    </div>
    <div className={`grid-system ${styles.archive}`}>
      {series.map((item, index) => {
        const cover = getCover(item);
        const medium = cover.height >= cover.width * 0.9;
        const layout = medium ? styles.archiveMedium : index % 3 === 2 ? styles.archiveWide : index % 3 === 1 ? styles.archiveCompact : styles.archiveLandscape;
        const desktopSize = medium ? "32vw" : index % 3 === 2 ? "72vw" : index % 3 === 1 ? "40vw" : "55vw";
        return <article key={item.slug} className={`${styles.archiveItem} ${layout}`}>
        <Link className={styles.seriesLink} href={`/photography/${item.slug}`}>
          <div className={styles.cover} aria-hidden="true"><PhotoImage photo={cover} eager={index === 0} sizes={`(max-width: 767px) calc(100vw - 48px), ${desktopSize}`} /></div>
          <div className={styles.seriesCaption}>
            <span className="meta muted">{String(index + 1).padStart(2, "0")}</span>
            <div><h2>{item.title}</h2>{item.location && <p className="meta muted">{item.location}</p>}</div>
            <span className={`meta muted ${styles.seriesYear}`} aria-label={item.year === "UNDATED" ? "Year unknown" : undefined}>{item.year === "UNDATED" ? "—" : item.year}</span>
            <span className={styles.arrow} aria-hidden="true">↗</span>
          </div>
        </Link>
      </article>;
      })}
    </div>
  </PhotographyShell>;
}
