import { SkipLink } from "@/components/skip-link";
import Image from "next/image";
import Link from "next/link";
import { Cursor } from "@/components/cursor";
import { profile } from "@/data/portfolio";
import type {
  CaseMedia,
  CaseStudy as CaseStudyData,
} from "@/data/case-studies";
import { NextProject } from "./next-project";
import styles from "./case-study.module.css";

function ProjectMedia({
  media,
  hero = false,
  sizes,
}: {
  media: CaseMedia;
  hero?: boolean;
  sizes?: string;
}) {
  return (
    <figure className={`${styles.media} ${styles[media.format]}`}>
      <div className={styles.frame}>
        <Image
          src={media.src}
          alt={media.alt}
          width={media.width ?? 1600}
          height={media.height ?? 1200}
          sizes={
            sizes ??
            (media.format === "screen"
              ? "(max-width: 767px) calc(100vw - 48px), 390px"
              : hero
                ? "(max-width: 767px) calc(100vw - 48px), 92vw"
                : "(max-width: 767px) calc(100vw - 48px), 33vw")
          }
          loading={hero ? "eager" : "lazy"}
        />
      </div>
      <figcaption className="meta">
        <span>{media.id}</span>
        <span>
          {media.label}
          {media.note && <span className={styles.mediaNote}>{media.note}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

function TrainingFlow({ media }: { media: CaseMedia[] }) {
  const [primary, ...supporting] = media;
  if (!primary) return null;

  return (
    <div className={styles.trainingFlow} id="training-flow">
      <div className={styles.flowLead}>
        <div className={styles.flowPrimary}>
          <ProjectMedia
            media={primary}
            sizes="(max-width: 767px) min(100vw - 48px, 390px), (max-width: 1100px) 390px, 460px"
          />
        </div>
        <div className={styles.flowExplanation}>
          <p className={`meta ${styles.flowSteps}`}>
            PLAN <span aria-hidden="true">→</span> LOG{" "}
            <span aria-hidden="true">→</span> REST{" "}
            <span aria-hidden="true">→</span> COMPLETE
          </p>
          <p className={styles.flowDisclosure}>
            Demonstration data, not personal training results.
          </p>
        </div>
      </div>
      <div className={styles.flowSupporting}>
        {supporting.map((item) => (
          <ProjectMedia key={item.id} media={item} />
        ))}
      </div>
    </div>
  );
}

export function CaseStudy({ study }: { study: CaseStudyData }) {
  const { project } = study;

  return (
    <>
      <SkipLink target="case-main">Skip to project</SkipLink>
      <Cursor />
      <div className={`site-shell ${styles.shell}`}>
        <header className="site-header grid-system">
          <Link
            className="wordmark meta"
            href="/"
            aria-label="Junming Zhao home"
          >
            {profile.name}
            <span className="wordmark-dot" aria-hidden="true" />
          </Link>
          <nav className="navigation meta" aria-label="Main navigation">
            <Link className="text-link" href="/#work">
              WORK
            </Link>
            <Link className="text-link" href="/#about">
              ABOUT
            </Link>
          </nav>
        </header>
        <main id="case-main" tabIndex={-1} className={styles.article}>
          <article aria-labelledby="case-title">
            <div className={`grid-system ${styles.hero}`}>
              <span className={`meta muted ${styles.projectNumber}`}>
                {project.id}
              </span>
              <h1 id="case-title" className={styles.title}>
                {project.title}
              </h1>
              <p className={`meta ${styles.metadata}`}>
                <span>{project.category}</span>
                <span>{project.year}</span>
              </p>
              <p className={styles.description}>{study.description}</p>
            </div>
            <div className={styles.heroMedia}>
              <ProjectMedia media={study.heroMedia} hero />
            </div>
            {study.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className={`grid-system ${styles.section}`}
                aria-labelledby={`${section.id}-heading`}
              >
                <div className={styles.sectionLabel}>
                  {section.number && (
                    <span className="meta muted">{section.number}</span>
                  )}
                  <h2 id={`${section.id}-heading`} className="meta">
                    {section.title}
                  </h2>
                </div>
                <div className={styles.content}>
                  {section.paragraphs?.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {section.items && (
                    <ul className={styles[section.itemStyle ?? "system"]}>
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {section.emphasis && (
                    <p className={styles.emphasis}>{section.emphasis}</p>
                  )}
                  {section.iterations && (
                    <ol className={styles.iterations}>
                      {section.iterations.map((iteration) => (
                        <li key={iteration.version}>
                          <span className={`meta muted ${styles.version}`}>
                            {iteration.version}
                          </span>
                          <div>
                            <h3>{iteration.title}</h3>
                            <p>{iteration.detail}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                  {section.reflection && (
                    <div className={styles.reflection}>
                      <h3 className="meta muted">REFLECTION</h3>
                      <p>{section.reflection}</p>
                    </div>
                  )}
                </div>
                {section.media &&
                  (section.mediaLayout === "training-flow" ? (
                    <TrainingFlow media={section.media} />
                  ) : (
                    <div
                      className={
                        section.media.length > 2
                          ? styles.mediaSequence
                          : section.media.length > 1
                            ? styles.mediaPair
                            : styles.sectionMedia
                      }
                    >
                      {section.media.map((media) => (
                        <ProjectMedia key={media.id} media={media} />
                      ))}
                    </div>
                  ))}
              </section>
            ))}
          </article>
        </main>
        <footer className={`grid-system ${styles.nextProject}`}>
          <p className="meta muted">NEXT PROJECT</p>
          <NextProject project={study.nextProject} />
        </footer>
      </div>
    </>
  );
}
