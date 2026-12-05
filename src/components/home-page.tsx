import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";
import { PhotoImage } from "@/components/photography/photo-image";
import { ScrollChoreography } from "@/components/scroll-choreography";
import { SignalTrigger } from "@/components/signal-trigger";
import { CipherEgg } from "@/components/cipher-egg";
import { FitnessShowcase } from "@/components/fitness-showcase";
import { getCover, getPhotographySeries } from "@/data/photography";
import type { Photo, PhotographySeries } from "@/data/photography-types";
import { profile, projects } from "@/data/portfolio";
import styles from "./home-page.module.css";

const workout = projects.find((project) => project.href === "/work/fitness-ai")!;

// Fitness AI v0.4.0 native WeChat Mini Program showcase copy.
const fitness = {
  eyebrow: "WECHAT MINI PROGRAM · v0.4.0",
  description:
    "A native WeChat Mini Program for strength training — one exercise in focus, clear form cues and progress you can actually read.",
  features: [
    "Single-exercise focus",
    "29 3D form guides",
    "Live timer & warm-up sets",
    "NEW PR & 1RM trends",
    "Training report card",
  ],
  meta: "2026 / PRODUCT DESIGN · INTERACTIVE SANDBOX & 29-EXERCISE ATLAS INSIDE",
};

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
      data-cursor="view"
    >
      <figure>
        <div className={styles.frame} data-intro-image={large ? "" : undefined}>
          <PhotoImage
            photo={photo}
            eager={large}
            sizes={large ? "(max-width:700px) calc(100vw - 40px), 57vw" : "(max-width:700px) 43vw, 27vw"}
          />
          <span className={styles.corners} aria-hidden="true" />
        </div>
        <figcaption>
          <span>{series.title}</span>
          <span>{count} photographs</span>
        </figcaption>
      </figure>
    </Link>
  );
}

function SectionLabel({ index, title, note }: { index: string; title: string; note?: string }) {
  return (
    <div className={styles.label}>
      <h2 id={`${title.toLowerCase()}-heading`}>
        <span className={styles.index}>{index}</span>
        {title}
      </h2>
      {note ? <p>{note}</p> : null}
    </div>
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
      <ScrollChoreography />

      <section
        className={styles.hero}
        aria-labelledby="identity"
        data-lcd={`01 / ARCHIVE · ${photoCount} FRAMES`}
      >
        <div className={styles.copy}>
          <div className={styles.identity}>
            <div className={styles.triggerWrap} data-intro>
              <SignalTrigger />
            </div>
            <p className={styles.kicker}><span className={styles.mask}><span data-intro>01 / ARCHIVE</span></span></p>
            <h1 id="identity">
              <span className={styles.mask}><span data-intro>JUNMING</span></span>
              <span className={styles.mask}><span data-intro>ZHAO</span></span>
            </h1>
            <p className={styles.role}>
              <span className={styles.mask}><span data-intro>VISUAL CREATOR &amp;</span></span>
              <span className={styles.mask}><span data-intro>CREATIVE TECHNOLOGIST</span></span>
            </p>
          </div>
          <div className={styles.lead}>
            <p className={styles.intro}>
              <span className={styles.mask}><span data-intro><em>Photography</em> &amp; visual work.</span></span>
              <span className={styles.mask}><span data-intro><em>AI</em> &amp; interactive experiments.</span></span>
            </p>
            <Link className={styles.all} href="/photography" prefetch={false}>
              View all photography <span aria-hidden="true">↗</span>
            </Link>
            <p className={styles.count}>
              {String(series.length).padStart(2, "0")} series / {photoCount} photographs
            </p>
          </div>
        </div>
        <div className={styles.photographs}>
          <Selection series={water} photo={primary} large />
          <div className={styles.supporting} data-parallax="36">
            <Selection series={mountain} photo={getCover(mountain)} />
            <Selection series={red} photo={getCover(red)} />
          </div>
        </div>
      </section>

      <section
        className={styles.section}
        id="projects"
        aria-labelledby="projects-heading"
        data-lcd="02 / BUILD · FITNESS AI v0.4.0"
      >
        <span className={styles.rule} data-rule aria-hidden="true" />
        <SectionLabel index="02" title="Projects" note="Selected builds" />
        <div className={styles.body}>
          <div className={styles.projectRow}>
            <Link className={styles.projectCopyLink} href={workout.href} prefetch={false}>
              <p className={styles.eyebrow} data-reveal>{fitness.eyebrow}</p>
              <h3 data-reveal="0.05">FITNESS AI <span aria-hidden="true">↗</span></h3>
              <p className={styles.projectDesc} data-reveal="0.1">{fitness.description}</p>
              <ul className={styles.features} data-reveal="0.15">
                {fitness.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
              <small data-reveal="0.2">{fitness.meta}</small>
            </Link>
            <div className={styles.device} data-parallax="48">
              <FitnessShowcase variant="compact" />
            </div>
          </div>
        </div>
      </section>

      <section
        className={styles.section}
        id="about"
        aria-labelledby="about-heading"
        data-lcd="03 / ABOUT · XI'AN"
      >
        <span className={styles.rule} data-rule aria-hidden="true" />
        <SectionLabel index="03" title="About" note="Xi'an Conservatory of Music" />
        <div className={`${styles.body} ${styles.aboutBody}`}>
          {about.map((paragraph, i) => (
            <p key={paragraph} data-reveal={String(i * 0.06)}>{paragraph}</p>
          ))}
          <CipherEgg />
        </div>
      </section>
    </SiteChrome>
  );
}
