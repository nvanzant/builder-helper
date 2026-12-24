// Puts the page together. Returns one HTML file with nothing to download but the picture.
import { readFileSync } from "node:fs";
const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function buildPage({ tip = process.env.TIP_URL || "" } = {}) {
  if (tip && !/^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9_-]+$/.test(tip))
    throw Error("That is not a Stripe payment link");
  const messages = JSON.parse(read("../messages.json"));
  const parts = {
    "/*css*/": read("page.css"),
    "/*js*/": read("paper.js") + read("page.js"),
    "<!--logo-->": read("logo.svg"),
    "<!--start-->": escape(messages.start),
    "<!--rescue-->": escape(messages.rescue),
    "<!--tip-->": tip
      ? `<p>If it helped, you can <a href="${tip}">leave a tip</a>. Everyone gets the same guide either way.</p>`
      : "",
  };
  let page = read("page.html");
  for (const [mark, value] of Object.entries(parts)) {
    if (page.split(mark).length !== 2) throw Error(`The page needs one ${mark}`);
    page = page.replace(mark, () => value);
  }
  return page;
}
