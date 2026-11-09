import type { Photo, PhotoSpread, PhotographySeries } from "./photography-types";

// Metadata is the curatorial decision. Rendering never guesses pairs or shuffles images.
// This module is shared by the server content check and the client-side viewer.
export function resolvePhotoPresentation(series: PhotographySeries) {
  const photos = series.images.filter((image): image is Photo => image.type === "photo");
  const byId = new Map(photos.map((photo) => [photo.id, photo]));
  const fail = (reason: string): never => { throw new Error(`Photography presentation (${series.slug}): ${reason}`); };
  if (!photos.length || byId.size !== photos.length) fail("photo ids must be present and unique");

  // New, uncurated series get an honest single-image reading sequence.
  // Content-aware opening, pairing and pacing require a saved visual review.
  const presentation = series.presentation ?? {
    openingImage: photos[0].id,
    endingImage: photos[photos.length - 1].id,
    spreads: photos.map((photo): PhotoSpread => ({ images: [photo.id], size: "large", align: "center" })),
  };
  if (!Array.isArray(presentation.spreads) || !presentation.spreads.length) fail("spreads must not be empty");

  const ordered: Photo[] = [];
  const spreads = presentation.spreads.map((spread) => {
    if (!spread || !Array.isArray(spread.images) || ![1, 2].includes(spread.images.length)) fail("each spread needs one or two photo ids");
    if (!["hero", "large", "medium", "small"].includes(spread.size)) fail("unknown image size");
    if (!["left", "center", "right"].includes(spread.align)) fail("unknown alignment");
    if (spread.spacing !== undefined && !["normal", "pause"].includes(spread.spacing)) fail("unknown spacing");
    const startIndex = ordered.length;
    const items = spread.images.map((id) => byId.get(id) ?? fail(`unknown photo id: ${id}`));
    ordered.push(...items);
    return { ...spread, items, startIndex };
  });
  if (ordered.length !== photos.length || new Set(ordered.map((photo) => photo.id)).size !== photos.length) {
    fail("every photo must appear exactly once; check missing or repeated ids");
  }
  if (ordered[0].id !== presentation.openingImage) fail("openingImage must match the first displayed photo");
  if (ordered[ordered.length - 1].id !== presentation.endingImage) fail("endingImage must match the last displayed photo");
  return { photos: ordered, spreads };
}
