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
        "Returns one part of a guide for coding agents helping someone who doesn't code to build, repair or launch a product. Read start first. Use rescue when something they built is broken or stuck, and safety before anyone else uses it. Send only the name of the part. Nothing about the person or their project is needed.",
      inputSchema: z.object({
        part: z.enum(parts).describe("The part to read. Begin with start."),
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
