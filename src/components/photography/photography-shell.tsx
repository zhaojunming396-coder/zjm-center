import { SkipLink } from "@/components/skip-link";
import Link from "next/link";
import { profile } from "@/data/portfolio";
import styles from "./photography.module.css";

export function PhotographyShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <SkipLink target="photography-main">Skip to photography</SkipLink>
      <header className="site-header grid-system">
        <Link className="wordmark meta" href="/" aria-label="Junming Zhao home">
          {profile.name}<span className="wordmark-dot" aria-hidden="true" />
        </Link>
        <nav className="navigation meta" aria-label="Main navigation">
          <Link className="text-link" href="/#work">WORK</Link>
          <Link className="text-link" href="/#about">ABOUT</Link>
        </nav>
      </header>
      <main id="photography-main" tabIndex={-1}>{children}</main>
      <footer className={`${styles.footer} meta muted`}>
        <span>© {profile.year} {profile.name}</span>
        <Link className="text-link" href="/">BACK TO HOME <span aria-hidden="true">↗</span></Link>
      </footer>
    </div>
  );
}
