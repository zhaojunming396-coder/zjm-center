import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";
import { PhotoImage } from "@/components/photography/photo-image";
import { getCover, getPhotographySeries } from "@/data/photography";
import type { Photo, PhotographySeries } from "@/data/photography-types";
import { profile, projects } from "@/data/portfolio";
import styles from "./home-page.module.css";

const workout = projects.find((project) => project.href === "/work/fitness-ai")!;
const workoutDescription = "A personal workout system for planning, logging and progress.";

function Selection({
  series,
  photo,
  large = false,
}: {
  series: PhotographySeries;
  photo: Photo;
  large?: boolean;
}) {
  const count = series.images.filter((image) => image.type === "photo").length;
  return (
    <Link
      className={`${styles.selection}${large ? ` ${styles.mainPhoto}` : ""}`}
      href={`/photography/${series.slug}`}
      prefetch={false}
    >
      <figure>
        <PhotoImage
          photo={photo}
          eager={large}
          sizes={large ? "(max-width:700px) calc(100vw - 40px), 57vw" : "(max-width:700px) 43vw, 27vw"}
        />
        <figcaption>
          <span>{series.title}</span>
          <span>{count} photographs</span>
        </figcaption>
      </figure>
    </Link>
  );
}

export async function HomePage() {
  const series = await getPhotographySeries();
  const water = series.find((item) => item.slug === "still-water");
  const mountain = series.find((item) => item.slug === "higher-ground");
  const red = series.find((item) => item.slug === "afterimages");
  const primary = water?.images.find((image): image is Photo =>
    image.type === "photo" && image.id === "n35-water-and-concrete.jpg");
  if (!water || !mountain || !red || !primary) {
    throw new Error("Homepage requires STILL WATER, HIGHER GROUND and AFTERIMAGES.");
  }
  const photoCount = series.reduce((total, item) => total + item.images.filter((image) => image.type === "photo").length, 0);
  const about = profile.about.split(/\n\n/);

  return (
    <SiteChrome home>
      <section className={styles.hero} aria-labelledby="identity">
        <div className={styles.copy}>
          <div className={styles.identity}>
            <h1 id="identity"><span>JUNMING</span> <span>ZHAO</span></h1>
            <p className={styles.role}>VISUAL CREATOR &amp;<br />CREATIVE TECHNOLOGIST</p>
          </div>
          <div className={styles.lead}>
            <p className={styles.intro}>Photography &amp; visual work.<br />AI &amp; interactive experiments.</p>
            <Link className={styles.all} href="/photography" prefetch={false}>
              View all photography <span aria-hidden="true">↗</span>
            </Link>
            <p className={styles.count}>{series.length} series / {photoCount} photographs</p>
          </div>
        </div>
        <div className={styles.photographs}>
          <Selection series={water} photo={primary} large />
          <div className={styles.supporting}>
            <Selection series={mountain} photo={getCover(mountain)} />
            <Selection series={red} photo={getCover(red)} />
          </div>
        </div>
      </section>
      <section className={styles.project} id="projects" aria-labelledby="projects-title">
        <h2 id="projects-title">Projects</h2>
        <Link className={styles.projectLink} href={workout.href} prefetch={false}>
          <div>
            <h3>FITNESS AI <span aria-hidden="true">↗</span></h3>
            <p>{workoutDescription}</p>
            <small>2026 / AI-ASSISTED DEVELOPMENT</small>
          </div>
          {/* Existing Fitness AI interface crop, used as a project still. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={workout.image}
            width={workout.imageWidth}
            height={workout.imageHeight}
            loading="lazy"
            alt={workout.imageAlt}
          />
        </Link>
      </section>
      <section className={styles.about} id="about" aria-labelledby="about-heading">
        <h2 id="about-heading">About</h2>
        <div>
          {about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>
    </SiteChrome>
  );
}
