// The helper: one read-only tool that returns one part of the guide.
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import guide from "./guide.json" with { type: "json" };

export const version = "1.0.0";
export const parts = Object.keys(guide);

export function createGuideServer() {
  const server = new McpServer({
    name: "ascension-plus-builder-helper",
    version,
  });
  server.registerTool(
    "guide",
    {
      title: "Read the builder's guide",
      description:
        "Returns one part of a written guide to building, repairing and launching software safely, for people who don't code. Useful when a beginner wants to build an app, website or tool, when something they built is broken or stuck, or before other people start using it. The start part is the overview and lists the rest. The only input is the name of a part. Nothing about the person or their project is needed.",
      inputSchema: z.object({
        part: z.enum(parts).describe("The part to return. start is the overview."),
      }),
      annotations: {
        title: "Read the builder's guide",
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ part }) => ({ content: [{ type: "text", text: guide[part] }] }),
  );
  return server;
}
