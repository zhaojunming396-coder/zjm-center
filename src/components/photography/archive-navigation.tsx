"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";

const ArchiveHistory = createContext<RefObject<boolean> | null>(null);

// This provider persists only within /photography. It records route provenance,
// not scroll coordinates, so the browser/App Router can restore its history entry.
export function PhotographyNavigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const cameFromArchive = useRef(false);

  useLayoutEffect(() => {
    if (pathname !== previousPath.current) {
      cameFromArchive.current = previousPath.current === "/photography" &&
        /^\/photography\/[^/]+$/.test(pathname);
      previousPath.current = pathname;
    }
  }, [pathname]);

  return <ArchiveHistory.Provider value={cameFromArchive}>{children}</ArchiveHistory.Provider>;
}

export function ArchiveReturnLink({ children, className }: { children: ReactNode; className?: string }) {
  const router = useRouter();
  const cameFromArchive = useContext(ArchiveHistory);

  return <Link
    href="/photography"
    className={className}
    onNavigate={(event) => {
      if (cameFromArchive?.current && window.history.length > 1) {
        event.preventDefault();
        router.back();
      }
    }}
  >{children}</Link>;
}
