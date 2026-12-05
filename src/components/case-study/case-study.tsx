import Image from "next/image";
import type {
  CaseMedia,
  CaseStudy as CaseStudyData,
} from "@/data/case-studies";
import { NextProject } from "./next-project";
import { SiteChrome } from "@/components/site-chrome";
import { ScrollChoreography } from "@/components/scroll-choreography";
import { FitnessShowcase } from "@/components/fitness-showcase";
import { FitnessSandbox } from "@/components/fitness-lab/fitness-sandbox";
import { ExerciseAtlas } from "@/components/fitness-lab/exercise-atlas";
import { TrainingBlueprint } from "@/components/fitness-lab/training-blueprint";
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
        {media.format === "reel" ? (
          <FitnessShowcase variant="stage" />
        ) : (
          <Image
            src={media.src ?? ""}
            alt={media.alt ?? media.label}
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
        )}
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
    <SiteChrome current="projects" mainId="case-main" skipLabel="Skip to project">
      <ScrollChoreography />
      <div className={`${styles.shell} ${styles.article}`}>
          <article aria-labelledby="case-title">
            <div className={`grid-system ${styles.hero}`} data-lcd={study.heroLcd}>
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
              {study.quickLinks?.length ? (
                <nav className={styles.quickNav} aria-label="Case study sections">
                  {study.quickLinks.map((item) => (
                    <a key={item.href} className={styles.quickLink} href={item.href}>
                      {item.label}
                    </a>
                  ))}
                </nav>
              ) : null}
            </div>
            <div className={styles.heroMedia} id="hero-reel" data-lcd={study.heroLcd}>
              <ProjectMedia media={study.heroMedia} hero />
            </div>
            {study.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                data-lcd={section.lcd}
                className={`grid-system ${styles.section}`}
                aria-labelledby={`${section.id}-heading`}
              >
                <span className={styles.sectionRule} data-rule aria-hidden="true" />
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
                  {section.specs?.length ? (
                    <dl className={styles.specsGrid}>
                      {section.specs.map((spec) => (
                        <div key={spec.label} className={styles.specCell}>
                          <dt className={styles.specLabel}>{spec.label}</dt>
                          <dd className={styles.specVal}>{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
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
                {section.exhibition ? (
                  <div className={styles.exhibition}>
                    {section.exhibition === "sandbox" ? <FitnessSandbox /> : null}
                    {section.exhibition === "atlas" ? <ExerciseAtlas /> : null}
                    {section.exhibition === "blueprint" ? <TrainingBlueprint /> : null}
                  </div>
                ) : null}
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
        <footer className={`grid-system ${styles.nextProject}`}>
          <p className="meta muted">NEXT PROJECT</p>
          <NextProject project={study.nextProject} />
        </footer>
      </div>
    </SiteChrome>
  );
}
