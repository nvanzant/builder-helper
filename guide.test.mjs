// Guards against decay: broken promises, stale copies and things that go out of date.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { pluginFiles, readGuide } from "./build.mjs";
import { buildPage } from "./page/build.mjs";
import { version } from "./guide.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const guide = readGuide();

// People save these addresses in projects we will never see. Add to this list, never take away.
const promised = [
  "start", "progress", "rescue", "idea", "design", "build", "prove",
  "safety", "launch", "growth", "costs", "payments", "ai",
];
test("every part ever published still exists", () => {
  for (const part of promised) assert.ok(guide[part]?.length > 400, part);
});
test("the copies match the source. If not, run npm run build", () => {
  assert.deepEqual(JSON.parse(read("guide.json")), guide);
  for (const [name, text] of Object.entries(pluginFiles(guide)))
    assert.equal(read(`plugin/skills/builder-helper/${name}`), text, name);
});
test("versions agree", () => {
  for (const file of ["package.json", "server.json", "plugin/.claude-plugin/plugin.json"])
    assert.equal(JSON.parse(read(file)).version, version, file);
});
test("links between parts lead somewhere, online and inside the plugin", () => {
  for (const [name, text] of Object.entries(guide))
    for (const [, part] of text.matchAll(/ascension\.plus\/guide\/(\w+)\.md/g)) assert.ok(guide[part], `${name} → ${part}`);
  const root = new URL("plugin/skills/builder-helper/", import.meta.url);
  for (const [file, text] of Object.entries(pluginFiles(guide))) {
    if (!file.endsWith(".md")) continue;
    for (const [, target] of text.matchAll(/\]\((?!https:)([^)]+)\)/g))
      assert.ok(existsSync(new URL(target, new URL(file, root))), `${file} → ${target}`);
  }
});
test("the guide names no prices or model versions, because those go stale", () => {
  for (const [name, text] of Object.entries(guide)) {
    assert.doesNotMatch(text, /[$£€]\d/, name);
    assert.doesNotMatch(text, /\b(GPT|Opus|Sonnet|Haiku|Gemini)\b/i, name);
  }
});
test("the guide stays short", () => {
  const words = (text) => text.split(/\s+/).length;
  for (const [name, text] of Object.entries(guide)) assert.ok(words(text) < 850, `${name}: ${words(text)}`);
});
test("the page loads nothing from anywhere else, and works before any script runs", () => {
  const page = buildPage();
  assert.doesNotMatch(page, /<(?:script|img|iframe)[^>]+src=/);
  assert.doesNotMatch(page, /url\("?https?:/);
  const words = page.replace(/<script type="module">[\s\S]*?<\/script>/, "");
  const messages = JSON.parse(read("messages.json"));
  for (const message of Object.values(messages)) {
    assert.match(message, /https:\/\/ascension\.plus\/start\.md/);
    assert.ok(words.includes(message.split("\n")[0].replace(/&/g, "&amp;")));
  }
  for (const [, file] of page.matchAll(/\/builder-art\/([a-z-]+\.\w+)/g))
    assert.ok(readdirSync(new URL("page/art", import.meta.url)).includes(file), file);
  assert.throws(() => buildPage({ tip: "https://example.com" }));
});
