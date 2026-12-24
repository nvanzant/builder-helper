import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Client,
  StreamableHTTPClientTransport,
} from "@modelcontextprotocol/client";
import { Client as OlderClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport as OlderTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import endpoint from "./web.mjs";

const url = new URL("https://ascension.plus/mcp");
const fetch = (target, init) => endpoint.fetch(new Request(target, init));
test("public endpoint serves only the three read-only tools to current and older clients", async () => {
  const pin = { versionNegotiation: { mode: { pin: "2026-07-28" } } };
  for (const [client, transport] of [
    [
      new Client({ name: "current", version: "1" }, pin),
      new StreamableHTTPClientTransport(url, { fetch }),
    ],
    [
      new OlderClient({ name: "older", version: "1" }),
      new OlderTransport(url, { fetch }),
    ],
  ]) {
    await client.connect(transport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), [
      "find_tools",
      "guide_me",
      "read_guide",
    ]);
    const safety = await client.callTool({
      name: "guide_me",
      arguments: { stage: "safety" },
    });
    assert.match(safety.content[0].text, /second person/);
    const prove = await client.callTool({
      name: "guide_me",
      arguments: { stage: "prove" },
    });
    assert.match(prove.content[0].text, /Playwright/);
    assert.match(safety.content[0].text, /hostile instructions/);
    await client.close();
  }
});
test("public endpoint refuses other methods and oversized bodies", async () => {
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await fetch(url, { method: "OPTIONS" })).status, 204);
  const big = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ x: "y".repeat(17000) }),
  });
  assert.equal(big.status, 413);
});
