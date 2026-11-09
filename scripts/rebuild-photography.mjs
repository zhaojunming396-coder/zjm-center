#!/usr/bin/env node
import { readdir, readFile, writeFile, rename, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { generatePhotoSources, PHOTO_WEBP_OPTIONS, PHOTO_WIDTHS } from "./lib/photography-images.mjs";
import { photoAssetFile, validatePhotographyAssets } from "./lib/photography-assets.mjs";

export async function rebuildPhotography({ root, log = console.log }) {
  const contentRoot = path.join(root, "content/photography");
  const publicRoot = path.join(root, "public");
  const files = (await readdir(contentRoot)).filter((file) => file.endsWith(".json")).sort();
  const entries = [];
  const outputs = new Set();
  const before = new Set();

  // Preflight every source before changing anything. Never re-encode an existing derivative.
  for (const file of files) {
    const data = JSON.parse(await readFile(path.join(contentRoot, file), "utf8"));
    if (!Array.isArray(data.images) || !data.images.some((image) => image.type === "photo" && image.id === data.cover)) {
      throw new Error(`Photography rebuild (${file}): invalid images or cover id`);
    }
    const jobs = new Map();
    for (const image of data.images.filter((item) => item.type === "photo")) {
      if (!image.fullSrc || image.fullSrc.includes("/_derived/")) {
        throw new Error(`Photography rebuild (${file}/${image.id}): fullSrc must reference the original source archive`);
      }
      const source = photoAssetFile(publicRoot, image.fullSrc, `${file}/${image.id}`);
      const metadata = await sharp(source).metadata();
      const swapped = metadata.orientation >= 5 && metadata.orientation <= 8;
      const width = swapped ? metadata.height : metadata.width;
      const height = swapped ? metadata.width : metadata.height;
      if (width !== image.width || height !== image.height) {
        throw new Error(`Photography rebuild (${file}/${image.id}): original dimensions changed; expected ${image.width}x${image.height}, received ${width}x${height}. Metadata was not overwritten.`);
      }
      const target = photoAssetFile(publicRoot, image.src, `${file}/${image.id}`);
      const match = path.basename(target).match(/^(.+)-\d+\.webp$/);
      if (path.basename(path.dirname(target)) !== "_derived" || !match) {
        throw new Error(`Photography rebuild (${file}/${image.id}): expected an existing _derived/<prefix>-<width>.webp path`);
      }
      const key = path.join(path.dirname(target), match[1]);
      if (outputs.has(key)) throw new Error(`Photography rebuild: duplicate derivative prefix ${key}`);
      outputs.add(key);
      for (const item of image.sources ?? [{ src: image.src }]) before.add(photoAssetFile(publicRoot, item.src, file));
      jobs.set(image.id, { source, directory: path.dirname(target), publicPath: path.posix.dirname(image.src), prefix: match[1], width });
    }
    entries.push({ file, data, jobs });
  }

  let beforeBytes = 0;
  for (const file of before) {
    try { beforeBytes += (await stat(file)).size; }
    catch (cause) { if (cause.code !== "ENOENT") throw cause; }
  }
  const report = { series: 0, photos: 0, sources: 0, beforeBytes, afterBytes: 0 };
  log(`Rebuild: WebP quality ${PHOTO_WEBP_OPTIONS.quality}; widths ${PHOTO_WIDTHS.join(" / ")}; originals and editorial fields unchanged.`);
  for (const { file, data, jobs } of entries) {
    const images = [];
    for (const image of data.images) {
      if (image.type !== "photo") { images.push(image); continue; }
      const sources = await generatePhotoSources(jobs.get(image.id));
      const src = (sources.find((source) => source.width >= 1600) ?? sources.at(-1)).src;
      // All manually authored fields and their order remain intact.
      images.push({ ...image, src, sources });
      report.photos++;
      report.sources += sources.length;
      for (const source of sources) report.afterBytes += (await stat(photoAssetFile(publicRoot, source.src, file))).size;
    }
    const updated = { ...data, images };
    await validatePhotographyAssets(publicRoot, updated, file);
    const target = path.join(contentRoot, file);
    const temporary = `${target}.tmp`;
    await writeFile(temporary, `${JSON.stringify(updated, null, 2)}\n`);
    await rename(temporary, target);
    report.series++;
    log(`${data.slug}: ${jobs.size} photographs rebuilt; title, year, captions and presentation preserved.`);
  }
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--help")) {
    console.log("npm run photo:rebuild — rebuild only Photography _derived WebP files and src/sources in existing metadata. Original files and editorial fields are preserved.");
  } else {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    rebuildPhotography({ root }).then((report) => console.log(JSON.stringify(report, null, 2))).catch((cause) => {
      console.error(`Photography rebuild failed: ${cause.message}`);
      process.exitCode = 1;
    });
  }
}
