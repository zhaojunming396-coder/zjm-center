import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/data/portfolio";
import { SkipLink } from "@/components/skip-link";

export const metadata: Metadata = {
  title: "Page not found — Junming Zhao",
  description: "This page could not be found.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <div className="site-shell">
      <SkipLink target="not-found-main">Skip to content</SkipLink>
      <header className="site-header grid-system">
        <Link className="wordmark meta" href="/" aria-label="Junming Zhao home">
          {profile.name}<span className="wordmark-dot" aria-hidden="true" />
        </Link>
        <nav className="navigation meta" aria-label="Main navigation">
          <Link className="text-link" href="/#work">WORK</Link>
          <Link className="text-link" href="/#about">ABOUT</Link>
        </nav>
      </header>
      <main id="not-found-main" tabIndex={-1} className="not-found grid-system">
        <p className="meta muted">404</p>
        <div>
          <h1>Page not found.</h1>
          <Link className="view-work meta" href="/">BACK TO HOME <span aria-hidden="true">→</span></Link>
        </div>
      </main>
    </div>
  );
}
