import { access, rm } from "node:fs/promises";

// Static hosts do not read Next's response-status metadata. Remove even the
// generated 404 HTML/RSC for development-only previews so these URLs are absent.
const output = new URL("../out/", import.meta.url);
await access(new URL("index.html", output));
await access(new URL("404.html", output));
await rm(new URL("preview/", output), { recursive: true, force: true });
console.log("Static export ready: development-only /preview routes excluded.");
