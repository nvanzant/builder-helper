// Public, read-only MCP endpoint for hosts that use web-standard handlers.
// No sign-in, storage or credentials, so any origin may call it.
import { createMcpHandler } from "@modelcontextprotocol/server";
import { createGuideServer } from "./guide-server.mjs";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Accept, Content-Type, Mcp-Method, Mcp-Name, Mcp-Protocol-Version",
};
const handler = createMcpHandler(() => createGuideServer().server, {
  maxRequestBodySize: 16384,
  // Never log request content.
  onerror: () => console.error("MCP request error"),
});
async function answer(request) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (request.method !== "POST")
    return new Response("This address is for AI agents. See /builder.", {
      status: 405,
      headers: { Allow: "POST, OPTIONS", "Content-Type": "text/plain" },
    });
  return handler.fetch(request);
}
export default {
  async fetch(request) {
    const response = await answer(request);
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(cors)) headers.set(name, value);
    headers.set("Cache-Control", "no-store");
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(response.body, { status: response.status, headers });
  },
};
