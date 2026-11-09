export type Photo = {
  id: string;
  type: "photo";
  width: number;
  height: number;
  alt: string;
  src: string;
  fullSrc?: string;
  sources?: { src: string; width: number }[];
};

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
