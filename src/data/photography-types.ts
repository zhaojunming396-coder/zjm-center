export type PhotoCamera = {
  body?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutter?: string;
  iso?: number;
  exposureCompensation?: string;
};

export type Photo = {
  id: string;
  type: "photo";
  width: number;
  height: number;
  alt: string;
  src: string;
  fullSrc?: string;
  sources?: { src: string; width: number }[];
  camera?: PhotoCamera;
  takenAt?: string; // EXIF DateTimeOriginal; no timezone is invented when absent.
};

export function cameraLine(photo: Photo): string | null {
  const camera = photo.camera;
  if (!camera && !photo.takenAt) return null;
  const parts = [
    photo.takenAt?.replace("T", " "),
    camera?.body,
    camera?.lens,
    camera?.focalLength,
    camera?.aperture,
    camera?.shutter,
    camera?.iso != null ? `ISO ${camera.iso}` : null,
    camera?.exposureCompensation ? `${camera.exposureCompensation} EV` : null,
  ].filter((part): part is string => Boolean(part));
  return parts.length ? parts.join("  ·  ") : null;
}

// Reserved for a later film player; videos are not shown as playable work yet.
export type Film = {
  id: string;
  type: "video";
  src: string;
  poster?: string;
  width: number;
  height: number;
  alt: string;
};

export type PhotoSpread = {
  images: [string] | [string, string]; // Photo ids, in the intended reading order.
  size: "hero" | "large" | "medium" | "small";
  align: "left" | "center" | "right";
  spacing?: "normal" | "pause";
};

export type PhotographyPresentation = {
  openingImage: string;
  endingImage: string;
  spreads: PhotoSpread[];
};

export type PhotographySeries = {
  slug: string;
  title: string;
  year: string;
  location?: string;
  category?: string;
  description?: string;
  cover: string; // Image id within images[], not a duplicated image record.
  images: (Photo | Film)[];
  presentation?: PhotographyPresentation;
  draft?: boolean;
};
