import { stat } from "node:fs/promises";
import path from "node:path";

/** @param {string} publicRoot @param {string} url @param {string} label */
export function photoAssetFile(publicRoot, url, label) {
  if (typeof url !== "string" || !url.startsWith("/photography/") || /[?#]/.test(url)) {
    throw new Error(`Photography asset (${label}): expected a local /photography/ file, received ${url}`);
  }
  let decoded;
  try { decoded = decodeURIComponent(url); }
  catch { throw new Error(`Photography asset (${label}): invalid URL encoding: ${url}`); }
  const file = path.resolve(publicRoot, `.${decoded}`);
  if (!file.startsWith(`${path.resolve(publicRoot, "photography")}${path.sep}`)) {
    throw new Error(`Photography asset (${label}): path escapes public/photography: ${url}`);
  }
  return file;
}

/**
 * @param {string} publicRoot
 * @param {{slug: string, cover: string, images: Array<{id: string, type: string, src: string, fullSrc?: string, sources?: Array<{src: string, width: number}>, poster?: string}>}} series
 * @param {string} label
 */
export async function validatePhotographyAssets(publicRoot, series, label = series.slug) {
  if (!series.images.some((image) => image.type === "photo" && image.id === series.cover)) {
    throw new Error(`Photography asset (${label}): cover "${series.cover}" does not reference a photo id`);
  }
  await Promise.all(series.images.map(async (image) => {
    const urls = [image.src, image.fullSrc, image.poster, ...(image.sources ?? []).map((source) => source.src)]
      .filter((url) => url !== undefined);
    for (const url of new Set(urls)) {
      const context = `${label}/${image.id}`;
      const file = photoAssetFile(publicRoot, url, context);
      try {
        if (!(await stat(file)).isFile()) throw new Error("not a regular file");
      } catch (cause) {
        throw new Error(`Missing photography asset (${context}): ${url} -> ${file} (${cause.message})`);
      }
    }
  }));
}
