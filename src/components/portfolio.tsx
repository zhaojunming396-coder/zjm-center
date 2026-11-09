"use client";

import { SkipLink } from "@/components/skip-link";

import { MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import { profile, socialLinks } from "@/data/portfolio";
import { Cursor } from "./cursor";
import { SelectedWork } from "./selected-work";

const MotionLink = motion.create(Link);

const entrance = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function Portfolio() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <SkipLink target="main">Skip to content</SkipLink>
      <Cursor />
      <div id="top" className="site-shell">
        <header className="site-header grid-system">
          <Link
            className="wordmark meta"
            href="#top"
            aria-label="Junming Zhao home"
          >
            {profile.name}
            <span className="wordmark-dot" aria-hidden="true" />
          </Link>
          <nav className="navigation meta" aria-label="Main navigation">
            <Link className="text-link" href="#work">
              WORK
            </Link>
            <Link className="text-link" href="#about">
              ABOUT
            </Link>
          </nav>
        </header>
        <main id="main" tabIndex={-1}>
          <motion.section
            className="hero grid-system"
            aria-labelledby="hero-title"
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.1, delayChildren: 0.08 }}
          >
            <motion.h1
              id="hero-title"
              className="hero-title"
              variants={entrance}
            >
              <span>CREATIVE</span>
              <span>TECHNOLOGIST</span>
            </motion.h1>
            <motion.p className="hero-disciplines meta" variants={entrance}>
              {profile.disciplines}
            </motion.p>
            <MotionLink className="view-work meta" href="#work" variants={entrance}>
              VIEW WORK <span aria-hidden="true">→</span>
            </MotionLink>
          </motion.section>
          <SelectedWork />
          <section
            id="about"
            className="about section-space grid-system"
            aria-labelledby="about-heading"
          >
            <h2 id="about-heading" className="meta section-title">
              ABOUT <span className="section-number">/ 03</span>
            </h2>
            <div className="about-content">
              <p className="about-copy whitespace-pre-line">{profile.about}</p>
              <div className="social-links meta">
                {socialLinks.map((link) =>
                  link.href ? (
                    <Link
                      key={link.label}
                      className="text-link"
                      href={link.href}
                      target={
                        link.href.startsWith("mailto:") ? undefined : "_blank"
                      }
                      rel="noopener noreferrer"
                    >
                      {link.label} <span aria-hidden="true">↗</span>
                    </Link>
                  ) : (
                    <span key={link.label} className="muted" aria-disabled="true">
                      {link.label}
                    </span>
                  ),
                )}
              </div>
            </div>
          </section>
        </main>
        <footer className="site-footer meta muted">
          <span>
            © {profile.year} {profile.name}
          </span>
          <span>IMAGE, SOUND & EVERYTHING BETWEEN.</span>
          <Link href="#top" className="text-link">
            BACK TO TOP <span aria-hidden="true">↑</span>
          </Link>
        </footer>
      </div>
    </MotionConfig>
  );
}
