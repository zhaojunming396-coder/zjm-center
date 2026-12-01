import type { Metadata } from "next";
import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "Page not found — Junming Zhao",
  description: "This page could not be found.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <SiteChrome mainId="not-found-main">
      <div className="not-found grid-system">
        <p className="meta muted">404</p>
        <div>
          <h1>Page not found.</h1>
          <Link className="view-work meta" href="/">BACK TO HOME <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </SiteChrome>
  );
}
