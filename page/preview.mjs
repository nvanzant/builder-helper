// Shows the finished page on this computer: npm run preview
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { buildPage } from "./build.mjs";
import endpoint from "../web.mjs";
export const policy =
  "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
const types = { webp: "image/webp", jpg: "image/jpeg", md: "text/markdown; charset=utf-8", mjs: "text/plain; charset=utf-8" };
export function preview(port = 4377) {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://127.0.0.1");
    const send = (status, type, body) =>
      response.writeHead(status, { "Content-Type": type, "Content-Security-Policy": policy }).end(body);
    if (pathname === "/" || pathname === "/builder") return send(200, "text/html; charset=utf-8", buildPage());
    if (pathname === "/mcp") {
      const parts = [];
      for await (const part of request) parts.push(part);
      const answer = await endpoint.fetch(
        new Request(`http://127.0.0.1${pathname}`, {
          method: request.method,
          headers: request.headers,
          body: parts.length ? Buffer.concat(parts) : undefined,
        }),
      );
      response.writeHead(answer.status, Object.fromEntries(answer.headers));
      return response.end(Buffer.from(await answer.arrayBuffer()));
    }
    const [, folder, name] = /^\/(builder-art|guide)\/([a-z-]+\.(?:webp|jpg|md))$/.exec(pathname) || [];
    const file = new URL(
      folder === "builder-art" ? `art/${name}` : folder ? `../guide/${name}` : /^\/(start\.md|ready\.mjs)$/.test(pathname) ? `..${pathname}` : "none",
      import.meta.url,
    );
    if (!existsSync(file)) return send(404, "text/plain", "Not found");
    send(200, types[file.pathname.split(".").pop()], readFileSync(file));
  });
  return new Promise((ready) =>
    server.listen(port, "127.0.0.1", () => ready({ server, url: `http://127.0.0.1:${server.address().port}` })),
  );
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()))
  console.log((await preview(Number(process.env.PORT || 4377))).url);
