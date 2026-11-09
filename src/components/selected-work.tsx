"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState, type FocusEvent, type PointerEvent } from "react";
import { projects, type Project } from "@/data/portfolio";

function ProjectImage({ project, preview = false }: { project: Project; preview?: boolean }) {
  return (
    // Explicit responsive sources also work in the static export.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={project.image}
      srcSet={project.imageSources?.map(source => `${source.src} ${source.width}w`).join(", ")}
      width={project.imageWidth}
      height={project.imageHeight}
      alt={preview ? "" : project.imageAlt}
      sizes="(max-width: 767px) min(100vw - 48px, 420px), (max-width: 1100px) 25vw, 260px"
      loading={preview ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

export function SelectedWork() {
  const [hovered, setHovered] = useState<Project | null>(null);
  const [focused, setFocused] = useState<Project | null>(null);
  const active = hovered ?? focused;
  const reducedMotion = useReducedMotion();
  return (
    <section
      id="work"
      className="work-section section-space"
      aria-labelledby="work-heading"
    >
      <div className="section-heading work-heading grid-system">
        <span className="work-index meta muted" aria-hidden="true">
          02
        </span>
        <h2 id="work-heading" className="meta section-title">
          SELECTED WORK
        </h2>
      </div>
      <div className="project-list" onPointerLeave={() => setHovered(null)}>
        {projects.map((project) => {
          const content = (
            <>
              <span className="project-number meta muted">{project.id}</span>
              <span className="project-title">{project.title}</span>
              <span className="project-category meta muted">
                {project.category}
              </span>
              <span className="project-year meta muted">{project.year}</span>
              <span className="project-arrow" aria-hidden="true">
                →
              </span>
              <span className="mobile-project-image" aria-hidden="true">
                <ProjectImage project={project} />
              </span>
            </>
          );
          const shared = {
            className: "project-row grid-system",
            "data-cursor": "view",
            onPointerEnter: (event: PointerEvent<HTMLAnchorElement>) => {
              if (event.pointerType !== "touch") setHovered(project);
            },
            onFocus: (event: FocusEvent<HTMLAnchorElement>) => {
              if (event.currentTarget.matches(":focus-visible")) {
                setFocused(project);
              }
            },
            onBlur: () => setFocused(null),
          };
          return (
            <Link
              key={project.id}
              {...shared}
              href={project.href}
              prefetch={false}
            >
              {content}
            </Link>
          );
        })}
        <div className="project-preview" aria-hidden="true">
          <AnimatePresence mode="wait">
            {active && (
              <motion.figure
                key={active.id}
                initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reducedMotion ? 0 : 4 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.22,
                  ease: "easeOut",
                }}
              >
                <ProjectImage project={active} preview />
                <figcaption className="meta">
                  {active.id} / {active.title}
                </figcaption>
              </motion.figure>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
