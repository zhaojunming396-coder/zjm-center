import { readdir, readFile, mkdir, writeFile, lstat, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { generatePhotoSources } from "./photography-images.mjs";

import { photographyMetadata } from "./photography-metadata.mjs";

const supported = /\.(jpe?g|png|webp)$/i;
const coverNames = ["cover.jpg", "cover.jpeg", "cover.png", "cover.webp"];
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const compare = (a, b) => collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);

export function slugFromFolder(folder) {
  const slug = folder.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug || `series-${createHash("sha256").update(folder).digest("hex").slice(0, 10)}`;
}

async function exists(file) {
  try { await access(file); return true; }
  catch (error) { if (error.code === "ENOENT") return false; throw error; }
}

export async function importPhotography({ root, folders, options = {}, log = console.log }) {
  const photoRoot = path.join(root, "public/photography");
  const contentRoot = path.join(root, "content/photography");
  const result = { created: 0, skipped: 0, errors: 0, warnings: 0, drafts: 0 };
  const error = (message) => { result.errors++; log(`错误：${message}`); };
  const warn = (message) => { result.warnings++; log(`提示：${message}`); };
  const content = [];
  const metadataFiles = await exists(contentRoot) ? await readdir(contentRoot) : [];
  // Reserve existing slugs, including drafts, before creating anything.
  for (const file of metadataFiles.filter((name) => name.endsWith(".json")).sort()) {
    try {
      const data = JSON.parse(await readFile(path.join(contentRoot, file), "utf8"));
      if (!data || typeof data !== "object" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug ?? "")) {
        error(`${file} 缺少有效 slug；已保留文件，请先修正。`);
        continue;
      }
      content.push({ file, data });
      const missing = ["title", "year"].filter((key) => typeof data[key] !== "string" || !data[key].trim() || data[key] === "ADD SERIES TITLE");
      if (missing.length) warn(`${file} 待填写 ${missing.join(" / ")}；完成后将 draft 改为 false。`);
      else if (data.draft) warn(`${file} 仍是草稿；准备好后可将 draft 改为 false。`);
      if (!Array.isArray(data.images) || !data.images.length) error(`${file} 缺少 images；不会改写已有配置。`);
      else if (!data.images.some((image) => image?.type === "photo" && image.id === data.cover)) {
        error(`${file} 的 cover 没有对应图片；不会改写已有配置，请选择 images 中有效的 id。`);
      }
    } catch (cause) { error(`${file} 无法读取：${cause.message}。未覆盖原文件。`); }
  }
  const slugOwners = new Map();
  for (const item of content) {
    const owner = slugOwners.get(item.data.slug);
    if (owner) error(`重复 slug「${item.data.slug}」：${owner.file} 与 ${item.file}。请修改其中一个；本次未导入。`);
    else slugOwners.set(item.data.slug, item);
  }
  if (result.errors) return result;
  if (!await exists(photoRoot)) {
    warn("public/photography 不存在。请先新建该目录，并在里面放一个系列文件夹。");
    return result;
  }
  const entries = await readdir(photoRoot, { withFileTypes: true });
  const names = (folders ?? entries.filter((entry) => entry.isDirectory() && !entry.name.startsWith(".") && !entry.name.startsWith("_")).map((entry) => entry.name)).sort(compare);
  for (const entry of entries) {
    if (entry.isSymbolicLink()) warn(`${entry.name} 是符号链接，未扫描。请使用真实系列文件夹。`);
    if (entry.isFile() && supported.test(entry.name)) warn(`${entry.name} 位于 photography 根目录；请放入独立系列文件夹。`);
  }
  if (!names.length) log("没有发现系列文件夹。请在 public/photography/ 下新建一个文件夹并放入照片。");
  const groups = new Map();
  for (const folder of names) {
    if (folder !== path.basename(folder) || folder === "." || folder === ".." || folder.includes("\\")) {
      error(`文件夹名称不合法：${folder}`); continue;
    }
    const slug = slugFromFolder(folder);
    groups.set(slug, [...(groups.get(slug) ?? []), folder]);
  }
  log(`${options.dryRun ? "预览检查" : "扫描"} ${names.length} 个文件夹。JPG / JPEG / PNG / WebP；原图不会改写。`);
  log("预览：480 / 640 / 960 / 1280 / 1600 / 最大 2400px，不放大，quality 86 有损 WebP；保留色彩配置，大图浏览仍读取原文件。");
  for (const [slug, group] of groups) {
    if (group.length > 1) { error(`文件夹 ${group.join("、")} 会生成同一个 slug「${slug}」，已全部跳过。请重命名其中一个。`); continue; }
    const folder = group[0];
    const directory = path.join(photoRoot, folder);
    const own = content.find((item) => item.data.sourceFolder === folder);
    const owner = own ?? slugOwners.get(slug);
    const contentFile = path.join(contentRoot, `${slug}.json`);
    // Never rewrite configured series, their image lists or their derivatives.
    if (owner) {
      if (!own && owner.data.sourceFolder && owner.data.sourceFolder !== folder) {
        error(`${folder} 的 slug「${slug}」已由 ${owner.data.sourceFolder} 使用；请重命名新文件夹。`);
      } else {
        result.skipped++;
        log(`保留：${folder} → ${owner.file}（slug 已存在，配置与 images[] 未改动）。`);
      }
      continue;
    }
    if (await exists(contentFile)) { error(`${slug}.json 已存在，未覆盖。请检查文件名与 slug。`); continue; }
    try {
      const stat = await lstat(directory);
      if (!stat.isDirectory() || stat.isSymbolicLink()) { error(`${folder} 不是可扫描的真实文件夹。`); continue; }
      const items = await readdir(directory, { withFileTypes: true });
      const files = [];
      const heicFiles = [];
      for (const item of items) {
        if (item.name.startsWith(".") || item.name === "_derived") continue;
        if (!item.isFile()) { warn(`${folder}/${item.name} 未导入：只读取该系列第一层的普通图片文件。`); continue; }
        if (supported.test(item.name)) files.push(item.name);
        else if (/\.(heic|heif)$/i.test(item.name)) heicFiles.push(item.name);
        else warn(`${folder}/${item.name} 格式不支持，已跳过（支持 JPG / JPEG / PNG / WebP）。`);
      }
      files.sort(compare);
      const pending = heicFiles.filter((name) => {
        const converted = files.find((file) => path.parse(file).name.toLowerCase() === path.parse(name).name.toLowerCase());
        if (converted) warn(`${folder}/${name} 是 HEIC / HEIF，使用同名转换副本 ${converted}；HEIC 原文件保留，不导入浏览器。`);
        else warn(`${folder}/${name} 请先转换为 JPG 或 PNG，保留同名文件后重新运行；原文件不会改动。`);
        return !converted;
      });
      if (pending.length) { error(`${folder} 还有 ${pending.length} 张 HEIC / HEIF 待转换，本系列未创建 metadata，避免漏图。`); continue; }
      if (!files.length) { error(`${folder} 没有可导入图片：文件夹为空，或仅有不支持的格式。未创建 metadata。`); continue; }
      const probes = [];
      for (const filename of files) {
        try {
          const metadata = await sharp(path.join(directory, filename)).metadata();
          if ((metadata.pages ?? 1) > 1) throw new Error("检测到动画或多页文件；当前只导入静态照片");
          const swap = metadata.orientation >= 5 && metadata.orientation <= 8;
          const width = swap ? metadata.height : metadata.width;
          const height = swap ? metadata.width : metadata.height;
          if (!width || !height) throw new Error("无法读取尺寸");
          probes.push({ filename, width, height, metadata: photographyMetadata(metadata.exif) });
        } catch (cause) { error(`${folder}/${filename} 无法读取：${cause.message}。该系列未导入。`); }
      }
      if (probes.length !== files.length) continue;
      let cover = coverNames.map((name) => files.find((file) => file.toLowerCase() === name)).find(Boolean) ?? files[0];
      if (options.cover && files.includes(options.cover)) cover = options.cover;
      else if (options.cover) warn(`${folder} 找不到指定封面 ${options.cover}，自动使用 ${cover}。`);
      const hasCoverFile = coverNames.some((name) => cover.toLowerCase() === name);
      log(`${folder}：${files.length} 张；封面 ${cover}${!options.cover && !hasCoverFile ? "（没有 cover.*，使用排序后的首图）" : ""}。`);
      const images = [];
      for (const [index, photo] of probes.entries()) {
        const base = path.parse(photo.filename).name.replace(/[^a-zA-Z0-9_-]/g, "-") || "image";
        const prefix = `${String(index + 1).padStart(3, "0")}-${base}`;
        const sources = await generatePhotoSources({ source: path.join(directory, photo.filename),
          directory: path.join(directory, "_derived"), publicPath: `/photography/${encodeURIComponent(folder)}/_derived`,
          prefix, width: photo.width, dryRun: options.dryRun });
        images.push({ id: photo.filename, type: "photo", width: photo.width, height: photo.height,
          src: (sources.find((source) => source.width >= 1600) ?? sources.at(-1)).src,
          fullSrc: `/photography/${encodeURIComponent(folder)}/${encodeURIComponent(photo.filename)}`,
          alt: `${options.title?.trim() || "Photography series"}, image ${String(index + 1).padStart(2, "0")}`,
          sources, ...photo.metadata });
      }
      const title = options.title?.trim() || "ADD SERIES TITLE";
      const year = options.year?.trim() || "";
      const draft = title === "ADD SERIES TITLE" || !year;
      const data = { slug, sourceFolder: folder, title, year,
        location: options.location ?? "", category: options.category ?? "", draft, cover, images };
      if (options.description !== undefined) data.description = options.description;
      if (!options.dryRun) {
        await mkdir(contentRoot, { recursive: true });
        await writeFile(contentFile, `${JSON.stringify(data, null, 2)}\n`, { flag: "wx" });
      }
      result.created++;
      if (draft) {
        result.drafts++;
        warn(`${slug}.json 待填写：${title === "ADD SERIES TITLE" ? "title " : ""}${!year ? "year " : ""}；填写后将 draft 改为 false。location / category 可留空。`);
      }
      log(`${options.dryRun ? "将创建" : "已创建"}：content/photography/${slug}.json${draft ? "（草稿）" : ""}`);
    } catch (cause) { error(`${folder} 导入失败：${cause.message}。已有 metadata 不会覆盖。`); }
  }
  log(`完成：${options.dryRun ? "计划新建" : "新建"} ${result.created}，保留 ${result.skipped}，错误 ${result.errors}，提示 ${result.warnings}。`);
  if (result.created) log("检查 metadata 和图片 alt；开发预览请重启 npm run dev，上线请 npm run build 后部署 out/。");
  return result;
}
