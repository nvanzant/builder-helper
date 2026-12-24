import { test } from "node:test";
import assert from "node:assert/strict";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { Client as OlderClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport as OlderTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import endpoint from "./web.mjs";
import guide from "./guide.json" with { type: "json" };

const url = new URL("https://ascension.plus/mcp");
const fetch = (target, init) => endpoint.fetch(new Request(target, init));

test("current and older agents can read every part, and nothing else is offered", async () => {
  const pin = { versionNegotiation: { mode: { pin: "2026-07-28" } } };
  for (const [client, transport] of [
    [new Client({ name: "current", version: "1" }, pin), new StreamableHTTPClientTransport(url, { fetch })],
    [new OlderClient({ name: "older", version: "1" }), new OlderTransport(url, { fetch })],
  ]) {
    await client.connect(transport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ["guide"]);
    assert.equal(tools[0].annotations.readOnlyHint, true);
    for (const part of Object.keys(guide)) {
      const { content } = await client.callTool({ name: "guide", arguments: { part } });
      assert.equal(content[0].text, guide[part]);
    }
    await client.close();
  }
});
test("other methods and oversized requests are refused", async () => {
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await fetch(url, { method: "OPTIONS" })).status, 204);
  const big = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ x: "y".repeat(17000) }),
  });
  assert.equal(big.status, 413);
});
