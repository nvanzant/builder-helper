// Makes the pictures: a square of paper that repeats without a seam, and the card
// people see when the link is shared.
// Needs Playwright: node page/still.mjs
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { preview } from "./preview.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const { server, url } = await preview(0);
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(url);
const save = (name, data) =>
  writeFileSync(new URL(`art/${name}`, import.meta.url), Buffer.from(data.split(",")[1], "base64"));

save("paper.webp", await page.evaluate(async () => {
  const box = document.createElement("div");
  box.style.cssText = "position:relative;width:532px;height:532px";
  box.innerHTML = '<canvas style="width:532px;height:532px"></canvas>';
  document.body.append(box);
  const sheet = window.paper(box, 2).still(1);
  const square = document.createElement("canvas");
  square.width = square.height = 1024;
  // Cut from the middle, so the edges have seen their neighbours.
  square.getContext("2d").drawImage(sheet, -20, -20);
  return square.toDataURL("image/webp", 0.75);
}));

await page.setViewportSize({ width: 1200, height: 630 });
await page.emulateMedia({ reducedMotion: "reduce" });
await page.goto(url);
await page.addStyleTag({
  content: ".begin{display:none}.cover{padding:64px 72px;height:630px;min-height:0}h1{font-size:150px;margin-bottom:0;padding:0 0 12px}canvas{-webkit-mask:none;mask:none}main,footer{display:none}",
});
await page.waitForTimeout(1500);
await page.screenshot({ path: new URL("art/share.jpg", import.meta.url).pathname, type: "jpeg", quality: 88 });
await browser.close();
server.close();
