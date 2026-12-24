// Opens every outside link in the guide, the page and the docs: npm run links
import { readdirSync, readFileSync } from "node:fs";
const files = [
  "README.md", "start.md", "messages.json", "page/page.html", "plugin/README.md",
  ...readdirSync(new URL("guide", import.meta.url)).map((file) => `guide/${file}`),
];
const links = new Map();
for (const file of files)
  for (const [link] of readFileSync(new URL(file, import.meta.url), "utf8").matchAll(/https:\/\/[^\s"'<>)`\\,]+/g)) {
    const clean = link.replace(/[.]$/, "");
    if (!clean.startsWith("https://schema.org")) links.set(clean, file);
  }
const broken = [];
for (const [link, file] of links) {
  // live.mjs checks our own pages.
  if (link.startsWith("https://ascension.plus")) continue;
  let status = 0;
  for (let go = 0; go < 3 && ![200, 403, 429].includes(status); go++)
    status = await fetch(link, { signal: AbortSignal.timeout(20000) }).then((r) => r.status, () => 0);
  // Some sites turn robots away. That isn't a broken link.
  if (![200, 403, 429].includes(status)) broken.push(`${status || "no answer"}  ${link}  (${file})`);
}
console.log(broken.length ? `Broken:\n${broken.join("\n")}` : `Every outside link answers.`);
process.exitCode = broken.length ? 1 : 0;
