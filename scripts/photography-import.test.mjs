import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { importPhotography, slugFromFolder } from "./lib/photography-import.mjs";
import { rebuildPhotography } from "./rebuild-photography.mjs";
import { photoWidths } from "./lib/photography-images.mjs";
import { photoAssetFile, validatePhotographyAssets } from "./lib/photography-assets.mjs";

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), "photo-import-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "public/photography"), { recursive: true });
  await mkdir(path.join(root, "content/photography"), { recursive: true });
  const logs = [];
  return {
    root, logs,
    run: (options = {}) => importPhotography({ root, log: (line) => logs.push(line), ...options }),
    meta: async (slug) => JSON.parse(await readFile(path.join(root, "content/photography", `${slug}.json`), "utf8")),
    image: async (folder, name, options = {}) => {
      const directory = path.join(root, "public/photography", folder);
      await mkdir(directory, { recursive: true });
      let pipeline = sharp({ create: { width: 120, height: 80, channels: 3, background: "#c8c8c5", ...options } });
      if (options.orientation) pipeline = pipeline.withMetadata({ orientation: options.orientation });
      await pipeline.toFile(path.join(directory, name));
    },
  };
}

test("scan all new folders, natural ordering, cover priority and editable draft", async (t) => {
  const f = await fixture(t);
  for (const file of ["10.jpg", "02.jpeg", "01.png", "cover.webp", "COVER.JPG"]) await f.image("My Series 2026", file);
  await f.image("second-series", "001.webp");
  const report = await f.run();
  assert.equal(report.created, 2);
  assert.equal(report.errors, 0);
  const data = await f.meta("my-series-2026");
  assert.equal(data.cover, "COVER.JPG");
  assert.deepEqual(data.images.map((image) => image.id), ["01.png", "02.jpeg", "10.jpg", "COVER.JPG", "cover.webp"]);
  assert.equal(data.draft, true);
  assert.equal(data.title, "ADD SERIES TITLE");
  assert.equal(data.year, "");
  assert.equal(data.location, "");
  assert.equal(data.category, "");
  assert.match(f.logs.join("\n"), /待填写.*title.*year/);
  assert.equal((await f.meta("second-series")).cover, "001.webp");
});

test("originals unchanged, preview is lossy WebP without upscaling, source archive reference preserved", async (t) => {
  const f = await fixture(t);
  await f.image("quality", "01.jpg");
  const original = path.join(f.root, "public/photography/quality/01.jpg");
  const before = await readFile(original);
  await f.run({ options: { title: "Real title", year: "2026" } });
  assert.deepEqual(await readFile(original), before);
  const data = await f.meta("quality");
  assert.equal(data.draft, false);
  assert.equal(data.images[0].fullSrc, "/photography/quality/01.jpg");
  const preview = path.join(f.root, "public", data.images[0].src);
  const metadata = await sharp(preview).metadata();
  assert.deepEqual([metadata.width, metadata.height], [120, 80]);
  assert.ok((await readFile(preview)).includes(Buffer.from("VP8 ")), "must use lossy VP8 encoding, not VP8L lossless");
});

test("re-run does not change metadata, ordering, custom slug, alt, draft or derivatives", async (t) => {
  const f = await fixture(t);
  await f.image("saved", "01.jpg");
  await f.run();
  const file = path.join(f.root, "content/photography/saved.json");
  const data = await f.meta("saved");
  data.title = "Edited title"; data.year = "2025"; data.slug = "custom-slug";
  data.images[0].alt = "Edited alt"; data.description = "Handwritten text";
  await writeFile(file, JSON.stringify(data));
  const before = await readFile(file);
  const preview = path.join(f.root, "public", data.images[0].src);
  const beforePreview = await readFile(preview);
  await f.image("saved", "02.png");
  const report = await f.run({ options: { title: "Must not overwrite", year: "2030" } });
  assert.equal(report.skipped, 1);
  assert.equal(report.created, 0);
  assert.deepEqual(await readFile(file), before);
  assert.deepEqual(await readFile(preview), beforePreview);
});

test("new folders with duplicate generated slugs are not imported", async (t) => {
  const f = await fixture(t);
  await f.image("A B", "01.jpg"); await f.image("a-b", "01.jpg");
  const report = await f.run();
  assert.equal(report.errors, 1);
  assert.equal(report.created, 0);
  assert.deepEqual(await readdir(path.join(f.root, "content/photography")), []);
  assert.match(f.logs.join("\n"), /同一个 slug/);
});

test("duplicate existing slugs including drafts block new imports", async (t) => {
  const f = await fixture(t);
  const data = { slug: "duplicate", title: "Saved", year: "2026", cover: "01", images: [{ id: "01", type: "photo" }], draft: true };
  for (const file of ["a.json", "b.json"]) await writeFile(path.join(f.root, "content/photography", file), JSON.stringify(data));
  await f.image("new-series", "01.jpg");
  const report = await f.run();
  assert.equal(report.errors, 1);
  assert.equal(report.created, 0);
  assert.match(f.logs.join("\n"), /重复 slug/);
});

test("empty, HEIC-only and corrupt image folders get clear errors; unsupported files are reported", async (t) => {
  const f = await fixture(t);
  for (const folder of ["empty", "heic-only", "corrupt"]) await mkdir(path.join(f.root, "public/photography", folder));
  await writeFile(path.join(f.root, "public/photography/heic-only/01.HEIC"), "unsupported");
  await writeFile(path.join(f.root, "public/photography/corrupt/01.jpg"), "not an image");
  await f.image("valid", "01.jpg");
  await writeFile(path.join(f.root, "public/photography/valid/02.gif"), "unsupported");
  const report = await f.run();
  assert.equal(report.errors, 3);
  assert.equal(report.created, 1);
  assert.match(f.logs.join("\n"), /先转换为 JPG 或 PNG/);
  assert.match(f.logs.join("\n"), /02.gif 格式不支持/);
  assert.equal((await f.meta("valid")).images.length, 1);
});

test("dry run makes no metadata or image derivatives; missing requested cover falls back", async (t) => {
  const f = await fixture(t);
  await f.image("preview", "02.png"); await f.image("preview", "01.jpg");
  const report = await f.run({ options: { dryRun: true, cover: "missing.jpg" } });
  assert.equal(report.created, 1);
  assert.equal(report.errors, 0);
  assert.match(f.logs.join("\n"), /找不到指定封面.*自动使用 01.jpg/);
  await assert.rejects(access(path.join(f.root, "public/photography/preview/_derived")));
  assert.deepEqual(await readdir(path.join(f.root, "content/photography")), []);
});

test("EXIF orientation and Chinese folder names are handled without renaming originals", async (t) => {
  const f = await fixture(t);
  await f.image("摄影 2026", "01.jpg", { orientation: 6 });
  await f.image("摄影", "01.jpg");
  await f.run();
  const slug = slugFromFolder("摄影 2026");
  const data = await f.meta(slug);
  assert.deepEqual([data.images[0].width, data.images[0].height], [80, 120]);
  assert.equal(data.sourceFolder, "摄影 2026");
  assert.match(data.images[0].fullSrc, /%E6%91%84%E5%BD%B1%202026/);
  assert.match(slugFromFolder("摄影"), /^series-[0-9a-f]{10}$/);
});

test("cover fallback is stored and root traversal is rejected", async (t) => {
  const f = await fixture(t);
  await f.image("fallback", "02.jpg"); await f.image("fallback", "01.jpg");
  await f.run({ options: { cover: "missing.png" } });
  assert.equal((await f.meta("fallback")).cover, "01.jpg");
  const report = await f.run({ folders: ["../outside"] });
  assert.equal(report.errors, 1);
});

test("invalid metadata and missing images are surfaced without overwriting", async (t) => {
  const f = await fixture(t);
  const file = path.join(f.root, "content/photography/broken.json");
  await writeFile(file, JSON.stringify({ slug: "broken", title: "Saved", year: "2026" }));
  const before = await readFile(file);
  const report = await f.run();
  assert.equal(report.errors, 1);
  assert.match(f.logs.join("\n"), /缺少 images/);
  assert.deepEqual(await readFile(file), before);
});

test("mixed HEIC series waits for converted counterparts rather than creating a partial series", async (t) => {
  const f = await fixture(t);
  await f.image("mixed", "01.jpg");
  const original = path.join(f.root, "public/photography/mixed/02.HEIC");
  await writeFile(original, "untouched HEIC fixture");
  assert.equal((await f.run()).created, 0);
  await f.image("mixed", "02.png");
  const report = await f.run();
  assert.equal(report.errors, 0);
  assert.equal(report.created, 1);
  assert.deepEqual((await f.meta("mixed")).images.map((image) => image.id), ["01.jpg", "02.png"]);
  assert.equal(await readFile(original, "utf8"), "untouched HEIC fixture");
});

test("one scan imports a complete twenty-photo series in stable order", async (t) => {
  const f = await fixture(t);
  for (let index = 20; index > 0; index--) await f.image("twenty", `${String(index).padStart(2, "0")}.jpg`);
  const report = await f.run();
  const data = await f.meta("twenty");
  assert.equal(report.created, 1);
  assert.equal(data.images.length, 20);
  assert.equal(data.cover, "01.jpg");
  assert.equal(data.images[19].id, "20.jpg");
});

test("responsive widths include mobile and Retina steps without enlarging small originals", () => {
  assert.deepEqual(photoWidths(4000), [480, 640, 960, 1280, 1600, 2400]);
  assert.deepEqual(photoWidths(960), [480, 640, 960]);
  assert.deepEqual(photoWidths(600), [480, 600]);
  assert.deepEqual(photoWidths(120), [120]);
  assert.throws(() => photoWidths(0), /Invalid photo width/);
});

test("rebuild only replaces derived fields and preserves curation, originals, dimensions and ICC", async (t) => {
  const f = await fixture(t);
  await f.image("curated", "01.jpg", { width: 1000, height: 700 });
  await f.image("curated", "02.jpg", { width: 900, height: 1200 });
  const original = path.join(f.root, "public/photography/curated/01.jpg");
  await sharp(await readFile(original)).withIccProfile("srgb").jpeg().toFile(`${original}.tmp`);
  await writeFile(original, await readFile(`${original}.tmp`));
  const originalBefore = await readFile(original);
  await f.run({ options: { title: "Real series", year: "2025", location: "Saved location", category: "Saved category" } });
  const file = path.join(f.root, "content/photography/curated.json");
  const data = await f.meta("curated");
  data.description = "Authored description";
  data.caption = "Series caption";
  data.presentation = { openingImage: "02.jpg", endingImage: "01.jpg", spreads: [
    { images: ["02.jpg"], size: "hero", align: "right" },
    { images: ["01.jpg"], size: "small", align: "left" },
  ] };
  data.images[0].alt = "Authored alt";
  data.images[0].caption = "Photo caption";
  data.images[0].sources = data.images[0].sources.filter((source) => source.width >= 960);
  await writeFile(file, JSON.stringify(data));
  const report = await rebuildPhotography({ root: f.root, log: () => {} });
  const updated = await f.meta("curated");
  const editorial = (item) => ({ ...item, images: item.images.map((image) =>
    Object.fromEntries(Object.entries(image).filter(([key]) => !["src", "sources"].includes(key)))) });
  assert.deepEqual(editorial(updated), editorial(data));
  assert.deepEqual(await readFile(original), originalBefore);
  assert.equal(report.photos, 2);
  assert.deepEqual(updated.images[0].sources.map((source) => source.width), [480, 640, 960, 1000]);
  const metadata = await sharp(path.join(f.root, "public", updated.images[0].src)).metadata();
  assert.equal(metadata.hasProfile, true);
  assert.deepEqual([metadata.width, metadata.height], [1000, 700]);
  await validatePhotographyAssets(path.join(f.root, "public"), updated);
});

test("missing src, srcSet variant or cover fails asset validation with series and file context", async (t) => {
  const f = await fixture(t);
  await f.image("check", "01.jpg");
  await f.run();
  const data = await f.meta("check");
  const publicRoot = path.join(f.root, "public");
  await validatePhotographyAssets(publicRoot, data);
  await assert.rejects(validatePhotographyAssets(publicRoot, { ...data, cover: "missing.jpg" }), /check.*cover.*missing.jpg/);
  const broken = structuredClone(data);
  broken.images[0].sources.push({ src: "/photography/check/_derived/missing-640.webp", width: 640 });
  await assert.rejects(validatePhotographyAssets(publicRoot, broken), /check\/01.jpg.*missing-640.webp/);
  await rm(path.join(publicRoot, data.images[0].src));
  await assert.rejects(validatePhotographyAssets(publicRoot, data), /Missing photography asset.*check\/01.jpg/);
  assert.throws(() => photoAssetFile(publicRoot, "/photography/../../private.env", "check"), /escapes/);
});

test("rebuild refuses missing originals before modifying any metadata", async (t) => {
  const f = await fixture(t);
  await f.image("source", "01.jpg");
  await f.run();
  const file = path.join(f.root, "content/photography/source.json");
  const before = await readFile(file);
  const data = await f.meta("source");
  const preview = path.join(f.root, "public", data.images[0].src);
  const previewBefore = await readFile(preview);
  await rm(path.join(f.root, "public/photography/source/01.jpg"));
  await assert.rejects(rebuildPhotography({ root: f.root, log: () => {} }), /missing|not exist|unable to open/i);
  assert.deepEqual(await readFile(file), before);
  assert.deepEqual(await readFile(preview), previewBefore);
});
