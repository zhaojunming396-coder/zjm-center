"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function SkipLink({ target, children }: { target: string; children: ReactNode }) {
  return <Link href={`#${target}`} className="skip-link" onNavigate={() => {
    document.getElementById(target)?.focus({ preventScroll: true });
  }}>{children}</Link>;
}
