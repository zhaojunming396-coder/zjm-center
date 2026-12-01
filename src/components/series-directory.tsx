"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Photo } from "@/data/photography-types";
import { PhotoImage } from "@/components/photography/photo-image";
import styles from "./series-directory.module.css";

export type DirectoryItem = {
  slug: string;
  title: string;
  count: number;
  cover: Photo;
};

export function SeriesDirectory({ items, active }: { items: DirectoryItem[]; active?: string }) {
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const root = details.current;
    if (!root) return;

    const onToggle = () => {
      if (root.open) root.querySelectorAll("img").forEach((image) => { image.loading = "eager"; });
    };
    const onClick = (event: MouseEvent) => {
      if (root.open && !root.contains(event.target as Node)) root.open = false;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && root.open) {
        root.open = false;
        root.querySelector("summary")?.focus();
        event.preventDefault();
      }
    };
    const onViewer = (event: Event) => {
      if ((event as CustomEvent<{ open?: boolean }>).detail?.open) root.open = false;
    };

    root.addEventListener("toggle", onToggle);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    document.addEventListener("photography-viewer", onViewer);
    return () => {
      root.removeEventListener("toggle", onToggle);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("photography-viewer", onViewer);
    };
  }, []);

  return (
    <details ref={details} className={styles.directory}>
      <summary>Series index <span>{items.length}</span></summary>
      <nav aria-label="Photography series">
        {items.map((item) => (
          <Link
            key={item.slug}
            href={`/photography/${item.slug}`}
            aria-current={active === item.slug ? "page" : undefined}
            prefetch={false}
          >
            <span className={styles.image}>
              <PhotoImage photo={item.cover} sizes="100px" />
            </span>
            <span>
              {item.title}
              <small>{item.count} photographs</small>
            </span>
          </Link>
        ))}
      </nav>
    </details>
  );
}
