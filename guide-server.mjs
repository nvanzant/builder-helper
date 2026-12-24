import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { findTools } from "./tools.mjs";
import chapters from "./chapters.json" with { type: "json" };
import start from "./guide.json" with { type: "json" };
const guide = start.text;
const stages = Object.fromEntries(
  Array.from(guide.matchAll(/^## (\w+)\n([^\n]+)/gm), ([, stage, body]) => [
    stage,
    body,
  ]),
);
const approach = guide
  .slice(guide.indexOf("\n"), guide.indexOf("\n## "))
  .trim();
export const line = z.string().trim().min(1).max(480);
// The public server: three read-only tools and the guide. Returns the server and
// a helper that registers further tools the same way.
export function createGuideServer() {
  const server = new McpServer({
    name: "ascension-plus-builder-helper",
    version: "0.4.0",
  });
  function tool(name, title, description, inputSchema, run) {
    server.registerTool(
      name,
      {
        title,
        description,
        inputSchema: z.object(inputSchema),
        annotations: {
          title,
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
      },
      async (args) => {
        try {
          return {
            content: [
              { type: "text", text: JSON.stringify(run(args), null, 2) },
            ],
          };
        } catch (error) {
          return {
            isError: true,
            content: [{ type: "text", text: error.message }],
          };
        }
      },
    );
  }
  tool(
    "guide_me",
    "Get stage guidance",
    "Returns plain-language guidance for one stage of building a product, from the first idea to launch and growth. Accepts only a stage name and no project details. The first stage is start, which also returns the overall approach. The rescue stage is for an existing product that is broken or stuck.",
    { stage: z.enum(Object.keys(stages)) },
    // Agents that never open start.md still need its opening section.
    ({ stage }) =>
      stage === "start"
        ? { stage, approach, guidance: stages[stage] }
        : { stage, guidance: stages[stage] },
  );
  server.registerResource(
    "guide",
    "guide://start.md",
    { mimeType: "text/markdown" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: guide }],
    }),
  );
  tool(
    "find_tools",
    "Find a tool for a task",
    "Searches a curated catalog by generic term, for example weather, SEO or email. Returns direct vendor documentation, a use case and a first check for each match. Accepts no project details.",
    { query: line.max(80) },
    ({ query }) => findTools(query).slice(0, 8),
  );
  tool(
    "read_guide",
    "Read a guide chapter",
    "Returns one founder guide chapter with links to primary sources. Prices and legal details were checked on the date shown and can change.",
    { chapter: z.enum(Object.keys(chapters)) },
    ({ chapter }) => ({ chapter, text: chapters[chapter] }),
  );
  return { server, tool };
}
