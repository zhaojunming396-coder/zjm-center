import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { getCover, getPhotographySeries } from "@/data/photography";
import { PhotographyShell } from "@/components/photography/photography-shell";
import { PhotoImage } from "@/components/photography/photo-image";
import styles from "@/components/photography/photography.module.css";

export const metadata = pageMetadata("/photography", "Photography — Junming Zhao", "A selected visual archive by Junming Zhao.");

export default async function PhotographyArchive() {
  const series = await getPhotographySeries();
  const photographs = series.reduce((total, item) => total + item.images.filter((image) => image.type === "photo").length, 0);

  return (
    <PhotographyShell>
      <section className={styles.intro}>
        <div>
          <p className={styles.kicker}>A visual archive by Junming Zhao</p>
          <h1>Photography</h1>
        </div>
        <div className={styles.introNote}>
          <p>Quiet surfaces. Passing encounters.<br />A collection of ways of looking.</p>
          <p className={styles.collectionNote}>{series.length} series / {photographs} photographs</p>
        </div>
      </section>
      <div className={styles.archive} id="collection">
        {series.map((item, index) => {
          const cover = getCover(item);
          const count = item.images.filter((image) => image.type === "photo").length;
          return (
            <article key={item.slug} className={styles.series} id={item.slug}>
              <Link
                className={styles.cover}
                href={`/photography/${item.slug}`}
                prefetch={false}
                aria-label={`View ${item.title}, ${count} photographs`}
              >
                <PhotoImage photo={cover} eager={index === 0} sizes="(max-width:700px) calc(100vw - 40px), 55vw" />
              </Link>
              <div className={styles.caption}>
                <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h2><Link href={`/photography/${item.slug}`} prefetch={false}>{item.title}</Link></h2>
                  {item.description ? <p>{item.description}</p> : null}
                </div>
                <span className={styles.count}>{count} photographs</span>
              </div>
            </article>
          );
        })}
      </div>
    </PhotographyShell>
  );
}
