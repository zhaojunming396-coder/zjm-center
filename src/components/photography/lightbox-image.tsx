"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/data/photography-types";
import styles from "./photography.module.css";

type LoadState = "loading" | "ready" | "slow" | "error";

export function LightboxImage({ photo }: { photo: Photo }) {
  const frame = useRef<HTMLDivElement>(null);
  const [displayWidth, setDisplayWidth] = useState(0);
  const [state, setState] = useState<LoadState>("loading");
  // Keep the lightbox's minimum detail level; smaller originals retain their native limit.
  const largeSources = photo.sources?.filter((source) => source.width >= 960);
  const sources = largeSources?.length ? largeSources : photo.sources?.slice(-1);

  useEffect(() => {
    const element = frame.current!;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      if (width > 0 && height > 0) {
        // object-fit: contain can make a portrait much narrower than the dialog.
        setDisplayWidth(Math.ceil(Math.min(width, height * photo.width / photo.height)));
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [photo.width, photo.height]);

  useEffect(() => {
    if (state !== "loading") return;
    const timeout = window.setTimeout(() => setState("slow"), 12000);
    return () => window.clearTimeout(timeout);
  }, [state]);

  const message = state === "error"
    ? "Image could not be loaded. Try another image or reopen the viewer."
    : state === "slow"
      ? "Loading is taking longer than expected. You can switch images or close the viewer."
      : "Loading image…";

  return <div ref={frame} className={styles.lightboxMedia} data-ready={state === "ready"}>
    {/* Wait for the open dialog's dimensions before mounting an image: one responsive request. */}
    {displayWidth > 0 && (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo.src} srcSet={sources?.map((source) => `${source.src} ${source.width}w`).join(", ")}
        sizes={`${displayWidth}px`} width={photo.width} height={photo.height} alt={photo.alt}
        loading="eager" decoding="async"
        onLoad={() => setState("ready")} onError={() => setState("error")} />
    )}
    {state !== "ready" && <p className={styles.lightboxMessage}
      role={state === "error" ? "alert" : "status"}>{message}</p>}
  </div>;
}
