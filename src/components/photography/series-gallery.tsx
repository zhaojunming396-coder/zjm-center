"use client";

import { useEffect, useRef, useState } from "react";
import type { PhotographySeries } from "@/data/photography-types";
import { resolvePhotoPresentation } from "@/data/photography-presentation";
import { PhotoImage } from "./photo-image";
import { LightboxImage } from "./lightbox-image";
import styles from "./photography.module.css";

const sizes = { hero: styles.spreadHero, large: styles.spreadLarge, medium: styles.spreadMedium, small: styles.spreadSmall };
const alignments = { left: styles.alignLeft, center: styles.alignCenter, right: styles.alignRight };
const desktopWidths = { hero: "95vw", large: "80vw", medium: "55vw", small: "40vw" };
const portraitWidths = { hero: "720px", large: "646px", medium: "535px", small: "424px" };

export function SeriesGallery({ series }: { series: PhotographySeries }) {
  const { photos, spreads } = resolvePhotoPresentation(series);
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const isOpen = active !== null;

  useEffect(() => {
    if (!isOpen) return;
    const element = dialog.current!;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      trigger.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const step = (direction: number) => setActive((value) => value === null ? null : (value + direction + photos.length) % photos.length);
  const current = active === null ? null : photos[active];

  return <>
    <div className={styles.sequence}>
      {spreads.map(({ items, size, align, spacing, startIndex }) => {
        const paired = items.length === 2;
        const mobileWidth = paired || size === "hero" || size === "large" ? "calc(100vw - 48px)" : size === "medium" ? "calc(88vw - 42px)" : "calc(80vw - 38px)";
        return <div key={items[0].id} className={`grid-system ${styles.spread} ${sizes[size]} ${alignments[align]} ${paired ? styles.spreadPair : ""} ${spacing === "pause" ? styles.spreadPause : ""}`}>
          <div className={styles.spreadContent}>
            {items.map((photo, offset) => {
              const index = startIndex + offset;
              const portrait = photo.height > photo.width * 1.1;
              return <figure key={photo.id} className={`${styles.sequenceItem} ${portrait ? styles.portrait : ""}`}>
                <button className={styles.imageButton} onClick={(event) => { trigger.current = event.currentTarget; setActive(index); }} aria-label={`Open image ${index + 1}: ${photo.alt}`} aria-haspopup="dialog">
                  <PhotoImage photo={photo} eager={startIndex === 0} sizes={`(max-width: 767px) ${mobileWidth}, ${paired ? "43vw" : portrait ? portraitWidths[size] : desktopWidths[size]}`} />
                </button>
              </figure>;
            })}
          </div>
        </div>;
      })}
    </div>
    <dialog ref={dialog} className={styles.viewer} aria-label={`${series.title} image viewer`} onCancel={() => setActive(null)} onClose={() => setActive(null)} onClick={(event) => { if (event.target === event.currentTarget) setActive(null); }} onKeyDown={(event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); step(event.key === "ArrowRight" ? 1 : -1); }
      if (event.key === "Tab") {
        const controls = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }}>
      <div className={styles.viewerTop}>
        <span className="meta">{series.title}</span>
        <button className="meta" autoFocus onClick={() => setActive(null)} aria-label="Close image viewer">CLOSE ×</button>
      </div>
      {current && <div className={styles.viewerImage} onTouchStart={(event) => {
        if (event.touches.length === 1) touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        else touch.current = null;
      }} onTouchEnd={(event) => {
        if (!touch.current || !event.changedTouches[0]) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
        touch.current = null;
      }} onTouchCancel={() => { touch.current = null; }}>
        <LightboxImage key={current.id} photo={current} />
      </div>}
      <div className={styles.viewerBottom}>
        <button disabled={photos.length < 2} onClick={() => step(-1)} aria-label="Previous image">←</button>
        <span className="meta" aria-live="polite" aria-atomic="true">{active === null ? "" : `${String(active + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`}</span>
        <button disabled={photos.length < 2} onClick={() => step(1)} aria-label="Next image">→</button>
      </div>
    </dialog>
  </>;
}
