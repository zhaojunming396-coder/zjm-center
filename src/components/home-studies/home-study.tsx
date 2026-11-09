import Link from "next/link";
import { Cursor } from "@/components/cursor";
import { PhotoImage } from "@/components/photography/photo-image";
import { SkipLink } from "@/components/skip-link";
import { getPhotographySeries } from "@/data/photography";
import type { Photo } from "@/data/photography-types";
import { profile, projects, socialLinks } from "@/data/portfolio";
import styles from "./home-study.module.css";

type Version = "a" | "b";

const workout = projects.find((project) => project.href === "/work/fitness-ai")!;
const workoutDescription = "A personal workout system for planning, logging and progress.";
const configuredSocialLinks = socialLinks.filter(
  (link): link is { label: string; href: string } => Boolean(link.href),
);

function Arrow() {
  return <span className={styles.arrow} aria-hidden="true">↗</span>;
}

function WorkoutImage() {
  return (
    <div className={styles.workoutImage}>
      {/* The existing, unaltered interface; responsive dimensions preserve the entire screen. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={workout.image} width={workout.imageWidth} height={workout.imageHeight}
        alt={workout.imageAlt} loading="eager" decoding="async" />
    </div>
  );
}

function PhotoCredit() {
  return <span className={styles.photoCredit}>STILL WATER / ORIGINAL PHOTOGRAPHY</span>;
}

function PhotographyLed({ photo }: { photo: Photo }) {
  return (
    <>
      <section id="work" className={styles.photoHero} aria-labelledby="study-name">
        <div className={styles.identityA}>
          <h1 id="study-name" className={styles.nameA}><span>JUNMING</span>{" "}<span>ZHAO</span></h1>
          <p className={styles.role}>{profile.role}</p>
          <p className={styles.directionsA}>Photography & visual work.<br />AI & interactive experiments.</p>
        </div>
        <Link className={styles.photoA} href="/photography" prefetch={false} data-cursor="view">
          <figure>
            <PhotoImage photo={photo} eager sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1800px) 54vw, 950px" />
            <figcaption>
              <h2 className={styles.photoHeadingA}>PHOTOGRAPHY / VISUAL <Arrow /></h2>
              <PhotoCredit />
            </figcaption>
          </figure>
        </Link>
      </section>
      <section id="interactive-work" className={styles.fitnessA} aria-labelledby="fitness-title">
        <p className={styles.eyebrow}>02 / AI / INTERACTIVE WORK</p>
        <Link className={styles.fitnessLinkA} href={workout.href} prefetch={false} data-cursor="view">
          <div className={styles.fitnessCopy}>
            <h2 id="fitness-title" className={styles.projectTitle}>FITNESS AI <Arrow /></h2>
            <p className={styles.description}>{workoutDescription}</p>
            <p className={styles.projectNote}>2026 / AI-ASSISTED DEVELOPMENT</p>
          </div>
          <WorkoutImage />
        </Link>
      </section>
    </>
  );
}

function IdentityLed({ photo }: { photo: Photo }) {
  return (
    <>
      <section className={styles.identityB} aria-labelledby="study-name">
        <h1 id="study-name" className={styles.nameB}><span>JUNMING</span>{" "}<span>ZHAO</span></h1>
        <p className={styles.statementB}>VISUAL CREATOR &amp;<br className={styles.mobileBreak} /> CREATIVE TECHNOLOGIST</p>
      </section>
      <section id="work" className={styles.worksB} aria-label="Selected work">
        <Link className={styles.photoB} href="/photography" prefetch={false} data-cursor="view">
          <p className={styles.eyebrow}>01 / 2024–2026</p>
          <h2 className={styles.photoHeadingB}>PHOTOGRAPHY / VISUAL <Arrow /></h2>
          <figure>
            <PhotoImage photo={photo} eager sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1800px) 46vw, 835px" />
            <figcaption><PhotoCredit /></figcaption>
          </figure>
        </Link>
        <Link className={styles.fitnessB} href={workout.href} prefetch={false} data-cursor="view">
          <p className={styles.eyebrow}>02 / AI / INTERACTIVE WORK</p>
          <div className={styles.fitnessBodyB}>
            <div className={styles.fitnessCopyB}>
              <h2 id="fitness-title" className={styles.projectTitle}>FITNESS AI <Arrow /></h2>
              <p className={styles.description}>{workoutDescription}</p>
            </div>
            <WorkoutImage />
          </div>
          <p className={styles.projectNote}>2026 / AI-ASSISTED DEVELOPMENT</p>
        </Link>
      </section>
    </>
  );
}

// Preview routes preserve the original studies; only the published A receives final refinements.
export async function HomeStudy({ version, published = false }: { version: Version; published?: boolean }) {
  const series = (await getPhotographySeries()).find((item) => item.slug === "still-water");
  const photo = series?.images.find((image): image is Photo =>
    image.type === "photo" && image.id === "n35-water-and-concrete.jpg");
  if (!photo) throw new Error("Homepage study requires the existing STILL WATER photograph.");

  return (
    <>
      <SkipLink target="study-main">Skip to content</SkipLink>
      <Cursor />
      <div id="top" className={`site-shell ${styles.study}${published ? ` ${styles.refined}` : ""}`}
        data-home-study={published ? undefined : version}>
        <header className="site-header grid-system">
          <Link className="wordmark meta" href="#top" aria-label="Junming Zhao, back to top">
            {profile.name}<span className="wordmark-dot" aria-hidden="true" />
          </Link>
          <nav className="navigation meta" aria-label="Main navigation">
            <Link className="text-link" href="#work">WORK</Link>
            <Link className="text-link" href="#about">ABOUT</Link>
          </nav>
        </header>
        <main id="study-main" tabIndex={-1}>
          {version === "a" ? <PhotographyLed photo={photo} /> : <IdentityLed photo={photo} />}
          <section id="about" className={styles.about} aria-labelledby="study-about">
            <h2 id="study-about" className={styles.eyebrow}>ABOUT / 03</h2>
            <div className={styles.aboutContent}>
              <p className={styles.aboutCopy}>{profile.about}</p>
              {configuredSocialLinks.length > 0 && <div className={styles.socials}>
                {configuredSocialLinks.map((link) => (
                  <Link key={link.label} href={link.href} className="text-link"
                    target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">
                    {link.label}
                  </Link>
                ))}
              </div>}
            </div>
          </section>
        </main>
        <footer className={styles.footer}>
          <span>© {profile.year} {profile.name}</span>
          {published ? <Link className="text-link" href="#top">BACK TO TOP <span aria-hidden="true">↑</span></Link> : <nav aria-label="Compare homepage studies">
            <span className={styles.compareLabel}>HOMEPAGE STUDIES</span>
            <Link href="/preview/home-a" prefetch={false} aria-current={version === "a" ? "page" : undefined}>A</Link>
            <Link href="/preview/home-b" prefetch={false} aria-current={version === "b" ? "page" : undefined}>B</Link>
            <Link href="/" prefetch={false}>CURRENT HOME ↗</Link>
          </nav>}
        </footer>
      </div>
    </>
  );
}
