"use client";

import { useRef, useState } from "react";
import type { PhotographySeries } from "@/data/photography-types";
import { resolvePhotoPresentation } from "@/data/photography-presentation";
import { PhotoImage } from "./photo-image";
import { PhotographViewer } from "./photograph-viewer";
import { PhotoDetails } from "./photo-details";
import styles from "./photography.module.css";

const sizeClass = { hero: styles.spreadHero, large: "", medium: styles.spreadMedium, small: styles.spreadSmall };
const alignClass = { left: styles.alignLeft, center: "", right: styles.alignRight };

export function SeriesGallery({ series }: { series: PhotographySeries }) {
  const { photos, spreads } = resolvePhotoPresentation(series);
  const [active, setActive] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <div className={styles.sequence}>
        {spreads.map(({ items, size, align, spacing, startIndex }) => {
          const paired = items.length === 2;
          const sizes = paired
            ? "(max-width:700px) calc(100vw - 40px), 40vw"
            : "(max-width:700px) calc(100vw - 40px), 80vw";
          return (
            <div
              key={items[0].id}
              className={`${styles.spread} ${sizeClass[size]} ${alignClass[align]} ${paired ? styles.pair : ""} ${spacing === "pause" ? styles.pause : ""}`.trim()}
            >
              {items.map((photo, offset) => {
                const index = startIndex + offset;
                const portrait = photo.height > photo.width;
                return (
                  <figure key={photo.id} className={portrait ? styles.portrait : undefined}>
                    <button
                      type="button"
                      className={styles.photo}
                      onClick={(event) => { trigger.current = event.currentTarget; setActive(index); }}
                      aria-label={`Open photograph ${index + 1}: ${photo.alt}`}
                      aria-haspopup="dialog"
                    >
                      <PhotoImage photo={photo} eager={startIndex === 0} sizes={sizes} />
                    </button>
                    <figcaption>
                      <span>{String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</span>
                      <PhotoDetails photo={photo} />
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          );
        })}
      </div>
      <PhotographViewer
        seriesTitle={series.title}
        photos={photos}
        index={active}
        onClose={() => setActive(null)}
        onStep={(direction) => setActive((value) => value === null ? null : (value + direction + photos.length) % photos.length)}
        trigger={trigger}
      />
    </>
  );
}
