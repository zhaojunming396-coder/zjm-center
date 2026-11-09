import { mkdir, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import sharp from "sharp";

// Chosen after comparing 78 / 82 / 86 on detail, sky and backlit photographs.
// 86 preserves more of this archive's intentional grain without lossless file sizes.
export const PHOTO_WEBP_OPTIONS = Object.freeze({ quality: 86, lossless: false, effort: 6 });
export const PHOTO_WIDTHS = Object.freeze([480, 640, 960, 1280, 1600, 2400]);

export function photoWidths(width) {
  if (!Number.isInteger(width) || width < 1) throw new Error(`Invalid photo width: ${width}`);
  return [...new Set([...PHOTO_WIDTHS.filter((size) => size < width), Math.min(width, 2400)])];
}

export async function generatePhotoSources({ source, directory, publicPath, prefix, width, dryRun = false }) {
  const sources = [];
  if (!dryRun) await mkdir(directory, { recursive: true });
  for (const size of photoWidths(width)) {
    const filename = `${prefix}-${size}.webp`;
    if (!dryRun) {
      const destination = path.join(directory, filename);
      const temporary = `${destination}.tmp-${randomUUID()}`;
      try {
        await sharp(source).rotate()
          .resize({ width: size, withoutEnlargement: true })
          .keepIccProfile()
          .webp(PHOTO_WEBP_OPTIONS).toFile(temporary);
        await rename(temporary, destination);
      } finally {
        await rm(temporary, { force: true });
      }
    }
    sources.push({ src: `${publicPath}/${filename}`, width: size });
  }
  return sources;
}
