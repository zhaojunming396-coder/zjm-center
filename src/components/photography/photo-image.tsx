import type { Photo } from "@/data/photography-types";

export function PhotoImage({ photo, sizes = "(max-width: 767px) calc(100vw - 48px), 75vw", eager = false }: {
  photo: Photo; sizes?: string; eager?: boolean;
}) {
  return (
    // Explicit srcSet works with static export; files are optimized by the importer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.src}
      srcSet={photo.sources?.map((source) => `${source.src} ${source.width}w`).join(", ")}
      sizes={sizes}
      width={photo.width} height={photo.height} alt={photo.alt}
      loading={eager ? "eager" : "lazy"} decoding="async"
    />
  );
}
