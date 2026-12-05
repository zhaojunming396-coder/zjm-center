import Link from "next/link";
import type { ReactNode } from "react";
import { SkipLink } from "@/components/skip-link";
import { Cursor } from "@/components/cursor";
import { LcdStatus } from "@/components/lcd-status";
import { SignalNavButton } from "@/components/signal-nav-button";
import { instagram } from "@/lib/site";
import { profile } from "@/data/portfolio";
import { SeriesDirectory, type DirectoryItem } from "@/components/series-directory";
import styles from "./site-chrome.module.css";

type Current = "photography" | "projects" | "about";

export function SiteChrome({
  children,
  current,
  directory,
  activeSlug,
  mainId = "main",
  skipLabel = "Skip to content",
  home = false,
}: {
  children: ReactNode;
  current?: Current;
  directory?: DirectoryItem[];
  activeSlug?: string;
  mainId?: string;
  skipLabel?: string;
  home?: boolean;
}) {
  return (
    <>
      <SkipLink target={mainId}>{skipLabel}</SkipLink>
      <Cursor />
      <div className={styles.shell} id="top">
        <header className={styles.header}>
          <Link className={styles.wordmark} href="/" aria-label="Junming Zhao home">
            {profile.name}
          </Link>
          <div className={styles.lcdSlot}>
            <LcdStatus />
          </div>
          <div className={styles.headerLinks}>
            <nav className={styles.nav} aria-label="Main navigation">
              <Link href="/photography" prefetch={false} aria-current={current === "photography" ? "page" : undefined}>
                Photography
              </Link>
              <SignalNavButton />
              <Link href="/#projects" aria-current={current === "projects" ? "page" : undefined}>
                Projects
              </Link>
              <Link href="/#about" aria-current={current === "about" ? "page" : undefined}>
                About
              </Link>
            </nav>
            {directory && directory.length > 0 ? (
              <SeriesDirectory items={directory} active={activeSlug} />
            ) : null}
          </div>
        </header>
        <main id={mainId} tabIndex={-1}>
          {children}
        </main>
        <footer className={`${styles.footer}${home ? ` ${styles.homeFooter}` : ""}`}>
          <span>© {profile.year} Junming Zhao</span>
          <a href={instagram.href} target="_blank" rel="noopener noreferrer">{instagram.label}</a>
          <Link href="#top">Back to top ↑</Link>
        </footer>
      </div>
    </>
  );
}
