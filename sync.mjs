// Copy start.md and ready.mjs into the server data and the plugin skill.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const text = readFileSync("start.md", "utf8");
writeFileSync("guide.json", JSON.stringify({ text }, null, 2) + "\n");
const skill = "plugin/skills/build-first-product";
mkdirSync(skill, { recursive: true });
writeFileSync(`${skill}/ready.mjs`, readFileSync("ready.mjs"));
writeFileSync(
  `${skill}/SKILL.md`,
  `---
name: build-first-product
description: Guides someone with little or no coding experience from an idea to a tested, safely launched product. Use when a beginner wants to build an app, website or tool, or asks what to check before launching one.
---

${text}`,
);
