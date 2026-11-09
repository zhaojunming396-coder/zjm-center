#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { importPhotography } from "./lib/photography-import.mjs";

const args = process.argv.slice(2);
if (args.includes("--help")) {
  console.log(`用法：npm run photo
扫描 public/photography/ 的新系列文件夹，创建 content/photography/<slug>.json。
已有配置不会覆盖。填写 title、year 并将 draft 改为 false 后，再构建上线。
可选：npm run photo -- --dry-run（仅检查，不创建文件）
也可只导入一组：npm run photo -- folder-name --title "系列名" --year "2026"
可选字段：--location、--category、--description、--cover。
支持 JPG / JPEG / PNG / WebP；HEIC / HEIF 需先转换。
原图不改动，大图浏览使用原图；另生成 quality 86 有损 WebP 预览，宽度 480 / 640 / 960 / 1280 / 1600 / 最大 2400px。`);
} else {
  try {
    const options = {};
    const folders = [];
    const flags = new Set(["title", "year", "location", "category", "description", "cover"]);
    while (args.length) {
      const arg = args.shift();
      if (arg === "--dry-run") options.dryRun = true;
      else if (arg.startsWith("--")) {
        const key = arg.slice(2);
        if (!flags.has(key)) throw new Error(`未知选项：${arg}。运行 npm run photo -- --help 查看用法。`);
        const value = args.shift();
        if (value === undefined || value.startsWith("--")) throw new Error(`${arg} 缺少值。`);
        options[key] = value;
      } else folders.push(arg);
    }
    if (folders.length > 1) throw new Error("一次指定一个文件夹，或不指定文件夹以扫描全部新系列。");
    if (!folders.length && [...flags].some((key) => options[key] !== undefined)) {
      throw new Error("填写 --title 等字段时请指定一个文件夹，避免把同一标题应用到多个系列。");
    }
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    const result = await importPhotography({ root, folders: folders.length ? folders : undefined, options });
    if (result.errors) process.exitCode = 1;
  } catch (error) {
    console.error(`错误：${error.message}`);
    process.exitCode = 1;
  }
}
