// Checks that what people get online is exactly what is in this folder: npm run live
import { readdirSync, readFileSync } from "node:fs";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import guide from "./guide.json" with { type: "json" };
import { buildPage } from "./page/build.mjs";
const site = process.argv[2] || "https://ascension.plus";
const wrong = [];
const expected = {
  "/builder": Buffer.from(buildPage()),
  "/start.md": Buffer.from(guide.start),
  "/ready.mjs": readFileSync(new URL("ready.mjs", import.meta.url)),
};
for (const [part, text] of Object.entries(guide)) if (part !== "start") expected[`/guide/${part}.md`] = Buffer.from(text);
for (const file of readdirSync(new URL("page/art", import.meta.url)))
  expected[`/builder-art/${file}`] = readFileSync(new URL(`page/art/${file}`, import.meta.url));
for (const [path, want] of Object.entries(expected)) {
  const response = await fetch(site + path).catch(() => null);
  const got = response && Buffer.from(await response.arrayBuffer());
  if (!response?.ok) wrong.push(`${path}: ${response?.status ?? "no answer"}`);
  else if (!want.equals(got)) wrong.push(`${path}: different from this version`);
}
try {
  const client = new Client({ name: "live-check", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL("/mcp", site)));
  const { content } = await client.callTool({ name: "guide", arguments: { part: "start" } });
  if (content[0].text !== guide.start) wrong.push("/mcp: different from this version");
  await client.close();
} catch (error) {
  wrong.push(`/mcp: ${error.message}`);
}
console.log(wrong.length ? `Not right at ${site}:\n${wrong.join("\n")}` : `Everything at ${site} matches.`);
process.exitCode = wrong.length ? 1 : 0;
