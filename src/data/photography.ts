import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { PhotographySeries, Photo } from "./photography-types";
import { resolvePhotoPresentation } from "./photography-presentation";
import { validatePhotographyAssets } from "../../scripts/lib/photography-assets.mjs";

// Server-only content loading: adding a JSON file requires no JSX changes.
export async function getPhotographySeries(): Promise<PhotographySeries[]> {
  const directory = path.join(process.cwd(), "content/photography");
  const files = (await readdir(directory)).filter((file) => file.endsWith(".json")).sort();
  const series = await Promise.all(files.map(async (file) => {
    const data = JSON.parse(await readFile(path.join(directory, file), "utf8")) as PhotographySeries;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug) || !data.title || !Array.isArray(data.images)) {
      throw new Error(`Invalid photography content: ${file}`);
    }
    const photos = data.images.filter((image): image is Photo => image.type === "photo");
    if (!photos.length || !photos.some((image) => image.id === data.cover)) {
      throw new Error(`Photography cover must reference a photo id: ${file}`);
    }
    for (const image of photos) {
      if (!(image.width > 0 && image.height > 0) || !image.alt || !image.src) {
        throw new Error(`Missing image dimensions, alt text or source: ${file}/${image.id}`);
      }
    }
    await validatePhotographyAssets(path.join(process.cwd(), "public"), data, file);
    resolvePhotoPresentation(data);
    return data;
  }));
  const published = series.filter((item) => !item.draft);
  if (new Set(published.map((item) => item.slug)).size !== published.length) {
    throw new Error("Photography series slugs must be unique.");
  }
  return published;
}

export function getCover(series: PhotographySeries): Photo {
  return series.images.find((image): image is Photo => image.type === "photo" && image.id === series.cover)!;
}
