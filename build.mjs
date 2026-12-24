// Puts the guide everywhere it's needed. The words live in start.md and guide/.
// Usage: npm run build
//        npm run site -- /path/to/website
import { build } from "esbuild";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPage } from "./page/build.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const read = (path) => readFileSync(join(here, path), "utf8");
export function readGuide() {
  // Parts come in the order start.md lists them.
  const start = read("start.md");
  const listed = [...start.matchAll(/^- \[(\w+)\]\(https:\/\/ascension\.plus\/guide\/\1\.md\)/gm)].map((m) => m[1]);
  const names = ["progress", ...listed];
  const files = readdirSync(join(here, "guide")).map((file) => file.replace(".md", ""));
  if ([...names].sort().join() !== files.sort().join())
    throw Error("start.md and the guide folder list different parts");
  return { start, ...Object.fromEntries(names.map((name) => [name, read(`guide/${name}.md`)])) };
}
// Inside the plugin, every part sits next to the skill, so it works offline.
const local = (text, prefix) =>
  text
    .replaceAll("https://ascension.plus/guide/", prefix)
    .replace(
      "Use the copy that came with this guide, or get it from https://ascension.plus/ready.mjs.",
      "It is one folder up from this file.",
    );
export function pluginFiles(guide) {
  const files = {
    "SKILL.md": `---
name: builder-helper
description: Helps someone who doesn't code build an app, website or tool properly, rescue one that is broken or stuck, or check it is safe to launch. Use when a beginner wants to build something, says their app keeps breaking, or asks whether it is ready for other people.
---

${local(guide.start, "guide/")}`,
    "ready.mjs": read("ready.mjs"),
  };
  for (const [name, text] of Object.entries(guide))
    if (name !== "start") files[`guide/${name}.md`] = local(text, "");
  return files;
}

async function site(to) {
  if (!existsSync(join(to, "vercel.json"))) throw Error("Pass the path to the website");
  for (const folder of ["public/guide", "public/builder-art"]) {
    rmSync(join(to, folder), { recursive: true, force: true });
    mkdirSync(join(to, folder), { recursive: true });
  }
  mkdirSync(join(to, "api"), { recursive: true });
  writeFileSync(join(to, "public/builder.html"), buildPage());
  for (const file of ["start.md", "ready.mjs"]) cpSync(join(here, file), join(to, "public", file));
  cpSync(join(here, "guide"), join(to, "public/guide"), { recursive: true });
  for (const file of readdirSync(join(here, "page/art")))
    cpSync(join(here, "page/art", file), join(to, "public/builder-art", file));
  // One file with everything in it, so nothing has to be installed on the site.
  await build({
    absWorkingDir: here,
    entryPoints: ["web.mjs"],
    outfile: join(to, "api/mcp.js"),
    bundle: true,
    minify: true,
    platform: "node",
    target: "node22",
    format: "esm",
    legalComments: "inline",
    banner: { js: "// Made by build.mjs in github.com/nvanzant/builder-helper. Change it there." },
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const guide = readGuide();
  writeFileSync(join(here, "guide.json"), JSON.stringify(guide, null, 2) + "\n");
  const skill = join(here, "plugin/skills/builder-helper");
  rmSync(skill, { recursive: true, force: true });
  for (const [name, text] of Object.entries(pluginFiles(guide))) {
    mkdirSync(join(skill, name, ".."), { recursive: true });
    writeFileSync(join(skill, name), text);
  }
  if (process.argv[2]) await site(resolve(process.argv[2]));
}
